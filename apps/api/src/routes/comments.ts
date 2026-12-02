import { Router } from "express";
import controller from "@/api/src/controllers/comments"
import { authenticateJwt } from "../auth/passport";

const router = Router()

router.use(authenticateJwt);
router.put("/:id", controller.editCommentPost);
router.delete("/:id", controller.delCommentDelete);

export default router;