// complete and test is successfully

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { User } from "../models/user.model.js";
import { deleteFile, filesOnUpload } from "../utils/cloudinary.js";
import { ApiRespons } from "../utils/apiRespons.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiErrors(
      500,
      "Something went wrong while generate refrhesh and access token"
    );
  }
};

const register = asyncHandler(async (req, res) => {
  // get user details from frontend
  // validation - not empty
  // check if user already exists: username, email
  // check for images, check for avatar
  // upload them to cloudinary, avatar, coverImage
  // create user object - create entry in db
  // remove password and refresh token field from response
  // check for user creation
  // return res

  const { userName, email, fullName, password } = req.body;
  // console.log("email: ", email);

  if (
    [userName, email, password, fullName].some(
      (fields) => fields?.trim() === ""
    )
  ) {
    throw new ApiErrors(400, "All fields are required");
  }

  const existingUser = await User.findOne({
    $or: [{ userName }, { email }],
  });

  if (existingUser) {
    throw new ApiErrors(409, "User with username or email already exists");
  }

  const avatarLocalpath = req.files?.avatar[0]?.path;

  let coverImageLocalpath;
  if (
    req.files &&
    Array.isArray(req.files.coverImage) &&
    req.files.coverImage.length > 0
  ) {
    coverImageLocalpath = req.files.coverImage[0].path;
  }

  if (!avatarLocalpath) {
    throw new ApiErrors(400, "avatar is required");
  }

  const avatar = await filesOnUpload(avatarLocalpath);
  const coverImage = await filesOnUpload(coverImageLocalpath);
  // console.log("avatar deteils: ", avatar);

  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    email,
    password,
    userName: userName.toLowerCase(),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiErrors(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiRespons(200, createdUser, "User registered successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  // req body -> data
  // username or email are they emety
  //find the user exist or not
  //password check correct
  //access and referesh token
  //send them cookie

  const { userName, email, password } = req.body;
  console.log("email is here", email);

  if (!email && !userName) {
    throw new ApiErrors(400, "username or email is required");
  }

  const user = await User.findOne({
    $or: [{ userName }, { email }],
  });
  // console.log("user from loginUser: ", user);

  if (!user) {
    throw new ApiErrors(401, "user does't exist");
  }

  const correctPS = await user.isPasswordCurrect(password);

  if (!correctPS) {
    throw new ApiErrors(401, "Invalid user credentail");
  }

  const { refreshToken, accessToken } = await generateAccessAndRefreshToken(
    user._id
  );
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  // console.log("login here: ", loggedInUser);

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiRespons(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User login successfully"
      )
    );
});

const logOutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1, // this removes the field from document
      },
    },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiRespons(200, {}, "User logged out successfully"));
});

const generateRefreshToken = asyncHandler(async (req, res) => {
  const findRefereshToken = req.cookies?.refreshToken || req.body.refreshToken;

  if (!findRefereshToken) {
    throw new ApiErrors(400, "Invalide refresh token");
  }

  const decodedToken = jwt.verify(
    findRefereshToken,
    process.env.REFRESH_TOKEN_SECRET
  );

  if (!decodedToken) {
    throw new ApiErrors(400, "refresh token not verify");
  }

  const user = await User.findById(decodedToken?._id);

  if (!user) {
    throw new ApiErrors(400, "invalide refresh token");
  }

  if (findRefereshToken !== user?.refreshToken) {
    throw new ApiErrors(400, "refresh token not matched");
  }

  const { newRefreshToken, accessToken } = await generateAccessAndRefreshToken(
    user._id
  );
  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("refreshToken", newRefreshToken, options)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiRespons(
        200,
        { accessToken, refreshToken: newRefreshToken },
        "access token refreshed"
      )
    );
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiErrors(400, "All password field is required");
  }

  const user = await User.findById(req.user?._id);

  const oldPasswordCurrect = await user.isPasswordCurrect(oldPassword);
  if (!oldPasswordCurrect) {
    throw new ApiErrors(400, "old password is not currect!");
  }

  user.save({ validateBeforeSave: false });

  user.password = newPassword;

  return res
    .status(200)
    .json(new ApiRespons(200, {}, "password changed successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiRespons(200, req.user, "ger current user fatched successfully")
    );
});

const updateAccountDeteils = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;

  if (!(fullName || email)) {
    throw new ApiErrors(400, "All fieds are required!");
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        fullName,
        email,
      },
    },
    { new: true }
  ).select("-password");

  if (!user) {
    throw new ApiErrors(400, "Account details are not updated!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, user, "Account details updated successfully"));
});

// update and delete both successfully from the cloudinary. ↓
const updateAvatar = asyncHandler(async (req, res, next) => {
  const userId = req.user?._id;
  const addUserAvatar = req.file?.path;

  if (!addUserAvatar) {
    throw new ApiErrors(400, "Avatar is required!");
  }

  const uploadedAvatar = await filesOnUpload(addUserAvatar);

  if (!uploadedAvatar.url) {
    throw new ApiErrors(400, "uploaded url not find!");
  }

  // TODO: deleted operation start here.

  if (!userId) {
    throw new ApiErrors(400, "user id not find!");
  }

  const user = await User.findById(userId);

  const fileDetails = await cloudinary.api
    .resources()
    .then((resource) =>
      resource.resources.filter((fileDetail) => fileDetail.url === user.avatar)
    );
  console.log(
    "cloudinary uploaded file details from cloudinary: ",
    fileDetails
  );

  if (fileDetails) {
    const deleted = await deleteFile(fileDetails[0].public_id);
    // console.log("cloudinary deleted fileDetails from cloudinary: ", deleted);
  }

  // delete operation end here.

  const updatedAvatarser = await User.updateOne({
    avatar: uploadedAvatar.url,
  }).select("-password");

  if (!updatedAvatarser) {
    throw new ApiErrors(400, "Avatar is not udated!");
  }

  return res
    .status(200)
    .json(new ApiRespons(200, updatedAvatarser, "Avatar updated successfully"));
});

// update and delete both successfully from the cloudinary. ↓
const updatedCoverImage = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const addCoverImage = req.file?.path;

  if (!addCoverImage) {
    throw new ApiErrors(400, "Cover image is required!");
  }

  if (!userId) {
    throw new ApiErrors(400, "user id not find!");
  }

  const uploadedCoverImage = await filesOnUpload(addCoverImage);

  if (!uploadedCoverImage.url) {
    throw new ApiErrors(400, "uploaded url not find!");
  }

  // delete operation added here.

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiErrors(400, "user user not find!");
  }

  const fileDetails = await cloudinary.api
    .resources()
    .then((resource) =>
      resource.resources.filter(
        (fileDetail) => fileDetail.url === user.coverImage
      )
    );

  if (fileDetails) {
    await deleteFile(fileDetails[0].public_id);
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        coverImage: uploadedCoverImage.url,
      },
    },
    { new: true }
  ).select("-password");

  return res
    .status(200)
    .json(new ApiRespons(200, updatedUser, "Avatar updated successfully"));
});

const getUserChannel = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username?.trim()) {
    throw new ApiErrors(400, "Channel does't exist!");
  }

  const channel = await User.aggregate([
    {
      $match: {
        userNmae: username?.toLowerCase(), // foult
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        countSubscribers: {
          $size: "$subscribers",
        },
        channelSubscribedToCount: {
          $size: "$subscribedTo",
        },
        isSubscribed: {
          $cond: {
            if: { $in: [req.user?._id, "$subscribers.subscriber"] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        fullName: 1,
        userName: 1,
        avatar: 1,
        coverImage: 1,
        countSubscribers: 1,
        channelSubscribedToCount: 1,
        isSubscribed: 1,
      },
    },
  ]);

  console.log("user channel details is here: ", channel);

  if (!channel?.length) {
    throw new ApiErrors(400, "Channel length doesn't exist!");
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        channel[0].subscribers,
        "Channel fetched successfully"
      )
    );
});

const getWatchHistry = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user?._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullName: 1,
                    userName: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);

  console.log("user watch history here: ", user);

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        user[0].watchHistory,
        "user watch history fetched successfully"
      )
    );
});

export {
  register,
  loginUser,
  logOutUser,
  generateRefreshToken,
  updatedCoverImage,
  updateAvatar,
  updateAccountDeteils,
  getCurrentUser,
  changeCurrentPassword,
  getUserChannel,
  getWatchHistry,
};
//http://res.cloudinary.com/dyo4pd7a8/image/upload/v1743515122/xt6cvycvktl1gc70abuj.jpg
