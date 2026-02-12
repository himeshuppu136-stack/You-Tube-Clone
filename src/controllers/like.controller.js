import mongoose, { isValidObjectId } from "mongoose"
import { Like } from "../models/like.model.js"
import { apiError } from "../util/apiError.js"
import { apiResponse } from "../util/apiResponse.js"
import { asyncHandeler } from "../util/asyncHandeler.js"

const toggleVideoLike = asyncHandeler(async (req, res) => {
    const { videoId } = req.params
    //TODO: toggle like on video
    if (!req.user?._id) throw new apiError(500, "User not fetched")
    const existingLike = await Like.findOne({
        video: videoId,
        owner: req.user._id
    })
    if (existingLike) {
        const deleteLike = await Like.findByIdAndDelete(existingLike._id)
    }
    else {
        const like = Like.create({
            video: videoId,
            owner: req.user._id
        })
    }
    return res.status(200)
        .json(
            new apiResponse(200, {}, "Video liked")
        )
})

const toggleCommentLike = asyncHandeler(async (req, res) => {
    const { commentId } = req.params
    //TODO: toggle like on comment
    if (!req.user?._id) throw new apiError(500, "User not fetched")
    const existingComment = await Like.findOne({
        comment: commentId,
        owner : req.user._id
    })
    if (existingComment) {
        const deleteLike = Like.findByIdAndDelete(existingComment._id)
    }
    else {
        const comment = Like.create({
            comment: commentId,
            owner: req.user._id
        })
    }
    return res.status(200)
        .json(
            new apiResponse(200, {}, "Comment liked")
        )
})

const toggleTweetLike = asyncHandeler(async (req, res) => {
    const { tweetId } = req.params
    //TODO: toggle like on tweet
    if (!req.user?._id) throw new apiError(500, "User not fetched")
    const existingLike = await Like.findOne({
        tweet: tweetId,
        owner: req.user._id
    })
    if (existingLike) {
        const deleteTweet = await Like.findByIdAndDelete(existingLike._id)
    }
    else {
        const twwet = Like.create({
            tweet: tweetId,
            owner: req.user._id
        })
    }
    return res.status(200)
        .json(
            new apiResponse(200, {}, "Tweet liked")
        )
}
)

const getLikedVideos = asyncHandeler(async (req, res) => {
    //TODO: get all liked videos
    const user = req.user?._id
    if (!user) throw new apiError(500, "User not fetched")
    const likes = await Like.find({
        owner : req.user._id
    })
     return res
        .status(200)
        .json(new apiResponse(
            200,
            likes,
            'Liked videos fetched successfully'
        ))
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}