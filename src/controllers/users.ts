import type { RequestHandler } from "express";
import UserModel from "../models/users";
import { issueJwt } from "../auth/jwt";
import { User } from "@/generated/prisma/client";
import bcrypt from "bcryptjs";

export const protectedGet: RequestHandler = (req, res) => {
  res.status(200).json({ success: true, msg: "You are authorized!" });
};

export const loginPost: RequestHandler = async (req, res, next) => {
  const tokenObject = issueJwt(req.user as User);
  res.status(200).json({ success: true, user: req.user, ...tokenObject });
};

export const registerPost: RequestHandler = async (req, res) => {
  console.log(req.body);
  const hashedPassword = await bcrypt.hash(req.body.password, 10);

  const newUser = await UserModel.createUser({
    email: req.body.email as string,
    username: req.body.username as string,
    password: hashedPassword
  });

  const jwt = issueJwt(newUser);

  res.json({ success: true, user: newUser, ...jwt });
};