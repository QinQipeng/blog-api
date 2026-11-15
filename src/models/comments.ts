import { Comment } from "@/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { DatabaseError } from "pg";


class CommentModel {
  private readonly repo: typeof prisma.comment

  constructor() {
    this.repo = prisma.comment
  }

  async getCommentByIds(postId: string, senderId: string): Promise<Comment | null> {
    return await this.repo.findUnique({
      where: { senderId_postId: { senderId, postId } }
    })
  }

  async getCommentsBySender(senderId: string): Promise<Comment[]> {
    return await this.repo.findMany({
      where: { senderId }
    })
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return await this.repo.findMany({
      where: { postId }
    })
  }

  async createComment(postId: string, senderId: string, comment: string) {
    try {
      return await this.repo.create({
        data: {
          postId: postId,
          senderId: senderId,
          content: comment
        },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async editComment(postId: string, senderId: string, newComment: string) {
    try {
      return await this.repo.update({
        where: { senderId_postId: { senderId, postId } },
        data: { newComment },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async deleteComment(postId: string, senderId: string) {
    try {
      return await this.repo.delete({
        where: { senderId_postId: { senderId, postId } },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }
}