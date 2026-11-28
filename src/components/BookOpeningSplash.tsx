import React, { useState, useEffect } from 'react';

interface BookOpeningSplashProps {
  onComplete: () => void;
}

/**
 * 100% FULLSCREEN 3D BOOK-OPENING SPLASH SCREEN:
 * The book itself fills 100% of the viewport (`fixed inset-0 w-screen h-dvh`).
 * Phase 1 (0.0s – 0.35s): The fullscreen British Racing Green & Burnished Brass hardcover book sits closed across the whole screen.
 * Phase 2 (0.35s – 1.45s): The fullscreen front cover swings open 165° from the left spine across the entire screen,
 *                          fanning full-screen vellum pages before your eyes.
 * Phase 3 (1.45s – 2.25s): The open fullscreen vellum page zooms/dissolves seamlessly into the active app screen.
 */
export const BookOpeningSplash: React.FC<BookOpeningSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'CLOSED' | 'OPENING' | 'ZOOMING' | 'DONE'>('CLOSED');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('OPENING'), 320);
    const t2 = setTimeout(() => setPhase('ZOOMING'), 1450);
    const t3 = setTimeout(() => {
      setPhase('DONE');
      onComplete();
    }, 2250);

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
        perspective: '2200px',
        transition: 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: isZooming ? 0 : 1,
      }}
      className="fixed inset-0 z-50 w-screen h-dvh bg-[#071912] overflow-hidden select-none cursor-pointer"
    >
      {/* 100% FULLSCREEN 3D BOOK CONTAINER */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 850ms cubic-bezier(0.55, 0.05, 0.25, 1)',
          transform: isZooming ? 'scale(1.18)' : 'scale(1)',
        }}
        className="relative w-full h-full"
      >
        {/* FULLSCREEN RIGHT-HAND OPEN VELLUM PAGE (Fills the Entire Screen Underneath the Cover!) */}
        <div className="absolute inset-0 bg-[#F5F0E6] text-[#141816] p-6 sm:p-14 flex flex-col justify-between shadow-inner overflow-hidden border-l-[14px] border-[#C88A2B]">
          {/* Subtle Inner Editorial Frame */}
          <div className="absolute inset-4 sm:inset-8 border border-[#D6CBB5] pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto w-full space-y-5 pt-6 sm:pt-10">
            <div className="flex items-center justify-between border-b-2 border-[#D6CBB5] pb-3">
              <span className="text-xs sm:text-sm font-mono font-extrabold tracking-widest uppercase text-[#0E4D34]">
                LOCUS • NQF LEVEL 5 CODEX
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-[#B8731A]">
                FOLIO I
              </span>
            </div>

            <h1
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-2xl sm:text-5xl font-bold text-[#141816] leading-tight pt-2"
            >
              Higher Certificate in Business Management
            </h1>

            {/* Simulated Full-Screen Illuminated Editorial Columns */}
            <div className="space-y-3 pt-4">
              <div className="h-3 w-full rounded bg-[#141816]/15" />
              <div className="h-3 w-11/12 rounded bg-[#141816]/15" />
              <div className="h-3 w-4/5 rounded bg-[#141816]/15" />
            </div>

            {/* Full-Width Plate Diagram on the Open Page */}
            <div className="my-6 p-6 rounded-2xl bg-[#FFFDF9] border-2 border-[#C88A2B]/60 flex items-center justify-between shadow-sm">
              <div className="space-y-2.5 flex-1 pr-6">
                <div className="h-3 w-2/3 rounded bg-[#0E4D34]/60" />
                <div className="h-2.5 w-1/2 rounded bg-[#B8731A]/50" />
                <div className="h-2.5 w-3/4 rounded bg-[#141816]/15" />
              </div>
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0E4D34] text-[#FFFDF8] font-serif text-xl sm:text-2xl font-bold flex items-center justify-center border-2 border-[#C88A2B] shrink-0">
                XIX
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-3 w-full rounded bg-[#141816]/15" />
              <div className="h-3 w-10/12 rounded bg-[#141816]/15" />
              <div className="h-3 w-3/4 rounded bg-[#141816]/15" />
              <div className="h-3 w-5/6 rounded bg-[#141816]/15" />
            </div>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto w-full text-xs font-mono text-center text-[#5C574E] border-t border-[#D6CBB5] pt-4 pb-2">
            10 MODULES • 228 LESSONS • 19 VOLUMES
          </div>
        </div>

        {/* FULLSCREEN FANNING INNER PAGE 1 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 1050ms cubic-bezier(0.32, 0.72, 0, 1) 90ms',
            transform: isOpeningOrZooming ? 'rotateY(-155deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 bg-[#EFE8D8] border-l-[12px] border-[#C88A2B] p-8 sm:p-14 flex flex-col justify-between shadow-2xl pointer-events-none"
        >
          <div className="max-w-3xl mx-auto w-full space-y-4 pt-12 opacity-65">
            <div className="h-4 w-1/2 rounded bg-[#0E4D34]/35" />
            <div className="h-3 w-full rounded bg-[#141816]/20" />
            <div className="h-3 w-5/6 rounded bg-[#141816]/20" />
            <div className="h-3 w-4/6 rounded bg-[#141816]/20" />
          </div>
          <div className="text-xs font-mono text-[#5C574E] text-center">EX LIBRIS • LOCUS</div>
        </div>

        {/* FULLSCREEN FANNING INNER PAGE 2 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 980ms cubic-bezier(0.32, 0.72, 0, 1) 45ms',
            transform: isOpeningOrZooming ? 'rotateY(-165deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 bg-[#F7F2E4] border-l-[12px] border-[#C88A2B] pointer-events-none shadow-xl"
        />

        {/* 100% FULLSCREEN FRONT HARDCOVER (Swings Open Across the Entire Screen!) */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transition: 'transform 1050ms cubic-bezier(0.32, 0.72, 0, 1)',
            transform: isOpeningOrZooming ? 'rotateY(-174deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 bg-gradient-to-br from-[#0F3F2B] via-[#0B2D1F] to-[#071C13] border-l-[16px] border-y-4 border-r-4 border-[#C88A2B] shadow-2xl p-8 sm:p-16 flex flex-col items-center justify-between text-center"
        >
          {/* Outer Gold-Foil Embossed Cover Frame */}
          <div className="absolute inset-5 sm:inset-10 border-2 border-[#C88A2B]/55 pointer-events-none" />
          <div className="absolute inset-7 sm:inset-12 border border-[#C88A2B]/30 pointer-events-none" />

          <div className="relative z-10 w-full max-w-2xl flex items-center justify-between text-xs sm:text-sm font-mono tracking-widest text-[#E0A84B] border-b border-[#C88A2B]/40 pb-4">
            <span>OXFORD ACADEMIC CODEX</span>
            <span>NQF LEVEL 5</span>
          </div>

          <div className="relative z-10 my-auto space-y-6 flex flex-col items-center">
            <div className="p-4 sm:p-6 rounded-3xl bg-[#092218] border-2 border-[#C88A2B] shadow-2xl">
              <img
                src="/icon.svg"
                alt="LOCUS"
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-contain"
              />
            </div>
            <div>
              <div
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-4xl sm:text-6xl font-bold tracking-widest text-[#FFFDF8]"
              >
                LOCUS
              </div>
              <div className="text-xs sm:text-base font-mono uppercase tracking-widest text-[#E0A84B] mt-2">
                Higher Certificate in Business Management
              </div>
            </div>
          </div>

          <div className="relative z-10 w-full max-w-2xl text-xs sm:text-sm font-mono text-[#D5C9B1] border-t border-[#C88A2B]/40 pt-4">
            10 MODULES • 228 LESSONS • 19 STANDALONE VOLUMES
          </div>
        </div>
      </div>
    </div>
  );
};
