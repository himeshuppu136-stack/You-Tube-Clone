import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { createTweet, deleteTweet, getUserTweets, updateTweet } from "../controllers/tweet.controller.js";

const router = Router();

router.route("/uploadTweet").post(verifyJWT,upload.none(),createTweet)
router.route("/:userId").get(verifyJWT,getUserTweets)
router.route("/:tweetId").patch(verifyJWT,upload.none(),updateTweet).delete(verifyJWT,deleteTweet)

export default router;