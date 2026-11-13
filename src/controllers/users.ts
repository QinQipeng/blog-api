import type { RequestHandler, Request, Response, NextFunction } from "express";
import UserModel from "../models/users";
import { issueJwt } from "../auth/jwt";
import { User } from "@/generated/prisma/client";
import bcrypt from "bcryptjs";

const loginPost: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const tokenObject = issueJwt(req.user as User);
  res.status(200).json({ success: true, user: req.user, ...tokenObject });
};

const registerPost: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const hashedPassword = await bcrypt.hash(req.body.password, 10);

  const newUser = await UserModel.createUser({
    email: req.body.email as string,
    username: req.body.username as string,
    password: hashedPassword,
  });

  const jwt = issueJwt(newUser);
  res.json({ success: true, user: newUser, ...jwt });
};

const getUserInfoGet: RequestHandler = async () => {};

const updateInfoPost: RequestHandler = async (
  req: Request<{ id?: string }, any, { username?: string; email?: string; password?: string }>,
  res: Response,
  next: NextFunction,
) => {
  const incoming = req.body
  try {
    const newUserInfo = await UserModel.updateUser(
      req.params.id as string,
      incoming,
    );
    return res.json({ success: true, user: newUserInfo })
  } catch (err) {
    next(err);
  }
};

const delAcctDelete: RequestHandler = async (
  req: Request<{ id?: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deletedUser = await UserModel.deleteUser(
      req.params.id as string,
    );
    return res.status(204).json({ success: true })
  } catch (err) {
    next(err);
  }
};

export default {
  loginPost,
  registerPost,
  getUserInfoGet,
  updateInfoPost,
  delAcctDelete
};
