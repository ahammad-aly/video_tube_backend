import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
import { Comment } from "../models/comment.model.js";
import mongoose from "mongoose";

const getAllComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!videoId) {
    throw new ApiErrors(400, "video id is not exist!");
  }

  const skipPage = (parseInt(page) - 1) * parseInt(limit);

  const comments = await Comment.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },

    {
      $sort: { createdAt: -1 }, // sort by newest comments
    },
    {
      $skip: skipPage,
    },
    {
      $limit: parseInt(limit),
    },
  ]);

  if (!comments) {
    throw new ApiErrors(404, "Comment is not created!");
  }
  console.log(comments);

  return res
    .status(200)
    .json(new ApiRespons(200, comments, "All comments fetched successfully"));
});

const addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const { videoId } = req.params;

  if (!content) {
    throw new ApiErrors(400, "Please provide something on the input");
  }

  const comment = await Comment.create({
    content,
    video: videoId,
    owner: req.user?._id,
  });

  if (!comment) {
    throw new ApiErrors(400, "Comment is not created!");
  }

  return res
    .status(201)
    .json(new ApiRespons(201, comment, "Comment create successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!content) {
    throw new ApiErrors(404, "Comment not found");
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    {
      $set: {
        content,
      },
    },
    { new: true }
  );

  if (!updatedComment) {
    throw new ApiErrors(404, "Comment not update");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, updatedComment, "Comment update successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!commentId) {
    throw new ApiErrors(404, "Comment id not found");
  }

  const deletedComment = await Comment.deleteOne({ _id: commentId });

  if (!deletedComment) {
    throw new ApiErrors(404, "Comment doesn't exist!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(200, deletedComment, "The comment delete successfully")
    );
});

export { getAllComments, addComment, deleteComment, updateComment };
