import { Router } from "express";
import passport from "passport";
import { authenticateJwt } from "../auth/passport";

const router = Router();

router.get("/", () => {});
router.get("/:id", () => {});

router.use(authenticateJwt);
router.post("/", () => {});
router.route("/:id")
  .post(() => {})   // Posting new comment on to this route
  .put(() => {})    // Editing an existing post
  .delete(() => {});

export default router;
