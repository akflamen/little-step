"use client";

import { useEffect, useRef, useState } from "react";
import {
  BarVisualizer,
  RoomAudioRenderer,
  useConnectionState,
  useLocalParticipant,
  useVoiceAssistant,
} from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { EndCallIcon, MicIcon } from "@/components/icons";
import { statusForAgentState } from "@/lib/voice-state";
import type { CallErrorCode } from "@/lib/session-machine";

const AGENT_JOIN_TIMEOUT_MS = 25_000;

interface CallScreenProps {
  onEnd: () => void;
  onFailure: (code: CallErrorCode) => void;
  onConnected: () => void;
  onReconnecting: () => void;
  reconnecting: boolean;
}

export function CallScreen({
  onEnd,
  onFailure,
  onConnected,
  onReconnecting,
  reconnecting,
}: CallScreenProps) {
  const { state: agentState, agent, audioTrack } = useVoiceAssistant();
  const connectionState = useConnectionState();
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();
  const [muteBusy, setMuteBusy] = useState(false);
  const [muteError, setMuteError] = useState(false);

  const agentSeenRef = useRef(false);
  const failureSentRef = useRef(false);

  // Reflect LiveKit reconnects in the app state.
  useEffect(() => {
    if (connectionState === ConnectionState.Reconnecting) {
      onReconnecting();
    } else if (connectionState === ConnectionState.Connected) {
      onConnected();
    }
  }, [connectionState, onConnected, onReconnecting]);

  // If the companion never joins, or leaves mid-call, fail honestly.
  useEffect(() => {
    failureSentRef.current = false;
    if (agent) {
      agentSeenRef.current = true;
      return;
    }

    if (agentSeenRef.current) {
      // Small grace period: agent participants can flicker during a reconnect.
      const leaveTimer = setTimeout(() => {
        if (!agentSeenRef.current) return;
        if (failureSentRef.current) return;
        failureSentRef.current = true;
        onFailure("agent-left");
      }, 3_000);
      // If the agent comes back before the timer, the next effect run clears it.
      return () => clearTimeout(leaveTimer);
    }

    const joinTimer = setTimeout(() => {
      if (agentSeenRef.current || failureSentRef.current) return;
      failureSentRef.current = true;
      onFailure("agent-timeout");
    }, AGENT_JOIN_TIMEOUT_MS);

    return () => clearTimeout(joinTimer);
  }, [agent, onFailure]);

  useEffect(() => {
    if (agent) {
      onConnected();
    }
  }, [agent, onConnected]);

  const status = statusForAgentState(agentState, Boolean(agent));

  async function toggleMute() {
    if (muteBusy) return;
    setMuteBusy(true);
    setMuteError(false);
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      setMuteError(true);
    } finally {
      setMuteBusy(false);
    }
  }

  return (
    <section
      className="animate-rise mx-auto flex w-full max-w-md flex-col items-center text-center"
      aria-label="Voice conversation"
    >
      <RoomAudioRenderer />

      <p className="text-sm tracking-wide text-muted">Little Step</p>

      <div className="relative mt-10 flex h-40 w-40 items-center justify-center">
        <span
          aria-hidden="true"
          className="animate-ripple absolute inset-0 rounded-full border border-sage/40"
        />
        <span
          aria-hidden="true"
          className={`animate-breathe absolute inset-3 rounded-full ${
            status.tone === "speaking" ? "bg-sage-soft" : "bg-warm"
          }`}
        />
        <div className="relative flex h-16 items-end justify-center gap-1.5" aria-hidden="true">
          <BarVisualizer
            state={agentState}
            barCount={5}
            track={audioTrack}
            options={{ minHeight: 6 }}
            style={{ height: "3.5rem", width: "5.5rem" }}
          />
        </div>
      </div>

      <div className="mt-8 min-h-20" aria-live="polite" role="status">
        <p className="font-serif text-2xl text-ink sm:text-[1.7rem]">
          {reconnecting ? "Reconnecting…" : status.label}
        </p>
        <p className="mt-2 text-sm text-muted">
          {reconnecting ? "Hold on, staying with you." : status.hint}
        </p>
      </div>

      <div className="mt-10 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={toggleMute}
          disabled={muteBusy}
          aria-pressed={!isMicrophoneEnabled}
          aria-label={isMicrophoneEnabled ? "Mute microphone" : "Unmute microphone"}
          className={`inline-flex h-16 w-16 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-deep disabled:opacity-60 ${
            isMicrophoneEnabled
              ? "border-line bg-white/70 text-ink hover:bg-white"
              : "border-transparent bg-ink text-white hover:bg-sage-deep"
          }`}
        >
          <MicIcon className="h-6 w-6" off={!isMicrophoneEnabled} />
        </button>

        <button
          type="button"
          onClick={onEnd}
          aria-label="End conversation"
          className="inline-flex h-16 items-center justify-center gap-2 rounded-full bg-[#b4553f] px-7 text-base font-medium text-white transition-colors duration-200 hover:bg-[#9a4632] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-deep"
        >
          <EndCallIcon className="h-5 w-5" />
          <span>End</span>
        </button>
      </div>

      <p className="mt-4 text-xs text-muted">
        {isMicrophoneEnabled ? "Microphone on" : "Microphone muted"}
      </p>

      {muteError ? (
        <p role="alert" className="mt-3 text-sm text-[#8a3b2a]">
          Could not change the microphone. Please try again.
        </p>
      ) : null}

      <p className="mt-10 max-w-xs text-xs leading-relaxed text-muted">
        You can interrupt at any time by speaking. Ending the call stops the
        microphone and closes the session.
      </p>
    </section>
  );
}
