import { Router } from "express";
import {
  getCurrentUser,
  signIn,
  signUp,
} from "../controllers/authController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.post("/signup", signUp);
router.post("/signin", signIn);
router.get("/me", requireAuth, getCurrentUser);

export default router;
