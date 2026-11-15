import type { RequestHandler, Request, Response, NextFunction } from "express";
import UserModel from "../models/users";
import { issueJwt } from "../auth/jwt";
import { User } from "@/generated/prisma/client";
import bcrypt from "bcryptjs";
import {
  body,
  matchedData,
  oneOf,
  param,
  validationResult,
  ExpressValidator,
} from "express-validator";
import validator from "validator";

const VALIDATION_MESSAGES = {
  loginIdentifier: "Must be a valid email or a 3-20 character username",
  requiredPassword: "Password is Required",
  emailFormat: 'email must be in the format of "example@gmail.com"',
  existingEmail:
    "This email already belongs to an existing account. Try with a different one",
  usernameAlphanumeric: "Username must only contain numbers and alphabets",
  usernameLength: "Lenght of username must range between 3 and 30",
  existingUsername:
    "This username already belongs to an existing account. Try with a different one",
  passwordStrength:
    "Password must be at least 8 characters, with one uppercase letter, one number, and one special character.",
  identifierFormat:
    "Identifier must be a valid UUID or an alphanumeric username",
  ownershipDenied: "Action Denied: Altering the profile of different account",
} as const;

const validateLogin = [
  oneOf(
    [
      body("identifier")
        .isEmail()
        .normalizeEmail(),
      body("identifier")
        .isAlphanumeric(undefined, { ignore: " -_" })
        .isLength({ min: 3, max: 20 }),
    ],
    { message: VALIDATION_MESSAGES.loginIdentifier },
  ),
  body("password").exists().withMessage(VALIDATION_MESSAGES.requiredPassword),
];

const validateRegister = [
  body().exists(),
  body("email")
    .isEmail()
    .withMessage(VALIDATION_MESSAGES.emailFormat)
    .normalizeEmail()
    .custom(async (email) => {
      if (await UserModel.getUserByAttrs({ email: email })) {
        throw new Error(VALIDATION_MESSAGES.existingEmail);
      }
      return true;
    }),
  body("username")
    .isAlphanumeric(undefined, { ignore: " -_" })
    .withMessage(VALIDATION_MESSAGES.usernameAlphanumeric)
    .isLength({ min: 3, max: 20 })
    .withMessage(VALIDATION_MESSAGES.usernameLength)
    .custom(async (username) => {
      if (await UserModel.getUserByAttrs({ username: username })) {
        throw new Error(VALIDATION_MESSAGES.existingUsername);
      }
      return true;
    }),
  body("password")
    .isStrongPassword({
      minLength: 8,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
    .withMessage(VALIDATION_MESSAGES.passwordStrength),
];

const validateInfoUpdate = validateRegister.map((chain) =>
  chain.optional({ values: "falsy" }),
);

const validateParams = [
  oneOf(
    [
      param("identifier").isUUID(),
      param("identifier").isAlphanumeric(undefined, { ignore: " -_" }),
    ],
    {
      message: VALIDATION_MESSAGES.identifierFormat,
    },
  ),
];

const validateOwnerhip = [
  oneOf(
    [
      param("identifier")
        .optional()
        .custom((id, { req }) => {
          return req.user.id === id;
        }),
      param("identifier")
        .optional()
        .custom((username, { req }) => {
          return req.user.username === username;
        }),
    ],
    { message: VALIDATION_MESSAGES.ownershipDenied },
  ),
];

const hashPassword = body("password").customSanitizer(async (pwd) => {
  return await bcrypt.hash(pwd, 10);
});

const handleValidation: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.error(errors.array());
    res
      .status(400)
      .json({ success: false, msg: errors.array().map((err) => err.msg) });
    return;
  }
  next();
};

const loginPost: RequestHandler[] = [
  ...validateLogin,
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
];

const registerPost: RequestHandler[] = [
  ...validateRegister,
  handleValidation,
  hashPassword,
  async (
    req: Request<
      any,
      any,
      { email: string; username: string; password: string }
    >,
    res: Response,
    next: NextFunction,
  ) => {
    const registerInfo = matchedData(req);
    const newUser = await UserModel.createUser({
      email: registerInfo.email,
      username: registerInfo.username,
      password: registerInfo.password,
    });

    const jwt = issueJwt(newUser);
    res.json({ success: true, user: newUser, ...jwt });
  },
];

const getUserInfoGet: RequestHandler[] = [
  ...validateParams,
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
];

const updateInfoPost: RequestHandler[] = [
  ...validateParams,
  ...validateOwnerhip,
  ...validateInfoUpdate,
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
];

const delAcctDelete: RequestHandler[] = [
  ...validateParams,
  ...validateOwnerhip,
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
];

export default {
  loginPost,
  registerPost,
  getUserInfoGet,
  updateInfoPost,
  delAcctDelete,
};
