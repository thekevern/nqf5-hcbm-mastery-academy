import React, { useState, useEffect } from 'react';

interface BookOpeningSplashProps {
  onComplete: () => void;
}

/**
 * 3D BOOK-OPENING SPLASH SCREEN (5,625ms = 2.5x Duration):
 * - Safe Top & Bottom Bezel Clearance (`safe-top-header safe-bottom-footer`) so the top of the book animation
 *   never disappears into the top camera bezel / Dynamic Island!
 * - Phase 1 ('FAR', 0ms – 90ms): The closed book starts back in the distance (`scale(0.34)`), showing ONLY the Logo and Name ("LOCUS").
 * - Phase 2 ('APPROACHING', 90ms – 1,250ms): The closed book glides forward from the back (`scale(0.34) -> scale(0.76)`).
 * - Phase 3 ('OPENING', 1,250ms – 4,150ms): As the book zooms in (`scale(0.76) -> scale(1.0)`),
 *   the front cover swings open 174° from the left spine, fanning the vellum flyleaves and revealing the inside title page.
 * - Phase 4 ('DISSOLVING', 4,150ms – 5,625ms): Smoothly dissolves into the active screen.
 */
export const BookOpeningSplash: React.FC<BookOpeningSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<
    'FAR' | 'APPROACHING' | 'OPENING' | 'DISSOLVING' | 'DONE'
  >('FAR');

  useEffect(() => {
    const t0 = setTimeout(() => setPhase('APPROACHING'), 70);
    const t1 = setTimeout(() => setPhase('OPENING'), 1250);
    const t2 = setTimeout(() => setPhase('DISSOLVING'), 4150);
    const t3 = setTimeout(() => {
      setPhase('DONE');
      onComplete();
    }, 5625);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  if (phase === 'DONE') return null;

  const isOpeningOrDissolving = phase === 'OPENING' || phase === 'DISSOLVING';
  const isDissolving = phase === 'DISSOLVING';

  // Continuous forward zoom from the back -> full safe viewport as it opens!
  const containerScale =
    phase === 'FAR'
      ? 'scale(0.34)'
      : phase === 'APPROACHING'
      ? 'scale(0.76)'
      : phase === 'OPENING'
      ? 'scale(1)'
      : 'scale(1.06)';

  const containerTransition =
    phase === 'APPROACHING'
      ? 'transform 1180ms cubic-bezier(0.22, 0.8, 0.32, 1)'
      : phase === 'OPENING'
      ? 'transform 2650ms cubic-bezier(0.22, 0.85, 0.25, 1)'
      : 'transform 1475ms cubic-bezier(0.55, 0.05, 0.25, 1)';

  return (
    <div
      onClick={() => {
        setPhase('DONE');
        onComplete();
      }}
      style={{
        perspective: '2400px',
        transition: 'opacity 1450ms cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: isDissolving ? 0 : 1,
        paddingTop: 'max(env(safe-area-inset-top, 0px), 48px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
      }}
      className="fixed inset-0 z-50 w-screen h-dvh bg-[#071912] overflow-hidden select-none cursor-pointer flex items-center justify-center px-2 sm:px-4"
    >
      {/* 3D BOOK CONTAINER (Stays 100% clear of the top bezel as it zooms in and swings open!) */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: containerTransition,
          transform: containerScale,
        }}
        className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl"
      >
        {/* RIGHT-HAND OPEN VELLUM PAGE (Reveals the title page inside when the cover swings open!) */}
        <div
          style={{
            opacity: isOpeningOrDissolving ? 1 : 0,
            transition: 'opacity 300ms ease-out 180ms',
          }}
          className="absolute inset-0 z-10 bg-[#F5F0E6] text-[#141816] p-6 sm:p-12 flex flex-col justify-between shadow-inner overflow-hidden border-l-[14px] border-[#C88A2B]"
        >
          {/* Subtle Inner Editorial Frame */}
          <div className="absolute inset-3 sm:inset-6 border-2 border-[#D6CBB5] pointer-events-none" />
          <div className="absolute inset-5 sm:inset-8 border border-[#D6CBB5]/60 pointer-events-none" />

          {/* Top Header Inside the Book */}
          <div className="relative z-10 max-w-3xl mx-auto w-full pt-3 sm:pt-5">
            <div className="flex items-center justify-between border-b-2 border-[#C88A2B]/60 pb-3 px-2">
              <span className="text-xs sm:text-sm font-mono font-extrabold tracking-widest uppercase text-[#0E4D34]">
                OXFORD ACADEMIC CODEX
              </span>
              <span className="text-xs sm:text-sm font-mono font-extrabold tracking-widest uppercase text-[#B8731A]">
                NQF LEVEL 5
              </span>
            </div>
          </div>

          {/* Center Title Plate Inside the Book */}
          <div className="relative z-10 max-w-3xl mx-auto w-full my-auto space-y-5 text-center px-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0E4D34]/10 border border-[#0E4D34]/30 text-[#0E4D34] text-xs sm:text-sm font-mono font-bold uppercase tracking-widest">
              LOCUS • FOLIO I
            </div>

            <h1
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-2xl sm:text-5xl font-bold text-[#141816] leading-tight"
            >
              Higher Certificate in Business Management
            </h1>

            <div className="w-24 h-0.5 bg-[#C88A2B] mx-auto" />

            {/* Illuminated Editorial Plate Inside the Open Book */}
            <div className="max-w-xl mx-auto my-4 p-4 sm:p-6 rounded-2xl bg-[#FFFDF9] border-2 border-[#C88A2B]/65 flex items-center justify-between shadow-sm text-left">
              <div className="space-y-2 flex-1 pr-5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#0E4D34]">
                  Curriculum & Textbook Library
                </div>
                <div className="h-2.5 w-4/5 rounded bg-[#0E4D34]/55" />
                <div className="h-2.5 w-3/5 rounded bg-[#B8731A]/50" />
                <div className="h-2 w-11/12 rounded bg-[#141816]/15" />
              </div>
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-[#0E4D34] text-[#FFFDF8] font-serif text-lg sm:text-2xl font-bold flex items-center justify-center border-2 border-[#C88A2B] shrink-0">
                XIX
              </div>
            </div>
          </div>

          {/* Bottom Footer Inside the Book */}
          <div className="relative z-10 max-w-3xl mx-auto w-full text-xs sm:text-sm font-mono font-bold tracking-wider text-center text-[#5C574E] border-t-2 border-[#C88A2B]/50 pt-3 pb-2">
            10 MODULES • 228 LESSONS • 19 VOLUMES
          </div>
        </div>

        {/* FANNING INNER FLYLEAF PAGE 1 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            opacity: isOpeningOrDissolving ? 1 : 0,
            transition:
              'transform 2600ms cubic-bezier(0.25, 0.72, 0.12, 1) 240ms, opacity 200ms ease-out 120ms',
            transform: isOpeningOrDissolving ? 'rotateY(-162deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 z-20 bg-[#EFE8D8] border-l-[12px] border-[#C88A2B] p-8 sm:p-14 flex flex-col justify-between shadow-2xl pointer-events-none"
        >
          <div className="max-w-3xl mx-auto w-full space-y-4 pt-12 opacity-65">
            <div className="h-4 w-1/2 rounded bg-[#0E4D34]/35" />
            <div className="h-3 w-full rounded bg-[#141816]/20" />
            <div className="h-3 w-5/6 rounded bg-[#141816]/20" />
            <div className="h-3 w-4/6 rounded bg-[#141816]/20" />
          </div>
          <div className="text-xs font-mono text-[#5C574E] text-center">EX LIBRIS • LOCUS</div>
        </div>

        {/* FANNING INNER FLYLEAF PAGE 2 */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            opacity: isOpeningOrDissolving ? 1 : 0,
            transition:
              'transform 2450ms cubic-bezier(0.25, 0.72, 0.12, 1) 120ms, opacity 200ms ease-out 80ms',
            transform: isOpeningOrDissolving ? 'rotateY(-168deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 z-30 bg-[#F7F2E4] border-l-[12px] border-[#C88A2B] pointer-events-none shadow-xl"
        />

        {/* FRONT HARDCOVER — ONLY THE LOGO AND THE NAME ON THE COVER! */}
        <div
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transition: 'transform 2625ms cubic-bezier(0.25, 0.72, 0.12, 1)',
            transform: isOpeningOrDissolving ? 'rotateY(-174deg)' : 'rotateY(0deg)',
          }}
          className="absolute inset-0 z-40 bg-gradient-to-br from-[#0F3F2B] via-[#0B2D1F] to-[#071C13] border-l-[16px] border-y-4 border-r-4 border-[#C88A2B] shadow-2xl p-8 sm:p-16 flex flex-col items-center justify-center text-center"
        >
          {/* Outer Gold-Foil Embossed Cover Frame */}
          <div className="absolute inset-4 sm:inset-8 border-2 border-[#C88A2B]/60 pointer-events-none" />
          <div className="absolute inset-6 sm:inset-10 border border-[#C88A2B]/30 pointer-events-none" />

          {/* Strictly the Logo and the Name on the Front Cover */}
          <div className="relative z-10 flex flex-col items-center space-y-6">
            <div className="p-5 sm:p-7 rounded-3xl bg-[#092218] border-2 border-[#C88A2B] shadow-2xl">
              <img
                src="/icon.svg"
                alt="LOCUS"
                className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl object-contain"
              />
            </div>
            <div
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-4xl sm:text-7xl font-bold tracking-[0.22em] text-[#FFFDF8] pl-[0.22em]"
            >
              LOCUS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
