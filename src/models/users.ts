import { PrismaClient, User } from "@/generated/prisma/client";
import { DatabaseError } from "pg";
import { prisma } from "@/src/lib/prisma";

type NewUser = Omit<User, "id" | "createdAt" | "updatedAt">;
type NewInfo = Partial<NewUser>;

class UserModel {
  private readonly repo: typeof prisma.user;

  constructor() {
    this.repo = prisma.user;
  }

  async getUserByAttrs(
    attr: { email: string } | { username: string },
  ): Promise<User | null> {
    return await this.repo.findUnique({
      where: attr,
    });
  }

  async getUserById(id: string): Promise<User | null> {
    return await this.repo.findUnique({
      where: { id: id },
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
      throw new Error(String(err));
    }
  }

  async updateUser(id: string, newInfo: NewInfo): Promise<User> {
    try {
      return await this.repo.update({
        where: { id: id },
        data: {
          ...newInfo,
        },
      });
    } catch (err: DatabaseError | Error | unknown) {
      throw new Error(String(err));
    }
  }

  async deleteUser(id: string): Promise<User> {
    try {
      return await this.repo.delete({
        where: { id: id },
      });
    } catch (err: DatabaseError | Error | unknown) {
      throw new Error(String(err));
    }
  }
}

export default new UserModel();
