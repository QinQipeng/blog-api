import type { RequestHandler, Request, Response, NextFunction } from "express";
import UserModel from "../models/users";
import { issueJwt } from "../auth/jwt";
import { User } from "@/api/generated/prisma/client";
import { matchedData } from "express-validator";
import bcrypt from "bcryptjs";
import { validateLogin, handleValidation, validateRegister, hashPassword, validateParams, validateAccountOwnerhip, validateInfoUpdate } from "../lib/validators";
import validator from "validator";

const loginPost: RequestHandler[] = [
  validateLogin,
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identifier } = matchedData(req);
      const attr = validator.isEmail(identifier) ? { email: identifier } : { username: identifier };

      const user = (await UserModel.getUserByAttrs(attr)) as User;
      const isValid = await bcrypt.compare(
        req.body.password,
        user?.password ?? "",
      );

      if (user && isValid) {
        req.user = user;
        return next();
      } else {
        return res.status(401).json({ success: false, msg: "Invalid username or password" });
      }
    } catch (err) {
      next(err);
    }
  },
  async (req: Request, res: Response) => {
    const tokenObject = issueJwt(req.user as User);
    res.status(200).json({ success: true, user: req.user, ...tokenObject });
  },
].flat();

const registerPost: RequestHandler[] = [
  validateRegister,
  handleValidation,
  hashPassword,
  async (
    req: Request<
      any,
      any,
      { username: string; email: string;  age: number; gender: string, phone: number; password: string }
    >,
    res: Response,
    next: NextFunction,
  ) => {
    const registerInfo = matchedData(req);
    const newUser = await UserModel.createUser({
      username: registerInfo.username,
      email: registerInfo.email,
      age: registerInfo.age,
      phone: registerInfo.phone,
      gender: registerInfo.gender,
      password: registerInfo.password,

    });

    const jwt = issueJwt(newUser);
    res.json({ success: true, user: newUser, ...jwt });
  },
].flat();

const getUserInfoGet: RequestHandler[] = [
  validateParams,
  handleValidation,
  async (
    req: Request<{ identifier?: string; id?: string; username?: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { identifier } = matchedData(req);
      const attr = validator.isUUID(identifier) ? { id: identifier } : { username: identifier };
      const result = await UserModel.getUserByAttrs(attr);
      if (!result) {
        return res.status(404).json({ success: false, msg: "User not found" });
      }
      return res.json({ success: true, user: result });
    } catch (err) {
      next(err);
    }
  },
].flat();

const updateInfoPost: RequestHandler[] = [
  validateParams,
  validateAccountOwnerhip,
  validateInfoUpdate,
  handleValidation,
  hashPassword,
  async (
    req: Request<
      { identifier?: string; id?: string; username?: string },
      any,
      { username?: string; email?: string; password?: string }
    >,
    res: Response,
    next: NextFunction,
  ) => {
    const { "":_ignored, identifier, ...newInfo } = matchedData(req);
    const attr = validator.isUUID(identifier) ? { id: identifier } : { username: identifier };
    try {
      const newUserInfo = await UserModel.updateUser(attr, newInfo);
      return res.json({ success: true, user: newUserInfo });
    } catch (err) {
      next(err);
    }
  },
].flat();

const delAcctDelete: RequestHandler[] = [
  validateParams,
  validateAccountOwnerhip,
  handleValidation,
  async (
    req: Request<{ identifier?: string; id?: string; username?: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { identifier } = matchedData(req);
      const attr = validator.isUUID(identifier) ? { id: identifier } : { username: identifier };
      await UserModel.deleteUser(attr);
      return res.status(204).json({ success: true });
    } catch (err) {
      next(err);
    }
  },
].flat();

export default {
  loginPost,
  registerPost,
  getUserInfoGet,
  updateInfoPost,
  delAcctDelete,
};
