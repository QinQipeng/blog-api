import { Comment } from "@/api/generated/prisma/client";
import { prisma } from "@/api/src/lib/prisma";
import { DatabaseError } from "pg";


class CommentModel {
  private readonly repo: typeof prisma.comment

  constructor() {
    this.repo = prisma.comment
  }

  async getCommentById(id: string): Promise<Comment | null> {
    return await this.repo.findUnique({
      where: { id: id }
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

  async editComment(id: string, newComment: string) {
    try {
      return await this.repo.update({
        where: { id: id },
        data: { content: newComment },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async deleteComment(id: string) {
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

export default new CommentModel();