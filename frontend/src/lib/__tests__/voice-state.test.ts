import { describe, expect, it } from "vitest";
import { statusForAgentState } from "@/lib/voice-state";

describe("statusForAgentState", () => {
  it("shows a waiting state until the agent joins", () => {
    const status = statusForAgentState("listening", false);
    expect(status.tone).toBe("waiting");
    expect(status.label).toMatch(/connecting/i);
  });

  it("maps listening", () => {
    const status = statusForAgentState("listening", true);
    expect(status.tone).toBe("calm");
    expect(status.label).toBe("Listening");
  });

  it("maps thinking", () => {
    expect(statusForAgentState("thinking", true).tone).toBe("thinking");
  });

  it("maps speaking and mentions interruptions", () => {
    const status = statusForAgentState("speaking", true);
    expect(status.tone).toBe("speaking");
    expect(status.hint).toMatch(/interrupt/i);
  });

  it("treats initializing as getting ready", () => {
    expect(statusForAgentState("initializing", true).tone).toBe("waiting");
  });

  it("falls back safely for unknown states", () => {
    expect(statusForAgentState("something-new", true).tone).toBe("calm");
  });
});
