import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Like } from "../models/like.model.js";
import mongoose from "mongoose";

const toggleLikeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { userId } = req.user?._id;

  if (!videoId) {
    throw new ApiErrors(404, "Video id not found");
  }

  const isLiked = await Like.findOne({ likeBy: userId, video: videoId }); // find if user already liked
  let addLike;
  if (isLiked) {
    await Like.deleteOne(isLiked._id); // remove the actual user who all ready liked
  } else {
    addLike = await Like.create({ likeBy: userId, video: videoId });
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        addLike,
        isLiked ? "Remove like successfully" : "Like added successfully"
      )
    );
  // video.likes came from aggregation pipline
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { userId } = req.user?._id;

  if (!commentId) {
    throw new ApiErrors(404, "Comment id not found");
  }

  const isLiked = await Like.findOne({ likeBy: userId, comment: commentId });
  let liked;
  let unLiked;
  if (isLiked) {
    unLiked = await Like.deleteOne(isLiked._id);
  } else {
    liked = await Like.create({ likeBy: userId, comment: commentId });
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        isLiked ? unLiked : liked,
        isLiked ? "Remove like successfully" : "Like added successfully"
      )
    );
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { userId } = req.user?._id;

  if (!tweetId) {
    throw new ApiErrors(404, "Tweet id not founded");
  }

  const isLiked = await Like.findOne({ likeBy: userId, tweet: tweetId });
  let liked;
  let unLiked;
  if (isLiked) {
    unLiked = await Like.deleteOne(isLiked._id);
  } else {
    liked = await Like.create({ likeBy: userId, tweet: tweetId });
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        isLiked ? unLiked : liked,
        isLiked ? "Remove like successfully" : "Like added successfully"
      )
    );
});
const getLikedVideos = asyncHandler(async (req, res) => {
  const { userId } = req.user?._id;

  if (!userId) {
    throw new ApiErrors(404, "user must be logedIn!");
  }

  const likedVideo = await Like.aggregate([
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "likedVideos",
      },
    },
    {
      $unwind: "$likedVideos",
    },
    {
      $project: {
        videoId: "$likedVideos._id",
      },
    },
  ]);

  // console.log("liked video aggregation: ", likedVideo);

  return res
    .status(200)
    .json(new ApiRespons(200, likedVideo, "All liked videos get successfully"));
});

export { toggleLikeVideo, toggleCommentLike, toggleTweetLike, getLikedVideos };
