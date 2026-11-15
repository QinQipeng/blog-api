import type { RequestHandler, Request, Response, NextFunction } from "express";
import PostModel from "../models/posts"
import { Post } from "@/generated/prisma/client"
import { body, matchedData, query } from "express-validator";

const publicPostsGet: RequestHandler[] = [
  query("title").optional().escape(),
  async (req: Request, res: Response, next: NextFunction) => {
    const { title } = matchedData(req);
    try {
      const posts = PostModel.getPublishedPosts(title);
      return res.json({ success: true, posts: posts })
    } catch (err) {
      next(err)
    }
  },
];

const postDetailInfoGet: RequestHandler[] = [
  
]

export default {
  publicPostsGet
}