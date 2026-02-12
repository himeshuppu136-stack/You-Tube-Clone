import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteVideo, getVideoById, publishAVideo, updateVideo } from "../controllers/video.controller.js";

const router = Router();

router.route("/uploadVideo").post(verifyJWT,upload.fields([
    {name : "video", maxCount : 1},
    {name : "thumbnail", maxCount : 1}
]),publishAVideo)
router.route("/:videoId").get(verifyJWT,getVideoById).patch(verifyJWT,upload.single("thumbnail"),updateVideo).delete(verifyJWT,deleteVideo)

export default router