import type { RequestHandler, Request, Response, NextFunction } from "express";
import PostModel from "../models/posts"
import { matchedData, query } from "express-validator";
import { checkPostExists, checkPostOwnership, handleValidation, validateNewPost, validatePostUpdate } from "../lib/validators";

const publicPostsGet: RequestHandler[] = [
  query("title").optional().escape(),
  async (req: Request, res: Response, next: NextFunction) => {
    const { title } = matchedData(req);
    try {
      const posts = await PostModel.getPublishedPosts(title);
      return res.json({ success: true, posts: posts });
    } catch (err) {
      next(err)
    }
  },
];

const postDetailInfoGet: RequestHandler[] = [
  checkPostExists,
  (req: Request, res: Response) => {
    const result = res.locals.currPost;
    return res.json({ success: true, post: result });
  },
].flat();

const createNewDraftPost: RequestHandler[] = [
  validateNewPost,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const publisherId = req.user?.id as string
      const { title, description } = matchedData(req);
      const draftPost = await PostModel.createPost(publisherId, { title, description })
      return res.json({ success: true, drafted: draftPost })
    } catch (err) {
      next(err)
    }
  }
].flat();

const publishDraftPut: RequestHandler[] = [
  checkPostOwnership,
  async (req: Request, res: Response) => {
    const { id, status } = res.locals.currPost;
    if (status === "Published")
      return res.status(204).json({ msg: "This post is already in public" })
    const publishedPost = await PostModel.publishPost(id);
    return res.json({ success: true, published: publishedPost });
  }
].flat();

const editPostPut: RequestHandler[] = [
  checkPostOwnership,
  validatePostUpdate,
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { "":_igorened, id, ...data } = matchedData(req);
      const updatedPost = await PostModel.editPost(id, data);
      return res.json({ success: true, updated: updatedPost })
    } catch (err) {
      next(err)
    }
  }
].flat();

const postDelete: RequestHandler[] = [
  checkPostOwnership,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = matchedData(req);
      const deletedPost = await PostModel.deletePost(id);
      return res.status(204).json({ success: true, deleted: deletedPost })
    } catch (err) {
      next(err)
    }
  }
].flat();

export default {
  publicPostsGet,
  postDetailInfoGet,
  createNewDraftPost,
  publishDraftPut,
  editPostPut,
  postDelete
}