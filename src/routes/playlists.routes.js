import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { addVideoToPlaylist, createPlaylist, deletePlaylist, getPlaylistById, getUserPlaylists, removeVideoFromPlaylist, updatePlaylist } from "../controllers/playlists.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();
router.route("/create").post(verifyJWT,upload.none(),createPlaylist);
router.route("/u/:userId").get(verifyJWT,getUserPlaylists);
router.route("/:playlistId").get(verifyJWT,getPlaylistById).delete(verifyJWT,deletePlaylist).patch(verifyJWT,upload.none(),updatePlaylist); 
router.route("/add/:videoId/:playlistId").patch(verifyJWT,addVideoToPlaylist); 
router.route("/remove/:videoId/:playlistId").patch(verifyJWT,removeVideoFromPlaylist);

export default router;