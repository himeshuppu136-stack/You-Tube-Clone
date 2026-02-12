import mongoose, { isValidObjectId } from "mongoose"
import { User } from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import { asyncHandeler } from "../util/asyncHandeler.js"
import { apiResponse } from "../util/apiResponse.js"
import { match } from "assert"


const toggleSubscription = asyncHandeler(async (req, res) => {
    const { channelId } = req.params
    // TODO: toggle subscription
    const existingSubscriber = await Subscription.findOne({
        channel : channelId,
        subscriber : req.user._id
    })
    if(existingSubscriber){
        const unsubscribe = await Subscription.findByIdAndDelete(existingSubscriber._id)
        res.status(200).json(new apiResponse(200, unsubscribe, "Channel unsubscribed"))
        console.log("Error while unsubscribing", error)
    }
    else{
        const subcription = await Subscription.create({
            subscriber: req.user._id,
            channel: channelId
        })
        res.status(200).json(new apiResponse(200, subcription, "Channel subscribed"))
        console.log("Error while subscribing", error)
    }
})

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandeler(async (req, res) => {
    const { channelId } = req.params
        const subscribers = await Subscription.find({
            channel: channelId
        })
        res.status(200).json(new apiResponse(200, subscribers, "Subscribers fetched"))
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandeler(async (req, res) => {
    const { subscriberId } = req.params
        const channels = await Subscription.aggregate([
            {
                $match :{
                    subscriber: new mongoose.Types.ObjectId(subscriberId)
                }
            },
            {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "channelDetails",
                pipeline: [
                    {
                        $project: {
                            fullName: 1,
                            username: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        ])
    res.status(200).json(new apiResponse(200, channels, "channels fetched"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}