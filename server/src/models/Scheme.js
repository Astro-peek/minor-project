import mongoose from "mongoose";

const schemeSchema = new mongoose.Schema(
  {
    schemeNumber: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Health", "Education", "Employment", "Agriculture", "Housing", "Women", "Business"],
      required: true,
    },
    benefit: { type: String, required: true },
    benefitNum: { type: Number, required: true },
    description: { type: String, required: true },
    descHi: { type: String, required: true },
    ministry: { type: String, required: true },
    deadline: { type: String, default: "Ongoing" },
    applyLink: { type: String, required: true },
    maxProcessingDays: { type: Number, default: 30 },
    eligibility: {
      maxIncome: { type: Number, required: true },
      categories: [{ type: String }],
      occupations: [{ type: String }],
      genders: [{ type: String }],
      states: [{ type: String }],
    },
    requiredDocs: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Scheme", schemeSchema);
