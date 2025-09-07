import { asyncHandler } from "../utils/asyncHandler.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

const addUserTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content) {
    throw new ApiErrors(200, "Content is required!");
  }

  const createTweet = await Tweet.create({
    content,
    owner: req.user?._id,
  });

  if (!createTweet) {
    throw new ApiErrors(200, "Tweet is not exist!");
  }

  return res
    .status(200)
    .json(new ApiRespons(201, createTweet, "Tweet created successfully"));
});

const updateUserTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!tweetId) {
    throw new ApiErrors(200, "tweet id not find!");
  }

  const updateTweet = await Tweet.findByIdAndUpdate(
    tweetId,
    {
      $set: { content },
    },
    { new: true }
  );

  if (!updateTweet) {
    throw new ApiErrors(400, "Tweet is not update!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, updateTweet, "Tweet updated successfully"));
});

const deleteUserTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!tweetId) {
    throw new ApiErrors(200, "tweet id not find!");
  }

  const deleteTweet = await Tweet.deleteOne({ _id: tweetId });

  if (!deleteTweet) {
    throw new ApiErrors(200, "Tweet is not deleted!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, deleteTweet, "Tweet delete successfully"));
});

// this is needs for retrieve all users tweets
const usersTweets = asyncHandler(async (req, res) => {
  const { page, limit = 5, query } = req.query;

  const cleanQuery = String(query || "").trim();

  const match = {
    ...(query ? { title: { $regex: cleanQuery, $options: "i" } } : {}),
  };

  const skipPage = (parseInt(page) - 1) * parseInt(limit);

  const allTweets = await Tweet.aggregate([
    {
      $match: match,
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "ownerDetails",
      },
    },

    {
      $unwind: "$ownerDetails",
    },
    {
      $project: {
        content: 1,
        createdAt: 1,
        "owner._id": "$ownerDetails._id",
        "owner.name": "$ownerDetails.userName",
        "owner.avatar": "$ownerDetails.avatar",
      },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $skip: skipPage,
    },
    {
      $limit: parseInt(limit),
    },
  ]);
  console.log("all tweets here: ", allTweets);

  return res
    .status(200)
    .json(new ApiRespons(200, allTweets, "All tweets fetched successfully"));
});

const userTweets = asyncHandler(async (req, res) => {
  const { page = 1, limit = 5 } = req.query;
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiErrors(200, "user doesn't exist!");
  }

  const paginate = (parseInt(page) - 1) * parseInt(limit);

  const tweets = await Tweet.aggregate([
    {
      $match: { owner: new mongoose.Types.ObjectId(userId) },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "userInfo",
      },
    },
    {
      $unwind: "$userInfo",
    },
    {
      $project: {
        content: 1,
        createdAt: 1,
        "owner._id": "$userInfo._id",
        "owner.name": "$userInfo.userName",
        "owner.avatar": "$userInfo.avatar",
      },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $skip: paginate,
    },
    {
      $limit: parseInt(limit),
    },
  ]);

  return res
    .status(200)
    .json(new ApiRespons(200, tweets, "User tweets fetched successfully"));
});

export {
  addUserTweet,
  updateUserTweet,
  deleteUserTweet,
  userTweets,
  usersTweets,
};
