import type { RequestHandler, Request, Response } from "express";
import { matchedData } from "express-validator";
import CommentModel from "../models/comments";
import {
  checkCommentDeletionOwnership,
  checkCommentExists,
  checkCommentOwnership,
  checkPostExists,
  handleValidation,
  validateCommentUpdate,
  validateNewComment,
} from "../lib/validators";

const addNewCommentPost: RequestHandler[] = [
  checkPostExists,
  validateNewComment,
  handleValidation,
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
].flat();

const editCommentPost: RequestHandler[] = [
  checkCommentExists,
  validateCommentUpdate,
  checkCommentOwnership,
  async (req: Request, res: Response) => {
    const { id, comment } = matchedData(req);
    const updatedComment = await CommentModel.editComment(id, comment);
    res.json({ success: true, updated: updatedComment });
  }
].flat();

const delCommentDelete: RequestHandler[] = [
  checkCommentExists,
  checkCommentDeletionOwnership,
  async (req: Request, res: Response) => {
    const { id } = matchedData(req);
    const deletedComment = await CommentModel.deleteComment(id);
    res.json({ success: true, deleted: deletedComment });
  }
].flat()

export default {
  addNewCommentPost,
  editCommentPost,
  delCommentDelete
}