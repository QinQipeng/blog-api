import { User as UserModel } from "@/generated/prisma/client";
import { Request } from 'express';

declare global {
  namespace Express {
    interface User extends UserModel{};
  }
}

export {};