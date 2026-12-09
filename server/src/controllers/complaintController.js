import Complaint from "../models/Complaint.js";
import Application from "../models/Application.js";

export async function listComplaints(req, res) {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, count: complaints.length, complaints });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function createComplaint(req, res) {
  try {
    const {
      applicationId,
      schemeName,
      officerName,
      officerBadgeId,
      department,
      complaintType,
      description,
      bribeAmount,
      isAnonymous,
      complainantName,
      complainantPhone,
    } = req.body;

    if (!complaintType || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Complaint type and incident description are required.",
      });
    }

    let linkedApp = null;
    if (applicationId) {
      linkedApp = await Application.findById(applicationId).catch(() => null);
    }

    const ticketId = `CMP-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

    const complaint = await Complaint.create({
      ticketId,
      userId: req.user._id,
      applicationId: linkedApp?._id || null,
      applicationCode: linkedApp?.applicationCode || "",
      schemeName: linkedApp?.schemeName || schemeName || "General Welfare Grievance",
      officerName: linkedApp?.officer?.name || officerName || "Assigned Nodal Officer",
      officerBadgeId: linkedApp?.officer?.badgeId || officerBadgeId || "N/A",
      department: linkedApp?.officer?.department || department || "District Welfare Cell",
      complaintType,
      description: description.trim(),
      bribeAmount: bribeAmount ? Number(bribeAmount) : null,
      isAnonymous: Boolean(isAnonymous),
      complainantName: isAnonymous ? "Anonymous Citizen" : complainantName || req.user.name,
      complainantPhone: isAnonymous ? "" : complainantPhone || "",
      status: "open",
    });

    return res.status(201).json({ success: true, complaint });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateComplaintStatus(req, res) {
  try {
    const { status, adminNotes } = req.body;
    if (!["open", "investigating", "resolved"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid complaint status." });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint ticket not found." });
    }

    complaint.status = status;
    if (adminNotes !== undefined) {
      complaint.adminNotes = adminNotes;
    }
    await complaint.save();

    return res.json({ success: true, complaint });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
