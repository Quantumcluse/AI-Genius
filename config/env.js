/**
 * Reads and checks the settings. The server refuses to start with a missing or
 * placeholder secret, because anyone could then sign their own admin token.
 */
const MIN_SECRET_LENGTH = 32;
const PLACEHOLDER = "your_secret_key_here_change_in_production";

const requireSecret = (env, name) => {
  const value = env[name];
  if (!value || value === PLACEHOLDER || value.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `${name} must be set to a random value of at least ${MIN_SECRET_LENGTH} characters. ` +
        `Create one with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
    );
  }
  return value;
};

export const loadConfig = (env = process.env) => {
  const config = {
    port: Number(env.PORT) || 5000,
    mongoUri: env.MONGO_URI,
    accessSecret: requireSecret(env, "ACCESS_TOKEN_SECRET"),
    refreshSecret: requireSecret(env, "REFRESH_TOKEN_SECRET"),
    accessMinutes: Number(env.ACCESS_TOKEN_MINUTES) || 15,
    refreshDays: Number(env.REFRESH_TOKEN_DAYS) || 7,
    loginAttempts: Number(env.LOGIN_ATTEMPTS) || 10,
    production: env.NODE_ENV === "production",
    // Browsers on other origins may call the API only if they are listed here.
    corsOrigins: (env.CORS_ORIGINS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
  if (config.accessSecret === config.refreshSecret) {
    throw new Error("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different");
  }
  return config;
};
