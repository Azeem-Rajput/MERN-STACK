import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get video, upload to cloudinary, create video

    if([title,description].some((field)=> !field || field?.trim() ===  "" )){
        throw new ApiError(400,"All fields required")
    }

    const videoLocalPath = req.files?.videoFile?.[0]?.path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if(!videoLocalPath){
        throw new ApiError("400,video file is missing")
    }

    if(!thumbnailLocalPath){
        throw new ApiError("400,thumbnail file is missing")
    }

    const video=await uploadOnCloudinary(videoLocalPath)
    const thumbnail=await uploadOnCloudinary(thumbnailLocalPath)

    if(!video){
        throw new ApiError("400,video file is not uploading")
    }

    if(!thumbnail){
        throw new ApiError("400,thumbnail file is not uploading")
    }

    const owner= req.user._id

    const vvideo= await Video.create({
        title,
        description,
        video:video.url,
        thumbnail:thumbnail.url,
        userIs:owner
    })

    return res.status(201).json(
        new ApiResponse(200,vvideo,"video published successfully")
    )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id

    if(videoId){
        if(!isValidObjectId(videoId)){
            throw new ApiError("invalid video ID")
        }
        matchstage.owner=new mongoose.Types.ObjectId(userId)
    }

    const video= await Video.findById(videoId).populate(
        "owner",
        "username avatar fullname"
    )

    await Video.findByIdAndUpdate(videoId,
        {
            $inc:{views:1}
        }
    )

    if(req.user?._id){
        await Video.findByIdAndUpdate(userId,{
            $addToSet: {watchHistory: videoId}
        })
    }

      return res
        .status(200)
        .json(new ApiResponse(200, video, "Video fetched Successfully"))
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
})

const togglePublishStatus = asyncHandler(async (req, res) => {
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