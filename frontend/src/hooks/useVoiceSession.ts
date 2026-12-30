"use client";

import { useCallback, useReducer, useRef } from "react";
import { micErrorCode } from "@/lib/mic-errors";
import {
  callError,
  callReducer,
  initialCallState,
  isCallActive,
  type CallErrorCode,
  type SessionCredentials,
} from "@/lib/session-machine";

/**
 * Owns the voice-session lifecycle: permission -> token -> connect -> call.
 * LiveKitRoom reports connection events back through these callbacks.
 */
export function useVoiceSession() {
  const [state, dispatch] = useReducer(callReducer, initialCallState);
  const startingRef = useRef(false);

  const start = useCallback(async () => {
    if (startingRef.current) return;
    startingRef.current = true;

    try {
      dispatch({ type: "START" });

      // 1. Browser support
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof window === "undefined" ||
        !window.isSecureContext
      ) {
        dispatch({ type: "FAILED", error: callError("unsupported") });
        return;
      }

      // 2. Ask for the microphone before anything else, so the user understands
      //    why the browser prompt appears. The stream is released at once;
      //    LiveKit opens its own capture after the room connects.
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
      } catch (error) {
        dispatch({ type: "FAILED", error: callError(micErrorCode(error)) });
        return;
      }
      stream.getTracks().forEach((track) => track.stop());
      dispatch({ type: "MIC_GRANTED" });

      // 3. Ask our server for a short-lived room token.
      let credentials: SessionCredentials;
      try {
        const response = await fetch("/api/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
          cache: "no-store",
        });
        if (!response.ok) {
          dispatch({ type: "FAILED", error: callError("token-failed") });
          return;
        }
        const data = (await response.json()) as Partial<SessionCredentials>;
        if (!data.token || !data.serverUrl) {
          dispatch({ type: "FAILED", error: callError("token-failed") });
          return;
        }
        credentials = {
          token: data.token,
          serverUrl: data.serverUrl,
          roomName: data.roomName ?? "",
        };
      } catch {
        dispatch({ type: "FAILED", error: callError("connection-failed") });
        return;
      }

      dispatch({ type: "TOKEN_READY", credentials });
    } finally {
      startingRef.current = false;
    }
  }, []);

  const markConnected = useCallback(() => dispatch({ type: "CONNECTED" }), []);
  const markReconnecting = useCallback(() => dispatch({ type: "RECONNECTING" }), []);
  const end = useCallback(() => dispatch({ type: "END_BY_USER" }), []);
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  const fail = useCallback((code: CallErrorCode, message?: string) => {
    dispatch({ type: "FAILED", error: callError(code, message) });
  }, []);

  return {
    state,
    active: isCallActive(state.status),
    start,
    end,
    reset,
    fail,
    markConnected,
    markReconnecting,
  };
}
