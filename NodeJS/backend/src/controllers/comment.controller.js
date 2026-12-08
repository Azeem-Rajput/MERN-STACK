import mongoose, { isValidObjectId } from "mongoose";
import {Video} from "../models/video.model.js"
import {Comment} from "../models/comment.models"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video ID")
    }

    const comment=await Comment.find({video:videoId}).sort({createdAt:-1})
    return res.status(200)
    .json(new ApiResponse(200,comment,"Comment fetch successfully"))

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    const {videoId} = req.params
    const {content} = req.body

    if(!content || content.trim()=== ""){
        throw new ApiError(400,"content for comment is necessary")
    }

    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video ID")
    }

    const video= await Video.findById(videoId)

    if(!video){
        throw new ApiError(400,"Video not found")
    }

    const comment= await Comment.create({
        content,
        video: videoId,
        owner: req.user._id
    })

    if(!comment){
        throw new ApiError(400,"Failed to add comment")
    }

    return res.status(200)
    .json(new ApiResponse(200,"Comment added successfully"))
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
    const {commentId} = req.params
    const {content} = req.body


    if(!isValidObjectId(commentId)){
        throw new ApiError(400,"Invalid comment ID")
    }
    const comment=await Comment.findById(commentId)

    if(!comment){   
        throw new ApiError(400,"comment not found")
    }

    if(!content || content.trim()=== ""){
        throw new ApiError(400,"content for comment is necessary")
    }

    if(comment.owner.toString() != req.user._id.toString()){
        throw new ApiError(403,"only authorize person update comment")
    }

    const updateComment=await Comment.findByIdAndUpdate(
        commentId,
        {
            $set: {content}
        },
        {new:true}
    )

    return res.status(200)
    .json(new ApiResponse(200,"comment update successfully"))

})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const {commentId} = req.params

    if(!isValidObjectId(commentId)){
            throw new ApiError(400,"Invalid comment Id")
        }
    
        const comment=await Comment.findById(commentId)
    
        if(!comment){
            throw new ApiError(404,"comment not found")
        }
    
        if(comment.owner.toString() !== req.user._id.toString()){
            throw new ApiError(403,"Unauthorized access")
        }
    
        await Comment.findByIdAndDelete(commentId);
    
         return res.status(200)
        .json(new ApiResponse (200,{},"Comment deleted successfully"))
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }