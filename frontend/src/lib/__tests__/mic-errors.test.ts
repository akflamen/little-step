import { describe, expect, it } from "vitest";
import { micErrorCode } from "@/lib/mic-errors";
import { callError } from "@/lib/session-machine";

describe("micErrorCode", () => {
  it("maps a denied permission to mic-denied", () => {
    expect(micErrorCode({ name: "NotAllowedError" })).toBe("mic-denied");
    expect(micErrorCode({ name: "PermissionDeniedError" })).toBe("mic-denied");
    expect(micErrorCode({ name: "SecurityError" })).toBe("mic-denied");
  });

  it("maps a missing device to no-mic", () => {
    expect(micErrorCode({ name: "NotFoundError" })).toBe("no-mic");
  });

  it("maps a busy microphone to mic-busy", () => {
    expect(micErrorCode({ name: "NotReadableError" })).toBe("mic-busy");
    expect(micErrorCode({ name: "TrackStartError" })).toBe("mic-busy");
  });

  it("maps unknown failures to unknown", () => {
    expect(micErrorCode(new Error("boom"))).toBe("unknown");
    expect(micErrorCode(null)).toBe("unknown");
  });

  it("gives calm, human messages with no stack traces", () => {
    for (const code of ["mic-denied", "no-mic", "mic-busy", "unsupported"] as const) {
      const error = callError(code);
      expect(error.message.length).toBeGreaterThan(10);
      expect(error.message).not.toMatch(/error:|stack|exception/i);
    }
  });
});
