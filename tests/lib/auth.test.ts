import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, createSessionToken, verifySessionToken } from "../../src/lib/auth";
import jwt from "jsonwebtoken";

describe("Auth Library", () => {
  it("should hash and verify passwords", async () => {
    const password = "testpassword123";
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(hash.startsWith("$2")).toBe(true);

    const valid = await verifyPassword(password, hash);
    expect(valid).toBe(true);

    const invalid = await verifyPassword("wrongpassword", hash);
    expect(invalid).toBe(false);
  });

  it("should create and verify JWT tokens", () => {
    const payload = { userId: "test-user-id", role: "ADMIN" };
    const token = createSessionToken(payload);
    expect(token).toBeTruthy();
    expect(typeof token).toBe("string");

    const decoded = verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe("test-user-id");
    expect(decoded?.role).toBe("ADMIN");
  });

  it("should reject invalid tokens", () => {
    const result = verifySessionToken("invalid-token");
    expect(result).toBeNull();
  });

  it("should reject expired tokens", () => {
    const expiredToken = jwt.sign(
      { userId: "test", role: "STUDENT" },
      process.env.AUTH_SECRET || "test-secret",
      { expiresIn: "0s" }
    );
    const result = verifySessionToken(expiredToken);
    expect(result).toBeNull();
  });
});
