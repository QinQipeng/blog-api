import { Router } from "express";
import passport from "passport";
import { loginPost, protectedGet, registerPost } from "../controllers/users";

const router = Router();

router.post("/login", loginPost);
router.post("/register", registerPost);

router.use(passport.authenticate("jwt", { session: false }));
router.get("/protected", protectedGet);
router.route("/:username")
  .get(() => {})
  .put(() => {})
  .delete(() => {});

export default router;
