"use client";

import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/Navbar";
import { FirebaseBanner } from "@/components/home/FirebaseBanner";
import { InstructionsPanel } from "@/components/studio/InstructionsPanel";
import { HeroSection } from "@/components/studio/HeroSection";
import { AirCanvasStudio } from "@/components/studio/AirCanvasStudio";
import { useBackgroundStrokes } from "@/hooks/useBackgroundStrokes";

const GlassGridScene = dynamic(
  () =>
    import("@/components/background/GlassGridScene").then(
      (m) => m.GlassGridScene
    ),
  { ssr: false, loading: () => <div className="fixed inset-0 -z-10 bg-charcoal-950" /> }
);

const DEFAULT_ROOM = "studio";

export function HomePage() {
  const backgroundStrokes = useBackgroundStrokes(DEFAULT_ROOM);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <GlassGridScene strokes={backgroundStrokes} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <div className="mx-auto max-w-6xl px-3 sm:px-6">
            <FirebaseBanner />
          </div>

          <div className="mx-auto grid max-w-6xl gap-6 px-3 pb-20 lg:grid-cols-[1fr_280px] lg:px-6">
            <div className="min-w-0">
              <AirCanvasStudio />
            </div>
            <aside id="instructions" className="lg:pt-0">
              <div className="lg:sticky lg:top-24">
                <InstructionsPanel />
              </div>
            </aside>
          </div>
        </main>

        <footer className="border-t border-white/5 py-8 text-center text-xs text-white/30">
          Leave Your Mark · Draw in the air · {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
