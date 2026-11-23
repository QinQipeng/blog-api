import { Router } from "express";
import passport from "passport";
import controller from "../controllers/users";
import { authenticateJwt } from "../auth/passport";

const router = Router();
router.post("/login", controller.loginPost);
router.post("/register", controller.registerPost);

router.use(authenticateJwt);
router.route("/user/:identifier")  //either id or username
  .get(controller.getUserInfoGet)
  .put(controller.updateInfoPost)
  .delete(controller.delAcctDelete);

export default router;
