import { User as UserModel } from "./index";
import { Request } from 'express';

declare global {
  namespace Express {
    interface User extends UserModel{}
  }
}

export {};