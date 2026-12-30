import type { CallErrorCode } from "@/lib/session-machine";

/**
 * Maps a browser microphone error to one of our calm error codes.
 * Kept pure so it can be unit tested without a browser.
 */
export function micErrorCode(error: unknown): CallErrorCode {
  const name = (error as { name?: string } | null)?.name ?? "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return "mic-denied";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "no-mic";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "mic-busy";
  }
  return "unknown";
}
