"use client";

import { useCallback, useRef } from "react";
import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";
import { CallScreen } from "@/components/CallScreen";
import { Landing } from "@/components/Landing";
import { useVoiceSession } from "@/hooks/useVoiceSession";
import type { CallErrorCode } from "@/lib/session-machine";

export function Companion() {
  const {
    state,
    start,
    end,
    reset,
    fail,
    markConnected,
    markReconnecting,
  } = useVoiceSession();

  // True after the user presses End, so LiveKit's onDisconnected does not
  // get reported as a connection failure.
  const endingRef = useRef(false);

  const handleStart = useCallback(() => {
    endingRef.current = false;
    void start();
  }, [start]);

  const handleEnd = useCallback(() => {
    endingRef.current = true;
    end();
  }, [end]);

  const handleDisconnected = useCallback(() => {
    if (endingRef.current) return;
    fail("connection-lost");
  }, [fail]);

  const handleFailure = useCallback(
    (code: CallErrorCode) => {
      endingRef.current = true;
      fail(code);
    },
    [fail],
  );

  const credentials = state.credentials;
  const inCall =
    Boolean(credentials) &&
    (state.status === "connecting" ||
      state.status === "connected" ||
      state.status === "reconnecting");

  if (inCall && credentials) {
    return (
      <div className="w-full max-w-xl">
        <LiveKitRoom
          token={credentials.token}
          serverUrl={credentials.serverUrl}
          connect
          audio={{
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          }}
          video={false}
          options={{ adaptiveStream: true, dynacast: true }}
          connectOptions={{ autoSubscribe: true }}
          onConnected={markConnected}
          onDisconnected={handleDisconnected}
          onError={() => handleFailure("connection-failed")}
          onMediaDeviceFailure={() => handleFailure("mic-denied")}
        >
          <CallScreen
            onEnd={handleEnd}
            onFailure={handleFailure}
            onConnected={markConnected}
            onReconnecting={markReconnecting}
            reconnecting={state.status === "reconnecting"}
          />
        </LiveKitRoom>
      </div>
    );
  }

  const busy = state.status === "requesting-mic";
  const busyLabel = state.status === "requesting-mic" ? "Waiting for microphone…" : "Connecting…";
  const notice =
    state.status === "ended"
      ? "The call ended. You can start again whenever you like."
      : null;

  return (
    <div className="w-full max-w-xl">
      <Landing onStart={handleStart} busy={busy} busyLabel={busyLabel} notice={notice} />

      {state.status === "error" && state.error ? (
        <div
          role="alert"
          className="animate-rise mx-auto mt-8 max-w-md rounded-2xl border border-line bg-white/70 px-6 py-5 text-center"
        >
          <p className="text-sm leading-relaxed text-ink">{state.error.message}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              className="min-h-11 rounded-full bg-sage px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-deep"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={reset}
              className="min-h-11 rounded-full px-4 py-2.5 text-sm text-muted underline-offset-4 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
