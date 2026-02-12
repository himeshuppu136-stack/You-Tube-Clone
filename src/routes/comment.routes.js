import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { addComment, deleteComment, updateComment } from "../controllers/comment.controller.js";

const router = Router()

router.route("/:videoId").post(verifyJWT,upload.none(),addComment)
router.route("/:commentId").patch(verifyJWT,upload.none(),updateComment).delete(verifyJWT,deleteComment)

export default router