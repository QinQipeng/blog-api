import { Router } from "express";
import passport from "passport";
import { loginPost, protectedGet, registerPost } from "../controllers/users";
import { authenticateJwt } from "../auth/passport";

const router = Router();

router.post("/login", loginPost);
router.post("/register", registerPost);

router.use(authenticateJwt);
router.get("/protected", protectedGet);
router.route("/:username")
  .get(() => {})
  .put(() => {})
  .delete(() => {});

export default router;
