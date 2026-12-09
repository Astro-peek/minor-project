import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["citizen", "admin"], default: "citizen" },
    profile: {
      income: { type: Number, default: 220000 },
      category: {
        type: String,
        enum: ["general", "obc", "sc", "st", "ews", "minority"],
        default: "obc",
      },
      occupation: {
        type: String,
        enum: ["farmer", "unemployed", "student", "salaried", "self", "homemaker"],
        default: "farmer",
      },
      gender: {
        type: String,
        enum: ["male", "female", "other"],
        default: "male",
      },
      state: { type: String, default: "Madhya Pradesh" },
      aadhaarLast4: { type: String, default: "" },
      digilockerVerified: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
