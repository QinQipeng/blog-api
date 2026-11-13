import { Router } from "express";
import passport from "passport";
import { authenticateJwt } from "../auth/passport";

const router = Router()

router.use(authenticateJwt);
router.put("/:id", () => {});
router.delete("/:id", () => {});

export default router;