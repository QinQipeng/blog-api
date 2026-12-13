import {
  body,
  matchedData,
  oneOf,
  param,
  validationResult,
} from "express-validator";

import { CommentModel, PostModel, UserModel } from "../models";
import bcrypt from "bcryptjs";
import type { RequestHandler, Request, Response, NextFunction } from "express";
import { Comment, Post } from "@/api/generated/prisma/client";

export const VALIDATION_MESSAGES = {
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
    "Identifier must be a valid UUID",
  validateAgeLimit: "Your age must be a valid integer between 15 and 100",
  validateGender: "A valid gender option is either male, female, or unknown if prefer not to disclose",
  validatePhoneNumber: "Must be a valid HK or mainland phone number",
  ownershipDenied: "You are not authorized to modify or delete this ",
  reqBodyAbsence: "Request body must exist when creating / updating ",
  postAttrAbsence: ' does not exist in the request body.',
  postTitleLength: "The length of title must restrict between 2 and 50.",
  postDoesntExist: "Post does not exist",
  commentIdFormat: "Invalid id format for requested comment",
  postIdFormat: "Invalid id format for requested post",
  commentDoesntExist: "Comment does not exist",
  commentAttrAbsence: "Absence of Comment Attribute in request body",
} as const;

export const handleValidation: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.error(errors.array());
    return res.status(400).json({ 
      success: false, 
      msg: errors.array().map((err) => err.msg as string) 
    });
  }
  next();
};

// ================================ authentication ================================
export const inputAlphanumeric = (attr: string, input: string = "body") => {
  switch (input) {
    case "param":
      return param(attr).isAlphanumeric(undefined, { ignore: " -_" });
    default:
      return body(attr).isAlphanumeric(undefined, { ignore: " -_" });
  }
};

export const validateLogin = [
  oneOf(
    [
      body("identifier").isEmail().normalizeEmail(),
      inputAlphanumeric("identifier").isLength({ min: 3, max: 20 }),
    ],
    { message: VALIDATION_MESSAGES.loginIdentifier },
  ),
  body("password").exists().withMessage(VALIDATION_MESSAGES.requiredPassword),
];

export const validateRegister = [
  body().exists().withMessage(`${VALIDATION_MESSAGES.reqBodyAbsence} an account`),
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
  inputAlphanumeric("username")
    .withMessage(VALIDATION_MESSAGES.usernameAlphanumeric)
    .isLength({ min: 3, max: 20 })
    .withMessage(VALIDATION_MESSAGES.usernameLength)
    .custom(async (username) => {
      if (await UserModel.getUserByAttrs({ username: username })) {
        throw new Error(VALIDATION_MESSAGES.existingUsername);
      }
      return true;
    }),
  body("age").isInt({ min: 15, max: 100 }).withMessage(VALIDATION_MESSAGES.validateAgeLimit).toInt(),
  body("gender").trim().toLowerCase().isIn(['male', 'female', 'unknown']).withMessage(VALIDATION_MESSAGES.validateGender).customSanitizer((gender: string) => gender.slice(0, 1).toUpperCase() + gender.slice(1)),
  body("phone").trim().isMobilePhone(["zh-HK", "zh-CN"]).withMessage(VALIDATION_MESSAGES.validatePhoneNumber),
  body("password")
    .isStrongPassword({
      minLength: 8,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
    .withMessage(VALIDATION_MESSAGES.passwordStrength),
];

export const validateInfoUpdate = validateRegister.map((chain) =>
  chain.optional({ values: "falsy" }),
);

export const validateParams = [
  oneOf(
    [param("identifier").isUUID(), inputAlphanumeric("identifier", "param")],
    { message: `${VALIDATION_MESSAGES.identifierFormat} or an alphanumeric username.`, },
  ),
];

export const validateAccountOwnerhip = [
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
    { message: `${VALIDATION_MESSAGES.ownershipDenied} account.` },
  ),
];

export const hashPassword = body("password").optional({ values: "falsy" }).customSanitizer(async (pwd) => {
  return await bcrypt.hash(pwd, 10);
});

// ================================ posts ================================

const postBodyExist = () => body().notEmpty().withMessage(`${VALIDATION_MESSAGES.reqBodyAbsence} a post`)

export const validateNewPost: RequestHandler[] = [
  postBodyExist(),
  body("title").
    exists().withMessage(`"Title" ${VALIDATION_MESSAGES.postAttrAbsence}`)
    .isLength({ min: 2, max: 50 })
    .withMessage(VALIDATION_MESSAGES.postTitleLength)
    .trim(),
  body("description")
    .exists()
    .withMessage(`"Description" ${VALIDATION_MESSAGES.postAttrAbsence}`)
    .trim(),
  handleValidation
];

export const validatePostUpdate = [
  postBodyExist,
  body("title").optional({values: "falsy"})
    .isLength({ min: 2, max: 50 })
    .withMessage(VALIDATION_MESSAGES.postTitleLength)
    .trim(),
  body("description").optional().trim(),
  handleValidation
]

export const checkPostExists: RequestHandler[] = [
  param("id").isUUID().withMessage(VALIDATION_MESSAGES.identifierFormat),
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = matchedData(req);
    const post = await PostModel.getPostById(id);
    if (!(id && post) ||
      (post.publisherId !== req.user?.id && post.status !== "Published")) { // an unpublished post does not essentially exist to other users besides the owner
      return res.status(404).json({ success: false, msg: VALIDATION_MESSAGES.postDoesntExist });
    }

    res.locals.currPost = post as Post;
    next()
  }
]

export const checkPostOwnership: RequestHandler[] = [
  checkPostExists,
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.user?.id;
    if (id !== res.locals.currPost.publisherId) {
      if (res.locals.currPost.status !== "Published")
        return res
          .status(404)
          .json({ success: false, msg: VALIDATION_MESSAGES.postDoesntExist });

      return res.status(403).json({
        success: false,
        msg: `${VALIDATION_MESSAGES.ownershipDenied} post.`,
      });
    }
    next();
  },
].flat();

// ================================ comments ================================

export const checkCommentExists: RequestHandler[] = [
  param("id").isUUID().withMessage(VALIDATION_MESSAGES.commentIdFormat),
  handleValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = matchedData(req);
    const comment = await CommentModel.getCommentById(id);
    if (!(id && comment)) {
      return res.status(404).json({
        success: false,
        msg: VALIDATION_MESSAGES.commentDoesntExist,
      });
    }
    res.locals.currComment = comment as Comment;
    next();
  },
];

export const validateNewComment = body("comment")
  .exists()
  .withMessage(VALIDATION_MESSAGES.commentAttrAbsence)
  .trim();

export const validateCommentUpdate = body("comment")
  .optional({ values: "undefined" })
  .trim();

export const checkCommentOwnership: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { senderId } = res.locals.currComment;
  if (senderId != req.user?.id) {
    return res
      .status(403)
      .json({ success: false, msg: `${VALIDATION_MESSAGES.ownershipDenied} this comment.` });
  }
  next();
};

export const checkCommentDeletionOwnership: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { senderId, postId } = res.locals.currComment;
  const publisherId = (await PostModel.getPostById(postId))?.publisherId;
  if (!(senderId == req.user?.id || publisherId == req.user?.id)) {
    return res
      .status(403)
      .json({ success: false, msg: `${VALIDATION_MESSAGES.ownershipDenied} this comment.` });
  }
  next();
};