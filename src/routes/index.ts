import { Router } from "express";
import { greetingGet } from "../controllers";

const router = Router()

router.get("/", greetingGet)

export default router