import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiRespons } from "../utils/apiRespons.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { Playlist } from "../models/playlist.model.js";
import mongoose from "mongoose";

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  //TODO: create playlist

  if (!(name && description)) {
    throw new ApiErrors(400, "Name and description are required!");
  }

  const playlist = await Playlist.create({
    name,
    description,
    owner: req.user?._id,
  });

  if (!playlist) {
    throw new ApiErrors(400, "Playlist is not create");
  }

  const createdPlayList = await Playlist.findById(playlist._id);

  return res
    .status(200)
    .json(
      new ApiRespons(201, createdPlayList, "Playlist created successfully")
    );
});

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  //TODO: get user playlists

  if (!userId) {
    throw new ApiErrors(400, "User id not founded from get playlist!");
  }

  // const userPlaylists = await Playlist.find({ owner: userId }); this is alternative approch.

  const aggregatePlaylists = await Playlist.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: "$user",
    },
    {
      $project: {
        name: 1,
        description: 1,
        videos: 1,
        userId: "$user._id",
        userName: "$user.userName",
      },
    },
  ]);

  if (!aggregatePlaylists) {
    throw new ApiErrors(400, "Playlist is not exist!");
  }

  // console.log("user playlists in the getPlaylists function: ", userPlaylists);
  return res
    .status(200)
    .json(
      new ApiRespons(200, aggregatePlaylists, "User playlist get successfully")
    );
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  //TODO: get playlist by id

  if (!playlistId) {
    throw new ApiErrors(400, "Playlist id is not find");
  }

  const playlist = await Playlist.findById(playlistId);
  console.log(playlist);

  if (!playlist) {
    throw new ApiErrors(400, "Playlist doesn't exist!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, playlist, "Playlist fetched successfully"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!videoId || !playlistId) {
    throw new ApiErrors(400, "Video and playlist id not find!");
  }

  const addVideoToPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $addToSet: {
        videos: videoId,
      },
    },
    {
      new: true,
    }
  );

  if (!addVideoToPlaylist) {
    throw new ApiErrors(400, "doesn't add video in playlist!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        addVideoToPlaylist,
        "Added video to playlist successfully"
      )
    );
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  // TODO: remove video from playlist

  if (!videoId) {
    throw new ApiErrors(400, "Video id not find!");
  }

  const deleteVideoFromPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $pull: { videos: videoId },
    },
    { new: true }
  );

  if (!deleteVideoFromPlaylist) {
    throw new ApiErrors(400, "Video is not deleted!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(200, deleteVideoFromPlaylist, "Video deleted successfully")
    );
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  // TODO: delete playlist

  if (!playlistId) {
    throw new ApiErrors(400, "playlist id not find!");
  }

  const deletePlaylist = await Playlist.deleteOne({ _id: playlistId });

  if (!deletePlaylist) {
    throw new ApiErrors(400, "Playlist is not delete!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, deletePlaylist, "Delete playlist successfully"));
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;
  //TODO: update playlist

  if (!(name || description)) {
    throw new ApiErrors(400, "name and description is required!");
  }

  const updatedPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $set: {
        name,
        description,
      },
    },
    { new: true }
  );

  if (!updatedPlaylist) {
    throw new ApiErrors(400, "Update field successfully");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, updatedPlaylist, "Playlist update successfully"));
});

export {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
