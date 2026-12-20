import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

const ALGORITHM = "HS256";

/**
 * Creates and checks tokens. Access and refresh tokens use different secrets,
 * so one can never be used in place of the other.
 */
export const createTokenService = ({ accessSecret, refreshSecret, accessMinutes, refreshDays }) => ({
  signAccess: (user) =>
    jwt.sign({ email: user.email, role: user.role }, accessSecret, {
      algorithm: ALGORITHM,
      subject: String(user._id),
      expiresIn: accessMinutes * 60,
    }),

  /** The random id makes every refresh token unique, even within one second. */
  signRefresh: (user) =>
    jwt.sign({}, refreshSecret, {
      algorithm: ALGORITHM,
      subject: String(user._id),
      jwtid: randomUUID(),
      expiresIn: refreshDays * 24 * 60 * 60,
    }),

  /** Both return the payload, or null if the token is invalid or expired. */
  verifyAccess: (token) => verify(token, accessSecret),
  verifyRefresh: (token) => verify(token, refreshSecret),
});

const verify = (token, secret) => {
  try {
    return jwt.verify(token, secret, { algorithms: [ALGORITHM] });
  } catch {
    return null;
  }
};

/** Only this hash is stored, so a leaked database contains no usable tokens. */
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");
