import { describe, expect, it } from "vitest";
import { FixedWindowRateLimiter } from "@/lib/rate-limit";

describe("FixedWindowRateLimiter", () => {
  it("allows requests up to the limit, then blocks", () => {
    const now = 1_000;
    const limiter = new FixedWindowRateLimiter(3, 10_000, () => now);

    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(true);

    const blocked = limiter.check("ip-1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("keeps separate buckets per key", () => {
    const limiter = new FixedWindowRateLimiter(1, 10_000, () => 1_000);
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("b").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });

  it("allows again after the window passes", () => {
    let now = 1_000;
    const limiter = new FixedWindowRateLimiter(1, 10_000, () => now);
    expect(limiter.check("ip").allowed).toBe(true);
    expect(limiter.check("ip").allowed).toBe(false);
    now += 10_001;
    expect(limiter.check("ip").allowed).toBe(true);
  });
});
