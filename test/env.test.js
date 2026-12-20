import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "../config/env.js";

const A = "a".repeat(40);
const B = "b".repeat(40);

test("weak, missing or shared secrets stop the server", () => {
  const load = (access, refresh) =>
    loadConfig({ ACCESS_TOKEN_SECRET: access, REFRESH_TOKEN_SECRET: refresh });
  assert.throws(() => load(undefined, B), /ACCESS_TOKEN_SECRET/);
  assert.throws(() => load(A, "short"), /REFRESH_TOKEN_SECRET/);
  assert.throws(() => load("your_secret_key_here_change_in_production", B), /ACCESS_TOKEN_SECRET/);
  assert.throws(() => load(A, A), /different/);
  assert.equal(load(A, B).port, 5000);
});

test("origins are read from a comma separated list", () => {
  const config = loadConfig({
    ACCESS_TOKEN_SECRET: A,
    REFRESH_TOKEN_SECRET: B,
    CORS_ORIGINS: "http://localhost:3000, https://example.com",
  });
  assert.deepEqual(config.corsOrigins, ["http://localhost:3000", "https://example.com"]);
});
