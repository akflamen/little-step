"use client";

import { PhoneIcon, LeafMark } from "@/components/icons";

interface LandingProps {
  onStart: () => void;
}

export function Landing({ onStart }: LandingProps) {
  return (
    <section className="animate-rise mx-auto flex w-full max-w-xl flex-col items-center text-center">
      <LeafMark className="mb-10 h-9 w-9 text-sage" />

      <h1 className="font-serif text-4xl leading-[1.12] font-medium tracking-[-0.01em] text-ink sm:text-5xl md:text-[3.4rem]">
        You don&apos;t have to carry this alone.
      </h1>

      <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
        A calm voice to talk with, whenever things feel heavy. Speak in Tamil,
        Tanglish or English. Take your time.
      </p>

      <div className="mt-12 flex flex-col items-center">
        <button
          type="button"
          onClick={onStart}
          aria-label="Start a conversation"
          className="group relative inline-flex min-h-16 items-center justify-center gap-3 rounded-full bg-sage px-9 py-4 text-lg font-medium text-white shadow-[0_10px_30px_-12px_rgba(47,85,67,0.6)] transition-all duration-300 hover:bg-sage-deep sm:min-w-72"
        >
          <PhoneIcon className="h-5 w-5" />
          <span>Start Conversation</span>
        </button>
      </div>

      <div className="mt-14 max-w-sm space-y-2 border-t border-line pt-6 text-[13px] leading-relaxed text-muted">
        <p>
          Little Step is an AI companion, not a human and not a therapist. It
          cannot replace professional care.
        </p>
        <p>
          Your microphone is used only during the call. To give you a spoken
          reply, your voice is processed by LiveKit and Sarvam AI, and the
          conversation text is processed by our AI model provider. We do not
          record or keep your conversations.
        </p>
      </div>
    </section>
  );
}
