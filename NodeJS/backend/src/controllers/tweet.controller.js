import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const {content}=req.body
    if(!content?.trim()){
        throw new ApiError(400,"content not found")
    }
    
    const owner=req.user._id
    const tweet=await Tweet.create(
        {
            content:content,
            owner:owner
        }
    )

    return res
    .status(200)
    .json(new ApiResponse(200,tweet,"tweet created successfully"))
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const {userId}=req.params
    if(!userId){
        throw new ApiError(400,"user not found")
    }

    if(!isValidObjectId(userId)){
        throw new ApiError(400,"unauthorized user ID")
    }
    const tweet=await Tweet.find({owner:userId}).sort({createdAt:-1})
    
    return res
    .status(200)
    .json(new ApiResponse(200,"Tweet fetched successfully"))
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    const{tweetId}=req.params
    const{content}=req.params

    if(!content?.trim()){
        throw new ApiError(400,"content not found")
    }
    const tweet=await Tweet.findById(tweetId)
    if(!tweet){
        throw new ApiError(400,"tweet not found")
    }

    
    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(401, "Unauthorized access")
    }
    const updatedTweet=await Tweet.findByIdAndUpdate(tweetId,
        {
            $set:{
                content:content
            }
        },
        {new: true}
    )

      return res
        .status(200)
        .json(new ApiResponse(200, updatedTweet, "Tweet updated successfully."))
})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const{tweetId}=req.params
    
    const tweet=await Tweet.findById(tweetId)
    if(!tweet){
        throw new ApiError(400,"tweet not found")
    }

    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(401, "Unauthorized access")
    }
      const deletedTweet = await Tweet.findByIdAndDelete(tweetId)

    return res  
        .status(200)
        .json(200, deletedTweet, "Tweet deleted successfully.")
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}