import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.model.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteFile, filesOnUpload } from "../utils/cloudinary.js";
import { v2 as cloudinary } from "cloudinary";
import { User } from "../models/user.model.js";

const getVideoByQuery = async (VideoId) => {
  return await Video.findById(VideoId);
};

const getPublicIds = async (videoId) => {
  try {
    const video = await Video.findById(videoId);

    const videoFileDetails = await cloudinary.api
      .resources({ resource_type: "video" })
      .then((resource) =>
        resource.resources.filter(
          (resource) => resource.url === video.videoFile
        )
      );

    const thumbnailFileDetails = await cloudinary.api
      .resources()
      .then((resource) =>
        resource.resources.filter(
          (fileDetail) => fileDetail.url === video.thumbnail
        )
      );

    console.log("video file details on get public ids: ", videoFileDetails);

    const videoPublicId = await videoFileDetails[0].public_id;
    const thumbnailPublicId = await thumbnailFileDetails[0].public_id;

    return { videoPublicId, thumbnailPublicId };
  } catch (error) {
    throw new ApiErrors(
      400,
      "Something went wrong while passing the public_id!"
    );
  }
};

// Upload successfully.↓
const publicVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const videoLink = req.files?.videoFile[0]?.path;
  const thambnailLink = req.files?.thumbnail[0]?.path;

  const uploadedVideo = await filesOnUpload(videoLink, {
    resource_type: "video",
  });
  const uploadedThambnail = await filesOnUpload(thambnailLink);

  console.log("uploaded video details here: ", uploadedVideo);

  if (!(uploadedVideo || uploadedThambnail)) {
    throw new ApiErrors(400, "Video and thambnail is not upload from user!");
  }

  const createVideo = await Video.create({
    owner: req.user._id,
    title,
    description,
    videoFile: uploadedVideo?.url,
    thumbnail: uploadedThambnail?.url,
    duration: uploadedVideo.duration,
  });

  const createdVideo = await Video.findById(createVideo._id);

  if (!createdVideo) {
    throw new ApiErrors(500, "Video is not created!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, createdVideo, "Video create successfully"));
});

// waiting for explaintion.
const getAllVideos = asyncHandler(async (req, res) => {
  const {
    limit = 10,
    page = 1,
    query,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  // const cleanQuery = query?.trim() || "";
  const cleanQuery = String(query || "").trim();

  const match = {
    ...(query ? { title: { $regex: cleanQuery, $options: "i" } } : {}),
  };

  const pageNumber = parseInt(page) || 1;
  const limitNumber = parseInt(limit) || 10;
  const skipedPage = (pageNumber - 1) * limitNumber; // it's for pagination

  const sortedVideo = {};
  sortedVideo[sortBy] = sortType === "desc" ? -1 : 1;

  const videos = await Video.aggregate([
    {
      $match: match,
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "ownerInfo",
      },
    },
    {
      $unwind: "$ownerInfo",
    },
    {
      $sort: sortedVideo,
    },
    {
      $skip: skipedPage,
    },
    {
      $limit: limitNumber,
    },
    {
      $project: {
        videoFile: 1,
        thumbnail: 1,
        title: 1,
        description: 1,
        duration: 1,
        views: 1,
        isPublished: 1,
        createdAt: 1,
        owner: {
          _id: "$ownerInfo._id",
          name: "$ownerInfo.userName",
          avatar: "$ownerInfo.avatar",
        },
      },
    },
  ]);

  if (!videos) {
    throw new ApiErrors(400, "Video is not find on this page!");
  }
  console.log(
    "all videos here: ",
    videos.reduce((acc, curr) => {
      acc[curr.id] = curr;
      return acc;
    }, {})
  );

  return res
    .status(200)
    .json(new ApiRespons(200, videos, "All video fetched successfully"));
});

const getUserAllVideos = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiErrors(400, "User id not find!");
  }

  const videos = await Video.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(userId) },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "userDetail",
      },
    },
    {
      $unwind: "$Videos",
    },
    {
      $project: {
        videoFile: 1,
        thumbnail: 1,
        description: 1,
        duration: 1,
        viwes: 1,
        isPublished: 1,
        "owner._id": "$userDetail._id",
        "owner.name": "$userDetail.userName",
        "owner.avatar": "$userDetail.avatar",
      },
    },
    {
      $skip: skipedPage,
    },
    {
      $limit: limitNumber,
    },
  ]);

  if (!videos?.length) {
    throw new ApiErrors(400, "Video is not find on this page!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, videos, "User all videos fetched successfully"));
});

// Get video successfully.↓
const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user?._id;

  if (!isValidObjectId(videoId)) {
    throw new ApiErrors(400, "Video id is not funded!");
  }

  const videoFindById = await Video.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(videoId) },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "ownerInfo",
      },
    },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "video",
        as: "likeVideo",
      },
    },
    {
      $addFields: {
        owner: {
          $cond: {
            if: { $gt: [{ $first: "$ownerInfo" }, 0] },
            then: { $first: "$ownerInfo" },
            else: null,
          },
        },

        likes: {
          $size: "$likeVideo",
        },
        isLiked: {
          $cond: {
            if: { $in: [userId, "$likeVideo.likeBy"] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        videoFile: 1,
        title: 1,
        thumbnail: 1,
        description: 1,
        duration: 1,
        views: 1,
        owner: 1,
        likes: 1,
        isLiked: 1,
      },
    },
  ]);

  console.log("video find", videoFindById);
  if (!videoFindById) {
    throw new ApiErrors(400, "Video are not exist!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        videoFindById[0],
        "Taked video from the params videoId is successfully"
      )
    );
});

// Delete previus thumbnail and update title, description and thumbnail successfully.↓
const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { description, title } = req.body;

  const thambnailLink = req.file?.path;

  if (!thambnailLink) {
    throw new ApiErrors(400, "thumbnail is not founded!");
  }
  const uploadThumbnail = await filesOnUpload(thambnailLink);
  console.log("uploaded thumbnail from updated video: ", uploadThumbnail);

  if (!videoId) {
    throw new ApiErrors(400, "Video id is not funded!");
  }

  const video = await Video.findById(videoId);

  const fileDetails = await cloudinary.api
    .resources()
    .then((resource) =>
      resource.resources.filter(
        (fileDetail) => fileDetail.url === video.thumbnail
      )
    );
  console.log("delete details: ", fileDetails);

  if (fileDetails) {
    await deleteFile(fileDetails[0].public_id);
  }

  if (!(description || title)) {
    throw new ApiErrors(400, "Please provide all the details");
  }

  const updatedFields = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        description,
        title,
        thumbnail: uploadThumbnail?.url || thumbnail,
      },
    },
    {
      new: true,
    }
  ).select("-duration -views -isPublished");

  if (!updatedFields) {
    throw new ApiErrors(400, "Video fields are not updated!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(200, updatedFields, "All fields are updated successfully")
    );
});

// Delete all of video fields and cloudinary file successfully.↓
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiErrors(400, "Video id is not exist!");
  }

  const { videoPublicId, thumbnailPublicId } = await getPublicIds(videoId);

  if (videoPublicId && thumbnailPublicId) {
    const deletedboth = await deleteFile(videoPublicId, {
      resource_type: "video",
    });
    const deleteImage = await deleteFile(thumbnailPublicId);
    console.log(
      "Both assets are deleted successfully: ",
      deletedboth,
      "delete thumbnail here: ",
      deleteImage
    );
  }

  const deletedVideo = await Video.deleteOne({ _id: videoId });

  return res.status(200).json(200, deletedVideo, "Video delete successfully");
});

// Toggle published status changed successfull
const togglePublishedStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiErrors(
      400,
      "Video id is not exist from toggle publish function!"
    );
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiErrors(
      400,
      "Video is not exist from toggle publish function!"
    );
  }

  const isPublishedVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        isPublished: !video.isPublished,
      },
    },
    {
      new: true,
    }
  );

  if (!isPublishedVideo) {
    throw new ApiErrors(400, "IsPublish isn't working");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        isPublishedVideo,
        isPublishedVideo
          ? "Video published successfully"
          : "Video private successfully"
      )
    );
});
export {
  publicVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  togglePublishedStatus,
  deleteVideo,
  getUserAllVideos,
};
