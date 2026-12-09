import { Router } from "express";
import { getScheme, listSchemes, matchSchemes } from "../controllers/schemeController.js";

const router = Router();

router.get("/", listSchemes);
router.post("/match", matchSchemes);
router.get("/:id", getScheme);

export default router;
