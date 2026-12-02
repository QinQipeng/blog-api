import { User } from "@/api/generated/prisma/client";
import jwt from "jsonwebtoken";
import fs from "node:fs/promises";
import path from "node:path";
import 'dotenv/config';

const KEYS_DIR = process.env.KEYS_DIR ?? "./cryptoKeys";
const pathToKey = path.join("./", KEYS_DIR, "id_rsa_priv.pem");
const PRIV_KEY = await fs.readFile(pathToKey, "utf8");

function issueJwt(user: User) {
  try {
    const id: string = user.id;
    const expiresIn = "2w";

    const payload = {
      sub: id,
      email: user.email,
      username: user.username,
      iat: Date.now(),
    };

    const signedToken = jwt.sign(payload, PRIV_KEY, {
      expiresIn: expiresIn,
      algorithm: "RS256",
    });

    return {
      token: "Bearer " + signedToken,
      expires: expiresIn,
    };
  } catch (err: Error | any) {
    throw new Error(err.message);
  }
}

export { issueJwt };
