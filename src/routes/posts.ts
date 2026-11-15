import { Router } from "express";
import { authenticateJwt } from "../auth/passport";
import controller from "@/src/controllers/posts"

const router = Router();

router.get("/", controller.publicPostsGet);
router.get("/:id", controller.postDetailInfoGet);

router.use(authenticateJwt);
router.post("/", controller.createNewDraftPost);
router.route("/:id")
  .post(() => {})   // Posting new comment on to this route
  .put(controller.editPostPut)    // Editing an existing post
  .delete(controller.postDelete);
router.put("/:id/publish", controller.publishDraftPut)

export default router;
