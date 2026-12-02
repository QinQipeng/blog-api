import { User as UserModel } from "@/api/generated/prisma/client";
import { Request } from 'express';

declare global {
  namespace Express {
    interface User extends UserModel{};
  }
}

export {};