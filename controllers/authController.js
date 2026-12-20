import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { hashToken } from "../utils/tokenUtils.js";

const COOKIE = "refreshToken";
const MAX_SESSIONS = 5;

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("no-such-user", 10);

const unauthorized = (res, message) => res.status(401).json({ success: false, message });

export const createAuthController = (config, tokens) => {
  const lifetime = config.refreshDays * 24 * 60 * 60 * 1000;
  const cookieOptions = {
    httpOnly: true,
    secure: config.production,
    sameSite: "strict",
    path: "/api/auth",
  };

  /** Creates a refresh token, sets the cookie and returns what to store. */
  const openSession = (res, user) => {
    const token = tokens.signRefresh(user);
    res.cookie(COOKIE, token, { ...cookieOptions, maxAge: lifetime });
    return { tokenHash: hashToken(token), expiresAt: new Date(Date.now() + lifetime) };
  };

  /** POST /api/auth/login */
  const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};

    // Objects such as {"$ne": null} must never reach the database query.
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide an email and password" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+password +sessions"
    );
    const matches = user
      ? await user.matchPassword(password)
      : await bcrypt.compare(password, DUMMY_HASH);
    if (!user || !matches) return unauthorized(res, "Invalid credentials");

    const current = user.sessions.filter((session) => session.expiresAt > new Date());
    user.sessions = [...current, openSession(res, user)].slice(-MAX_SESSIONS);
    await user.save();

    return res.status(200).json({ success: true, accessToken: tokens.signAccess(user) });
  });

  /**
   * POST /api/auth/refresh
   * Each refresh token works once and is replaced by a new one. If an old one
   * comes back, it was copied, so every session of that user is closed.
   */
  const refresh = asyncHandler(async (req, res) => {
    const token = req.cookies[COOKIE];
    const payload = typeof token === "string" ? tokens.verifyRefresh(token) : null;
    if (!payload) return unauthorized(res, "Refresh token is not valid");

    const tokenHash = hashToken(token);
    // One atomic step, so two requests at once cannot both use the token.
    const user = await User.findOneAndUpdate(
      { _id: payload.sub, "sessions.tokenHash": tokenHash },
      { $pull: { sessions: { tokenHash } } },
      { returnDocument: "after" }
    );
    if (!user) {
      await User.updateOne({ _id: payload.sub }, { $set: { sessions: [] } });
      res.clearCookie(COOKIE, cookieOptions);
      return unauthorized(res, "Refresh token is not valid");
    }

    await User.updateOne({ _id: user._id }, { $push: { sessions: openSession(res, user) } });
    return res.status(200).json({ success: true, accessToken: tokens.signAccess(user) });
  });

  /** POST /api/auth/logout. Succeeds even if the session has already ended. */
  const logout = asyncHandler(async (req, res) => {
    const token = req.cookies[COOKIE];
    const payload = typeof token === "string" ? tokens.verifyRefresh(token) : null;
    if (payload) {
      await User.updateOne(
        { _id: payload.sub },
        { $pull: { sessions: { tokenHash: hashToken(token) } } }
      );
    }
    res.clearCookie(COOKIE, cookieOptions);
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  });

  return { login, refresh, logout };
};
