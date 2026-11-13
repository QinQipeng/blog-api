import passport from "passport";
import { Algorithm } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { type Request, Response, NextFunction } from "express";
import fs from "node:fs/promises";
import UserModel from "../models/users";
import path from "node:path";
import { User } from "@/generated/prisma/client";

process.loadEnvFile();
const KEYS_DIR = process.env.KEYS_DIR ?? "./cryptoKeys";
const pathToKey = path.join("./", KEYS_DIR, "id_rsa_pub.pem");
const PUB_KEY = await fs.readFile(pathToKey, "utf8");

const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: PUB_KEY,
  algorithms: ["RS256"] as Algorithm[],
  passReqToCallback: true as true,
};

const strategy = new JwtStrategy(
  opts, async (req, payload: { [key: string]: string }, done: Function) => {
    const user = await UserModel.getUserByAttrs({ id: payload.sub });
    try {
      if (user) {
        const isValid = await bcrypt.compare(req.body.password, user.password);
        return isValid
          ? done(null, user)
          : done(null, false, { message: "Invalid Username, Email or Password" });
      } else {
        return done(null, false, { message: "Unauthorized access" });
      }
    } catch (err) {
      done(err, null);
    }
  },
);

const authenticateJwt = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate("jwt", { session: false }, (err: Error, user: User, info: { message?: string }) => {
    if (err) return next(err);

    if (!user) return res.status(401).json({
      success: false,
      message: info?.message ?? 'Unauthorized access',
    });

    req.user = user;
    return next();
  })(req, res, next);
}


export {
  strategy,
  authenticateJwt
};

// const authenErrorMsg = "Authenticating Failed: ;
