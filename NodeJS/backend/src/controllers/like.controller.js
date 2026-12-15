import mongoose, { isValidObjectId } from "mongoose"
import { Like } from "../models/like.model.js"
import { Video } from "../models/video.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { Comment } from "../models/comment.model.js"
import { Tweet } from "../models/tweet.model.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    //TODO: toggle like on video

    if(!isValidObjectId){
        throw new ApiError(400,"Invalid video ID")
    }
    const likedBy=req.user._id
    const video= await Video.findById(videoId)

    if(!video){
        throw new ApiError(404,"video not found")
    }

    const existingLike=await Like.findOne({likedBy,video:videoId})

    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)
        return res.status(200)
            .json(new ApiResponse(200,{},"Liked deleted successfully"))
        
    }else{
        const newLike= await Like.create({likedBy, video:videoId})
        return res
        .status(200)
        .json(new ApiResponse(200,newLike,"video liked "))
    }
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment

    if(!isValidObjectId(commentId)){
        throw new ApiError(400,"Undefined comment ID")
    }

    const comment=await Comment.findById(commentId)
    if(!comment){
        throw new ApiError(404,"comment iss not present")
    }

    const likedBy=req.user._id
    const existingLike=await Comment.findOne({likedBy,comment:commentId})
    if(existingLike){
        await Comment.findByIdAndDelete(existingLike._id)
        return res.
        status(200).
        json(new ApiResponse(200,{},"comment removed successfully"))
    }else{
        const newLike= await Comment.create({likedBy, comment:commentId})
        return res
        .status(200)
        .json(new ApiResponse(200,newLike,"comment liked "))
    }


})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
     if(!isValidObjectId(tweetId)){
        throw new ApiError(400,"Undefined tweet ID")
    }

    const tweet=await Tweet.findById(tweetId)
    if(!tweet){
        throw new ApiError(404,"tweet is not present")
    }

    const likedBy=req.user._id
    const existingLike=await tweet.findOne({likedBy,tweet:tweetId})
    if(existingLike){
        await tweet.findByIdAndDelete(existingLike._id)
        return res.
        status(200).
        json(new ApiResponse(200,{},"tweet removed successfully"))
    }else{
        const newLike= await tweet.create({likedBy, tweet:tweetId})
        return res
        .status(200)
        .json(new ApiResponse(200,newLike,"tweet liked "))
    }

}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
    const userId=req.user._id

    const likedVideos=await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(userId),
                video: {$exist:true,$nu: null}
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as:"video"
            }
        },
        {
            $unwind: "$video"
        }
    ])
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}