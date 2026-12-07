import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { updateAccountDetail } from "./user.controller.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination

    const pipeline=[]

    const matchStage={}

    if(query){
        matchStage.$or=[
            {title:{$regex:query,$options: "i"}},
            {description:{$regex:query,$options: "i"}}
        ]
    }

    if(userId){
        if(!isValidObjectId(userId)){
            throw new ApiError(400,"Invalid userID")
        }
        matchStage.owner=new mongoose.Types.ObjectId(userId)
    }

    matchStage.isPublished=true

    pipeline.push({$match:matchStage})

    if(sortBy){
        const sort={}
        sort[sortBy]=sortType==='asc'? 1:-1
        pipeline.push({$match: sort})
    }
    else{
        pipeline.push({$sort: {createdAt: -1}})
    }

    pipeline.push(
        {
            $lookup: {
                from:"users",
                localField:"owner",
                foreignField:"_id",
                as:"ownersDetails",
                pipeline:[
                    {
                        $project: {
                            username:1,
                            avatar:1
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$ownersDetail"
        }
    )


    const videoAggregate=await Video.aggregate(pipeline)

    const options={
        page:parseInt(page,10),
        limit:parseInt(limit,10)
    }

    const result=await Video.aggregatePaginate(videoAggregate,options)

    return res.status(200)
    .json(new ApiResponse(200,"Videos fetch successfully"))``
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

    const {title,description}=req.body

    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video Id")
    }

    const video=await Video.findById(videoId)

    if(!video){
        throw new ApiError(404,"video is not found")
    }

    if(video.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403,"unauthorized access")
    }

    updatedFields={}

    if(title) updatedFields.title=title
    if(description) updatedFields.description=description

    const updatedVideo=await Video.findByIdAndUpdate(videoId,
        {
            $set: updatedFields
        },
        {new:true}
    )

    return res.status(200)
    .json(new ApiResponse(200,updatedVideo,"video updated successfully"))

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video Id")
    }

    const video=await Video.findById(videoId)

    if(!video){
        throw new ApiError(404,"video not found")
    }

    if(video.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403,"Unauthorized access")
    }

    await cloudinary.uploader.destroy(video.videoFile, {
    resource_type: "video"
    });

    // Delete thumbnail from Cloudinary
    await cloudinary.uploader.destroy(video.thumbnail);

    await Video.findByIdAndDelete(videoId);

     return res.status(200)
    .json(new ApiResponse (200,{},"Video deleted successfully"))

})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!isValidObjectId(videoId)) {
            throw new ApiError(400, "Invalid video ID")
        }
    
    
    
    const video = await Video.findById(videoId)

    if(!video) {
        throw new ApiError(404, "Video Not Found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorized access")
    }

    video.isPublished = !video.isPublished
    await video.save()

    return res
        .status(200)
        .json(
            new ApiResponse(
                200, 
                video,
                `Video ${video.isPublished ? "Published" : "Unpublished"} Successfully`
            )
        )

})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}