import mongoose from "mongoose";

const stageEntrySchema = new mongoose.Schema(
  {
    completedDate: { type: Date, default: null },
    expectedDate: { type: Date, default: null },
  },
  { _id: false }
);

const documentItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameHi: { type: String, default: "" },
  status: { type: String, enum: ["submitted", "pending", "missing"], default: "pending" },
  required: { type: Boolean, default: true },
  fileUrl: { type: String, default: null },
  fileName: { type: String, default: null },
});

const instalmentItemSchema = new mongoose.Schema({
  label: { type: String, required: true },
  labelHi: { type: String, default: "" },
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ["paid", "pending", "upcoming"], default: "upcoming" },
});

const applicationSchema = new mongoose.Schema(
  {
    applicationCode: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    schemeId: { type: mongoose.Schema.Types.ObjectId, ref: "Scheme", default: null },
    schemeName: { type: String, required: true },
    schemeNameHi: { type: String, default: "" },
    schemeCategory: { type: String, required: true },
    benefit: { type: String, required: true },
    benefitNum: { type: Number, default: 0 },
    applicantName: { type: String, required: true },
    income: { type: Number, default: 0 },
    category: { type: String, default: "general" },
    occupation: { type: String, default: "farmer" },
    state: { type: String, default: "Madhya Pradesh" },
    appliedDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["applied", "verified", "approved", "disbursed", "rejected"],
      default: "applied",
    },
    stages: {
      applied: { type: stageEntrySchema, default: () => ({}) },
      verified: { type: stageEntrySchema, default: () => ({}) },
      approved: { type: stageEntrySchema, default: () => ({}) },
      disbursed: { type: stageEntrySchema, default: () => ({}) },
    },
    documents: [documentItemSchema],
    instalments: [instalmentItemSchema],
    officer: {
      name: { type: String, default: "Assignment Pending" },
      badgeId: { type: String, default: "PENDING" },
      department: { type: String, default: "District Welfare Cell" },
      maxProcessingDays: { type: Number, default: 30 },
      assignedDate: { type: Date, default: Date.now },
    },
    nextStep: {
      en: { type: String, default: "Application logged. Verification officer will review uploaded records." },
      hi: { type: String, default: "आवेदन दर्ज हो गया है। सत्यापन अधिकारी आपके दस्तावेज़ों की समीक्षा करेंगे।" },
      action: { type: String, default: "Review Document Checklist" },
      urgency: { type: String, enum: ["high", "medium", "low"], default: "medium" },
    },
    uploadedFile: {
      fileName: { type: String, default: null },
      fileUrl: { type: String, default: null },
    },
    rejectionReason: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
