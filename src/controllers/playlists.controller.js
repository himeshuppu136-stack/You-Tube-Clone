import mongoose from "mongoose"
import { Playlist } from "../models/playlist.model.js"
import { asyncHandeler } from "../util/asyncHandeler.js"
import { apiError } from "../util/apiError.js"
import { apiResponse } from "../util/apiResponse.js"


const createPlaylist = asyncHandeler(async (req, res) => {
    //TODO: create playlist
    const { name, description } = req.body
        const playlist = await Playlist.create({
            name: name,
            description: description,
            owner: req.user._id
        })
        res.status(200)
            .json(
                new apiResponse(200, playlist, "Playlist created")
            )
})

const getUserPlaylists = asyncHandeler(async (req, res) => {
    //TODO: get user playlists
    const { userId } = req.params
        const userPlaylists = await Playlist.find({
            owner: userId
        })
        res.status(200)
            .json(
                new apiResponse(200, userPlaylists, "User playlists fetched")
            )
})

const getPlaylistById = asyncHandeler(async (req, res) => {
    const { playlistId } = req.params
    //TODO: get playlist by id
    const playlist = await Playlist.findById(playlistId)
    if (!playlist) throw new apiError(400, "No Playlist found ")
    res.status(200).json(new apiResponse(200, playlist, "Playlist found"))
})

const addVideoToPlaylist = asyncHandeler(async (req, res) => {
    const { playlistId, videoId } = req.params
    const playlist = await Playlist.findById(playlistId)
    if (!playlist) throw apiError(400, "No Playlist found")
    if (!playlist.owner.equals(req.user._id)) throw new apiError(400, "Unauthorized access too add")
    playlist.videos.push(videoId)
    await playlist.save({ validateBeforeSave: false })
    res.status(200)
        .json(new apiResponse(200, playlist, "video added"))
})

const removeVideoFromPlaylist = asyncHandeler(async (req, res) => {
    const { playlistId, videoId } = req.params
    // TODO: remove video from playlist
        const playlist = await Playlist.findByIdAndUpdate(playlistId,
            {
                $pull: {
                    videos: videoId
                },
            },
            {
                new: true
            }
        )
        res.status(200)
        .json(new apiResponse(200,playlist,"Video removed playlist"))
})

const deletePlaylist = asyncHandeler(async (req, res) => {
    const { playlistId } = req.params
    // TODO: delete playlist
        const playlist = await Playlist.findById(playlistId)
        if(!playlist.owner.equals(req.user._id)) throw new apiError(400,"Unauthorized to delete video")
        const deltedPlaylist = await Playlist.findByIdAndDelete(playlistId)
        res.status(200)
        .json(new apiResponse(200,deletePlaylist,"Playlist Deleted"))
})

const updatePlaylist = asyncHandeler(async (req, res) => {
    const { playlistId } = req.params
    const { name, description } = req.body
    //TODO: update playlist
        const updatedPlaylists = await Playlist.findByIdAndUpdate(playlistId,
            {
                $set : {
                    name : name,
                    description : description
                }
            },
            {
                new : true
            }
        )
        res.status(200)
        .json( new apiResponse(200,updatedPlaylists,"Playlist updated") )
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}