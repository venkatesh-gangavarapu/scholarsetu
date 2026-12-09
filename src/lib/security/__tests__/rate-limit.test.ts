import { describe, expect, it } from "vitest";
import { checkRateLimit } from "../rate-limit";

describe("API Sliding-Window Rate Limiter", () => {
  it("allows requests within quota and blocks once exceeded", () => {
    const key = `test-bucket-${Date.now()}`;
    const r1 = checkRateLimit({ key, maxRequests: 2, windowMs: 60_000 });
    const r2 = checkRateLimit({ key, maxRequests: 2, windowMs: 60_000 });
    const r3 = checkRateLimit({ key, maxRequests: 2, windowMs: 60_000 });

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
