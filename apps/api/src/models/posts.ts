
import { Prisma } from "@/api/generated/prisma/client";
import { Post } from "@/api/generated/prisma/client";
import { prisma } from "@/api/src/lib/prisma";
import { DatabaseError } from "pg";

type NewPost = Pick<Post, "title" | "description">;

class PostModel {
  private readonly repo: typeof prisma.post;

  constructor() {
    this.repo = prisma.post;
  }

  async getPostById(id: string): Promise<Post | null> {
    if (!id) return null;
    return await this.repo.findUnique({
      where: { id: id },
      include: { comments: true }
    });
  }

  async getPublishedPosts(title?: string) {
    return await this.repo.findMany({
      where: {
        title: title ? { contains: title, mode: "insensitive" } : Prisma.skip,
        status: "Published",
      },
      select: { id: true, title: true }
    });
  }

  async createPost(publisherId: string, post: NewPost): Promise<Post> {
    try {
      return await this.repo.create({
        data: {
          publisherId: publisherId,
          status: "Draft",
          ...post,
        },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async publishPost(id: string): Promise<Post> {
    try {
      return await this.repo.update({
        where: { id: id },
        data: {
          status: "Published",
        },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async editPost(id: string, post: Partial<NewPost>): Promise<Post> {
    try {
      return await this.repo.update({
        where: { id: id },
        data: post,
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async deletePost(id: string): Promise<Post> {
    try {
      return await this.repo.delete({
        where: { id: id },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }
}

export default new PostModel()