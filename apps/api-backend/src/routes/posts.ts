import { Router } from "express";
import { authenticateJwt } from "../auth/passport";
import postCtrl from "@/src/controllers/posts"
import commentCtrl from "@/src/controllers/comments"

const router = Router();

router.get("/", postCtrl.publicPostsGet);
router.get("/:id", postCtrl.postDetailInfoGet);

router.use(authenticateJwt);
router.post("/", postCtrl.createNewDraftPost);
router.route("/:id")
  .post(commentCtrl.addNewCommentPost)   // Posting new comment on to this route
  .put(postCtrl.editPostPut)    // Editing an existing post
  .delete(postCtrl.postDelete);
router.put("/:id/publish", postCtrl.publishDraftPut)

export default router;
