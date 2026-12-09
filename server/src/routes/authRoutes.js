import { Router } from "express";
import { digilockerVerify, getMe, login, register, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);
router.post("/digilocker-verify", protect, digilockerVerify);

export default router;
