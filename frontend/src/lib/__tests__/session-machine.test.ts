import { describe, expect, it } from "vitest";
import {
  callReducer,
  initialCallState,
  isCallActive,
  type CallState,
  type SessionCredentials,
} from "@/lib/session-machine";

const creds: SessionCredentials = {
  token: "tok",
  serverUrl: "wss://example.livekit.cloud",
  roomName: "little-step-test",
};

function advance(state: CallState, ...actions: Parameters<typeof callReducer>[1][]): CallState {
  return actions.reduce(callReducer, state);
}

describe("voice session state machine", () => {
  it("starts idle", () => {
    expect(initialCallState.status).toBe("idle");
    expect(isCallActive(initialCallState.status)).toBe(false);
  });

  it("moves idle -> requesting-mic -> connecting -> connected", () => {
    let state = callReducer(initialCallState, { type: "START" });
    expect(state.status).toBe("requesting-mic");

    state = callReducer(state, { type: "MIC_GRANTED" });
    expect(state.status).toBe("connecting");

    state = callReducer(state, { type: "TOKEN_READY", credentials: creds });
    expect(state.credentials).toEqual(creds);

    state = callReducer(state, { type: "CONNECTED" });
    expect(state.status).toBe("connected");
    expect(isCallActive(state.status)).toBe(true);
  });

  it("handles reconnect and coming back online", () => {
    const connected = advance(
      initialCallState,
      { type: "START" },
      { type: "MIC_GRANTED" },
      { type: "TOKEN_READY", credentials: creds },
      { type: "CONNECTED" },
    );

    const reconnecting = callReducer(connected, { type: "RECONNECTING" });
    expect(reconnecting.status).toBe("reconnecting");

    const back = callReducer(reconnecting, { type: "CONNECTED" });
    expect(back.status).toBe("connected");
    expect(back.error).toBeNull();
  });

  it("ends a call cleanly and clears credentials", () => {
    const connected = advance(
      initialCallState,
      { type: "START" },
      { type: "MIC_GRANTED" },
      { type: "TOKEN_READY", credentials: creds },
      { type: "CONNECTED" },
    );
    const ended = callReducer(connected, { type: "END_BY_USER" });
    expect(ended.status).toBe("ended");
    expect(ended.credentials).toBeNull();
    expect(ended.error).toBeNull();
  });

  it("records errors with a human message and allows retry", () => {
    const failed = callReducer(initialCallState, {
      type: "FAILED",
      error: { code: "mic-denied", message: "Microphone access is off." },
    });
    expect(failed.status).toBe("error");
    expect(failed.error?.code).toBe("mic-denied");

    const retried = callReducer(failed, { type: "START" });
    expect(retried.status).toBe("requesting-mic");
    expect(retried.error).toBeNull();
  });

  it("ignores late events that do not fit the current state", () => {
    const connecting = advance(
      initialCallState,
      { type: "START" },
      { type: "MIC_GRANTED" },
    );
    // A second START while busy must not restart the flow.
    expect(callReducer(connecting, { type: "START" })).toBe(connecting);
    // CONNECTED before the microphone is granted is ignored.
    const requesting = callReducer(initialCallState, { type: "START" });
    expect(callReducer(requesting, { type: "CONNECTED" })).toBe(requesting);
    // RECONNECTING while only connecting is ignored.
    expect(callReducer(connecting, { type: "RECONNECTING" })).toBe(connecting);
  });

  it("resets to idle", () => {
    const failed = callReducer(initialCallState, {
      type: "FAILED",
      error: { code: "unknown", message: "x" },
    });
    expect(callReducer(failed, { type: "RESET" })).toEqual(initialCallState);
  });
});
