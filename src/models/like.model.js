import mongoose from "mongoose";

const likeSchema = mongoose.Schema({
    video : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "videos"
    },
    comment : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "comments"
    },
    tweet : {
        type : mongoose.Types.ObjectId,
        ref : "tweets"
    },
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users"
    }
})

export const Like = mongoose.model("likes",likeSchema)