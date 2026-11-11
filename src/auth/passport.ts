import passport from "passport";
import { Algorithm } from "jsonwebtoken";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import fs from "node:fs/promises";
import UserModel from "../models/users";
import path from "node:path";

process.loadEnvFile();
const KEYS_DIR = process.env.KEYS_DIR ?? "./cryptoKeys";
const pathToKey = path.join("./", KEYS_DIR, "id_rsa_pub.pem");
const PUB_KEY = await fs.readFile(pathToKey, "utf8");

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: PUB_KEY,
  algorithms: ["RS256"] as Algorithm[],
};

const strategy = new JwtStrategy(
  options, (payload: { [key: string]: string }, done: Function) => {
    UserModel.getUserById(payload.sub)
      .then((user) => {
        if (user) {
          return done(null, user);
        } else {
          return done(null, false);
        }
      })
      .catch((err) => done(err, null));
  },
);

passport.use(strategy);

// const authenErrorMsg = "Authenticating Failed: Invalid User Email or Password";
