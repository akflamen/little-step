import { NextResponse, type NextRequest } from "next/server";
import { FixedWindowRateLimiter } from "@/lib/rate-limit";
import {
  isAllowedOrigin,
  issueGuestToken,
  parseAllowedOrigins,
  readTokenConfig,
} from "@/lib/voice-token";

// 12 calls per IP per minute: enough for retries, not enough for abuse.
const limiter = new FixedWindowRateLimiter(12, 60_000);

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function noStore(body: unknown, status: number, headers?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);

  if (!isAllowedOrigin(origin, host, allowedOrigins)) {
    return noStore({ error: "forbidden" }, 403);
  }

  // Reject unexpected content types early to keep the surface small.
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType && !contentType.toLowerCase().includes("application/json")) {
    return noStore({ error: "bad_request" }, 400);
  }

  const rate = limiter.check(clientKey(request));
  if (!rate.allowed) {
    return noStore({ error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });
  }

  const config = readTokenConfig();
  if (!config) {
    // Server misconfiguration. Never reveal which value is missing.
    return noStore({ error: "service_unavailable" }, 503);
  }

  try {
    const issued = await issueGuestToken(config);
    return noStore(
      {
        token: issued.token,
        serverUrl: config.livekitUrl,
        roomName: issued.roomName,
        expiresInSeconds: issued.expiresInSeconds,
      },
      200,
    );
  } catch {
    return noStore({ error: "token_failed" }, 500);
  }
}

export function GET() {
  return noStore({ error: "method_not_allowed" }, 405, { Allow: "POST" });
}
