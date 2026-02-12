import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {apiError} from "../util/apiError.js"
import {apiResponse} from "../util/apiResponse.js"
import {asyncHandeler} from "../util/asyncHandeler.js"
import { Video } from "../models/video.model.js"

const getVideoComments = asyncHandeler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

})

const addComment = asyncHandeler(async (req, res) => {
    // TODO: add a comment to a video
    const {content} =req.body;
    const {videoId} = req.params
    if(!content) throw new apiError(400,"Add a comment")
    if(!req.user?._id) throw new apiError(500,"Unable too fetch User")
    const comment = await Comment.create({
        content : content,
        video : videoId,
        owner : req.user._id
    })
    return res.status(200)
    .json(
        new apiResponse(200,comment,"comment added")
    )
})

const updateComment = asyncHandeler(async (req, res) => {
    const {content} = req.body
    const {commentId} = req.params
    if(!content) throw new apiError(400,"add a comment to Update")
    if(!req.user?._id) throw new apiError(500,"Unable too fetch User")
    const updatedComment = await Comment.findById(commentId)
    if (!updatedComment) throw new apiError(404, "Comment not found")
    updatedComment.content = content;
    updatedComment.save({validateBeforesave : false})
    res.status(200)
    .json(
        new apiResponse(200,updatedComment,"Comment updated succesefully")
    )
})

const deleteComment = asyncHandeler(async (req, res) => {
    // TODO: delete a comment
    const {commentId} = req.params
    const comment = await Comment.findById(commentId)
    const video = await Video.findById(comment.video)
    if(!commentId) throw new apiError(404,"comment to be deleted not found")
    if(!(comment.owner.equals(req.user._id) || video.owner.equals(req.user._id))) throw new apiError(401,"no access to delete comment");
    const deletedComment = await Comment.findByIdAndDelete(commentId);
    res.status(200)
    .json(
        new apiResponse(200,deletedComment,"Comment deleted succesefully")
    )
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }