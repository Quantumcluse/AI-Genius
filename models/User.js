import mongoose from "mongoose";
import bcryptjs from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: ["Admin", "Premium_User", "Free_User"],
      default: "Free_User",
    },
    refreshTokens: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Hash password before saving user document
 * Only hash if password is modified or new
 */
userSchema.pre("save", async function (next) {
  // Only hash if password is new or modified
  if (!this.isModified("password")) {
    return next();
  }

  try {
    // Generate salt and hash password
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Compare password with hashed password
 * @param {string} enteredPassword - Password to compare
 * @returns {Promise<boolean>}
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

/**
 * Add refresh token to user's token array
 * @param {string} token - Refresh token to add
 */
userSchema.methods.addRefreshToken = function (token) {
  if (!this.refreshTokens.includes(token)) {
    this.refreshTokens.push(token);
  }
};

/**
 * Remove refresh token from user's token array
 * @param {string} token - Refresh token to remove
 */
userSchema.methods.removeRefreshToken = function (token) {
  this.refreshTokens = this.refreshTokens.filter((t) => t !== token);
};

/**
 * Check if token exists in user's token array
 * @param {string} token - Token to check
 * @returns {boolean}
 */
userSchema.methods.hasRefreshToken = function (token) {
  return this.refreshTokens.includes(token);
};

const User = mongoose.model("User", userSchema);

export default User;
