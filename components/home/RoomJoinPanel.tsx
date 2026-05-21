"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { DoorOpen, User } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { NeonButton } from "@/components/ui/NeonButton";
import { getDisplayName, setUserName } from "@/lib/user-session";

interface RoomJoinPanelProps {
  roomId: string;
  userName: string;
  onRoomChange: (roomId: string) => void;
  onUserNameChange: (name: string) => void;
}

function slugify(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "studio"
  );
}

export function RoomJoinPanel({
  roomId,
  userName,
  onRoomChange,
  onUserNameChange,
}: RoomJoinPanelProps) {
  const [roomInput, setRoomInput] = useState(roomId);
  const [nameInput, setNameInput] = useState(userName || getDisplayName());

  const join = () => {
    const room = slugify(roomInput);
    const name = nameInput.trim() || "Guest";
    setUserName(name);
    onUserNameChange(name);
    onRoomChange(room);
  };

  return (
    <GlassPanel className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-white/50">
            <DoorOpen className="h-3.5 w-3.5 text-accent-peach" />
            Room
          </span>
          <input
            type="text"
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && join()}
            placeholder="studio, launch-party…"
            className="input-glass"
          />
        </label>

        <label className="flex flex-1 flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-white/50">
            <User className="h-3.5 w-3.5 text-accent-pink" />
            Your name
          </span>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && join()}
            placeholder="How others see you"
            className="input-glass"
          />
        </label>

        <NeonButton variant="pink" onClick={join} className="shrink-0 sm:mb-0">
          Join room
        </NeonButton>
      </div>

      <motion.p
        key={roomId}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3 text-xs text-white/40"
      >
        Sharing strokes in <span className="text-accent-cyan">{roomId}</span>
      </motion.p>
    </GlassPanel>
  );
}
