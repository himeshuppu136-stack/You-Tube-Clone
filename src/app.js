import express, { urlencoded } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app=express();
app.use(cors({
    origin: process.env.CORS_ORIGIN
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

import userRouter from "./routes/user.routes.js";
app.use("/user",userRouter);
import videoRouter from "./routes/video.routes.js"
app.use("/video",videoRouter);
import tweetRouter from "./routes/tweet.routes.js"
app.use("/tweet",tweetRouter);
import commentRouter from "./routes/comment.routes.js"
app.use("/comment",commentRouter);
import LikeRouter from "./routes/like.routes.js"
app.use("/like",LikeRouter)
import subscriptionRouter from "./routes/subscription.routes.js"
app.use("/subscribe",subscriptionRouter)
import playlistRouter from "./routes/playlists.routes.js"
app.use("/playlist",playlistRouter)

export {app};