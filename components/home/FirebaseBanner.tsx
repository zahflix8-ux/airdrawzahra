"use client";

import { AlertCircle } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { isFirebaseConfigured } from "@/types/firebase";

export function FirebaseBanner() {
  if (isFirebaseConfigured()) return null;

  return (
    <GlassPanel className="mb-6 flex items-start gap-3 border-accent-peach/20 p-4">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent-peach" />
      <div className="text-sm text-white/70">
        <p className="font-medium text-white/90">Firebase not configured</p>
        <p className="mt-1">
          Copy <code className="text-accent-cyan">.env.local.example</code> to{" "}
          <code className="text-accent-cyan">.env.local</code> and add your project
          keys. Local drawing works; collaboration and gallery need Firestore.
        </p>
      </div>
    </GlassPanel>
  );
}
