import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true,
    },
    videos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "videos"
    }],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required : true
    }
},
    {
        timestamps: true
    }
)

export const Playlist = mongoose.model("playlist", playlistSchema)