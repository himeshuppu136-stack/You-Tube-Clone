import { registerUser,loginUser,logoutUser,refreshAccessTokens, changePassword, getUser, updateUserDetails, updateAvatar, updateCoverImage, getWatchHistory, getChannelProfile } from "../controllers/user.controller.js";
import { Router } from "express";
import {upload} from "../middlewares/multer.middleware.js"
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router=Router();

router.route("/register").post(upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
  ]),registerUser);
router.route("/login").post(upload.none(),loginUser)

//secued routes

router.route("/logout").post(verifyJWT,logoutUser)
router.route("/refresh-token").post(refreshAccessTokens)
router.route("/change-password").patch(verifyJWT,upload.none(),changePassword)
router.route("/currentUser").get(verifyJWT,getUser)
router.route("/update-details").patch(verifyJWT,upload.none(),updateUserDetails)
router.route("/avatarUpdate").patch(verifyJWT,upload.single("avatar"),updateAvatar)
router.route("/coverimageUpdate").patch(verifyJWT,upload.single("coverImage"),updateCoverImage)
router.route("/history").get(verifyJWT,getWatchHistory)
router.route("/c/:username").get(verifyJWT,getChannelProfile)


export default router;