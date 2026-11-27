import React, { useState, useEffect } from 'react';

interface BookOpeningSplashProps {
  onComplete: () => void;
}

/**
 * 3D Cinematic Book-Opening Splash Screen:
 * Phase 1 (0.0s – 0.45s): Closed golden-amber & obsidian book sits centered with the LOCUS emblem.
 * Phase 2 (0.45s – 1.45s): Front cover swings open 160° in 3D perspective (`rotateY(-160deg)`),
 *                          inner pages fan open, revealing glowing typography & knowledge lines.
 * Phase 3 (1.45s – 2.35s): Camera zooms deep into the open book pages (`scale(5.5)` + fade out)
 *                          and transitions seamlessly into the main application screen.
 */
export const BookOpeningSplash: React.FC<BookOpeningSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'CLOSED' | 'OPENING' | 'ZOOMING' | 'DONE'>('CLOSED');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('OPENING'), 320);
    const t2 = setTimeout(() => setPhase('ZOOMING'), 1450);
    const t3 = setTimeout(() => {
      setPhase('DONE');
      onComplete();
    }, 2300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  if (phase === 'DONE') return null;

  const isOpeningOrZooming = phase === 'OPENING' || phase === 'ZOOMING';
  const isZooming = phase === 'ZOOMING';

  return (
    <div
      onClick={() => {
        setPhase('DONE');
        onComplete();
      }}
      style={{
        perspective: '1400px',
        transition: 'opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: isZooming ? 0 : 1,
      }}
      className="fixed inset-0 z-50 bg-[#121022] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer"
    >
      {/* Ambient Radial Glow Behind the Book */}
      <div
        style={{
          transition: 'transform 1100ms ease-out, opacity 900ms ease-out',
          transform: isZooming ? 'scale(4)' : isOpeningOrZooming ? 'scale(1.45)' : 'scale(1)',
        }}
        className="absolute w-80 h-80 rounded-full bg-[#6D4AFF]/25 blur-3xl pointer-events-none"
      />

      {/* 3D Book Container that Zooms into the Open Pages */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 850ms cubic-bezier(0.55, 0.05, 0.25, 1)',
          transform: isZooming
            ? 'translate3d(0, 0, 760px) scale(4.8)'
            : isOpeningOrZooming
            ? 'translate3d(48px, 0, 0) rotateX(10deg) scale(1.06)'
            : 'translate3d(0, 0, 0) rotateX(14deg) rotateY(-12deg) scale(1)',
        }}
        className="relative w-56 h-72 sm:w-64 sm:h-80"
      >
        {/* BACK COVER & RIGHT-HAND INNER PAGE STACK */}
        <div
          style={{
            transform: 'translateZ(-8px)',
          }}
          className="absolute inset-0 rounded-r-2xl rounded-l-sm bg-[#1C1933] border-2 border-[#6D4AFF] shadow-2xl"
        />

        {/* Book Spine (Left Edge) */}
        <div
          style={{
            width: '18px',
            left: '-9px',
            transform: 'rotateY(-90deg)',
          }}
          className="absolute top-0 bottom-0 bg-gradient-to-b from-[#6D4AFF] via-[#4C2FD6] to-[#2C1885] rounded-sm"
        />

        {/* RIGHT OPEN PAGE (The Target Page the Camera Zooms Into) */}
        <div className="absolute inset-1.5 rounded-r-xl bg-[#FAF4E4] text-[#1B1830] p-5 flex flex-col justify-between shadow-inner overflow-hidden border border-[#D8CBB3]">
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#D8CBB3] pb-1.5">
              <span className="text-[9px] font-mono font-extrabold tracking-widest uppercase text-[#6D4AFF]">
                LOCUS • NQF LEVEL 5
              </span>
              <span className="text-[9px] font-mono text-[#6E5A4F]">CH. I</span>
            </div>

            <div className="text-xs sm:text-sm font-serif font-extrabold text-[#1B1830] leading-snug pt-1">
              Higher Certificate in Business Management
            </div>

            {/* Simulated Illuminated Book Page Lines & Diagram */}
            <div className="space-y-1.5 pt-1">
              <div className="h-1.5 w-full rounded bg-[#1B1830]/20" />
              <div className="h-1.5 w-11/12 rounded bg-[#1B1830]/20" />
              <div className="h-1.5 w-4/5 rounded bg-[#1B1830]/20" />
            </div>

            {/* Miniature Diagram Box on the Page */}
            <div className="my-2 p-2.5 rounded-lg bg-[#6D4AFF]/10 border border-[#6D4AFF]/30 flex items-center justify-between">
              <div className="space-y-1 flex-1">
                <div className="h-1.5 w-2/3 rounded bg-[#6D4AFF]/60" />
                <div className="h-1.5 w-1/2 rounded bg-[#6D4AFF]/40" />
              </div>
              <div className="w-7 h-7 rounded-md bg-[#6D4AFF] text-white font-mono text-[9px] font-extrabold flex items-center justify-center">
                19
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded bg-[#1B1830]/20" />
              <div className="h-1.5 w-10/12 rounded bg-[#1B1830]/20" />
              <div className="h-1.5 w-3/4 rounded bg-[#1B1830]/20" />
            </div>
          </div>

          <div className="text-[8px] font-mono text-center text-[#6E5A4F] border-t border-[#D8CBB3] pt-1">
            228 LESSONS • 19 EPUB VOLUMES
          </div>
        </div>

        {/* FANNING INNER PAGE 1 (Turns slightly after the front cover for depth) */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 950ms cubic-bezier(0.32, 0.72, 0, 1) 90ms',
            transform: isOpeningOrZooming ? 'rotateY(-152deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-1.5 rounded-r-xl bg-[#F4ECD8] border border-[#D8CBB3] p-5 flex flex-col justify-between shadow-md pointer-events-none"
        >
          <div className="space-y-2 opacity-60">
            <div className="h-2 w-1/2 rounded bg-[#6D4AFF]/40" />
            <div className="h-1.5 w-full rounded bg-[#2C221E]/20" />
            <div className="h-1.5 w-5/6 rounded bg-[#2C221E]/20" />
            <div className="h-1.5 w-4/6 rounded bg-[#2C221E]/20" />
          </div>
        </div>

        {/* FRONT HARDCOVER (Swings Open 165° around the Left Spine) */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 950ms cubic-bezier(0.32, 0.72, 0, 1)',
            transform: isOpeningOrZooming ? 'rotateY(-165deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 rounded-r-2xl rounded-l-sm shadow-2xl"
        >
          {/* Outer Front Cover Face */}
          <div
            style={{
              backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 rounded-r-2xl rounded-l-sm bg-gradient-to-br from-[#FACC15] via-[#EAB308] to-[#CA8A04] border-2 border-[#FEF08A] p-6 flex flex-col items-center justify-between text-[#121022] shadow-2xl"
          >
            {/* Left Spine Groove */}
            <div className="absolute top-0 bottom-0 left-3 w-0.5 bg-[#121022]/20" />

            <div className="text-[10px] font-mono font-extrabold tracking-widest uppercase text-[#121022]/80">
              NQF LEVEL 5 ACADEMY
            </div>

            {/* Center App Emblem from public/icon.svg */}
            <div className="w-24 h-24 rounded-2xl bg-[#121022] p-2.5 shadow-xl flex items-center justify-center border border-[#FEF08A]/50">
              <img src="/icon.svg" alt="LOCUS" className="w-full h-full object-contain" />
            </div>

            <div className="text-center">
              <div className="text-xl font-extrabold tracking-tight text-[#121022]">LOCUS</div>
              <div className="text-[10px] font-mono font-bold text-[#121022]/75">
                BUSINESS MANAGEMENT
              </div>
            </div>
          </div>

          {/* Inner Front Cover Face (Visible when opened to the left) */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 rounded-l-2xl rounded-r-sm bg-[#1C1933] border-2 border-[#6D4AFF] p-4 flex flex-col justify-between"
          >
            <div className="inset-1.5 rounded-l-xl bg-[#FAF4E4] text-[#1B1830] p-4 h-full flex flex-col justify-between border border-[#D8CBB3]">
              <div className="space-y-2">
                <div className="text-[9px] font-mono font-bold uppercase text-[#6D4AFF]">
                  EX LIBRIS • LOCUS
                </div>
                <div className="h-1.5 w-3/4 rounded bg-[#1B1830]/20" />
                <div className="h-1.5 w-full rounded bg-[#1B1830]/15" />
                <div className="h-1.5 w-5/6 rounded bg-[#1B1830]/15" />
              </div>
              <div className="text-[8px] font-mono text-[#6E5A4F]">120 CREDITS</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Brand Caption (Fades out during page zoom) */}
      <div
        style={{
          transition: 'opacity 400ms ease-out',
          opacity: isZooming ? 0 : 1,
        }}
        className="mt-10 text-center space-y-1"
      >
        <div className="text-lg font-extrabold tracking-tight text-white">LOCUS</div>
        <div className="text-xs font-mono text-[#9A82FF]">
          Opening your textbooks & lessons...
        </div>
      </div>
    </div>
  );
};
