// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  isAllowedOrigin,
  issueGuestToken,
  parseAllowedOrigins,
  readTokenConfig,
} from "@/lib/voice-token";

/** Reads the unverified JWT payload for assertions only. */
function decodeJwt(token: string): Record<string, unknown> {
  const payload = token.split(".")[1];
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
}

describe("token route helpers", () => {
  it("returns null when LiveKit settings are missing", () => {
    expect(readTokenConfig({})).toBeNull();
    expect(
      readTokenConfig({
        LIVEKIT_URL: "https://not-ws.example.com",
        LIVEKIT_API_KEY: "key",
        LIVEKIT_API_SECRET: "secret",
      }),
    ).toBeNull();
  });

  it("reads a valid config and clamps the token lifetime", () => {
    const config = readTokenConfig({
      LIVEKIT_URL: "wss://demo.livekit.cloud",
      LIVEKIT_API_KEY: "key",
      LIVEKIT_API_SECRET: "secret",
      LIVEKIT_TOKEN_TTL_SECONDS: "999999",
    });
    expect(config?.tokenTtlSeconds).toBe(600);
  });

  it("allows same-host and listed origins only", () => {
    expect(isAllowedOrigin("https://little-step.vercel.app", "little-step.vercel.app")).toBe(true);
    expect(isAllowedOrigin("https://evil.example.com", "little-step.vercel.app")).toBe(false);
    expect(
      isAllowedOrigin("http://localhost:3000", "localhost:3000", ["http://localhost:3000"]),
    ).toBe(true);
    expect(isAllowedOrigin("not a url", "localhost:3000")).toBe(false);
  });

  it("parses an allowed origin list safely", () => {
    expect(parseAllowedOrigins("https://a.vercel.app, http://localhost:3000, bad")).toEqual([
      "https://a.vercel.app",
      "http://localhost:3000",
    ]);
    expect(parseAllowedOrigins(undefined)).toEqual([]);
  });

  it("issues a short-lived token scoped to one fresh room", async () => {
    const allowed = await issueGuestToken({
      livekitUrl: "wss://demo.livekit.cloud",
      apiKey: "test-key",
      apiSecret: "test-secret-that-is-long-enough-for-hs256",
      tokenTtlSeconds: 600,
    });

    const claims = decodeJwt(allowed.token);
    expect(claims.sub).toBe(allowed.identity);
    expect(claims.video).toMatchObject({
      room: allowed.roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: false,
    });
    const start = (claims.nbf ?? claims.iat) as number;
    expect((claims.exp as number) - start).toBeLessThanOrEqual(600);
    expect((claims.exp as number) - start).toBeGreaterThan(0);

    const other = await issueGuestToken({
      livekitUrl: "wss://demo.livekit.cloud",
      apiKey: "test-key",
      apiSecret: "test-secret-that-is-long-enough-for-hs256",
      tokenTtlSeconds: 600,
    });
    expect(other.roomName).not.toBe(allowed.roomName);
  });
});
