import { User } from "@/api/generated/prisma/client";
import { DatabaseError } from "pg";
import { prisma } from "@/api/src/lib/prisma";

type NewUser = Omit<User, "id" | "createdAt" | "updatedAt">;

class UserModel {
  private readonly repo: typeof prisma.user;

  constructor() {
    this.repo = prisma.user;
  }

  async getUserByAttrs(
    attr: { email: string } | { username: string } | { id: string },
  ): Promise<User | null> {
    return await this.repo.findUnique({
      where: attr,
      include: {
        posts: true,
        comments: true
      }
    });
  }

  async createUser(user: NewUser): Promise<User> {
    try {
      return await this.repo.create({
        data: {
          ...user,
        },
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async updateUser(attr: { username: string } | { id: string }, newInfo: Partial<NewUser>): Promise<User> {
    try {
      return await this.repo.update({
        where: attr,
        data: newInfo,
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }

  async deleteUser(attr: { username: string } | { id: string }): Promise<User> {
    try {
      return await this.repo.delete({
        where: attr,
      });
    } catch (err: DatabaseError | Error | unknown) {
      console.error(err);
      throw new Error("Database Error");
    }
  }
}

export default new UserModel();
