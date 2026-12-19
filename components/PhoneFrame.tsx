'use client';

import React from 'react';

interface PhoneFrameProps {
  caption: string;
  children: React.ReactNode;
}

/**
 * Desktop-only presentation shell that frames the live mobile app at realistic
 * modern phone proportions with a subtle status bar and Dynamic Island pill.
 * On mobile/narrow viewports (< 768px) it drops the bezel, status bar, backdrop,
 * and caption entirely so the app fills the screen edge-to-edge.
 */
export default function PhoneFrame({ caption, children }: PhoneFrameProps) {
  return (
    <div
      className="h-full w-full flex flex-col items-center justify-center overflow-hidden bg-[#1F1324] md:bg-[#130D17] md:bg-[radial-gradient(58%_52%_at_50%_47%,rgba(92,60,96,0.28)_0%,rgba(255,137,102,0.05)_42%,rgba(19,13,23,0)_76%)] md:px-6 md:py-4 md:gap-3"
    >
      {/* Device shell (styled on md+ via .phone-frame-bezel in globals.css) */}
      <div className="phone-frame-bezel w-full h-full flex flex-col overflow-hidden">
        {/* Clipped rounded screen surface */}
        <div className="phone-frame-screen relative w-full h-full flex flex-col overflow-hidden bg-[#1F1324]">
          {/* Desktop-only iPhone status bar & Dynamic Island pill */}
          <div
            aria-hidden="true"
            className="hidden md:flex shrink-0 items-center justify-between px-7 pt-3 pb-1.5 bg-[#1F1324] text-[#F6EFE9]/90 select-none z-10"
          >
            {/* Time */}
            <span className="w-12 text-[13px] font-semibold tracking-tight tabular-nums leading-none">
              9:41
            </span>

            {/* Dynamic Island pill */}
            <div className="relative flex items-center justify-end w-[96px] h-[26px] px-2.5 rounded-full bg-[#09060C] ring-1 ring-[#F6EFE9]/[0.06]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#191220] ring-1 ring-[#372A3E]/60" />
            </div>

            {/* Signal, Wi-Fi, Battery */}
            <div className="w-12 flex items-center justify-end gap-1.5">
              <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" className="opacity-90">
                <rect x="0" y="7" width="2.4" height="4" rx="0.8" />
                <rect x="4" y="5" width="2.4" height="6" rx="0.8" />
                <rect x="8" y="2.5" width="2.4" height="8.5" rx="0.8" />
                <rect x="12" y="0" width="2.4" height="11" rx="0.8" />
              </svg>
              <svg width="13" height="10" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="opacity-90">
                <path d="M1.5 4.2a9.8 9.8 0 0 1 13 0" />
                <path d="M4.2 7a6 6 0 0 1 7.6 0" />
                <circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" />
              </svg>
              <svg width="20" height="10" viewBox="0 0 24 12" fill="none" className="opacity-90">
                <rect x="1" y="1.5" width="18" height="9" rx="2.5" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
                <rect x="2.8" y="3.3" width="13.2" height="5.4" rx="1.2" fill="currentColor" />
                <path d="M21 4.4v3.2a1.4 1.4 0 0 0 0-3.2Z" fill="currentColor" fillOpacity="0.65" />
              </svg>
            </div>
          </div>

          {/* Live app area (contained on md+ via .phone-frame-app in globals.css) */}
          <div className="phone-frame-app relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-[#1F1324]">
            {children}
          </div>
        </div>
      </div>

      {/* Single plain line of context (desktop only) */}
      <p className="hidden md:block shrink-0 max-w-md text-center text-[13px] leading-snug tracking-[0.01em] text-[#C9B3D1]/70">
        {caption}
      </p>
    </div>
  );
}
