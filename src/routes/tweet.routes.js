import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  addUserTweet,
  deleteUserTweet,
  userTweets,
  usersTweets,
  updateUserTweet,
} from "../controllers/tweet.controller.js";

const router = Router();
router.use(verifyJWT);

router.route("/add-tweet").post(addUserTweet);
router.route("/all-tweets").get(usersTweets);
router.route("/user-tweets").get(userTweets);
router.route("/:tweetId").patch(updateUserTweet).delete(deleteUserTweet);

export default router;
