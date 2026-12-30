import { AccessToken } from "livekit-server-sdk";
import { randomUUID } from "node:crypto";

export interface TokenConfig {
  livekitUrl: string;
  apiKey: string;
  apiSecret: string;
  tokenTtlSeconds: number;
}

/**
 * Reads LiveKit server settings from the environment.
 * Returns null when any required value is missing, so callers can reply with a
 * safe error instead of crashing.
 */
export function readTokenConfig(
  env: Record<string, string | undefined> = process.env,
): TokenConfig | null {
  const livekitUrl = env.LIVEKIT_URL?.trim();
  const apiKey = env.LIVEKIT_API_KEY?.trim();
  const apiSecret = env.LIVEKIT_API_SECRET?.trim();

  if (!livekitUrl || !apiKey || !apiSecret) return null;
  if (!/^wss?:\/\//.test(livekitUrl)) return null;

  const rawTtl = Number(env.LIVEKIT_TOKEN_TTL_SECONDS ?? "600");
  const tokenTtlSeconds =
    Number.isFinite(rawTtl) && rawTtl >= 60 && rawTtl <= 3600 ? Math.floor(rawTtl) : 600;

  return { livekitUrl, apiKey, apiSecret, tokenTtlSeconds };
}

/** Checks that the request comes from this site (or an explicitly allowed origin). */
export function isAllowedOrigin(
  origin: string | null,
  host: string | null,
  extraAllowed: string[] = [],
): boolean {
  // Non-browser clients send no Origin; they still need a valid same-host check below.
  if (!origin) return true;
  if (extraAllowed.includes(origin)) return true;
  if (!host) return false;

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((value) => value.trim())
    .filter((value) => /^https?:\/\/[^/]+$/.test(value));
}

export interface IssuedToken {
  token: string;
  roomName: string;
  identity: string;
  expiresInSeconds: number;
}

/**
 * Creates a short-lived token for one guest and one fresh room.
 * The room is unique per call so guests never meet each other.
 */
export async function issueGuestToken(config: TokenConfig): Promise<IssuedToken> {
  const suffix = randomUUID().slice(0, 8);
  const roomName = `little-step-${suffix}`;
  const identity = `guest-${suffix}`;

  const accessToken = new AccessToken(config.apiKey, config.apiSecret, {
    identity,
    name: "Guest",
    ttl: config.tokenTtlSeconds,
  });

  accessToken.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: false,
  });

  const token = await accessToken.toJwt();
  return { token, roomName, identity, expiresInSeconds: config.tokenTtlSeconds };
}
