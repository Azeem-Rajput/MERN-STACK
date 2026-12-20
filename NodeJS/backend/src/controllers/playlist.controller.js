import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {Video} from "../models/video.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body
    //TODO: create playlist
    if(!name || !description){
        throw new ApiError(400,"name and description are required ")
    }
    const owner=req.user._id
    const playlist=await Playlist.create({
        name:name,
        description:description,
        owner:owner,
        video:[]
    })

    return res
    .status(200)
    .json(new ApiResponse(200,playlist,"playlist created successfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    //TODO: get user playlists
    if (!userId) {
        throw new ApiError(400, "User ID not found.")
    }
    const playlist=await Playlist.find({owner:userId})
    return res
    .status(200)
    .json(new ApiResponse(200,playlist,"playlist fetched successfully"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"unauthorized object ID")
    }
    const playlist=await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200,playlist,"Playlist fetched successfully"))
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlist ID")
    }

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID")
    }
    const video=await Video.findById(videoId)
    if(!video){
        throw new ApiError(400,"video not found")
    }
    const playlist=await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }

     if (playlist.owner.toString() !== req.user._id) {
        throw new ApiError(403, "You are not authorized to modify this playlist.")
    }

    if(playlist.video.includes(videoId)){
        throw new ApiError(401,"video already exist in playlist")
    }
    const updatedPlaylist=await Playlist.findByIdAndUpdate(playlistId,
        {
            $addToSet:{
                video:videoId
            }
        },
        {new:true}
    )

        return res
        .status(200)
        .json(new ApiResponse(200, updatedPlaylist, "Video added to playlist"))
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist
     if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlist ID")
    }

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID")
    }
    const video=await Video.findById(videoId)
    if(!video){
        throw new ApiError(400,"video not found")
    }
    const playlist=await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }

     if (playlist.owner.toString() !== req.user._id) {
        throw new ApiError(403, "You are not authorized to modify this playlist.")
    }

    if(!(playlist.video.includes(videoId))){
        throw new ApiError(401,"video not exist in this playlist")
    }
    const updatedPlaylist=await Playlist.findByIdAndUpdate(playlistId,
        {
            $pull:{
                video:videoId
            }
        },
        {new:true}
    )

        return res
        .status(200)
        .json(new ApiResponse(200, updatedPlaylist, "Video removed from playlist"))
    

})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist
     if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlist ID")
    }
    const playlist=await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(400,"playlist not found")
    }

    const deletedPlaylist=await Playlist.findByIdAndDelete(playlistId)

     return res
        .status(200)
        .json(new ApiResponse(200, deletedPlaylist, "Playlist deleted successfully."))    

})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    //TODO: update playlist
     if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlist ID")
    }

    if (!name &&description) {
        throw new ApiError(400, "Name or Description is required")
    }

    const existingPlaylist = await Playlist.findById(playlistId)
    if (!existingPlaylist) {
        throw new ApiError(404, "Playlist not found")
    }
    if (existingPlaylist.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You don't have permission to update this playlist")
    }

    const playlist = await Playlist.findByIdAndUpdate(playlistId, 
        {
            $set: {
            name: name,
            description: description
        }
        },
        {
            new: true
        }
    )

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "Playlist updated successfully"))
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