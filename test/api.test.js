import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../app.js";
import { loadConfig } from "../config/env.js";
import User from "../models/User.js";

const ENV = {
  ACCESS_TOKEN_SECRET: "a".repeat(40),
  REFRESH_TOKEN_SECRET: "r".repeat(40),
  CORS_ORIGINS: "https://app.example.com",
  LOGIN_ATTEMPTS: "3",
};
const PASSWORD = "correct-horse-1";

let mongo;
let app;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  app = createApp(loadConfig(ENV)); // A new app also has a new rate limiter.
  await User.deleteMany({});
  await User.create([
    { email: "admin@example.com", password: PASSWORD, role: "Admin" },
    { email: "premium@example.com", password: PASSWORD, role: "Premium_User" },
    { email: "free@example.com", password: PASSWORD, role: "Free_User" },
  ]);
});

const login = (email, password = PASSWORD) =>
  request(app).post("/api/auth/login").send({ email, password });
const cookieOf = (res) => res.headers["set-cookie"][0].split(";")[0];
const refresh = (cookie) => request(app).post("/api/auth/refresh").set("Cookie", cookie);
const bearer = (token) => ["Authorization", `Bearer ${token}`];

describe("login", () => {
  test("returns an access token and a protected cookie", async () => {
    const res = await login("Admin@Example.com ");
    assert.equal(res.status, 200);
    assert.ok(res.body.accessToken);
    const cookie = res.headers["set-cookie"][0];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
    assert.match(cookie, /Path=\/api\/auth/);
  });

  test("gives the same answer for a wrong password and an unknown user", async () => {
    const wrong = await login("admin@example.com", "wrong-password");
    const unknown = await login("nobody@example.com");
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.deepEqual(wrong.body, unknown.body);
  });

  test("rejects query operators in place of text", async () => {
    const res = await login({ $ne: null });
    assert.equal(res.status, 400);
  });

  test("blocks repeated failures", async () => {
    for (let i = 0; i < 3; i += 1) assert.equal((await login("admin@example.com", "x")).status, 401);
    assert.equal((await login("admin@example.com", "x")).status, 429);
  });

  test("stores neither the password nor the refresh token", async () => {
    const token = cookieOf(await login("admin@example.com")).split("=")[1];
    const user = await User.findOne({ email: "admin@example.com" }).select("+password +sessions");
    assert.notEqual(user.password, PASSWORD);
    assert.equal(user.sessions.length, 1);
    assert.notEqual(user.sessions[0].tokenHash, token);
  });
});

describe("roles", () => {
  const routes = [
    ["get", "/api/ai/free-model", { admin: 200, premium: 200, free: 200 }],
    ["post", "/api/ai/premium-model", { admin: 200, premium: 200, free: 403 }],
    ["delete", "/api/ai/purge-cache", { admin: 200, premium: 403, free: 403 }],
  ];
  for (const [method, path, expected] of routes) {
    test(`${method.toUpperCase()} ${path}`, async () => {
      assert.equal((await request(app)[method](path)).status, 401);
      for (const [name, status] of Object.entries(expected)) {
        const { body } = await login(`${name}@example.com`);
        const res = await request(app)[method](path).set(...bearer(body.accessToken));
        assert.equal(res.status, status, name);
      }
    });
  }
});

describe("tokens", () => {
  test("a refresh token is not accepted as an access token", async () => {
    const token = cookieOf(await login("admin@example.com")).split("=")[1];
    const res = await request(app).get("/api/ai/free-model").set(...bearer(token));
    assert.equal(res.status, 401);
  });

  test("unsigned, foreign and expired tokens are rejected", async () => {
    const claims = { role: "Admin" };
    const forged = [
      jwt.sign(claims, null, { algorithm: "none" }),
      jwt.sign(claims, "another-secret"),
      jwt.sign(claims, ENV.ACCESS_TOKEN_SECRET, { expiresIn: -1 }),
    ];
    for (const token of forged) {
      const res = await request(app).delete("/api/ai/purge-cache").set(...bearer(token));
      assert.equal(res.status, 401);
    }
  });

  test("refreshing replaces the refresh token", async () => {
    const first = cookieOf(await login("free@example.com"));
    const res = await refresh(first);
    assert.equal(res.status, 200);
    assert.ok(res.body.accessToken);
    assert.notEqual(cookieOf(res), first);
    assert.equal((await refresh(cookieOf(res))).status, 200);
  });

  test("reusing an old refresh token closes every session", async () => {
    const first = cookieOf(await login("free@example.com"));
    const second = cookieOf(await refresh(first));
    assert.equal((await refresh(first)).status, 401);
    assert.equal((await refresh(second)).status, 401);
  });

  test("two refreshes at once cannot both succeed", async () => {
    const cookie = cookieOf(await login("free@example.com"));
    const results = await Promise.all([refresh(cookie), refresh(cookie)]);
    assert.equal(results.filter((res) => res.status === 200).length, 1);
  });

  test("logout ends the session and works without one", async () => {
    const cookie = cookieOf(await login("free@example.com"));
    const logout = () => request(app).post("/api/auth/logout").set("Cookie", cookie);
    assert.equal((await logout()).status, 200);
    assert.equal((await refresh(cookie)).status, 401);
    assert.equal((await logout()).status, 200);
    const broken = await request(app).post("/api/auth/logout").set("Cookie", "refreshToken=junk");
    assert.equal(broken.status, 200);
  });
});

describe("server", () => {
  test("unknown paths and broken JSON get client errors", async () => {
    assert.equal((await request(app).get("/nothing")).status, 404);
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{broken");
    assert.equal(res.status, 400);
  });

  test("only listed origins are allowed", async () => {
    const header = async (origin) =>
      (await request(app).get("/health").set("Origin", origin)).headers[
        "access-control-allow-origin"
      ];
    assert.equal(await header("https://app.example.com"), "https://app.example.com");
    assert.equal(await header("https://evil.example.com"), undefined);
  });
});
