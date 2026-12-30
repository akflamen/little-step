"use client";

import { Landing } from "@/components/Landing";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-10">
      <Landing onStart={() => {}} busy={false} />
    </main>
  );
}
