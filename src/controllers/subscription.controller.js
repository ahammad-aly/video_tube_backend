import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const userId = req.user?._id;
  // TODO: toggle subscription

  if (!channelId) {
    throw new ApiErrors(200, "Channel id not find!");
  }

  const isSubscribed = await Subscription.findOne({ subscriber: userId });
  let subscribed;
  if (isSubscribed) {
    // throw new ApiErrors(200, "Channel id not find!");
    await Subscription.deleteOne({ subscriber: userId });
  } else {
    subscribed = await Subscription.create({
      channel: channelId,
      subscriber: userId,
    });
  }

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        subscribed,
        !isSubscribed
          ? "subscribed successfully"
          : "Channel unsubscribed successfully"
      )
    );
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!channelId) {
    throw new ApiErrors(200, "Channel id not find!");
  }

  const subscriber = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscribers",
      },
    },
    {
      $unwind: "$subscribers",
    },
    {
      $sort: { createdAt: -1 },
    },

    {
      $project: {
        "subscriber._id": "$subscribers._id",
        "subscriber.email": "$subscribers.email",
        "subscriber.name": "$subscribers.userName",
        "subscriber.avatar": "$subscribers.avatar",
      },
    },
  ]);

  console.log(subscriber);

  return res
    .status(200)
    .json(new ApiRespons(200, subscriber, "subscriber fetched successfully"));
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!subscriberId) {
    throw new ApiErrors(200, "Channel id not find!");
  }

  const subscribedChannel = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(subscriberId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "subscribedChannel",
      },
    },
    {
      $unwind: "$subscribedChannel",
    },
    {
      $project: {
        subscriber: 1,
        "channel._id": "$subscribedChannel._id",
        "channel.avatar": "$subscribedChannel.avatar",
        "channel.name": "$subscribedChannel.userName",
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiRespons(
        200,
        subscribedChannel,
        "Subscribed channel fetched successfully"
      )
    );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
