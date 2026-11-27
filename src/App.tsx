import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Menu,
  X,
  Play,
  Calculator,
  ArrowLeft,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from './data/expanded220Curriculum';
import { getFullCurriculumUnit } from './data/deepUnitEngine';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
} from './data/complete19BooksVault';
import {
  UnitConsolidationProgress,
  ConsolidationCheckpointId,
} from './types/curriculum';
import { MemoryPalaceCanvas } from './components/MemoryPalaceCanvas';
import { DualHostAudioPlayer, FeynmanVoiceExaminer } from './components/DualHostAudioAndFeynman';
import { InteractiveSimulators } from './components/InteractiveSimulators';
import {
  EpubTextbookReader,
  ApplicableBookChapterOption,
} from './components/EpubTextbookReader';
import { BookOpeningSplash } from './components/BookOpeningSplash';

const STORAGE_KEY_PROGRESS = 'nqf5_hcbm_consolidation_progress_v3';
const STORAGE_KEY_BOOK_CHAPTER_PROGRESS = 'nqf5_hcbm_book_chapter_progress_v7';

type MainSectionId =
  | 'MAIN_MENU'
  | 'COURSE_MODULES'
  | 'CLASSROOM'
  | 'STANDALONE_BOOKS'
  | 'CALCULATOR_LABS';

type ClassTabId =
  | 'TAB_1_THE_CLASS'
  | 'TAB_2_MEMORY_PALACE'
  | 'TAB_3_PRACTICE_LAB'
  | 'TAB_4_EXPLAIN_IT';

/**
 * Matches a course module & lesson to the applicable standalone textbook chapters across
 * all relevant books so the user can switch back and forth between the applicable
 * chapters/modules from different books.
 */
function getApplicableBookChapters(
  moduleId: string,
  unitIndexInModule: number
): ApplicableBookChapterOption[] {
  const moduleBooks = COMPLETE_19_LIBRARY_BOOKS_VAULT.filter(
    (b) => b.primaryModuleId === moduleId || b.relatedModuleIds.includes(moduleId)
  );
  return moduleBooks.map((book) => {
    const substantiveStart = book.chapters.length > 1 ? 1 : 0;
    const chapSpan = Math.max(1, book.chapters.length - substantiveStart);
    const mappedIdx =
      substantiveStart + (Math.floor(unitIndexInModule / 2) % chapSpan);
    const ch = book.chapters[mappedIdx] || book.chapters[0];
    return {
      book,
      chapterIdx: mappedIdx,
      chapterNumber: ch.chapterNumber,
      chapterTitle: ch.title,
    };
  });
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [mainSection, setMainSection] = useState<MainSectionId>('MAIN_MENU');

  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('M01_U01_A');

  // Cross-book applicable chapter index for switching back and forth between books
  const [activeApplicableBookIdx, setActiveApplicableBookIdx] = useState<number>(0);

  // Standalone ePub state
  const [selectedEpubBookId, setSelectedEpubBookId] = useState<string | undefined>(undefined);
  const [selectedEpubChapIdx, setSelectedEpubChapIdx] = useState<number | undefined>(undefined);
  const [startEpubInShelf, setStartEpubInShelf] = useState<boolean>(true);
  const [cameFromCourseLesson, setCameFromCourseLesson] = useState<boolean>(false);

  // Top-Right Burger Menu (<= 3 clicks to get anywhere in the app — ZERO 24h menu item!)
  const [burgerOpen, setBurgerOpen] = useState<boolean>(false);
  const [burgerCategory, setBurgerCategory] = useState<'MODULES' | 'BOOKS'>('MODULES');
  const [burgerExpandedId, setBurgerExpandedId] = useState<string>('M01');

  const [expandedModuleListId, setExpandedModuleListId] = useState<string>('M01');
  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>('TAB_1_THE_CLASS');

  // Event-Driven Flashcard Bubble & Click-to-Flip Flashcard Modal (NO 24h menu button!)
  const [flashcardModalOpen, setFlashcardModalOpen] = useState<boolean>(false);
  const [flashcardAnswerRevealed, setFlashcardAnswerRevealed] = useState<boolean>(false);

  const [progressMap, setProgressMap] = useState<Record<string, UnitConsolidationProgress>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Per-Book-Chapter reading progress map (`${bookId}_CH_${chapIdx}` -> 0..100%)
  const [chapterReadProgressMap, setChapterReadProgressMap] = useState<Record<string, number>>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_BOOK_CHAPTER_PROGRESS);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressMap));
  }, [progressMap]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY_BOOK_CHAPTER_PROGRESS,
      JSON.stringify(chapterReadProgressMap)
    );
  }, [chapterReadProgressMap]);

  const effectiveNow = Date.now();
  const visibleModules = EXPANDED_228_NQF5_CATALOGUE;

  const activeModule =
    visibleModules.find((m) => m.moduleId === selectedModuleId) || visibleModules[0];

  const activeUnitIdx = Math.max(
    0,
    activeModule.units.findIndex((u) => u.unitId === selectedUnitId)
  );
  const activeUnitSummary = activeModule.units[activeUnitIdx] || activeModule.units[0];
  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const totalUnitsCount = visibleModules.reduce((acc, m) => acc + m.units.length, 0);
  const completedLessonsCount = Object.values(progressMap).filter(
    (p) => p.checkpoint !== 'UNSTARTED'
  ).length;

  const activeUnitProgress = progressMap[fullUnit.id];

  // Applicable book chapters for the current module/lesson
  const applicableBookChapters = getApplicableBookChapters(
    activeModule.moduleId,
    activeUnitIdx
  );
  const safeApplicableIdx = Math.min(
    activeApplicableBookIdx,
    Math.max(0, applicableBookChapters.length - 1)
  );
  const currentApplicableBookChapter =
    applicableBookChapters[safeApplicableIdx] || applicableBookChapters[0];

  // Per-Module Progress helper
  const getModuleProgressPercent = (moduleId: string): { done: number; total: number; pct: number } => {
    const mod = visibleModules.find((m) => m.moduleId === moduleId);
    if (!mod || mod.units.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = mod.units.filter((u) => {
      const p = progressMap[u.unitId];
      return p && p.checkpoint !== 'UNSTARTED';
    }).length;
    return {
      done,
      total: mod.units.length,
      pct: Math.round((done / mod.units.length) * 100),
    };
  };

  // Per-Book Progress helper
  const getBookProgressPercent = (book: ExtractedLibraryBook): number => {
    if (book.chapters.length === 0) return 0;
    let sum = 0;
    book.chapters.forEach((_, idx) => {
      sum += chapterReadProgressMap[`${book.bookId}_CH_${idx}`] || 0;
    });
    return Math.min(100, Math.round(sum / book.chapters.length));
  };

  // Queue of due Flashcards (any studied lesson awaiting review, or the current active lesson when ready)
  const dueFlashcardUnits = visibleModules
    .flatMap((m) => m.units.map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code })))
    .filter((u) => {
      const p = progressMap[u.unitId];
      return p && ['CP0_ENCODED', 'CP1_SYNAPTIC_20M'].includes(p.checkpoint);
    });

  // Always surface the message bubble when a lesson is due or ready for flashcard check
  const activeDueFlashcardUnit =
    dueFlashcardUnits[0] || {
      ...activeUnitSummary,
      moduleId: activeModule.moduleId,
      moduleCode: activeModule.code,
    };

  const handleUpdateChapterReadProgress = (
    bookId: string,
    chapIdx: number,
    percent: number
  ) => {
    const key = `${bookId}_CH_${chapIdx}`;
    setChapterReadProgressMap((prev) => {
      const existing = prev[key] || 0;
      if (percent <= existing) return prev;
      return { ...prev, [key]: percent };
    });
  };

  const handleSelectUnit = (moduleId: string, unitId: string) => {
    setSelectedModuleId(moduleId);
    setSelectedUnitId(unitId);
    setActiveApplicableBookIdx(0);
    setActiveClassTab('TAB_1_THE_CLASS');
    setMainSection('CLASSROOM');
    setBurgerOpen(false);
    // Mark lesson as started/encoded so its progress & flashcard bubble track automatically
    setProgressMap((prev) => {
      const existing = prev[unitId];
      if (existing && existing.checkpoint !== 'UNSTARTED') return prev;
      return {
        ...prev,
        [unitId]: {
          unitId,
          checkpoint: 'CP0_ENCODED',
          cp0EncodedAt: Date.now(),
          palaceWalkedLociIds: existing?.palaceWalkedLociIds || [],
        },
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStandaloneBookChapter = (
    bookId: string,
    chapIdx: number,
    fromLesson = false,
    applicableIdx = 0
  ) => {
    setSelectedEpubBookId(bookId);
    setSelectedEpubChapIdx(chapIdx);
    setActiveApplicableBookIdx(applicableIdx);
    setStartEpubInShelf(false);
    setCameFromCourseLesson(fromLesson);
    setMainSection('STANDALONE_BOOKS');
    setBurgerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepApplicableBookChapter = (newApplicableIdx: number) => {
    const target = applicableBookChapters[newApplicableIdx];
    if (!target) return;
    setActiveApplicableBookIdx(newApplicableIdx);
    setSelectedEpubBookId(target.book.bookId);
    setSelectedEpubChapIdx(target.chapterIdx);
    if (mainSection === 'STANDALONE_BOOKS') {
      setStartEpubInShelf(false);
    }
  };

  const handleOpenBookshelf = () => {
    setSelectedEpubBookId(undefined);
    setSelectedEpubChapIdx(undefined);
    setStartEpubInShelf(true);
    setCameFromCourseLesson(false);
    setMainSection('STANDALONE_BOOKS');
    setBurgerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectLocus = (locusId: string) => {
    const existing = progressMap[fullUnit.id] || {
      unitId: fullUnit.id,
      checkpoint: 'CP0_ENCODED',
      palaceWalkedLociIds: [],
    };
    if (!existing.palaceWalkedLociIds.includes(locusId)) {
      setProgressMap((prev) => ({
        ...prev,
        [fullUnit.id]: {
          ...existing,
          palaceWalkedLociIds: [...existing.palaceWalkedLociIds, locusId],
        },
      }));
    }
  };

  const handlePassFeynman = (transcript: string, score: number) => {
    const existing = progressMap[fullUnit.id] || {
      unitId: fullUnit.id,
      checkpoint: 'CP0_ENCODED',
      palaceWalkedLociIds: [],
    };
    setProgressMap((prev) => ({
      ...prev,
      [fullUnit.id]: {
        ...existing,
        feynmanCompletedAt: effectiveNow,
        feynmanTranscript: transcript,
        feynmanClarityScore: score,
      },
    }));
  };

  const handleCompleteFlashcardReview = (unitId: string, mastered: boolean) => {
    const existing = progressMap[unitId] || {
      unitId,
      checkpoint: 'CP0_ENCODED',
      palaceWalkedLociIds: [],
    };
    const nextCheckpoint: ConsolidationCheckpointId = mastered
      ? 'CP2_SLEEP_24H'
      : 'CP0_ENCODED';
    setProgressMap((prev) => ({
      ...prev,
      [unitId]: {
        ...existing,
        checkpoint: nextCheckpoint,
        cp2Sleep24hAt: mastered ? Date.now() : existing.cp2Sleep24hAt,
        cp2Score: mastered ? 100 : 50,
      },
    }));
    setFlashcardAnswerRevealed(false);
    setFlashcardModalOpen(false);
  };

  const handleStepUnit = (direction: 'PREV' | 'NEXT') => {
    const flatUnits: { moduleId: string; unitId: string }[] = [];
    visibleModules.forEach((m) => {
      m.units.forEach((u) => flatUnits.push({ moduleId: m.moduleId, unitId: u.unitId }));
    });
    const idx = flatUnits.findIndex((item) => item.unitId === activeUnitSummary.unitId);
    if (idx === -1) return;
    const nextIdx =
      direction === 'NEXT'
        ? (idx + 1) % flatUnits.length
        : (idx - 1 + flatUnits.length) % flatUnits.length;
    handleSelectUnit(flatUnits[nextIdx].moduleId, flatUnits[nextIdx].unitId);
  };

  const CLASS_TABS: { id: ClassTabId; label: string }[] = [
    { id: 'TAB_1_THE_CLASS', label: '1. Lesson & Book Links' },
    { id: 'TAB_2_MEMORY_PALACE', label: '2. Concept Map' },
    { id: 'TAB_3_PRACTICE_LAB', label: '3. Calculator' },
    { id: 'TAB_4_EXPLAIN_IT', label: '4. Explain It' },
  ];

  const activeModuleProgress = getModuleProgressPercent(activeModule.moduleId);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#121022] text-[#F2F0FF] font-sans">
      {/* 3D Book-Opening & Page-Zoom Splash Screen */}
      {showSplash && <BookOpeningSplash onComplete={() => setShowSplash(false)} />}

      {/* =====================================================================
          EVENT-DRIVEN MESSAGE BUBBLE & CLICK-TO-FLIP FLASHCARD MODAL
          (Zero 24h buttons in the header or menus! Only a message bubble when a flashcard is ready!)
         ===================================================================== */}
      {!flashcardModalOpen && (
        <button
          onClick={() => {
            setFlashcardAnswerRevealed(false);
            setFlashcardModalOpen(true);
          }}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-2xl bg-[#6D4AFF] hover:bg-[#7D5CFF] text-white shadow-2xl border border-[#9A82FF] flex items-center gap-2.5 cursor-pointer transition transform hover:scale-105"
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5 fill-current" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#6EE7B0] absolute -top-0.5 -right-0.5 animate-ping" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#6EE7B0] absolute -top-0.5 -right-0.5" />
          </div>
          <div className="text-left">
            <div className="text-[10px] font-mono font-extrabold uppercase text-[#6EE7B0]">
              {dueFlashcardUnits.length > 0
                ? `${dueFlashcardUnits.length} Flashcard Review Due`
                : 'Flashcard Ready'}
            </div>
            <div className="text-xs font-extrabold">
              Tap to Review Lesson {activeDueFlashcardUnit.unitNumber}
            </div>
          </div>
        </button>
      )}

      {/* CLICK-TO-FLIP FLASHCARD OVERLAY */}
      {flashcardModalOpen && (
        <div
          onClick={() => setFlashcardModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border-2 border-[#6D4AFF] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl text-[#F2F0FF]"
          >
            <div className="flex items-center justify-between border-b border-[#2C2850] pb-3">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase text-[#6EE7B0]">
                  ACTIVE RECALL FLASHCARD • {activeDueFlashcardUnit.moduleCode} • LESSON{' '}
                  {activeDueFlashcardUnit.unitNumber}
                </div>
                <h3 className="text-sm font-extrabold text-white mt-0.5">
                  {activeDueFlashcardUnit.title}
                </h3>
              </div>
              <button
                onClick={() => setFlashcardModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#121022] text-[#9A96B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* THE FLASHCARD: Click Anywhere on the Card to Flip & Reveal the Answer! */}
            <div
              onClick={() => setFlashcardAnswerRevealed((prev) => !prev)}
              className={`min-h-[240px] p-6 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between select-none ${
                flashcardAnswerRevealed
                  ? 'bg-[#12301C] border-[#6EE7B0] text-white'
                  : 'bg-[#121022] border-[#6D4AFF] hover:border-[#9A82FF] text-white'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                <span
                  className={
                    flashcardAnswerRevealed
                      ? 'text-[#6EE7B0] font-bold'
                      : 'text-[#9A82FF] font-bold'
                  }
                >
                  {flashcardAnswerRevealed
                    ? 'ANSWER REVEALED'
                    : 'QUESTION — CLICK CARD TO SEE ANSWER'}
                </span>
                <RotateCcw className="w-3.5 h-3.5 opacity-75" />
              </div>

              {!flashcardAnswerRevealed ? (
                <div className="my-auto py-4 space-y-3">
                  <p className="text-base sm:text-lg font-extrabold leading-snug">
                    What is the governing statutory rule, formula, and memory structure for "
                    {activeDueFlashcardUnit.title}"?
                  </p>
                  <p className="text-xs text-[#9A96B8]">
                    Topics: {activeDueFlashcardUnit.coreTopics.slice(0, 3).join(' • ')}
                  </p>
                </div>
              ) : (
                <div className="my-auto py-4 space-y-3">
                  <div className="p-3 rounded-xl bg-black/30 border border-[#6EE7B0]/40 font-mono text-xs sm:text-sm font-bold text-[#6EE7B0]">
                    {activeDueFlashcardUnit.statutoryOrFormulaAnchor}
                  </div>
                  <div className="text-xs font-mono text-amber-300">
                    <strong>Memory Code:</strong> {activeDueFlashcardUnit.acrosticMnemonic}
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">
                    {activeDueFlashcardUnit.streetScenarioSummary}
                  </p>
                </div>
              )}

              <div className="text-[11px] font-mono text-center opacity-75 pt-2 border-t border-current/10">
                {flashcardAnswerRevealed
                  ? 'Click card to flip back to question'
                  : 'Tap anywhere on this flashcard to reveal the answer'}
              </div>
            </div>

            {/* Grade Buttons (Shown once the flashcard is clicked & answer is revealed) */}
            {flashcardAnswerRevealed && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() =>
                    handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, false)
                  }
                  className="py-3 px-4 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-amber-400 text-amber-300 font-bold text-xs cursor-pointer"
                >
                  Review Again Later
                </button>
                <button
                  onClick={() =>
                    handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, true)
                  }
                  className="py-3 px-4 rounded-xl bg-[#1B7F43] hover:bg-[#239952] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Got It — Lock Retention</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TOP HEADER BAR: Brand on Left | Main Menu Back Button | Top-Right Burger Menu
          (NO 24h button anywhere in the header!)
         ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#121022] border-b border-[#2C2850]">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              setMainSection('MAIN_MENU');
              setBurgerOpen(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img
              src="/icon.svg"
              alt="LOCUS"
              className="w-8 h-8 rounded-xl border border-[#6D4AFF]/50 bg-[#1C1933]"
            />
            <span className="text-base font-extrabold tracking-tight text-white group-hover:text-[#9A82FF] transition">
              LOCUS
            </span>
          </button>

          {mainSection !== 'MAIN_MENU' && (
            <button
              onClick={() => setMainSection('MAIN_MENU')}
              className="px-3 py-1.5 rounded-xl bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-[#F2F0FF] flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#9A82FF]" />
              <span>Main Menu</span>
            </button>
          )}

          {/* TOP-RIGHT BURGER MENU BUTTON (<= 3 Clicks to Any Lesson or Any Book Chapter!) */}
          <button
            onClick={() => setBurgerOpen((prev) => !prev)}
            aria-label="Open Navigation Menu"
            className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
              burgerOpen
                ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                : 'bg-[#1C1933] text-white border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            {burgerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* =====================================================================
          TOP-RIGHT BURGER NAVIGATION DRAWER (MAXIMUM 3 CLICKS TO ANYWHERE!)
          Shows Progress Per Module, Per Lesson, Per Book, and Per Book Chapter!
         ===================================================================== */}
      {burgerOpen && (
        <div
          onClick={() => setBurgerOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1C1933] border-l border-[#2C2850] h-full flex flex-col overflow-hidden shadow-2xl text-[#F2F0FF]"
          >
            <div className="p-4 border-b border-[#2C2850] bg-[#121022] flex items-center justify-between gap-2 shrink-0">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase text-[#9A82FF]">
                  3-CLICK NAVIGATION MENU
                </div>
                <div className="text-sm font-extrabold text-white">
                  Jump Anywhere in ≤ 3 Clicks
                </div>
              </div>
              <button
                onClick={() => setBurgerOpen(false)}
                className="p-2 rounded-xl bg-[#1C1933] border border-[#2C2850] text-white hover:border-[#9A82FF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Top Destination Shortcuts (No 24h menu button!) */}
            <div className="p-3 border-b border-[#2C2850] bg-[#161329] grid grid-cols-3 gap-1.5 shrink-0">
              <button
                onClick={() => {
                  setMainSection('MAIN_MENU');
                  setBurgerOpen(false);
                }}
                className="py-2 px-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white cursor-pointer"
              >
                Main Menu
              </button>
              <button
                onClick={() => handleOpenBookshelf()}
                className="py-2 px-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] text-xs font-bold text-[#6EE7B0] cursor-pointer"
              >
                19 Books
              </button>
              <button
                onClick={() => {
                  setMainSection('CALCULATOR_LABS');
                  setBurgerOpen(false);
                }}
                className="py-2 px-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-sky-400 text-xs font-bold text-sky-400 cursor-pointer"
              >
                Calculators
              </button>
            </div>

            {/* Category Switcher: 10 Course Modules vs 19 Standalone Books */}
            <div className="p-3 border-b border-[#2C2850] bg-[#121022] grid grid-cols-2 gap-2 shrink-0">
              <button
                onClick={() => {
                  setBurgerCategory('MODULES');
                  setBurgerExpandedId('M01');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer ${
                  burgerCategory === 'MODULES'
                    ? 'bg-[#6D4AFF] text-white'
                    : 'bg-[#1C1933] text-[#9A96B8]'
                }`}
              >
                10 Course Modules (228)
              </button>
              <button
                onClick={() => {
                  setBurgerCategory('BOOKS');
                  setBurgerExpandedId(COMPLETE_19_LIBRARY_BOOKS_VAULT[0].bookId);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer ${
                  burgerCategory === 'BOOKS'
                    ? 'bg-[#6D4AFF] text-white'
                    : 'bg-[#1C1933] text-[#9A96B8]'
                }`}
              >
                19 Standalone Books
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 pb-16 space-y-2">
              {burgerCategory === 'MODULES'
                ? visibleModules.map((mod) => {
                    const isOpen = burgerExpandedId === mod.moduleId;
                    const modProg = getModuleProgressPercent(mod.moduleId);
                    return (
                      <div
                        key={mod.moduleId}
                        className="rounded-2xl bg-[#121022] border border-[#2C2850] overflow-hidden"
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : mod.moduleId)
                          }
                          className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-[#18152D] cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#9A82FF]">
                              <span>
                                MODULE {mod.moduleNumber} • {mod.code}
                              </span>
                              <span className="text-[#6EE7B0]">
                                {modProg.done}/{modProg.total} ({modProg.pct}%)
                              </span>
                            </div>
                            <div className="text-xs font-extrabold text-white truncate mt-0.5">
                              {mod.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#9A96B8] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="p-2 pt-1 border-t border-[#2C2850] bg-[#161329] space-y-1">
                            {mod.units.map((u) => {
                              const isDone =
                                progressMap[u.unitId] &&
                                progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                              return (
                                <button
                                  key={u.unitId}
                                  onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                  className="w-full text-left px-3 py-2 rounded-xl bg-[#1C1933] hover:bg-[#6D4AFF] text-xs text-white font-semibold flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">
                                    <strong className="font-mono text-[#9A82FF] mr-1.5">
                                      {u.unitNumber}
                                    </strong>
                                    {u.title}
                                  </span>
                                  {isDone ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B0] shrink-0" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                : COMPLETE_19_LIBRARY_BOOKS_VAULT.map((book, bIdx) => {
                    const isOpen = burgerExpandedId === book.bookId;
                    const bookPct = getBookProgressPercent(book);
                    return (
                      <div
                        key={book.bookId}
                        className="rounded-2xl bg-[#121022] border border-[#2C2850] overflow-hidden"
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : book.bookId)
                          }
                          className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-[#18152D] cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#6EE7B0]">
                              <span>
                                BOOK {bIdx + 1} • {book.chapters.length} CHAPTERS
                              </span>
                              <span>{bookPct}% Read</span>
                            </div>
                            <div className="text-xs font-extrabold text-white truncate mt-0.5">
                              {book.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#9A96B8] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="p-2 pt-1 border-t border-[#2C2850] bg-[#161329] space-y-1">
                            {book.chapters.map((ch, cIdx) => {
                              const chPct =
                                chapterReadProgressMap[`${book.bookId}_CH_${cIdx}`] || 0;
                              return (
                                <button
                                  key={cIdx}
                                  onClick={() =>
                                    handleOpenStandaloneBookChapter(
                                      book.bookId,
                                      cIdx,
                                      false
                                    )
                                  }
                                  className="w-full text-left px-3 py-2 rounded-xl bg-[#1C1933] hover:bg-[#6D4AFF] text-xs text-white font-semibold flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">
                                    <strong className="font-mono text-[#6EE7B0] mr-1.5">
                                      Ch {ch.chapterNumber}:
                                    </strong>
                                    {ch.title}
                                  </span>
                                  <span className="text-[10px] font-mono text-[#6EE7B0] shrink-0">
                                    {chPct}%
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MAIN BODY CONTAINER
         ===================================================================== */}
      <main className="max-w-4xl w-full mx-auto px-4 py-6 pb-20 flex-1">
        {/* =====================================================================
            VIEW 1: CLEAN STANDALONE MAIN MENU ('MAIN_MENU')
            (No 24h menu card! Only Resume Lesson + 3 Standalone Pillars)
           ===================================================================== */}
        {mainSection === 'MAIN_MENU' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
                  NQF LEVEL 5 • HIGHER CERTIFICATE IN BUSINESS MANAGEMENT
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
                  Main Menu
                </h1>
              </div>

              <div className="px-3.5 py-2 rounded-2xl bg-[#1C1933] border border-[#2C2850] text-xs font-mono">
                <span className="text-[#9A96B8]">Course Progress: </span>
                <strong className="text-[#6EE7B0]">
                  {completedLessonsCount} / {totalUnitsCount} Lessons
                </strong>
              </div>
            </div>

            {/* 1. Resume Current Course Lesson Hero Card */}
            <div
              onClick={() => setMainSection('CLASSROOM')}
              className="p-6 rounded-3xl bg-[#6D4AFF] hover:bg-[#7B5BFF] text-white flex flex-wrap items-center justify-between gap-4 cursor-pointer shadow-xl transition"
            >
              <div className="space-y-1 max-w-xl">
                <div className="text-xs font-mono font-bold uppercase text-white/80">
                  RESUME ACTIVE LESSON • {activeModule.code} ({activeModuleProgress.pct}% MODULE
                  PROGRESS)
                </div>
                <div className="text-lg sm:text-xl font-extrabold leading-snug">
                  Lesson {fullUnit.unitNumber}: {fullUnit.title}
                </div>
              </div>
              <span className="px-5 py-3 rounded-2xl bg-white text-[#121022] font-extrabold text-xs sm:text-sm flex items-center gap-2 shrink-0 shadow">
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Lesson</span>
              </span>
            </div>

            {/* 3 Standalone Main Menu Cards (Course Modules | 19 Standalone ePub Books | Calculators & Law Labs) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: 10 Course Modules & 228 Lessons */}
              <div
                onClick={() => setMainSection('COURSE_MODULES')}
                className="p-6 rounded-3xl bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] flex flex-col justify-between gap-5 cursor-pointer group transition shadow-lg"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#6D4AFF]/20 border border-[#9A82FF]/40 text-[#9A82FF] flex items-center justify-center">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white group-hover:text-[#9A82FF]">
                    1. Course Modules
                  </h2>
                  <p className="text-xs text-[#9A96B8] leading-relaxed">
                    All 10 NQF Level 5 modules and 228 lessons with per-module progress and direct
                    links to companion book chapters.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-[#9A82FF] pt-2 border-t border-[#2C2850]">
                  <span>10 Modules • 228 Lessons</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 2: 19 Standalone ePub Textbooks */}
              <div
                onClick={() => handleOpenBookshelf()}
                className="p-6 rounded-3xl bg-[#1C1933] border border-[#2C2850] hover:border-[#6EE7B0] flex flex-col justify-between gap-5 cursor-pointer group transition shadow-lg"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#6EE7B0]/15 border border-[#6EE7B0]/40 text-[#6EE7B0] flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white group-hover:text-[#6EE7B0]">
                    2. Standalone Books
                  </h2>
                  <p className="text-xs text-[#9A96B8] leading-relaxed">
                    All 19 business textbooks standing on their own with per-book & per-chapter
                    progress, inline figures, and forward/backward scrolling.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-[#6EE7B0] pt-2 border-t border-[#2C2850]">
                  <span>19 Books • 569 Chapters</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 3: Interactive Calculators & Law Labs */}
              <div
                onClick={() => setMainSection('CALCULATOR_LABS')}
                className="p-6 rounded-3xl bg-[#1C1933] border border-[#2C2850] hover:border-sky-400 flex flex-col justify-between gap-5 cursor-pointer group transition shadow-lg"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-sky-400/15 border border-sky-400/40 text-sky-400 flex items-center justify-center">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white group-hover:text-sky-400">
                    3. Calculators & Labs
                  </h2>
                  <p className="text-xs text-[#9A96B8] leading-relaxed">
                    Hands-on simulators for Accounting Equation, 15% VAT, Break-Even CVP, EOQ,
                    Critical Path, Elasticity, Statistics, and Law.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-sky-400 pt-2 border-t border-[#2C2850]">
                  <span>10 Module Simulators</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 2: 10 COURSE MODULES DIRECTORY ('COURSE_MODULES')
            Shows Progress Per Module, Per Lesson, and Direct Book Chapter Links with Back/Forward Switchers!
           ===================================================================== */}
        {mainSection === 'COURSE_MODULES' && (
          <div className="space-y-4">
            <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
                  COURSE CURRICULUM • 10 MODULES • 228 LESSONS
                </div>
                <h1 className="text-xl font-extrabold text-white mt-0.5">
                  Modules, Chapter Progress & Linked Books
                </h1>
              </div>
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-3.5 py-2 rounded-xl bg-[#121022] border border-[#2C2850] text-xs font-bold text-white cursor-pointer"
              >
                ← Main Menu
              </button>
            </div>

            <div className="space-y-3">
              {visibleModules.map((mod) => {
                const isExpanded = expandedModuleListId === mod.moduleId;
                const modProg = getModuleProgressPercent(mod.moduleId);
                const modApplicableBooks = getApplicableBookChapters(mod.moduleId, 0);

                return (
                  <div
                    key={mod.moduleId}
                    className="rounded-2xl bg-[#1C1933] border border-[#2C2850] overflow-hidden"
                  >
                    <div
                      onClick={() =>
                        setExpandedModuleListId(isExpanded ? '' : mod.moduleId)
                      }
                      className="p-4 space-y-3 cursor-pointer hover:bg-[#221E3D]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#121022] border border-[#2C2850] text-[#9A82FF] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                            M{mod.moduleNumber}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-extrabold text-white truncate">
                              {mod.title}
                            </div>
                            <div className="text-xs text-[#9A96B8]">
                              {mod.code} • {modProg.done}/{modProg.total} Lessons ({modProg.pct}%) •{' '}
                              {modApplicableBooks.length} Companion Books
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const firstBook = modApplicableBooks[0];
                              if (firstBook) {
                                handleOpenStandaloneBookChapter(
                                  firstBook.book.bookId,
                                  firstBook.chapterIdx,
                                  false,
                                  0
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#121022] hover:bg-[#6D4AFF] border border-[#2C2850] text-xs font-bold text-[#6EE7B0] hover:text-white cursor-pointer"
                          >
                            Open Book Ch →
                          </button>
                          <ChevronDown
                            className={`w-4 h-4 text-[#9A96B8] transition-transform ${
                              isExpanded ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {/* Module Progress Bar */}
                      <div className="h-1.5 w-full rounded-full bg-[#121022] overflow-hidden">
                        <div
                          className="h-full bg-[#6D4AFF] transition-all"
                          style={{ width: `${modProg.pct}%` }}
                        />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-3 pt-2 border-t border-[#2C2850] bg-[#121022] space-y-2">
                        {/* Linked Standalone Books for This Module with Progress */}
                        <div className="p-3 rounded-xl bg-[#1C1933] border border-[#2C2850] space-y-2">
                          <div className="text-[10px] font-mono font-bold uppercase text-[#6EE7B0]">
                            LINKED STANDALONE BOOKS FOR MODULE {mod.moduleNumber} (TAP TO OPEN
                            CHAPTER)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {modApplicableBooks.map((item, bIdx) => {
                              const bPct = getBookProgressPercent(item.book);
                              const chPct =
                                chapterReadProgressMap[
                                  `${item.book.bookId}_CH_${item.chapterIdx}`
                                ] || 0;
                              return (
                                <button
                                  key={item.book.bookId}
                                  onClick={() =>
                                    handleOpenStandaloneBookChapter(
                                      item.book.bookId,
                                      item.chapterIdx,
                                      false,
                                      bIdx
                                    )
                                  }
                                  className="p-2.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] text-left flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-white truncate">
                                      {item.book.title}
                                    </div>
                                    <div className="text-[10px] font-mono text-[#6EE7B0]">
                                      Ch {item.chapterNumber}: {chPct}% • Book: {bPct}%
                                    </div>
                                  </div>
                                  <span className="px-2 py-1 rounded bg-[#6D4AFF] text-white text-[10px] font-bold shrink-0">
                                    Read
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Module Lessons with Per-Lesson Completion Status */}
                        <div className="space-y-1.5">
                          {mod.units.map((u) => {
                            const isDone =
                              progressMap[u.unitId] &&
                              progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                            return (
                              <button
                                key={u.unitId}
                                onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                className="w-full text-left p-3 rounded-xl bg-[#1C1933] hover:bg-[#6D4AFF] text-xs font-bold text-white flex items-center justify-between gap-2 transition cursor-pointer"
                              >
                                <span className="truncate">
                                  <span className="font-mono text-[#9A82FF] mr-2">
                                    {u.unitNumber}
                                  </span>
                                  {u.title}
                                </span>
                                <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
                                  {isDone ? (
                                    <span className="text-[#6EE7B0] flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> 100%
                                    </span>
                                  ) : (
                                    <span className="text-[#9A96B8]">0% →</span>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 3: COURSE CLASSROOM ('CLASSROOM')
            Includes Per-Module/Chapter/Book Progress + Back/Forward Buttons to Switch Between Applicable Book Chapters!
           ===================================================================== */}
        {mainSection === 'CLASSROOM' && (
          <div className="space-y-4">
            {/* Top Module & Lesson Bar with Progress & Prev/Next Lesson Switchers */}
            <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                  <select
                    value={activeModule.moduleId}
                    onChange={(e) => {
                      const nextMod = visibleModules.find((m) => m.moduleId === e.target.value);
                      if (nextMod) handleSelectUnit(nextMod.moduleId, nextMod.units[0].unitId);
                    }}
                    aria-label="Select Module"
                    className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-1.5 text-xs font-bold text-white max-w-[200px] truncate"
                  >
                    {visibleModules.map((m) => {
                      const mp = getModuleProgressPercent(m.moduleId);
                      return (
                        <option key={m.moduleId} value={m.moduleId}>
                          M{m.moduleNumber} ({mp.pct}%): {m.title}
                        </option>
                      );
                    })}
                  </select>

                  <select
                    value={activeUnitSummary.unitId}
                    onChange={(e) => handleSelectUnit(activeModule.moduleId, e.target.value)}
                    aria-label="Select Lesson"
                    className="bg-[#121022] border border-[#6D4AFF] rounded-xl px-3 py-1.5 text-xs font-bold text-[#6EE7B0] max-w-[260px] truncate"
                  >
                    {activeModule.units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitNumber}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Back & Forward Buttons to Switch Between Course Lessons/Chapters */}
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-xl bg-[#121022] border border-[#2C2850] text-[11px] font-mono text-[#6EE7B0]">
                    Module: {activeModuleProgress.pct}%
                  </span>
                  <button
                    onClick={() => handleStepUnit('PREV')}
                    className="px-2.5 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                    title="Previous Lesson"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev Lesson</span>
                  </button>
                  <button
                    onClick={() => handleStepUnit('NEXT')}
                    className="px-2.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7D5CFF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                    title="Next Lesson"
                  >
                    <span>Next Lesson</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h1 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                Lesson {fullUnit.unitNumber}: {fullUnit.title}
              </h1>

              {/* 4 Minimalist Lesson Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {CLASS_TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveClassTab(t.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold text-center transition cursor-pointer truncate ${
                      activeClassTab === t.id
                        ? 'bg-[#6D4AFF] text-white'
                        : 'bg-[#121022] text-[#9A96B8] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeClassTab === 'TAB_1_THE_CLASS' && (
              <div className="space-y-4">
                {/* CROSS-BOOK APPLICABLE CHAPTER SWITCHER CARD (Back & Forward Buttons + Per-Chapter & Per-Book Progress!) */}
                {currentApplicableBookChapter && (
                  <div className="bg-[#1C1933] border border-[#6EE7B0]/50 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-[#6EE7B0]">
                          APPLICABLE BOOK CHAPTER ({safeApplicableIdx + 1} OF{' '}
                          {applicableBookChapters.length} APPLICABLE BOOKS FOR {activeModule.code})
                        </div>
                        <h2 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                          {currentApplicableBookChapter.book.title} — Ch{' '}
                          {currentApplicableBookChapter.chapterNumber}:{' '}
                          {currentApplicableBookChapter.chapterTitle}
                        </h2>
                      </div>

                      {/* Back & Forward Buttons to Switch Between Applicable Books/Chapters for This Lesson */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            handleStepApplicableBookChapter(
                              (safeApplicableIdx - 1 + applicableBookChapters.length) %
                                applicableBookChapters.length
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Prev Book Ch</span>
                        </button>

                        <button
                          onClick={() =>
                            handleStepApplicableBookChapter(
                              (safeApplicableIdx + 1) % applicableBookChapters.length
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next Book Ch</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() =>
                            handleOpenStandaloneBookChapter(
                              currentApplicableBookChapter.book.bookId,
                              currentApplicableBookChapter.chapterIdx,
                              true,
                              safeApplicableIdx
                            )
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7D5CFF] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Open Book Chapter →</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress Bars for Current Applicable Chapter & Book + All Applicable Book Pills */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {(() => {
                        const chPct =
                          chapterReadProgressMap[
                            `${currentApplicableBookChapter.book.bookId}_CH_${currentApplicableBookChapter.chapterIdx}`
                          ] || 0;
                        const bkPct = getBookProgressPercent(
                          currentApplicableBookChapter.book
                        );
                        return (
                          <>
                            <div className="p-2.5 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1">
                              <div className="flex justify-between text-[11px] font-mono">
                                <span className="text-[#9A96B8]">
                                  Chapter {currentApplicableBookChapter.chapterNumber} Progress
                                </span>
                                <span className="text-[#6EE7B0] font-bold">{chPct}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#1C1933] overflow-hidden">
                                <div
                                  className="h-full bg-[#6EE7B0]"
                                  style={{ width: `${chPct}%` }}
                                />
                              </div>
                            </div>

                            <div className="p-2.5 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1">
                              <div className="flex justify-between text-[11px] font-mono">
                                <span className="text-[#9A96B8]">
                                  Overall Book Progress ({currentApplicableBookChapter.book.chapters.length} Ch)
                                </span>
                                <span className="text-[#9A82FF] font-bold">{bkPct}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#1C1933] overflow-hidden">
                                <div
                                  className="h-full bg-[#6D4AFF]"
                                  style={{ width: `${bkPct}%` }}
                                />
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* 3-Step First-Principles Course Explanation */}
                <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1.5">
                      <div className="text-xs font-bold text-[#9A82FF]">1. Core Explanation</div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.streetScenarioSummary}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1.5">
                      <div className="text-xs font-bold text-sky-400">2. Mechanics & Rule</div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.fieldOpsScenarioSummary}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1.5">
                      <div className="text-xs font-bold text-[#6EE7B0]">3. Exam Application</div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.boardroomScenarioSummary}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#121022] border border-[#6D4AFF]/40 text-xs font-mono text-white">
                    <strong className="text-[#9A82FF]">Rule:</strong>{' '}
                    {activeUnitSummary.statutoryOrFormulaAnchor}
                  </div>
                </div>

                <DualHostAudioPlayer
                  unitTitle={`Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`}
                  script={fullUnit.audioPodcastScript}
                />

                {fullUnit.textbookBlueprint.map((section, idx) => (
                  <div
                    key={idx}
                    className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3"
                  >
                    <h3 className="text-base font-bold text-white">{section.heading}</h3>
                    <p className="text-xs sm:text-sm leading-relaxed">{section.corePrinciple}</p>

                    {section.keyTableOrComparison && (
                      <div className="overflow-x-auto rounded-xl border border-[#2C2850]">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#121022] text-[#9A96B8] border-b border-[#2C2850]">
                              {section.keyTableOrComparison.headers.map((h, hIdx) => (
                                <th key={hIdx} className="p-2.5 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#2C2850] bg-[#161329]">
                            {section.keyTableOrComparison.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2.5 align-top">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeClassTab === 'TAB_2_MEMORY_PALACE' && (
              <MemoryPalaceCanvas
                room={fullUnit.memoryPalace}
                walkedLociIds={activeUnitProgress?.palaceWalkedLociIds || []}
                onInspectLocus={handleInspectLocus}
              />
            )}

            {activeClassTab === 'TAB_3_PRACTICE_LAB' && (
              <InteractiveSimulators activeModuleId={activeModule.moduleId} />
            )}

            {activeClassTab === 'TAB_4_EXPLAIN_IT' && (
              <FeynmanVoiceExaminer
                challenge={fullUnit.feynmanChallenge}
                savedTranscript={activeUnitProgress?.feynmanTranscript}
                onPassFeynman={handlePassFeynman}
              />
            )}
          </div>
        )}

        {/* =====================================================================
            VIEW 4: STANDALONE EPUB BOOKS ('STANDALONE_BOOKS')
            Includes Cross-Book Applicable Chapter Prev/Next Switchers & Per-Chapter/Book Progress!
           ===================================================================== */}
        {mainSection === 'STANDALONE_BOOKS' && (
          <EpubTextbookReader
            initialModuleId={selectedModuleId}
            initialBookId={selectedEpubBookId}
            initialChapterIdx={selectedEpubChapIdx}
            startInShelf={startEpubInShelf}
            returnLessonTitle={
              cameFromCourseLesson
                ? `Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`
                : undefined
            }
            applicableChapters={applicableBookChapters}
            activeApplicableIdx={safeApplicableIdx}
            onStepApplicableChapter={handleStepApplicableBookChapter}
            chapterReadProgressMap={chapterReadProgressMap}
            onUpdateChapterReadProgress={handleUpdateChapterReadProgress}
            onReturnToCourseLesson={() => setMainSection('CLASSROOM')}
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            VIEW 5: STANDALONE CALCULATORS & LAW SIMULATORS ('CALCULATOR_LABS')
           ===================================================================== */}
        {mainSection === 'CALCULATOR_LABS' && (
          <div className="space-y-4">
            <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-sky-400">
                  STANDALONE INTERACTIVE SIMULATORS
                </div>
                <h1 className="text-lg font-extrabold text-white">Calculators & Law Labs</h1>
              </div>
              <select
                value={activeModule.moduleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                aria-label="Select Calculator Module"
                className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-white"
              >
                {visibleModules.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    M{m.moduleNumber} ({m.code}): {m.title}
                  </option>
                ))}
              </select>
            </div>
            <InteractiveSimulators activeModuleId={activeModule.moduleId} />
          </div>
        )}
      </main>
    </div>
  );
}
