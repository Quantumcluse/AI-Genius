import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const ROLES = ["Admin", "Premium_User", "Free_User"];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 8,
      maxlength: 72, // bcrypt ignores everything after 72 bytes
      select: false,
    },
    role: { type: String, enum: ROLES, default: "Free_User" },
    sessions: {
      type: [{ _id: false, tokenHash: String, expiresAt: Date }],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
