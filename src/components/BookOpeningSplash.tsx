import React, { useState, useEffect } from 'react';

interface BookOpeningSplashProps {
  onComplete: () => void;
}

/**
 * 3D Handcrafted British Racing Green & Burnished Gold Hardcover Codex Splash:
 * Phase 1 (0.0s – 0.35s): Closed emerald-and-brass hardcover codex sits centered on warm alabaster vellum.
 * Phase 2 (0.35s – 1.45s): Front cover swings open 162° in 3D perspective (`rotateY(-162deg)`),
 *                          inner vellum pages fan open, revealing classical serif typography & figures.
 * Phase 3 (1.45s – 2.30s): Camera zooms deep into the illuminated vellum pages (`scale(5.2)`)
 *                          and transitions seamlessly into the Editorial Main Menu.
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
        perspective: '1500px',
        transition: 'opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: isZooming ? 0 : 1,
      }}
      className="fixed inset-0 z-50 bg-[#EAE2D0] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer"
    >
      {/* Subtle Architectural Frame Lines */}
      <div className="absolute inset-5 border border-[#C8BCA4] pointer-events-none" />
      <div className="absolute inset-7 border border-[#D8CEB8] pointer-events-none" />

      {/* Warm Ambient Sunbeam Behind the Codex */}
      <div
        style={{
          transition: 'transform 1100ms ease-out, opacity 900ms ease-out',
          transform: isZooming ? 'scale(4.2)' : isOpeningOrZooming ? 'scale(1.45)' : 'scale(1)',
        }}
        className="absolute w-96 h-96 rounded-full bg-[#C88A2B]/20 blur-3xl pointer-events-none"
      />

      {/* 3D Book Container that Zooms into the Open Vellum Pages */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 850ms cubic-bezier(0.55, 0.05, 0.25, 1)',
          transform: isZooming
            ? 'translate3d(0, 0, 780px) scale(4.9)'
            : isOpeningOrZooming
            ? 'translate3d(48px, 0, 0) rotateX(10deg) scale(1.06)'
            : 'translate3d(0, 0, 0) rotateX(14deg) rotateY(-12deg) scale(1)',
        }}
        className="relative w-56 h-72 sm:w-64 sm:h-80"
      >
        {/* BACK COVER & GILDED PAGE BLOCK */}
        <div
          style={{
            transform: 'translateZ(-8px)',
          }}
          className="absolute inset-0 rounded-r-xl rounded-l-sm bg-[#0C2E20] border-2 border-[#B87D24] shadow-2xl"
        />

        {/* Book Spine (Left Edge — Embossed Oxford Green & Brass) */}
        <div
          style={{
            width: '20px',
            left: '-10px',
            transform: 'rotateY(-90deg)',
          }}
          className="absolute top-0 bottom-0 bg-gradient-to-b from-[#092218] via-[#0F3F2B] to-[#092218] border-x border-[#C88A2B] rounded-sm"
        />

        {/* RIGHT OPEN VELLUM PAGE (The Target Page the Camera Zooms Into) */}
        <div className="absolute inset-1.5 rounded-r-lg bg-[#FFFDF8] text-[#141816] p-5 flex flex-col justify-between shadow-inner overflow-hidden border border-[#D5C9B1]">
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#D5C9B1] pb-1.5">
              <span className="text-[9px] font-mono font-extrabold tracking-widest uppercase text-[#0E4D34]">
                LOCUS • NQF LEVEL 5
              </span>
              <span className="text-[9px] font-mono font-bold text-[#B8731A]">FOLIO I</span>
            </div>

            <div
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-xs sm:text-sm font-bold text-[#141816] leading-snug pt-1"
            >
              Higher Certificate in Business Management
            </div>

            {/* Simulated Editorial Columns & Plate Diagram */}
            <div className="space-y-1.5 pt-1">
              <div className="h-1.5 w-full rounded-sm bg-[#141816]/20" />
              <div className="h-1.5 w-11/12 rounded-sm bg-[#141816]/20" />
              <div className="h-1.5 w-4/5 rounded-sm bg-[#141816]/20" />
            </div>

            {/* Miniature Editorial Figure Plate on the Page */}
            <div className="my-2 p-2.5 rounded bg-[#F5EFE2] border border-[#C88A2B]/50 flex items-center justify-between">
              <div className="space-y-1 flex-1">
                <div className="h-1.5 w-2/3 rounded-sm bg-[#0E4D34]/70" />
                <div className="h-1.5 w-1/2 rounded-sm bg-[#B8731A]/60" />
              </div>
              <div className="w-7 h-7 rounded bg-[#0E4D34] text-[#FFFDF8] font-serif text-[10px] font-bold flex items-center justify-center border border-[#C88A2B]">
                XIX
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-[#141816]/20" />
              <div className="h-1.5 w-10/12 rounded-sm bg-[#141816]/20" />
              <div className="h-1.5 w-3/4 rounded-sm bg-[#141816]/20" />
            </div>
          </div>

          <div className="text-[8px] font-mono text-center text-[#5C574E] border-t border-[#D5C9B1] pt-1">
            10 MODULES • 228 LESSONS • 19 EPUB VOLUMES
          </div>
        </div>

        {/* FANNING INNER PAGE 1 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 950ms cubic-bezier(0.32, 0.72, 0, 1) 90ms',
            transform: isOpeningOrZooming ? 'rotateY(-150deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-1.5 rounded-r-lg bg-[#F8F3E6] border border-[#D5C9B1] p-5 flex flex-col justify-between shadow-md pointer-events-none"
        >
          <div className="space-y-2 opacity-65">
            <div className="h-2 w-1/2 rounded-sm bg-[#0E4D34]/40" />
            <div className="h-1.5 w-full rounded-sm bg-[#141816]/20" />
            <div className="h-1.5 w-5/6 rounded-sm bg-[#141816]/20" />
            <div className="h-1.5 w-4/6 rounded-sm bg-[#141816]/20" />
          </div>
          <div className="text-[8px] font-mono text-[#5C574E]">EX LIBRIS • LOCUS</div>
        </div>

        {/* FANNING INNER PAGE 2 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 900ms cubic-bezier(0.32, 0.72, 0, 1) 45ms',
            transform: isOpeningOrZooming ? 'rotateY(-156deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-1.5 rounded-r-lg bg-[#FAF6EC] border border-[#D5C9B1] p-5 pointer-events-none"
        />

        {/* FRONT HARDCOVER (Deep British Racing Green with Gold-Foil Border & Emblem) */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 950ms cubic-bezier(0.32, 0.72, 0, 1)',
            transform: isOpeningOrZooming ? 'rotateY(-164deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 rounded-r-xl rounded-l-sm bg-gradient-to-br from-[#0F3F2B] via-[#0B2D1F] to-[#071C13] border-2 border-[#C88A2B] shadow-2xl p-5 flex flex-col items-center justify-between text-center"
        >
          {/* Gold-Foil Inner Frame */}
          <div className="w-full flex items-center justify-between text-[9px] font-mono tracking-widest text-[#E0A84B] border-b border-[#C88A2B]/40 pb-2">
            <span>OXFORD CODEX</span>
            <span>NQF 5</span>
          </div>

          <div className="my-auto space-y-3 flex flex-col items-center">
            <div className="p-2.5 rounded-xl bg-[#092218] border-2 border-[#C88A2B] shadow-lg">
              <img
                src="/icon.svg"
                alt="LOCUS"
                className="w-14 h-14 rounded-lg object-contain"
              />
            </div>
            <div>
              <div
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-2xl font-bold tracking-widest text-[#FFFDF8]"
              >
                LOCUS
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#E0A84B] mt-1">
                Executive Business Press
              </div>
            </div>
          </div>

          <div className="w-full text-[9px] font-mono text-[#D5C9B1] border-t border-[#C88A2B]/40 pt-2">
            19 VOLUMES • 228 LESSONS
          </div>
        </div>
      </div>

      {/* Caption Under the Opening Codex */}
      <div
        style={{
          transition: 'opacity 400ms ease-out',
          opacity: isZooming ? 0 : 1,
        }}
        className="mt-8 text-center space-y-1"
      >
        <div
          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          className="text-xs font-bold tracking-wider uppercase text-[#0E4D34]"
        >
          {phase === 'CLOSED' ? 'Opening Library Codex...' : 'Entering Editorial Study Hall...'}
        </div>
        <div className="text-[11px] font-mono text-[#5C574E]">Tap anywhere to enter immediately</div>
      </div>
    </div>
  );
};
