import { Router } from "express";
import passport from "passport";

const router = Router()

router.use(passport.authenticate("jwt", { session: false }));
router.put("/:id", () => {});
router.delete("/:id", () => {});

export default router;