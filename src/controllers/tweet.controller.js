import mongoose, { isValidObjectId } from "mongoose"
import { Tweet } from "../models/tweet.model.js"
import { User } from "../models/user.model.js"
import { apiError } from "../util/apiError.js"
import { apiResponse } from "../util/apiResponse.js"
import { asyncHandeler } from "../util/asyncHandeler.js"

const createTweet = asyncHandeler(async (req, res) => {
    //TODO: create tweet
    const { content } = req.body
    if (!content) throw new apiError(400, "no tweet written")
    if (!req.user?._id) throw new apiError(500, "Unable to fetch user")
    const tweet = await Tweet.create({
        content: content,
        owner: req.user._id
    })
    res.status(200)
        .json(
            new apiResponse(
                200,
                tweet,
                "tweet is made"
            ))
})

const getUserTweets = asyncHandeler(async (req, res) => {
    // TODO: get user tweets
    const { userId } = req.params
    const user = await User.findById(userId)
    if (!user) throw new apiError(404, "unable to find user")
    const tweets = await Tweet.find({
        owner: req.user._id
    })
    res.status(200)
        .json(
            new apiResponse(
                200,
                tweets,
                "tweets fetched"
            ))

})

const updateTweet = asyncHandeler(async (req, res) => {
    //TODO: update tweet
    const { tweetId } = req.params
    const { content } = req.body
    if (!content) throw new apiError(400, "content required")
    const tweet = await Tweet.findById(tweetId);
    if (!tweet) throw new apiError(404, "Unable to find tweet")
    if (!req.user?._id) throw new apiError(500, "Unable to fetch user")
    if (!tweet.owner.equals(req.user?._id)) throw new apiError(400, "Unauthorized access to update tweet")
    const updatedTweet = await Tweet.findByIdAndUpdate(tweetId, {
        $set: {
            content: content
        }
    },
        {
            new: true
        })
    res.status(200)
        .json(
            new apiResponse(200, updatedTweet, "Tweet updated")
        )
})

const deleteTweet = asyncHandeler(async (req, res) => {
    //TODO: delete tweet
    const { tweetId } = req.params
    const tweet = await Tweet.findById(tweetId)
    if (!tweet) throw new apiError(400, "Tweet not found")
    if (!req.user?._id) throw new apiError(500, "Unable to fetch user")
    if (!tweet.owner.equals(req.user._id)) throw new apiError(400, "Unauthorized access to delete tweet")
    const deletedTweet = await Tweet.findByIdAndDelete(tweetId);
    res.status(200)
        .json(
            new apiResponse(200, deletedTweet, "Tweet deleted")
        )
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}