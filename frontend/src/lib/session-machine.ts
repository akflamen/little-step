/**
 * Voice session state machine. Pure reducer so every transition is testable
 * without a browser or LiveKit connection.
 */
export type CallStatus =
  | "idle"
  | "requesting-mic"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "ended"
  | "error";

export type CallErrorCode =
  | "unsupported"
  | "mic-denied"
  | "no-mic"
  | "mic-busy"
  | "token-failed"
  | "connection-failed"
  | "connection-lost"
  | "agent-timeout"
  | "agent-left"
  | "unknown";

export interface CallError {
  code: CallErrorCode;
  message: string;
}

export interface SessionCredentials {
  token: string;
  serverUrl: string;
  roomName: string;
}

export interface CallState {
  status: CallStatus;
  error: CallError | null;
  credentials: SessionCredentials | null;
}

export type CallAction =
  | { type: "START" }
  | { type: "MIC_GRANTED" }
  | { type: "TOKEN_READY"; credentials: SessionCredentials }
  | { type: "CONNECTED" }
  | { type: "RECONNECTING" }
  | { type: "END_BY_USER" }
  | { type: "FAILED"; error: CallError }
  | { type: "RESET" };

export const initialCallState: CallState = {
  status: "idle",
  error: null,
  credentials: null,
};

export function callReducer(state: CallState, action: CallAction): CallState {
  switch (action.type) {
    case "START":
      if (state.status !== "idle" && state.status !== "ended" && state.status !== "error") {
        return state;
      }
      return { status: "requesting-mic", error: null, credentials: state.credentials };

    case "MIC_GRANTED":
      if (state.status !== "requesting-mic") return state;
      return { ...state, status: "connecting", error: null };

    case "TOKEN_READY":
      if (state.status !== "connecting") return state;
      return { ...state, credentials: action.credentials };

    case "CONNECTED":
      if (state.status !== "connecting" && state.status !== "reconnecting") return state;
      return { ...state, status: "connected", error: null };

    case "RECONNECTING":
      if (state.status !== "connected") return state;
      return { ...state, status: "reconnecting" };

    case "END_BY_USER":
      if (state.status === "idle") return state;
      return { status: "ended", error: null, credentials: null };

    case "FAILED":
      return { status: "error", error: action.error, credentials: null };

    case "RESET":
      return initialCallState;

    default:
      return state;
  }
}

/** True while a call UI (connecting, connected, reconnecting) should be shown. */
export function isCallActive(status: CallStatus): boolean {
  return status === "connecting" || status === "connected" || status === "reconnecting";
}

const ERROR_MESSAGES: Record<CallErrorCode, string> = {
  unsupported:
    "This browser cannot use the microphone for voice calls. Please try a recent version of Chrome, Edge, Safari or Firefox.",
  "mic-denied":
    "Microphone access is off. You can allow it in your browser settings, then try again.",
  "no-mic": "I couldn't find a microphone. Please connect one, then try again.",
  "mic-busy":
    "Your microphone is being used by another app. Please close that app, then try again.",
  "token-failed": "I couldn't start a private session just now. Please try again in a moment.",
  "connection-failed":
    "I couldn't connect right now. Please check your internet and try again.",
  "connection-lost": "The connection dropped. You can start a new conversation whenever you're ready.",
  "agent-timeout":
    "The companion didn't join in time. It may be taking a short break. Please try again in a moment.",
  "agent-left":
    "The companion left the conversation. You can start a new one whenever you're ready.",
  unknown: "Something went wrong. Please try again in a moment.",
};

export function callError(code: CallErrorCode, override?: string): CallError {
  return { code, message: override ?? ERROR_MESSAGES[code] };
}
