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
  Sun,
  Moon,
  Compass,
  Library,
  Award,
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
const STORAGE_KEY_EDITORIAL_THEME = 'nqf5_hcbm_editorial_theme_v9';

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

type EditorialAppearance = 'EDITORIAL_PAPER' | 'EXECUTIVE_CARBON';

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
  const [appearance, setAppearance] = useState<EditorialAppearance>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EDITORIAL_THEME);
      return saved === 'EXECUTIVE_CARBON' ? 'EXECUTIVE_CARBON' : 'EDITORIAL_PAPER';
    } catch {
      return 'EDITORIAL_PAPER';
    }
  });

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

  // Main Menu Accordion Section: One button for each (TEXTBOOKS | LESSONS | FLASHCARDS | CALCULATORS)
  const [activeHomeMenuSection, setActiveHomeMenuSection] = useState<
    'NONE' | 'TEXTBOOKS' | 'LESSONS' | 'FLASHCARDS' | 'CALCULATORS'
  >('NONE');
  const [homeExpandedModuleId, setHomeExpandedModuleId] = useState<string>('M01');
  const [homeSelectedFlashcardUnitId, setHomeSelectedFlashcardUnitId] = useState<string>('');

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EDITORIAL_THEME, appearance);
  }, [appearance]);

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

  // Overall Library Progress across all 19 books
  const totalChaptersReadCount = Object.values(chapterReadProgressMap).filter((v) => v > 0).length;

  // Queue of due Flashcards
  const dueFlashcardUnits = visibleModules
    .flatMap((m) => m.units.map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code })))
    .filter((u) => {
      const p = progressMap[u.unitId];
      return p && ['CP0_ENCODED', 'CP1_SYNAPTIC_20M'].includes(p.checkpoint);
    });

  const allFlatUnits = visibleModules.flatMap((m) =>
    m.units.map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code }))
  );

  const activeDueFlashcardUnit =
    (homeSelectedFlashcardUnitId &&
      allFlatUnits.find((u) => u.unitId === homeSelectedFlashcardUnitId)) ||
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
    { id: 'TAB_1_THE_CLASS', label: 'I. Lecture & Companion Books' },
    { id: 'TAB_2_MEMORY_PALACE', label: 'II. Architectural Palace' },
    { id: 'TAB_3_PRACTICE_LAB', label: 'III. Quantitative Lab' },
    { id: 'TAB_4_EXPLAIN_IT', label: 'IV. Oral Synthesis' },
  ];

  const activeModuleProgress = getModuleProgressPercent(activeModule.moduleId);
  const isCarbon = appearance === 'EXECUTIVE_CARBON';

  const ui = isCarbon
    ? {
        canvasBg: 'bg-[#111715]',
        cardBg: 'bg-[#18221E]',
        wellBg: 'bg-[#0D1311]',
        border: 'border-[#2B3B34]',
        ink: 'text-[#F5F0E6]',
        muted: 'text-[#9CA8A1]',
        accentEmerald: 'bg-[#146C48]',
        accentEmeraldText: 'text-[#52D19C]',
        accentBrassText: 'text-[#E5A93C]',
      }
    : {
        canvasBg: 'bg-[#F5F0E6]',
        cardBg: 'bg-[#FFFDF9]',
        wellBg: 'bg-[#EBE3D2]',
        border: 'border-[#D6CBB5]',
        ink: 'text-[#141816]',
        muted: 'text-[#5C574E]',
        accentEmerald: 'bg-[#0E4D34]',
        accentEmeraldText: 'text-[#0E4D34]',
        accentBrassText: 'text-[#B8731A]',
      };

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden flex flex-col ${ui.canvasBg} ${ui.ink} font-sans transition-colors`}
    >
      {/* 3D British Racing Green & Burnished Brass Codex Splash Screen */}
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
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-2xl bg-[#0C221A] hover:bg-[#0E4D34] text-[#FFFDF9] shadow-2xl border-2 border-[#C88A2B] flex items-center gap-3 cursor-pointer transition transform hover:scale-105"
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5 text-[#E5A93C] fill-current" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#52D19C] absolute -top-0.5 -right-0.5 animate-ping" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#52D19C] absolute -top-0.5 -right-0.5" />
          </div>
          <div className="text-left">
            <div className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-[#E5A93C]">
              {dueFlashcardUnits.length > 0
                ? `${dueFlashcardUnits.length} Recall Card Ready`
                : 'Study Flashcard Ready'}
            </div>
            <div
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-xs font-bold"
            >
              Review Lesson {activeDueFlashcardUnit.unitNumber}
            </div>
          </div>
        </button>
      )}

      {/* CLICK-TO-FLIP FLASHCARD OVERLAY */}
      {flashcardModalOpen && (
        <div
          onClick={() => setFlashcardModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] border-2 border-[#0E4D34] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl text-[#141816]"
          >
            <div className="flex items-center justify-between border-b border-[#D6CBB5] pb-3">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#B8731A]">
                  ACTIVE RECALL FLASHCARD • {activeDueFlashcardUnit.moduleCode} • LESSON{' '}
                  {activeDueFlashcardUnit.unitNumber}
                </div>
                <h3
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-base font-bold text-[#141816] mt-0.5"
                >
                  {activeDueFlashcardUnit.title}
                </h3>
              </div>
              <button
                onClick={() => setFlashcardModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#EBE3D2] text-[#141816] hover:bg-[#0E4D34] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* THE FLASHCARD: Click Anywhere on the Card to Flip & Reveal the Answer! */}
            <div
              onClick={() => setFlashcardAnswerRevealed((prev) => !prev)}
              className={`min-h-[240px] p-6 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between select-none shadow-inner ${
                flashcardAnswerRevealed
                  ? 'bg-[#0C221A] border-[#C88A2B] text-[#FFFDF9]'
                  : 'bg-[#F5F0E6] border-[#0E4D34] hover:border-[#B8731A] text-[#141816]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                <span
                  className={
                    flashcardAnswerRevealed
                      ? 'text-[#E5A93C] font-bold'
                      : 'text-[#0E4D34] font-bold'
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
                  <p
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-base sm:text-lg font-bold leading-snug"
                  >
                    What is the governing statutory rule, formula, and memory structure for "
                    {activeDueFlashcardUnit.title}"?
                  </p>
                  <p className="text-xs text-[#5C574E] font-mono">
                    Core Topics: {activeDueFlashcardUnit.coreTopics.slice(0, 3).join(' • ')}
                  </p>
                </div>
              ) : (
                <div className="my-auto py-4 space-y-3">
                  <div className="p-3 rounded-xl bg-[#0E4D34]/50 border border-[#C88A2B] font-mono text-xs sm:text-sm font-bold text-[#E5A93C]">
                    {activeDueFlashcardUnit.statutoryOrFormulaAnchor}
                  </div>
                  <div className="text-xs font-mono text-[#52D19C]">
                    <strong>Memory Code:</strong> {activeDueFlashcardUnit.acrosticMnemonic}
                  </div>
                  <p className="text-xs text-[#F5F0E6]/90 leading-relaxed">
                    {activeDueFlashcardUnit.streetScenarioSummary}
                  </p>
                </div>
              )}

              <div className="text-[11px] font-mono text-center opacity-75 pt-2 border-t border-current/15">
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
                  className="py-3 px-4 rounded-xl bg-[#EBE3D2] border border-[#D6CBB5] hover:border-[#B8731A] text-[#141816] font-bold text-xs cursor-pointer"
                >
                  Review Again Later
                </button>
                <button
                  onClick={() =>
                    handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, true)
                  }
                  className="py-3 px-4 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow"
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
          OXFORD EDITORIAL MASTHEAD (100% Solid Opaque Deep Forest `#0C221A` with Burnished Brass Rule)
          Left: LOCUS Crest & Title | Center: Return to Main Menu | Right: Paper/Carbon Switch & 3-Click Burger Menu
         ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0C221A] text-[#F5F0E6] border-b-2 border-[#C88A2B] shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              setMainSection('MAIN_MENU');
              setBurgerOpen(false);
            }}
            className="flex items-center gap-3 cursor-pointer group text-left"
          >
            <img
              src="/icon.svg"
              alt="LOCUS"
              className="w-9 h-9 rounded-lg border border-[#C88A2B] bg-[#081711] p-0.5"
            />
            <div>
              <div className="flex items-center gap-2">
                <span
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-lg font-bold tracking-wider text-[#FFFDF9] group-hover:text-[#E5A93C] transition"
                >
                  LOCUS
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#14382A] border border-[#C88A2B]/50 text-[10px] font-mono text-[#E5A93C]">
                  NQF LEVEL 5 CODEX
                </span>
              </div>
              <div className="text-[10px] font-mono text-[#A8B8B0] hidden sm:block">
                10 Modules • 228 Lessons • 19 Standalone ePub Volumes
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {mainSection !== 'MAIN_MENU' && (
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-3 py-1.5 rounded-xl bg-[#14382A] border border-[#C88A2B]/60 hover:border-[#E5A93C] text-xs font-bold text-[#FFFDF9] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#E5A93C]" />
                <span>Main Menu</span>
              </button>
            )}

            {/* 1-Tap Editorial Paper vs Executive Carbon Switcher */}
            <button
              onClick={() =>
                setAppearance((prev) =>
                  prev === 'EDITORIAL_PAPER' ? 'EXECUTIVE_CARBON' : 'EDITORIAL_PAPER'
                )
              }
              className="px-2.5 py-2 rounded-xl bg-[#14382A] border border-[#285240] hover:border-[#C88A2B] text-xs font-bold text-[#F5F0E6] flex items-center gap-1.5 cursor-pointer"
              title="Toggle Editorial Paper / Executive Carbon Theme"
            >
              {isCarbon ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#E5A93C]" />
                  <span className="hidden md:inline">Paper</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#E5A93C]" />
                  <span className="hidden md:inline">Carbon</span>
                </>
              )}
            </button>

            {/* TOP-RIGHT BURGER MENU BUTTON (<= 3 Clicks to Any Lesson or Any Book Chapter!) */}
            <button
              onClick={() => setBurgerOpen((prev) => !prev)}
              aria-label="Open Navigation Menu"
              className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                burgerOpen
                  ? 'bg-[#C88A2B] text-[#0C221A] border-[#FFFDF9]'
                  : 'bg-[#14382A] text-[#FFFDF9] border-[#C88A2B] hover:bg-[#1B4B38]'
              }`}
            >
              {burgerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Index</span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          TOP-RIGHT BURGER NAVIGATION DRAWER (MAXIMUM 3 CLICKS TO ANYWHERE!)
          Shows Progress Per Module, Per Lesson, Per Book, and Per Book Chapter!
         ===================================================================== */}
      {burgerOpen && (
        <div
          onClick={() => setBurgerOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFFDF9] border-l-2 border-[#0E4D34] h-full flex flex-col overflow-hidden shadow-2xl text-[#141816]"
          >
            <div className="p-4 border-b border-[#D6CBB5] bg-[#0C221A] text-[#FFFDF9] flex items-center justify-between gap-2 shrink-0">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E5A93C]">
                  3-CLICK MASTER INDEX
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold"
                >
                  Navigate Anywhere in ≤ 3 Clicks
                </div>
              </div>
              <button
                onClick={() => setBurgerOpen(false)}
                className="p-2 rounded-xl bg-[#14382A] border border-[#C88A2B] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Top Destination Shortcuts (No 24h menu button!) */}
            <div className="p-3 border-b border-[#D6CBB5] bg-[#F5F0E6] grid grid-cols-3 gap-1.5 shrink-0">
              <button
                onClick={() => {
                  setMainSection('MAIN_MENU');
                  setBurgerOpen(false);
                }}
                className="py-2 px-2 rounded-xl bg-[#FFFDF9] border border-[#D6CBB5] hover:border-[#0E4D34] text-xs font-bold text-[#141816] cursor-pointer"
              >
                Main Menu
              </button>
              <button
                onClick={() => handleOpenBookshelf()}
                className="py-2 px-2 rounded-xl bg-[#0E4D34] text-xs font-bold text-[#FFFDF9] cursor-pointer"
              >
                19 Books
              </button>
              <button
                onClick={() => {
                  setMainSection('CALCULATOR_LABS');
                  setBurgerOpen(false);
                }}
                className="py-2 px-2 rounded-xl bg-[#FFFDF9] border border-[#D6CBB5] hover:border-[#B8731A] text-xs font-bold text-[#B8731A] cursor-pointer"
              >
                Simulators
              </button>
            </div>

            {/* Category Switcher: 10 Course Modules vs 19 Standalone Books */}
            <div className="p-3 border-b border-[#D6CBB5] bg-[#EBE3D2] grid grid-cols-2 gap-2 shrink-0">
              <button
                onClick={() => {
                  setBurgerCategory('MODULES');
                  setBurgerExpandedId('M01');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer ${
                  burgerCategory === 'MODULES'
                    ? 'bg-[#0E4D34] text-white shadow-sm'
                    : 'bg-[#FFFDF9] text-[#5C574E] border border-[#D6CBB5]'
                }`}
              >
                10 Modules (228)
              </button>
              <button
                onClick={() => {
                  setBurgerCategory('BOOKS');
                  setBurgerExpandedId(COMPLETE_19_LIBRARY_BOOKS_VAULT[0].bookId);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer ${
                  burgerCategory === 'BOOKS'
                    ? 'bg-[#0E4D34] text-white shadow-sm'
                    : 'bg-[#FFFDF9] text-[#5C574E] border border-[#D6CBB5]'
                }`}
              >
                19 Standalone Books
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 pb-16 space-y-2 bg-[#F5F0E6]">
              {burgerCategory === 'MODULES'
                ? visibleModules.map((mod) => {
                    const isOpen = burgerExpandedId === mod.moduleId;
                    const modProg = getModuleProgressPercent(mod.moduleId);
                    return (
                      <div
                        key={mod.moduleId}
                        className="rounded-2xl bg-[#FFFDF9] border border-[#D6CBB5] overflow-hidden shadow-sm"
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : mod.moduleId)
                          }
                          className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-[#F5F0E6] cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#B8731A]">
                              <span>
                                MODULE {mod.moduleNumber} • {mod.code}
                              </span>
                              <span className="text-[#0E4D34]">
                                {modProg.done}/{modProg.total} ({modProg.pct}%)
                              </span>
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-xs font-bold text-[#141816] truncate mt-0.5"
                            >
                              {mod.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#5C574E] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180 text-[#0E4D34]' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="p-2 pt-1 border-t border-[#D6CBB5] bg-[#F5F0E6] space-y-1">
                            {mod.units.map((u) => {
                              const isDone =
                                progressMap[u.unitId] &&
                                progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                              return (
                                <button
                                  key={u.unitId}
                                  onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                  className="w-full text-left px-3 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#0E4D34] hover:text-white border border-[#D6CBB5] text-xs text-[#141816] font-semibold flex items-center justify-between gap-2 cursor-pointer group"
                                >
                                  <span className="truncate">
                                    <strong className="font-mono text-[#0E4D34] group-hover:text-[#E5A93C] mr-1.5">
                                      {u.unitNumber}
                                    </strong>
                                    {u.title}
                                  </span>
                                  {isDone ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0E4D34] group-hover:text-white shrink-0" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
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
                        className="rounded-2xl bg-[#FFFDF9] border border-[#D6CBB5] overflow-hidden shadow-sm"
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : book.bookId)
                          }
                          className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-[#F5F0E6] cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#0E4D34]">
                              <span>
                                VOL {bIdx + 1} • {book.chapters.length} CHAPTERS
                              </span>
                              <span>{bookPct}% Read</span>
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-xs font-bold text-[#141816] truncate mt-0.5"
                            >
                              {book.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#5C574E] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180 text-[#0E4D34]' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="p-2 pt-1 border-t border-[#D6CBB5] bg-[#F5F0E6] space-y-1">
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
                                  className="w-full text-left px-3 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#0E4D34] hover:text-white border border-[#D6CBB5] text-xs text-[#141816] font-semibold flex items-center justify-between gap-2 cursor-pointer group"
                                >
                                  <span className="truncate">
                                    <strong className="font-mono text-[#B8731A] group-hover:text-[#E5A93C] mr-1.5">
                                      Ch {ch.chapterNumber}:
                                    </strong>
                                    {ch.title}
                                  </span>
                                  <span className="text-[10px] font-mono text-[#0E4D34] group-hover:text-white shrink-0">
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
          MAIN EDITORIAL BODY CONTAINER
         ===================================================================== */}
      <main className="max-w-5xl w-full mx-auto px-4 py-7 pb-24 flex-1">
        {/* =====================================================================
             VIEW 1: MAIN MENU WITH ONE EXPANDABLE BUTTON FOR EACH SECTION
             1. Textbooks (with 19-book selection under it)
             2. Lessons (with 10-module & 228-lesson breakdown under it)
             3. Flashcards (with interactive click-to-flip flashcard deck & breakdown under it)
             4. Calculators & Simulators (with 10-module lab selection under it)
            ===================================================================== */}
        {mainSection === 'MAIN_MENU' && (
          <div className="max-w-2xl mx-auto py-4 sm:py-8 space-y-3.5">
            <div className="text-center space-y-1 pb-2">
              <div className={`text-[11px] font-mono font-bold uppercase tracking-widest ${ui.accentBrassText}`}>
                NQF LEVEL 5 • HIGHER CERTIFICATE IN BUSINESS MANAGEMENT
              </div>
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-2xl sm:text-3xl font-bold tracking-tight"
              >
                Main Menu
              </h1>
            </div>

            {/* =================================================================
                BUTTON 1: TEXTBOOKS (Click to expand all 19 Books selection under it)
               ================================================================= */}
            <div className={`rounded-2xl ${ui.cardBg} border-2 ${ui.border} overflow-hidden shadow-sm`}>
              <button
                onClick={() =>
                  setActiveHomeMenuSection((prev) =>
                    prev === 'TEXTBOOKS' ? 'NONE' : 'TEXTBOOKS'
                  )
                }
                className="w-full p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#0E4D34]/5 transition text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#B8731A] text-[#FFFDF9] flex items-center justify-center shrink-0 shadow-sm">
                    <Library className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-lg font-bold"
                    >
                      Textbooks
                    </div>
                    <div className={`text-xs font-mono ${ui.muted}`}>
                      19 Standalone ePub Volumes • 569 Chapters ({totalChaptersReadCount} Read)
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 ${ui.accentBrassText} shrink-0 transition-transform ${
                    activeHomeMenuSection === 'TEXTBOOKS' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeHomeMenuSection === 'TEXTBOOKS' && (
                <div className={`p-4 border-t ${ui.border} ${ui.wellBg} space-y-2.5 max-h-[520px] overflow-y-auto`}>
                  {COMPLETE_19_LIBRARY_BOOKS_VAULT.map((book, bIdx) => {
                    const bookPct = getBookProgressPercent(book);
                    const doneChaps = book.chapters.filter(
                      (_, cIdx) => (chapterReadProgressMap[`${book.bookId}_CH_${cIdx}`] || 0) > 0
                    ).length;
                    return (
                      <div
                        key={book.bookId}
                        onClick={() =>
                          handleOpenStandaloneBookChapter(
                            book.bookId,
                            book.chapters.length > 1 ? 1 : 0,
                            false
                          )
                        }
                        className={`p-3.5 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer group transition shadow-sm`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {book.coverImageUrl ? (
                            <img
                              src={book.coverImageUrl}
                              alt={book.title}
                              className="w-11 h-16 object-cover rounded-lg border border-[#D6CBB5] shrink-0 bg-[#EBE3D2]"
                            />
                          ) : (
                            <div className="w-11 h-16 rounded-lg bg-[#0E4D34] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                              VOL {bIdx + 1}
                            </div>
                          )}
                          <div className="min-w-0 space-y-1">
                            <div className="text-[10px] font-mono font-bold text-[#B8731A]">
                              BOOK {bIdx + 1} OF 19 • MODULES {book.relatedModuleIds.join(', ')}
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-sm font-bold truncate group-hover:text-[#0E4D34]"
                            >
                              {book.title}
                            </div>
                            <div className={`text-[11px] font-mono ${ui.muted}`}>
                              {doneChaps}/{book.chapters.length} Chapters • {bookPct}% Read
                            </div>
                          </div>
                        </div>

                        <span className="px-3 py-1.5 rounded-xl bg-[#0E4D34] text-white text-xs font-bold shrink-0">
                          Open ePub →
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* =================================================================
                BUTTON 2: LESSONS (Click to expand 10-Module & 228-Lesson breakdown under it)
               ================================================================= */}
            <div className={`rounded-2xl ${ui.cardBg} border-2 ${ui.border} overflow-hidden shadow-sm`}>
              <button
                onClick={() =>
                  setActiveHomeMenuSection((prev) =>
                    prev === 'LESSONS' ? 'NONE' : 'LESSONS'
                  )
                }
                className="w-full p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#0E4D34]/5 transition text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#0E4D34] text-[#FFFDF9] flex items-center justify-center shrink-0 shadow-sm">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-lg font-bold"
                    >
                      Lessons
                    </div>
                    <div className={`text-xs font-mono ${ui.muted}`}>
                      10 Course Modules • {completedLessonsCount}/{totalUnitsCount} Lessons ({Math.round((completedLessonsCount / Math.max(1, totalUnitsCount)) * 100)}%)
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 ${ui.accentEmeraldText} shrink-0 transition-transform ${
                    activeHomeMenuSection === 'LESSONS' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeHomeMenuSection === 'LESSONS' && (
                <div className={`p-4 border-t ${ui.border} ${ui.wellBg} space-y-2.5 max-h-[540px] overflow-y-auto`}>
                  {/* Quick Resume Active Lesson Pill */}
                  <button
                    onClick={() => setMainSection('CLASSROOM')}
                    className="w-full p-3.5 rounded-xl bg-[#0C221A] text-[#FFFDF9] border border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 text-left">
                      <div className="text-[10px] font-mono font-bold uppercase text-[#E5A93C]">
                        RESUME ACTIVE LESSON • {activeModule.code}
                      </div>
                      <div
                        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                        className="text-sm font-bold truncate"
                      >
                        Lesson {fullUnit.unitNumber}: {fullUnit.title}
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-[#C88A2B] text-[#0C221A] text-xs font-extrabold shrink-0">
                      Resume →
                    </span>
                  </button>

                  {/* 10 Modules Accordion Breakdown with Lessons & Linked Books */}
                  {visibleModules.map((mod) => {
                    const isModOpen = homeExpandedModuleId === mod.moduleId;
                    const modProg = getModuleProgressPercent(mod.moduleId);
                    const modBooks = getApplicableBookChapters(mod.moduleId, 0);

                    return (
                      <div
                        key={mod.moduleId}
                        className={`rounded-xl ${ui.cardBg} border ${ui.border} overflow-hidden`}
                      >
                        <button
                          onClick={() =>
                            setHomeExpandedModuleId(isModOpen ? '' : mod.moduleId)
                          }
                          className="w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#0E4D34]/5"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                              <span className={ui.accentBrassText}>
                                MODULE {mod.moduleNumber} • {mod.code}
                              </span>
                              <span className={ui.accentEmeraldText}>
                                {modProg.done}/{modProg.total} Lessons ({modProg.pct}%)
                              </span>
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-sm font-bold truncate"
                            >
                              {mod.title}
                            </div>
                            <div className={`h-1.5 w-full rounded-full ${ui.wellBg} overflow-hidden`}>
                              <div
                                className="h-full bg-[#0E4D34]"
                                style={{ width: `${modProg.pct}%` }}
                              />
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 ${ui.muted} shrink-0 transition-transform ${
                              isModOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isModOpen && (
                          <div className={`p-3 pt-2 border-t ${ui.border} ${ui.wellBg} space-y-1.5`}>
                            {modBooks[0] && (
                              <button
                                onClick={() =>
                                  handleOpenStandaloneBookChapter(
                                    modBooks[0].book.bookId,
                                    modBooks[0].chapterIdx,
                                    false
                                  )
                                }
                                className="w-full p-2.5 rounded-lg bg-[#0C221A] text-[#FFFDF9] border border-[#C88A2B]/60 flex items-center justify-between gap-2 text-xs cursor-pointer"
                              >
                                <span className="truncate font-mono text-[11px] text-[#E5A93C]">
                                  Companion Book: {modBooks[0].book.title} (Ch. {modBooks[0].chapterNumber})
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#C88A2B] text-[#0C221A] font-bold text-[10px] shrink-0">
                                  Open Book
                                </span>
                              </button>
                            )}

                            {mod.units.map((u) => {
                              const isDone =
                                progressMap[u.unitId] &&
                                progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                              return (
                                <button
                                  key={u.unitId}
                                  onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                  className={`w-full text-left px-3 py-2 rounded-lg ${ui.cardBg} border ${ui.border} hover:bg-[#0E4D34] hover:text-white text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer group`}
                                >
                                  <span className="truncate">
                                    <strong className={`font-mono ${ui.accentBrassText} group-hover:text-[#E5A93C] mr-1.5`}>
                                      {u.unitNumber}
                                    </strong>
                                    {u.title}
                                  </span>
                                  {isDone ? (
                                    <span className="font-mono text-[10px] text-[#0E4D34] group-hover:text-white flex items-center gap-1 shrink-0">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> 100%
                                    </span>
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* =================================================================
                BUTTON 3: FLASHCARDS (Click to expand interactive Flashcard Deck & Lesson Breakdown under it)
               ================================================================= */}
            <div className={`rounded-2xl ${ui.cardBg} border-2 ${ui.border} overflow-hidden shadow-sm`}>
              <button
                onClick={() =>
                  setActiveHomeMenuSection((prev) =>
                    prev === 'FLASHCARDS' ? 'NONE' : 'FLASHCARDS'
                  )
                }
                className="w-full p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#0E4D34]/5 transition text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#0C221A] text-[#E5A93C] border border-[#C88A2B] flex items-center justify-center shrink-0 shadow-sm">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-lg font-bold"
                    >
                      Flashcards
                    </div>
                    <div className={`text-xs font-mono ${ui.muted}`}>
                      228 Active Recall Cards • {dueFlashcardUnits.length > 0 ? `${dueFlashcardUnits.length} Due for Review` : 'Click to Practice Any Card'}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 ${ui.accentBrassText} shrink-0 transition-transform ${
                    activeHomeMenuSection === 'FLASHCARDS' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeHomeMenuSection === 'FLASHCARDS' && (
                <div className={`p-4 border-t ${ui.border} ${ui.wellBg} space-y-3`}>
                  {/* Flashcard Selector Dropdown across all 228 lessons */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold uppercase text-[#0E4D34]">
                      Select Lesson Flashcard:
                    </span>
                    <select
                      value={activeDueFlashcardUnit.unitId}
                      onChange={(e) => {
                        setHomeSelectedFlashcardUnitId(e.target.value);
                        setFlashcardAnswerRevealed(false);
                      }}
                      aria-label="Select Flashcard"
                      className={`flex-1 min-w-[220px] ${ui.cardBg} border ${ui.border} rounded-xl px-3 py-1.5 text-xs font-bold`}
                    >
                      {allFlatUnits.map((u) => (
                        <option key={u.unitId} value={u.unitId}>
                          {u.moduleCode} • Lesson {u.unitNumber}: {u.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Inline Click-to-Flip Flashcard right inside the section */}
                  <div
                    onClick={() => setFlashcardAnswerRevealed((prev) => !prev)}
                    className={`min-h-[210px] p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between select-none shadow-sm ${
                      flashcardAnswerRevealed
                        ? 'bg-[#0C221A] border-[#C88A2B] text-[#FFFDF9]'
                        : `${ui.cardBg} border-[#0E4D34] hover:border-[#B8731A]`
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                      <span
                        className={
                          flashcardAnswerRevealed
                            ? 'text-[#E5A93C] font-bold'
                            : 'text-[#0E4D34] font-bold'
                        }
                      >
                        {flashcardAnswerRevealed
                          ? 'ANSWER REVEALED'
                          : `FLASHCARD (${activeDueFlashcardUnit.unitNumber}) — CLICK TO SEE ANSWER`}
                      </span>
                      <RotateCcw className="w-3.5 h-3.5 opacity-75" />
                    </div>

                    {!flashcardAnswerRevealed ? (
                      <div className="my-auto py-3 space-y-2">
                        <p
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-base font-bold leading-snug"
                        >
                          What is the governing statutory rule, formula, and memory structure for "
                          {activeDueFlashcardUnit.title}"?
                        </p>
                        <p className={`text-xs font-mono ${ui.muted}`}>
                          Topics: {activeDueFlashcardUnit.coreTopics.slice(0, 3).join(' • ')}
                        </p>
                      </div>
                    ) : (
                      <div className="my-auto py-3 space-y-2.5">
                        <div className="p-2.5 rounded-xl bg-[#0E4D34]/50 border border-[#C88A2B] font-mono text-xs font-bold text-[#E5A93C]">
                          {activeDueFlashcardUnit.statutoryOrFormulaAnchor}
                        </div>
                        <div className="text-xs font-mono text-[#52D19C]">
                          <strong>Memory Code:</strong> {activeDueFlashcardUnit.acrosticMnemonic}
                        </div>
                        <p className="text-xs text-[#F5F0E6]/90 leading-relaxed">
                          {activeDueFlashcardUnit.streetScenarioSummary}
                        </p>
                      </div>
                    )}

                    <div className="text-[11px] font-mono text-center opacity-75 pt-2 border-t border-current/15">
                      {flashcardAnswerRevealed
                        ? 'Click card to flip back to question'
                        : 'Click anywhere on this flashcard to reveal the answer'}
                    </div>
                  </div>

                  {flashcardAnswerRevealed && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() =>
                          handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, false)
                        }
                        className={`py-2.5 px-4 rounded-xl ${ui.cardBg} border ${ui.border} font-bold text-xs cursor-pointer`}
                      >
                        Review Again Later
                      </button>
                      <button
                        onClick={() =>
                          handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, true)
                        }
                        className="py-2.5 px-4 rounded-xl bg-[#0E4D34] text-white font-extrabold text-xs cursor-pointer"
                      >
                        Got It — Mark Retained ✓
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* =================================================================
                BUTTON 4: CALCULATORS & LABS (Click to expand the 10-Module Simulator selection under it)
               ================================================================= */}
            <div className={`rounded-2xl ${ui.cardBg} border-2 ${ui.border} overflow-hidden shadow-sm`}>
              <button
                onClick={() =>
                  setActiveHomeMenuSection((prev) =>
                    prev === 'CALCULATORS' ? 'NONE' : 'CALCULATORS'
                  )
                }
                className="w-full p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#0E4D34]/5 transition text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#14382A] text-[#52D19C] border border-[#0E4D34] flex items-center justify-center shrink-0 shadow-sm">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-lg font-bold"
                    >
                      Calculators & Simulators
                    </div>
                    <div className={`text-xs font-mono ${ui.muted}`}>
                      10 Interactive Quantitative, Financial & SA Law Labs
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 ${ui.accentEmeraldText} shrink-0 transition-transform ${
                    activeHomeMenuSection === 'CALCULATORS' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeHomeMenuSection === 'CALCULATORS' && (
                <div className={`p-4 border-t ${ui.border} ${ui.wellBg} grid grid-cols-1 sm:grid-cols-2 gap-2`}>
                  {visibleModules.map((m) => (
                    <button
                      key={m.moduleId}
                      onClick={() => {
                        setSelectedModuleId(m.moduleId);
                        setMainSection('CALCULATOR_LABS');
                      }}
                      className={`p-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] text-left flex items-center justify-between gap-2 cursor-pointer group`}
                    >
                      <div className="min-w-0">
                        <div className={`text-[10px] font-mono font-bold ${ui.accentBrassText}`}>
                          MODULE {m.moduleNumber} LAB • {m.code}
                        </div>
                        <div className="text-xs font-bold truncate group-hover:text-[#0E4D34]">
                          {m.title}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 shrink-0 text-[#0E4D34]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 2: 10 COURSE MODULES DIRECTORY ('COURSE_MODULES')
            Shows Progress Per Module, Per Lesson, and Direct Book Chapter Links!
           ===================================================================== */}
        {mainSection === 'COURSE_MODULES' && (
          <div className="space-y-4">
            <div
              className={`${ui.cardBg} border ${ui.border} rounded-2xl p-5 flex items-center justify-between gap-3 shadow-sm`}
            >
              <div>
                <div className={`text-xs font-mono font-bold uppercase ${ui.accentBrassText}`}>
                  COURSE CURRICULUM • 10 MODULES • 228 LESSONS
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-xl sm:text-2xl font-bold mt-0.5"
                >
                  Modules, Chapter Progress & Companion Books
                </h1>
              </div>
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-4 py-2 rounded-xl bg-[#0E4D34] text-xs font-bold text-white cursor-pointer"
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
                    className={`rounded-2xl ${ui.cardBg} border ${ui.border} overflow-hidden shadow-sm`}
                  >
                    <div
                      onClick={() =>
                        setExpandedModuleListId(isExpanded ? '' : mod.moduleId)
                      }
                      className="p-4 space-y-3 cursor-pointer hover:bg-[#0E4D34]/5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-serif text-xs font-bold flex items-center justify-center shrink-0">
                            M{mod.moduleNumber}
                          </div>
                          <div className="min-w-0">
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-base font-bold truncate"
                            >
                              {mod.title}
                            </div>
                            <div className={`text-xs ${ui.muted} font-mono`}>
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
                            className="px-3 py-1.5 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-xs font-bold text-white cursor-pointer shadow-sm"
                          >
                            Open ePub Ch →
                          </button>
                          <ChevronDown
                            className={`w-4 h-4 ${ui.muted} transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {/* Module Progress Bar */}
                      <div className={`h-1.5 w-full rounded-full ${ui.wellBg} overflow-hidden`}>
                        <div
                          className="h-full bg-[#0E4D34] transition-all"
                          style={{ width: `${modProg.pct}%` }}
                        />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={`p-3.5 pt-2 border-t ${ui.border} ${ui.wellBg} space-y-3`}>
                        {/* Linked Standalone Books for This Module with Progress */}
                        <div className={`p-3.5 rounded-xl ${ui.cardBg} border ${ui.border} space-y-2`}>
                          <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                            LINKED STANDALONE EPUB VOLUMES FOR MODULE {mod.moduleNumber}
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
                                  className={`p-2.5 rounded-xl ${ui.wellBg} border ${ui.border} hover:border-[#0E4D34] text-left flex items-center justify-between gap-2 cursor-pointer`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold truncate">
                                      {item.book.title}
                                    </div>
                                    <div className={`text-[10px] font-mono ${ui.accentEmeraldText}`}>
                                      Ch {item.chapterNumber}: {chPct}% • Book: {bPct}%
                                    </div>
                                  </div>
                                  <span className="px-2.5 py-1 rounded-lg bg-[#0E4D34] text-white text-[10px] font-bold shrink-0">
                                    Read ePub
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
                                className={`w-full text-left p-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:bg-[#0E4D34] hover:text-white text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer group`}
                              >
                                <span className="truncate">
                                  <span className={`font-mono ${ui.accentBrassText} group-hover:text-[#E5A93C] mr-2`}>
                                    {u.unitNumber}
                                  </span>
                                  {u.title}
                                </span>
                                <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
                                  {isDone ? (
                                    <span className="text-[#0E4D34] group-hover:text-white flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> 100%
                                    </span>
                                  ) : (
                                    <span className={ui.muted}>Open →</span>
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
            <div className={`${ui.cardBg} border ${ui.border} rounded-2xl p-5 space-y-3.5 shadow-sm`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                  <select
                    value={activeModule.moduleId}
                    onChange={(e) => {
                      const nextMod = visibleModules.find((m) => m.moduleId === e.target.value);
                      if (nextMod) handleSelectUnit(nextMod.moduleId, nextMod.units[0].unitId);
                    }}
                    aria-label="Select Module"
                    className={`${ui.wellBg} border ${ui.border} rounded-xl px-3 py-1.5 text-xs font-bold max-w-[210px] truncate`}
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
                    className={`${ui.wellBg} border-2 border-[#0E4D34] rounded-xl px-3 py-1.5 text-xs font-bold max-w-[270px] truncate`}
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
                  <span className={`px-2.5 py-1 rounded-xl ${ui.wellBg} border ${ui.border} text-[11px] font-mono font-bold ${ui.accentEmeraldText}`}>
                    Module: {activeModuleProgress.pct}%
                  </span>
                  <button
                    onClick={() => handleStepUnit('PREV')}
                    className={`px-2.5 py-1.5 rounded-xl ${ui.wellBg} border ${ui.border} hover:border-[#0E4D34] text-xs font-bold flex items-center gap-1 cursor-pointer`}
                    title="Previous Lesson"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev Lesson</span>
                  </button>
                  <button
                    onClick={() => handleStepUnit('NEXT')}
                    className="px-3 py-1.5 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-xs font-bold text-white flex items-center gap-1 cursor-pointer shadow-sm"
                    title="Next Lesson"
                  >
                    <span>Next Lesson</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-xl sm:text-2xl font-bold leading-snug"
              >
                Lesson {fullUnit.unitNumber}: {fullUnit.title}
              </h1>

              {/* 4 Editorial Lesson Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {CLASS_TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveClassTab(t.id)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold text-center transition cursor-pointer truncate ${
                      activeClassTab === t.id
                        ? 'bg-[#0E4D34] text-white shadow-sm'
                        : `${ui.wellBg} ${ui.muted} hover:text-[#0E4D34]`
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
                  <div className="bg-[#0C221A] text-[#FFFDF9] border-2 border-[#C88A2B] rounded-2xl p-5 space-y-3.5 shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E5A93C]">
                          COMPANION EPUB VOLUME ({safeApplicableIdx + 1} OF{' '}
                          {applicableBookChapters.length} APPLICABLE BOOKS FOR {activeModule.code})
                        </div>
                        <h2
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-base sm:text-lg font-bold text-white mt-0.5"
                        >
                          {currentApplicableBookChapter.book.title} — Ch.{' '}
                          {currentApplicableBookChapter.chapterNumber}:{' '}
                          {currentApplicableBookChapter.chapterTitle}
                        </h2>
                      </div>

                      {/* Back & Forward Buttons to Switch Between Applicable Books/Chapters for This Lesson */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() =>
                            handleStepApplicableBookChapter(
                              (safeApplicableIdx - 1 + applicableBookChapters.length) %
                                applicableBookChapters.length
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#14382A] border border-[#C88A2B]/50 hover:border-[#E5A93C] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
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
                          className="px-3 py-1.5 rounded-xl bg-[#14382A] border border-[#C88A2B]/50 hover:border-[#E5A93C] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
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
                          className="px-4 py-1.5 rounded-xl bg-[#C88A2B] hover:bg-[#DFA03B] text-[#0C221A] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Open Book Chapter →</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress Bars for Current Applicable Chapter & Book */}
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
                            <div className="p-3 rounded-xl bg-[#14382A] border border-[#285240] space-y-1">
                              <div className="flex justify-between text-[11px] font-mono">
                                <span className="text-[#D5E0DA]">
                                  Chapter {currentApplicableBookChapter.chapterNumber} Progress
                                </span>
                                <span className="text-[#52D19C] font-bold">{chPct}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#081711] overflow-hidden">
                                <div
                                  className="h-full bg-[#52D19C]"
                                  style={{ width: `${chPct}%` }}
                                />
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-[#14382A] border border-[#285240] space-y-1">
                              <div className="flex justify-between text-[11px] font-mono">
                                <span className="text-[#D5E0DA]">
                                  Overall Book Progress ({currentApplicableBookChapter.book.chapters.length} Ch)
                                </span>
                                <span className="text-[#E5A93C] font-bold">{bkPct}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#081711] overflow-hidden">
                                <div
                                  className="h-full bg-[#E5A93C]"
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

                {/* 3-Column Editorial Synthesis Brief */}
                <div className={`${ui.cardBg} border ${ui.border} rounded-2xl p-5 space-y-4 shadow-sm`}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div className={`p-4 rounded-xl ${ui.wellBg} border ${ui.border} space-y-1.5`}>
                      <div className={`text-xs font-mono font-bold uppercase ${ui.accentEmeraldText}`}>
                        I. First-Principles Definition
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.streetScenarioSummary}
                      </p>
                    </div>
                    <div className={`p-4 rounded-xl ${ui.wellBg} border ${ui.border} space-y-1.5`}>
                      <div className={`text-xs font-mono font-bold uppercase ${ui.accentBrassText}`}>
                        II. Operational Mechanics
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.fieldOpsScenarioSummary}
                      </p>
                    </div>
                    <div className={`p-4 rounded-xl ${ui.wellBg} border ${ui.border} space-y-1.5`}>
                      <div className={`text-xs font-mono font-bold uppercase ${ui.accentEmeraldText}`}>
                        III. Executive & Exam Application
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.boardroomScenarioSummary}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#0C221A] border border-[#C88A2B] text-xs font-mono text-[#FFFDF9]">
                    <strong className="text-[#E5A93C]">Governing Rule & Formula:</strong>{' '}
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
                    className={`${ui.cardBg} border ${ui.border} rounded-2xl p-5 space-y-3 shadow-sm`}
                  >
                    <h3
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-base sm:text-lg font-bold"
                    >
                      {section.heading}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed">{section.corePrinciple}</p>

                    {section.keyTableOrComparison && (
                      <div className={`overflow-x-auto rounded-xl border ${ui.border}`}>
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#0C221A] text-[#E5A93C] border-b border-[#C88A2B]">
                              {section.keyTableOrComparison.headers.map((h, hIdx) => (
                                <th key={hIdx} className="p-2.5 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className={`divide-y ${ui.border}`}>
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
              <InteractiveSimulators defaultModuleId={activeModule.moduleId} />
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
            Launches either the 19-Book Editorial Shelf or the 100% Fullscreen Apple Books / Moon+ Reader Pro App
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
            onExitReaderToMainMenu={() => setMainSection('MAIN_MENU')}
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            VIEW 5: STANDALONE CALCULATORS & LAW SIMULATORS ('CALCULATOR_LABS')
           ===================================================================== */}
        {mainSection === 'CALCULATOR_LABS' && (
          <div className="space-y-4">
            <div
              className={`${ui.cardBg} border ${ui.border} rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm`}
            >
              <div>
                <div className={`text-xs font-mono font-bold uppercase ${ui.accentBrassText}`}>
                  STANDALONE QUANTITATIVE & STATUTORY WORKBENCH
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-xl font-bold"
                >
                  Interactive Calculators & South African Law Labs
                </h1>
              </div>
              <select
                value={activeModule.moduleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                aria-label="Select Calculator Module"
                className={`${ui.wellBg} border ${ui.border} rounded-xl px-3 py-2 text-xs font-bold`}
              >
                {visibleModules.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    M{m.moduleNumber} ({m.code}): {m.title}
                  </option>
                ))}
              </select>
            </div>
            <InteractiveSimulators defaultModuleId={activeModule.moduleId} />
          </div>
        )}
      </main>
    </div>
  );
}
