"use client";

/**
 *  Copyright (c) 2026 khrotu. Apache License 2.0.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

import { useEffect, useState } from "react";
import { Clock, HeartHandshake, X } from "lucide-react";
import EventShareButton from "@/components/events/EventShareButton";
import type { EventModalProps } from "@/components/events/studioEvents";

const READ_DELAY_MS = 1800;

export default function GoodbyeNoticeModal({ isOpen, onClose, requireReadDelay = false, eventId }: EventModalProps) {
  const [canClose, setCanClose] = useState(!requireReadDelay);
  const [countdownMs, setCountdownMs] = useState(READ_DELAY_MS);

  useEffect(() => {
    if (!isOpen) return;
    if (!requireReadDelay) {
      setCanClose(true);
      return;
    }
    setCanClose(false);
    setCountdownMs(READ_DELAY_MS);
    const intervalId = window.setInterval(() => setCountdownMs((prev) => Math.max(0, prev - 250)), 250);
    const timeoutId = window.setTimeout(() => {
      setCanClose(true);
      window.clearInterval(intervalId);
      setCountdownMs(0);
    }, READ_DELAY_MS);
    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [isOpen, requireReadDelay]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && canClose) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, canClose, onClose]);

  if (!isOpen) return null;
  const handleBackdropClick = () => canClose && onClose();
  const secondsRemaining = Math.ceil(countdownMs / 1000);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={handleBackdropClick}>
      <div
        className="bg-background border border-surface-border w-full max-w-2xl rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh]"
        role="dialog" aria-modal="true" aria-labelledby="planetbloxd-welcome-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg"><HeartHandshake className="text-primary" size={20} /></div>
            <h2 id="planetbloxd-welcome-title" className="text-xl font-bold text-white">Welcome to PlanetBloxd</h2>
          </div>
          <div className="flex items-center gap-2">
            <EventShareButton
              eventTitle="Welcome to PlanetBloxd"
              eventDescription="A new home for Bloxd.io builders, creators, and players. Explore the PlanetBloxd Studio."
              eventId={eventId}
            />
            <button onClick={onClose} disabled={!canClose}
              className={`p-2 rounded-lg transition-colors ${canClose ? "text-text-muted hover:text-white hover:bg-white/10" : "text-text-subtle cursor-not-allowed"}`}
              aria-label="Close welcome notice"><X size={20} /></button>
          </div>
        </div>
        <div className="flex-1 p-6 space-y-4 text-sm text-gray-300 overflow-y-auto custom-scrollbar">
          <p className="text-base text-white">BloxdForge has grown into <strong className="text-primary">PlanetBloxd</strong> — a fresh home for the tools and ideas you bring to Bloxd.io.</p>
          <p>Explore the Studio to create custom textures, remix worlds, build scripts, browse community assets, and find practical guides. PlanetBloxd keeps the creative tools you know while opening the door to a broader community workshop.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-surface-border bg-surface p-4"><strong className="block text-white">Create</strong><span className="text-text-muted">Design textures and build assets in your browser.</span></div>
            <div className="rounded-xl border border-surface-border bg-surface p-4"><strong className="block text-white">Explore</strong><span className="text-text-muted">Browse community builds, scripts, and packs.</span></div>
            <div className="rounded-xl border border-surface-border bg-surface p-4"><strong className="block text-white">Keep your work</strong><span className="text-text-muted">Your existing local projects and settings are preserved.</span></div>
          </div>
          <p>PlanetBloxd is an independent community project and is not affiliated with Bloxd.io. Your world starts in the Studio.</p>
          {requireReadDelay && !canClose && (
            <div className="flex items-center gap-2 text-xs text-text-subtle"><Clock size={14} />You can close this in {secondsRemaining} second{secondsRemaining === 1 ? "" : "s"}.</div>
          )}
        </div>
        <div className="p-4 border-t border-surface-border flex items-center justify-end">
          <button onClick={onClose} disabled={!canClose}
            className={`px-5 py-2 text-sm font-bold rounded-lg transition-colors ${canClose ? "bg-primary hover:bg-primary-hover text-white" : "bg-surface-hover text-text-subtle cursor-not-allowed"}`}>
            Explore PlanetBloxd
          </button>
        </div>
      </div>
    </div>
  );
}
