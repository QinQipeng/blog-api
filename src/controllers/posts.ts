import type { RequestHandler, Request, Response, NextFunction } from "express";
import PostModel from "../models/posts"
import { Post } from "@/generated/prisma/client"
import { body, matchedData, param, query, validationResult, CustomValidator } from "express-validator";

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

const validateNewPost: RequestHandler[] = [
  body().notEmpty().withMessage("Absence of body when creating new post"),
  body("title")
    .isLength({ min: 2, max: 50 })
    .withMessage("The length of title must restrict between 2 and 50")
    .trim(),
  body("description")
    .exists()
    .withMessage("Absence of Description attribute in request body")
    .trim(),
  handleValidation
];

const validatePostUpdate = [
  body().notEmpty().withMessage("Absence of body when creating new post"),
  body("title").optional({values: "falsy"})
    .isLength({ min: 2, max: 50 })
    .withMessage("The length of title must restrict between 2 and 50")
    .trim(),
  body("description").optional({values: "undefined"}).trim(),
  handleValidation
]

const checkPostExists: RequestHandler[] = [
  param("id").isUUID().withMessage("Invalid id format for requested post"),
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = matchedData(req);
    const post = await PostModel.getPostById(id);
    if (!(id && post)) {
      return res.status(404).json({ success: false, msg: "Post does not exist" });
    }
    res.locals.currPost = post as Post
    next()
  }
]

const checkOwnership: RequestHandler[] = [
  ...checkPostExists,
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.user?.id;
    if (id !== res.locals.currPost.publisherId) {
      if (res.locals.currPost.status !== "Published")
        return res
          .status(404)
          .json({ success: false, msg: "Post does not exist" });

      return res.status(403).json({
        success: false,
        msg: "You are not authorized to temper a post you do not own.",
      });
    }
    next();
  },
];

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
  ...checkPostExists,
  async (req: Request, res: Response, next: NextFunction) => {
    const post = res.locals.currPost;
    if (post.publisherId !== req.user?.id && post.status !== "Published")
      return res.status(404).json({ success: false, msg: "Post does not exist" });
    next();
  },
  (req: Request, res: Response) => {
    const result = res.locals.currPost;
    return res.json({ success: true, post: result });
  },
];

const createNewDraftPost: RequestHandler[] = [
  ...validateNewPost,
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
]

const publishDraftPut: RequestHandler[] = [
  ...checkOwnership,
  async (req: Request, res: Response) => {
    const { id, status } = res.locals.currPost;
    if (status === "Published")
      return res.status(204).json({ msg: "This post is already in public" })
    const publishedPost = await PostModel.publishPost(id);
    return res.json({ success: true, published: publishedPost });
  }
]

const editPostPut: RequestHandler[] = [
  ...checkOwnership,
  ...validatePostUpdate,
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
]

const postDelete: RequestHandler[] = [
  ...checkOwnership,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = matchedData(req);
      const deletedPost = await PostModel.deletePost(id);
      return res.status(204).json({ success: true, deleted: deletedPost })
    } catch (err) {
      next(err)
    }
  }
]

export default {
  publicPostsGet,
  postDetailInfoGet,
  createNewDraftPost,
  publishDraftPut,
  editPostPut,
  postDelete
}