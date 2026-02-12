import mongoose, { Schema } from "mongoose";

const SubscriptionSchema = mongoose.Schema({
    subscriber : {
        type : Schema.Types.ObjectId,
        ref : "User",
        index : true
    } // one who is subscribing
    ,
    channel : {
        type : Schema.Types.ObjectId,
        ref : "User",
        index : true
    }  // one to whom 'subscriber' is subscribing
},{timestamps : true});

export const Subscription = mongoose.model("subscription", SubscriptionSchema)