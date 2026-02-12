import mongoose, { isValidObjectId } from "mongoose"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"
import { apiError } from "../util/apiError.js"
import { apiResponse } from "../util/apiResponse.js"
import { asyncHandeler } from "../util/asyncHandeler.js"
import { uploadCloudinary } from "../util/cloudinary.js"

const getAllVideos = asyncHandeler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination
})

const publishAVideo = asyncHandeler(async (req, res) => {
    const { title, description } = req.body
    // TODO: get video, upload to cloudinary, create video
    const videoLocalPath = req.files?.video[0]?.path;
    const uploadedVideo = await uploadCloudinary(videoLocalPath);
    if (!uploadedVideo) throw new apiError(500, "Error in uplload video to cloudinary")
    const thumbnailLocalPath = req.files?.thumbnail[0]?.path;
    const uploadedThumbnail = await uploadCloudinary(thumbnailLocalPath)
    if (!uploadedThumbnail) throw new apiError(500, "Error in uplload thumbnail to cloudinary")
    const video = await Video.create({
        videoFile: uploadedVideo.url,
        thumbnail: uploadedThumbnail.url,
        title: title,
        description: description,
        duration: uploadedVideo.duration,
        owner: req.user?._id
    })
    res.status(200)
        .json(new apiResponse(200, video, "Video published"))
})

const getVideoById = asyncHandeler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id
    const video = await Video.findById(videoId)
    if (!video) throw new apiError(404, "Video not found")
    res.status(200).json(
        new apiResponse(200, video, "Video fetched")
    )
})

const updateVideo = asyncHandeler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail
    const { title, description } = req.body
    if (!title || !description) throw new apiError(400, "all fields required")
    const video = await Video.findById(videoId)
    if (!video) throw new apiError(404, "video not found")
    if (!video.owner.equals(req.user?._id)) throw new apiError("Not authorized to update")
    const thumbnailLocalPath = req.file?.path
    const uploadedThumbnail = await uploadCloudinary(thumbnailLocalPath)
    if (!uploadedThumbnail) throw new apiError(500, "Thumbnail not uploaed")
    const updatedVideo = await Video.findByIdAndUpdate(videoId, {
        $set: {
            title: title,
            description: description,
            thumbnail: uploadedThumbnail.url
        },
    }, {
        new: true
    })
    res.status(200).json(
        new apiResponse(200, updatedVideo, "video updated")
    )

})

const deleteVideo = asyncHandeler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
        const video = await Video.findById(videoId)
        if (!video) throw new apiError(404, "video not found")
        if (!video.owner.equals(req.user?._id)) throw new apiError("Not authorized to delete")
        const deletedVideo = await Video.findByIdAndDelete(videoId)
        res.status(200).json(new apiResponse(200, deletedVideo, "Video deleted"))
})

const togglePublishStatus = asyncHandeler(async (req, res) => {
    const { videoId } = req.params
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}