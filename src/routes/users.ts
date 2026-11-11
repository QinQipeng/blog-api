import { Router } from "express";
import passport from "passport";
import { loginPost, protectedGet, registerPost } from "../controllers/users";

const router = Router()

router.get("/protected", passport.authenticate('jwt', {session: false}), protectedGet);
router.post("/login", loginPost);
router.post("/register", registerPost);

export default router;