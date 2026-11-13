import { Router } from "express";
import passport from "passport";

const router = Router();

router.get("/", () => {});
router.get("/:id", () => {});

router.use(passport.authenticate("jwt", { session: false }));
router.post("/", () => {});
router.route("/:id")
  .post(() => {})   // Posting new comment on to this route
  .put(() => {})    // Editing an existing post
  .delete(() => {});

export default router;
