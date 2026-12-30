/**
 * Pure mapping from LiveKit agent state to the calm text that the user sees.
 * Kept free of React so it can be unit tested directly.
 */
export type AgentStateLike =
  | "disconnected"
  | "connecting"
  | "pre-connect-buffering"
  | "failed"
  | "initializing"
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | string;

export type IndicatorTone = "calm" | "speaking" | "thinking" | "waiting";

export interface StatusCopy {
  label: string;
  hint: string;
  tone: IndicatorTone;
}

export function statusForAgentState(
  state: AgentStateLike | undefined,
  agentJoined: boolean,
): StatusCopy {
  if (!agentJoined) {
    return {
      label: "Connecting you",
      hint: "Finding a quiet space for you. One moment.",
      tone: "waiting",
    };
  }

  switch (state) {
    case "listening":
      return {
        label: "Listening",
        hint: "Take your time. I'm here.",
        tone: "calm",
      };
    case "thinking":
      return {
        label: "Thinking",
        hint: "Just a moment.",
        tone: "thinking",
      };
    case "speaking":
      return {
        label: "Speaking",
        hint: "You can interrupt me at any time.",
        tone: "speaking",
      };
    case "initializing":
    case "connecting":
    case "idle":
      return {
        label: "Getting ready",
        hint: "Almost there.",
        tone: "waiting",
      };
    case "failed":
    case "disconnected":
      return {
        label: "Reconnecting",
        hint: "Holding on for a moment.",
        tone: "waiting",
      };
    default:
      return {
        label: "Listening",
        hint: "Take your time. I'm here.",
        tone: "calm",
      };
  }
}
