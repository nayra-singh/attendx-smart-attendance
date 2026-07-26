import { describe, it, expect } from "vitest";
import { hashDeviceKey, generateDeviceApiKey, apiError, apiSuccess } from "../../src/lib/utils";

describe("Utils", () => {
  describe("Device API keys", () => {
    it("should generate unique keys", () => {
      const k1 = generateDeviceApiKey();
      const k2 = generateDeviceApiKey();
      expect(k1.key).not.toBe(k2.key);
      expect(k1.hash).not.toBe(k2.hash);
    });

    it("should hash consistently", () => {
      const key = "test-key-123";
      const hash1 = hashDeviceKey(key);
      const hash2 = hashDeviceKey(key);
      expect(hash1).toBe(hash2);
    });

    it("should produce 64-char hex hash", () => {
      const hash = hashDeviceKey("any-key");
      expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  describe("API response helpers", () => {
    it("should create error response", () => {
      const res = apiError("Not found", 404, "NOT_FOUND");
      expect(res.status).toBe(404);
    });

    it("should create success response", () => {
      const res = apiSuccess({ data: "test" });
      expect(res.status).toBe(200);
    });
  });
});
