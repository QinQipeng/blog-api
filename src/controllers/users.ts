import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import UserModel from "../models/users";
import { issueJwt } from "../lib/jwt";
import { User } from "@/generated/prisma/client";

export const protectedGet: RequestHandler = (req, res) => {
  res.status(200).json({ success: true, msg: "You are authorized!" });
};

export const loginPost: RequestHandler = async (req, res, next) => {
  try {
    const user = await UserModel.getUserByAttrs({ username: req.body.username }) as User;
    if (!user) {
      res.status(401).json({ success: false, msg: "could not find user" });
    }

    const isValid = await bcrypt.compare(req.body.password, user?.password as string);
    if (isValid) {
      const tokenObject = issueJwt(user);
      res.status(200).json({ success: true, user: user, ...tokenObject });
    } else {
      res.status(401).json({ success: false, msg: "Invalid username or password" });
    }
  } catch (err) {
    next(err);
  }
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