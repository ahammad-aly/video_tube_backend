import { Router } from "express";
import {
  register,
  logOutUser,
  loginUser,
  generateRefreshToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDeteils,
  updateAvatar,
  updatedCoverImage,
  getUserChannel,
  getWatchHistry,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  register
);

router.route("/logIn").post(loginUser);

router.route("/logOut").post(verifyJWT, logOutUser);

router.route("/refresh-token").post(generateRefreshToken);

router.route("/password-change").post(verifyJWT, changeCurrentPassword);

router.route("/current-user").get(verifyJWT, getCurrentUser);

router.route("/update-account").patch(verifyJWT, updateAccountDeteils);

router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateAvatar);

router
  .route("/update-coverImage")
  .patch(verifyJWT, upload.single("coverImage"), updatedCoverImage);

router.route("/c/:username").get(verifyJWT, getUserChannel);

router.route("/watch-history").get(verifyJWT, getWatchHistry);

export default router;
