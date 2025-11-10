import { Router } from "express";
import {
  registerUser,
  loginUser,
  refreshToken,
  getProfile,
  logoutUser,
  logoutAllDevices,
} from "../controllers/userController.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshToken);
router.get("/profile", auth, getProfile);
router.post("/logout", auth, logoutUser);
router.post("/logoutAll", auth, logoutAllDevices);

export default router;
