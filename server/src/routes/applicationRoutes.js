import { Router } from "express";
import {
  createApplication,
  getApplication,
  listApplications,
  updateStage,
  uploadChecklistDocument,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.use(protect);
router.get("/", listApplications);
router.post("/", upload.single("document"), createApplication);
router.get("/:id", getApplication);
router.patch("/:id/stage", updateStage);
router.patch("/:id/documents/:docId", upload.single("document"), uploadChecklistDocument);

export default router;
