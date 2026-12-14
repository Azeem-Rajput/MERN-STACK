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

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}