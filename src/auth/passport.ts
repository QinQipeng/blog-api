import passport from "passport"
import { Strategy as JWTStrategy } from "passport-jwt"
import bcrypt from "bcryptjs"
import UserModel from "../models/User"
import  { User } from "@/generated/prisma/client"

const authenErrorMsg = "Authenticating Failed: Invalid User Email or Password";
const customFields = {
  usernameField: "email"
};

const verifyCallback = async (
  email: string,
  password: string,
  done: Function
) => {
  try {
    const user = await UserModel.getUserByAttrs({email});
    if (!user) {
      return done(null, false, { message: authenErrorMsg })
    }

    const isValid = await bcrypt.compare(password, String(user.password))
    return isValid
      ? done(null, user as User)
      : done(null, false, { message: authenErrorMsg });
  } catch (err) {
    return done(err)
  }
}

passport.serializeUser((user: User | any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await UserModel.getUserById(String(id));
    if (!user) {
      return done(null, false);
    }

    done(null, user as User)
  } catch (err) {
    done(err);
  }
})

passport.use(new JWTStrategy(customFields, verifyCallback));