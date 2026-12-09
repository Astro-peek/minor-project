import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", default: null },
    applicationCode: { type: String, default: "" },
    schemeName: { type: String, required: true },
    officerName: { type: String, default: "District Nodal Officer" },
    officerBadgeId: { type: String, default: "N/A" },
    department: { type: String, default: "Public Welfare Dept" },
    complaintType: {
      type: String,
      enum: ["bribe", "delay", "harassment", "misconduct", "doc_reject"],
      required: true,
    },
    description: { type: String, required: true },
    bribeAmount: { type: Number, default: null },
    isAnonymous: { type: Boolean, default: false },
    complainantName: { type: String, default: "Anonymous" },
    complainantPhone: { type: String, default: "" },
    status: {
      type: String,
      enum: ["open", "investigating", "resolved"],
      default: "open",
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);
