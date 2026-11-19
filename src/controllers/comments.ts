import type { RequestHandler, Request, Response, NextFunction } from "express";
import { body, matchedData, param, query, validationResult, CustomValidator } from "express-validator";
import CommentModel from "../models/comments";
import PostModel from "../models/posts";
import { Comment, Post } from "@/generated/prisma/client";

const handleValidation: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.error(errors.array());
    res.status(400).json({ 
      success: false, 
      msg: errors.array().map((err) => err.msg)
    });
    return;
  }
  next();
};

const checkCommentExist = [
  param("id").isUUID().withMessage("Invalid id format for requested comment"),
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = matchedData(req);
    const comment = await CommentModel.getCommentById(id);
    if (!(id && comment)) {
      return res.status(404).json({ success: false, msg: "Comment does not exist" });
    }
    res.locals.currComment = comment as Comment;
    next()
  }
]

const checkPostExists: RequestHandler[] = [
  param("id").isUUID().withMessage("Invalid id format for requested post"),
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = matchedData(req);
    const post = await PostModel.getPostById(id);
    if (!(id && post?.status == "Published")) {
      return res.status(404).json({ success: false, msg: "Post does not exist" });
    }
    res.locals.currPost = post as Post
    next()
  }
]

const addNewCommentPost: RequestHandler[] = [
  body("comment").exists().withMessage("Absence of Comment Attribute in request body").trim(),
  ...checkPostExists,
  async (req: Request, res: Response) => {
    const postId = res.locals.currPost?.id;
    const senderId = req.user?.id;
    if (!(postId && senderId)) {
      return res.status(400).json({ success: false, msg: "Missing post id or sender id" })
    }
    const { comment } = matchedData(req);
    const newComment = await CommentModel.createComment(postId, senderId, comment);
    return res.json({ success: true, msg: newComment });
  }
]

const editCommentPost: RequestHandler[] = [
  body("comment").optional({ values: "undefined" }).trim(),
  ...checkCommentExist,
  (req: Request, res: Response, next: NextFunction) => {
    const { senderId } = res.locals.currComment
    if (senderId != req.user?.id) {
      return res.status(403).json({ success: false, msg: "You are not authorized to edit a comment you do not own." })
    }
    next()
  },
  async (req: Request, res: Response) => {
    const { id, comment } = matchedData(req);
    const updatedComment = await CommentModel.editComment(id, comment);
    res.json({ success: true, updated: updatedComment });
  }
]

const delCommentDelete: RequestHandler[] = [
  ...checkCommentExist,
  async (req: Request, res: Response, next: NextFunction) => {
    const { senderId, postId } = res.locals.currComment;
    const publisherId = (await PostModel.getPostById(postId))?.publisherId;
    if (!(senderId == req.user?.id || publisherId == req.user?.id)) {
      return res.status(403).json({ success: false, msg: "You are not authorized to delete this comment." })
    }
    next()
  },
  async (req: Request, res: Response) => {
    const { id } = matchedData(req);
    const deletedComment = await CommentModel.deleteComment(id);
    res.json({ success: true, deleted: deletedComment });
  }
]

export default {
  addNewCommentPost,
  editCommentPost,
  delCommentDelete
}