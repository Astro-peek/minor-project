import { Router } from "express";
import { createComplaint, listComplaints, updateComplaintStatus } from "../controllers/complaintController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", listComplaints);
router.post("/", createComplaint);
router.patch("/:id", requireAdmin, updateComplaintStatus);

export default router;
