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
  Calculator,
  ArrowLeft,
  RotateCcw,
  Sun,
  Moon,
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
  | 'COURSE_SELECTOR'
  | 'MAIN_MENU'
  | 'COURSE_MODULES'
  | 'CLASSROOM'
  | 'STANDALONE_BOOKS'
  | 'FLASHCARDS_PAGE'
  | 'CALCULATOR_LABS';

type ClassTabId =
  | 'TAB_1_THE_CLASS'
  | 'TAB_2_MEMORY_PALACE'
  | 'TAB_3_PRACTICE_LAB'
  | 'TAB_4_EXPLAIN_IT';

type EditorialAppearance = 'EDITORIAL_PAPER' | 'EXECUTIVE_CARBON';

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
  // Starts at the NEW Course Selector main screen before the Course Main Menu!
  const [mainSection, setMainSection] = useState<MainSectionId>('COURSE_SELECTOR');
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

  const [activeApplicableBookIdx, setActiveApplicableBookIdx] = useState<number>(0);

  // Standalone ePub state
  const [selectedEpubBookId, setSelectedEpubBookId] = useState<string | undefined>(undefined);
  const [selectedEpubChapIdx, setSelectedEpubChapIdx] = useState<number | undefined>(undefined);
  const [startEpubInShelf, setStartEpubInShelf] = useState<boolean>(true);
  const [cameFromCourseLesson, setCameFromCourseLesson] = useState<boolean>(false);

  // Top-Right Burger Menu (<= 3 clicks to get anywhere in the app)
  const [burgerOpen, setBurgerOpen] = useState<boolean>(false);
  const [burgerCategory, setBurgerCategory] = useState<'MODULES' | 'BOOKS'>('MODULES');
  const [burgerExpandedId, setBurgerExpandedId] = useState<string>('M01');

  const [expandedModuleListId, setExpandedModuleListId] = useState<string>('M01');
  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>('TAB_1_THE_CLASS');

  // Flashcards state (Dedicated page only — NEVER persists as a floating button on other pages!)
  const [homeSelectedFlashcardUnitId, setHomeSelectedFlashcardUnitId] = useState<string>('');
  const [flashcardAnswerRevealed, setFlashcardAnswerRevealed] = useState<boolean>(false);

  const [progressMap, setProgressMap] = useState<Record<string, UnitConsolidationProgress>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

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

  const getBookProgressPercent = (book: ExtractedLibraryBook): number => {
    if (book.chapters.length === 0) return 0;
    let sum = 0;
    book.chapters.forEach((_, idx) => {
      sum += chapterReadProgressMap[`${book.bookId}_CH_${idx}`] || 0;
    });
    return Math.min(100, Math.round(sum / book.chapters.length));
  };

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
    { id: 'TAB_1_THE_CLASS', label: 'I. Lecture & Books' },
    { id: 'TAB_2_MEMORY_PALACE', label: 'II. Memory Palace' },
    { id: 'TAB_3_PRACTICE_LAB', label: 'III. Calculator' },
    { id: 'TAB_4_EXPLAIN_IT', label: 'IV. Explain It' },
  ];

  const isCarbon = appearance === 'EXECUTIVE_CARBON';
  const isLockedScreen = mainSection === 'COURSE_SELECTOR' || mainSection === 'MAIN_MENU';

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
      style={{ touchAction: 'pan-y' }}
      className={`${
        isLockedScreen
          ? 'fixed inset-0 h-dvh overflow-hidden'
          : 'min-h-screen overflow-x-hidden'
      } w-full max-w-full flex flex-col ${ui.canvasBg} ${ui.ink} font-sans transition-colors`}
    >
      {/* 3D British Racing Green & Burnished Brass Codex Splash Screen */}
      {showSplash && <BookOpeningSplash onComplete={() => setShowSplash(false)} />}

      {/* =====================================================================
          MINIMALIST TOP MASTHEAD (Lowered below camera bevel / Dynamic Island safe area)
         ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0C221A] text-[#F5F0E6] border-b border-[#C88A2B] shadow-sm safe-top-header">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              setMainSection('COURSE_SELECTOR');
              setBurgerOpen(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer group text-left"
          >
            <img
              src="/icon.svg"
              alt="LOCUS"
              className="w-7 h-7 rounded-md border border-[#C88A2B] bg-[#081711] p-0.5"
            />
            <span
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-base font-bold tracking-wider text-[#FFFDF9] group-hover:text-[#E5A93C] transition"
            >
              LOCUS
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {mainSection === 'MAIN_MENU' && (
              <button
                onClick={() => setMainSection('COURSE_SELECTOR')}
                className="px-2.5 py-1 rounded-lg bg-[#14382A] border border-[#285240] hover:border-[#E5A93C] text-[11px] font-semibold text-[#FFFDF9] flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3 text-[#E5A93C]" />
                <span>Courses</span>
              </button>
            )}

            {mainSection !== 'COURSE_SELECTOR' && mainSection !== 'MAIN_MENU' && (
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-2.5 py-1 rounded-lg bg-[#14382A] border border-[#285240] hover:border-[#E5A93C] text-[11px] font-semibold text-[#FFFDF9] flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3 text-[#E5A93C]" />
                <span>Menu</span>
              </button>
            )}

            {/* 1-Tap Dark/Light Mode Switcher (Applies to EVERYTHING including Index & Books!) */}
            <button
              onClick={() =>
                setAppearance((prev) =>
                  prev === 'EDITORIAL_PAPER' ? 'EXECUTIVE_CARBON' : 'EDITORIAL_PAPER'
                )
              }
              className="px-2 py-1 rounded-lg bg-[#14382A] border border-[#285240] hover:border-[#C88A2B] text-[11px] font-semibold text-[#F5F0E6] flex items-center gap-1 cursor-pointer"
              title="Toggle Light / Dark Mode"
            >
              {isCarbon ? (
                <>
                  <Sun className="w-3 h-3 text-[#E5A93C]" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-[#E5A93C]" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {/* TOP-RIGHT BURGER INDEX BUTTON */}
            <button
              onClick={() => setBurgerOpen((prev) => !prev)}
              aria-label="Open Navigation Menu"
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer ${
                burgerOpen
                  ? 'bg-[#C88A2B] text-[#0C221A] border-[#FFFDF9]'
                  : 'bg-[#14382A] text-[#FFFDF9] border-[#285240] hover:border-[#C88A2B]'
              }`}
            >
              {burgerOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
              <span>Index</span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          TOP-RIGHT BURGER NAVIGATION DRAWER (FULLY THEMED WITH DARK MODE `ui.*`!)
         ===================================================================== */}
      {burgerOpen && (
        <div
          onClick={() => setBurgerOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md ${ui.cardBg} border-l ${ui.border} h-full flex flex-col overflow-hidden shadow-2xl ${ui.ink}`}
          >
            <div className="p-3.5 border-b border-[#285240] bg-[#0C221A] text-[#FFFDF9] flex items-center justify-between gap-2 shrink-0 safe-top-header">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E5A93C]">
                  3-CLICK MASTER INDEX
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold"
                >
                  Jump Anywhere in ≤ 3 Clicks
                </div>
              </div>
              <button
                onClick={() => setBurgerOpen(false)}
                className="p-1.5 rounded-lg bg-[#14382A] border border-[#285240] text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 1-Click Top Destination Shortcuts */}
            <div className={`p-2.5 border-b ${ui.border} ${ui.wellBg} grid grid-cols-4 gap-1.5 shrink-0 text-[11px]`}>
              <button
                onClick={() => {
                  setMainSection('COURSE_SELECTOR');
                  setBurgerOpen(false);
                }}
                className={`py-1.5 px-2 rounded-lg ${ui.cardBg} border ${ui.border} font-semibold cursor-pointer truncate`}
              >
                Courses
              </button>
              <button
                onClick={() => {
                  setMainSection('MAIN_MENU');
                  setBurgerOpen(false);
                }}
                className={`py-1.5 px-2 rounded-lg ${ui.cardBg} border ${ui.border} font-semibold cursor-pointer truncate`}
              >
                Menu
              </button>
              <button
                onClick={() => handleOpenBookshelf()}
                className="py-1.5 px-2 rounded-lg bg-[#0E4D34] text-white font-semibold cursor-pointer truncate"
              >
                Books
              </button>
              <button
                onClick={() => {
                  setMainSection('FLASHCARDS_PAGE');
                  setBurgerOpen(false);
                }}
                className={`py-1.5 px-2 rounded-lg ${ui.cardBg} border ${ui.border} font-semibold cursor-pointer truncate`}
              >
                Cards
              </button>
            </div>

            {/* Category Switcher: 10 Course Modules vs 19 Standalone Books */}
            <div className={`p-2.5 border-b ${ui.border} ${ui.cardBg} grid grid-cols-2 gap-1.5 shrink-0`}>
              <button
                onClick={() => {
                  setBurgerCategory('MODULES');
                  setBurgerExpandedId('M01');
                }}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                  burgerCategory === 'MODULES'
                    ? 'bg-[#0E4D34] text-white'
                    : `${ui.wellBg} ${ui.muted} border ${ui.border}`
                }`}
              >
                10 Modules (228)
              </button>
              <button
                onClick={() => {
                  setBurgerCategory('BOOKS');
                  setBurgerExpandedId(COMPLETE_19_LIBRARY_BOOKS_VAULT[0].bookId);
                }}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                  burgerCategory === 'BOOKS'
                    ? 'bg-[#0E4D34] text-white'
                    : `${ui.wellBg} ${ui.muted} border ${ui.border}`
                }`}
              >
                19 Standalone Books
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto p-2.5 pb-16 space-y-1.5 ${ui.canvasBg}`}>
              {burgerCategory === 'MODULES'
                ? visibleModules.map((mod) => {
                    const isOpen = burgerExpandedId === mod.moduleId;
                    const modProg = getModuleProgressPercent(mod.moduleId);
                    return (
                      <div
                        key={mod.moduleId}
                        className={`rounded-xl ${ui.cardBg} border ${ui.border} overflow-hidden`}
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : mod.moduleId)
                          }
                          className={`w-full p-3 text-left flex items-center justify-between gap-2 hover:${ui.wellBg} cursor-pointer`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className={`flex items-center justify-between text-[10px] font-mono font-bold ${ui.accentBrassText}`}>
                              <span>
                                MODULE {mod.moduleNumber} • {mod.code}
                              </span>
                              <span className={ui.accentEmeraldText}>
                                {modProg.done}/{modProg.total} ({modProg.pct}%)
                              </span>
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-xs font-bold truncate mt-0.5"
                            >
                              {mod.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-3.5 h-3.5 ${ui.muted} shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className={`p-2 pt-1 border-t ${ui.border} ${ui.wellBg} space-y-1`}>
                            {mod.units.map((u) => {
                              const isDone =
                                progressMap[u.unitId] &&
                                progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                              return (
                                <button
                                  key={u.unitId}
                                  onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                  className={`w-full text-left px-2.5 py-1.5 rounded-lg ${ui.cardBg} hover:bg-[#0E4D34] hover:text-white border ${ui.border} text-xs font-medium flex items-center justify-between gap-2 cursor-pointer group`}
                                >
                                  <span className="truncate">
                                    <strong className={`font-mono ${ui.accentEmeraldText} group-hover:text-[#E5A93C] mr-1.5`}>
                                      {u.unitNumber}
                                    </strong>
                                    {u.title}
                                  </span>
                                  {isDone ? (
                                    <CheckCircle2 className={`w-3 h-3 ${ui.accentEmeraldText} group-hover:text-white shrink-0`} />
                                  ) : (
                                    <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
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
                        className={`rounded-xl ${ui.cardBg} border ${ui.border} overflow-hidden`}
                      >
                        <button
                          onClick={() =>
                            setBurgerExpandedId(isOpen ? '' : book.bookId)
                          }
                          className={`w-full p-3 text-left flex items-center justify-between gap-2 hover:${ui.wellBg} cursor-pointer`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className={`flex items-center justify-between text-[10px] font-mono font-bold ${ui.accentEmeraldText}`}>
                              <span>
                                VOL {bIdx + 1} • {book.chapters.length} CHAPTERS
                              </span>
                              <span>{bookPct}% Read</span>
                            </div>
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-xs font-bold truncate mt-0.5"
                            >
                              {book.title}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-3.5 h-3.5 ${ui.muted} shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className={`p-2 pt-1 border-t ${ui.border} ${ui.wellBg} space-y-1`}>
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
                                  className={`w-full text-left px-2.5 py-1.5 rounded-lg ${ui.cardBg} hover:bg-[#0E4D34] hover:text-white border ${ui.border} text-xs font-medium flex items-center justify-between gap-2 cursor-pointer group`}
                                >
                                  <span className="truncate">
                                    <strong className={`font-mono ${ui.accentBrassText} group-hover:text-[#E5A93C] mr-1.5`}>
                                      Ch {ch.chapterNumber}:
                                    </strong>
                                    {ch.title}
                                  </span>
                                  <span className={`text-[10px] font-mono ${ui.accentEmeraldText} group-hover:text-white shrink-0`}>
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
      <main
        className={`max-w-5xl w-full mx-auto px-4 flex-1 ${
          isLockedScreen
            ? 'flex flex-col justify-center overflow-hidden py-2'
            : 'py-5 pb-20 overflow-x-hidden'
        }`}
      >
        {/* =====================================================================
             VIEW 0: NEW MAIN SCREEN — CHOOSE YOUR COURSE ('COURSE_SELECTOR')
             Fixed & unmovable! Appears right after the 3D book opening animation.
            ===================================================================== */}
        {mainSection === 'COURSE_SELECTOR' && (
          <div className="max-w-md w-full mx-auto space-y-3 select-none">
            <div className="text-center space-y-1 pb-2">
              <div className={`text-[10px] font-mono font-bold uppercase tracking-widest ${ui.accentBrassText}`}>
                LOCUS ACADEMIC CODEX
              </div>
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-2xl font-bold tracking-tight"
              >
                Choose Your Course
              </h1>
            </div>

            {/* Active Course Card: NQF Level 5 Higher Certificate in Business Management */}
            <button
              onClick={() => setMainSection('MAIN_MENU')}
              className={`w-full p-4 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#0E4D34] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                    NQF LEVEL 5 • SAQA 117877
                  </div>
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm sm:text-base font-bold truncate"
                  >
                    Higher Certificate in Business Management
                  </div>
                  <div className={`text-[11px] font-mono ${ui.muted} truncate`}>
                    10 Modules • 228 Lessons • 19 ePub Books ({Math.round((completedLessonsCount / Math.max(1, totalUnitsCount)) * 100)}%)
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>
          </div>
        )}

        {/* =====================================================================
             VIEW 1: FIXED, UNMOVABLE COURSE MAIN MENU ('MAIN_MENU')
             Minimalist buttons — clicking any item opens its own dedicated page!
            ===================================================================== */}
        {mainSection === 'MAIN_MENU' && (
          <div className="max-w-md w-full mx-auto space-y-2.5 select-none">
            <div className="text-center space-y-0.5 pb-2">
              <div className={`text-[10px] font-mono font-bold uppercase tracking-widest ${ui.accentBrassText}`}>
                NQF LEVEL 5 • BUSINESS MANAGEMENT
              </div>
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-xl sm:text-2xl font-bold tracking-tight"
              >
                Course Menu
              </h1>
            </div>

            {/* 1. TEXTBOOKS -> Opens Textbooks Page */}
            <button
              onClick={() => handleOpenBookshelf()}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#B8731A] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#B8731A] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <Library className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm font-bold truncate"
                  >
                    Textbooks
                  </div>
                  <div className={`text-[11px] font-mono ${ui.muted} truncate`}>
                    19 Standalone ePub Books • 569 Chapters
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentBrassText} shrink-0`} />
            </button>

            {/* 2. LESSONS -> Opens Modules & 228 Lessons Page */}
            <button
              onClick={() => setMainSection('COURSE_MODULES')}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0E4D34] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm font-bold truncate"
                  >
                    Lessons
                  </div>
                  <div className={`text-[11px] font-mono ${ui.muted} truncate`}>
                    10 Modules • {completedLessonsCount}/{totalUnitsCount} Lessons ({Math.round((completedLessonsCount / Math.max(1, totalUnitsCount)) * 100)}%)
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>

            {/* 3. FLASHCARDS -> Opens Dedicated Flashcards Page (Never persists on other pages!) */}
            <button
              onClick={() => {
                setFlashcardAnswerRevealed(false);
                setMainSection('FLASHCARDS_PAGE');
              }}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0C221A] text-[#E5A93C] border border-[#C88A2B] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm font-bold truncate"
                  >
                    Flashcards
                  </div>
                  <div className={`text-[11px] font-mono ${ui.muted} truncate`}>
                    228 Active Recall Cards
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentBrassText} shrink-0`} />
            </button>

            {/* 4. CALCULATORS & SIMULATORS -> Opens Dedicated Calculators Page */}
            <button
              onClick={() => setMainSection('CALCULATOR_LABS')}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#14382A] text-[#52D19C] border border-[#0E4D34] flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm font-bold truncate"
                  >
                    Calculators & Simulators
                  </div>
                  <div className={`text-[11px] font-mono ${ui.muted} truncate`}>
                    10 Interactive Financial & Law Labs
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>
          </div>
        )}

        {/* =====================================================================
            VIEW 1B: DEDICATED FLASHCARDS PAGE ('FLASHCARDS_PAGE')
           ===================================================================== */}
        {mainSection === 'FLASHCARDS_PAGE' && (
          <div className="max-w-2xl mx-auto space-y-3.5">
            <div
              className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm`}
            >
              <div>
                <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                  ACTIVE RECALL DECK • 228 FLASHCARDS
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-lg sm:text-xl font-bold mt-0.5"
                >
                  Flashcards
                </h1>
              </div>
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-3 py-1.5 rounded-lg bg-[#0E4D34] text-xs font-bold text-white cursor-pointer"
              >
                ← Menu
              </button>
            </div>

            <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-3.5 shadow-sm`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`text-xs font-mono font-bold uppercase ${ui.accentEmeraldText}`}>
                  Card (1–228):
                </span>
                <select
                  value={activeDueFlashcardUnit.unitId}
                  onChange={(e) => {
                    setHomeSelectedFlashcardUnitId(e.target.value);
                    setFlashcardAnswerRevealed(false);
                  }}
                  aria-label="Select Flashcard"
                  className={`flex-1 min-w-[200px] max-w-full ${ui.wellBg} border ${ui.border} rounded-lg px-2.5 py-1.5 text-xs font-bold truncate`}
                >
                  {allFlatUnits.map((u) => (
                    <option key={u.unitId} value={u.unitId}>
                      {u.moduleCode} • Lesson {u.unitNumber}: {u.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Click-to-Flip Flashcard */}
              <div
                onClick={() => setFlashcardAnswerRevealed((prev) => !prev)}
                className={`min-h-[230px] p-5 rounded-xl border transition cursor-pointer flex flex-col justify-between select-none shadow-sm ${
                  flashcardAnswerRevealed
                    ? 'bg-[#0C221A] border-[#C88A2B] text-[#FFFDF9]'
                    : `${ui.wellBg} ${ui.border} hover:border-[#0E4D34]`
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                  <span
                    className={
                      flashcardAnswerRevealed
                        ? 'text-[#E5A93C] font-bold'
                        : `${ui.accentEmeraldText} font-bold`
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
                    <div className="p-2.5 rounded-lg bg-[#0E4D34]/50 border border-[#C88A2B] font-mono text-xs font-bold text-[#E5A93C]">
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

                <div className="text-[10px] font-mono text-center opacity-75 pt-2 border-t border-current/15">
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
                    className={`py-2 px-3 rounded-lg ${ui.wellBg} border ${ui.border} font-bold text-xs cursor-pointer`}
                  >
                    Review Later
                  </button>
                  <button
                    onClick={() =>
                      handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, true)
                    }
                    className="py-2 px-3 rounded-lg bg-[#0E4D34] text-white font-bold text-xs cursor-pointer"
                  >
                    Got It ✓
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 2: 10 COURSE MODULES DIRECTORY ('COURSE_MODULES')
           ===================================================================== */}
        {mainSection === 'COURSE_MODULES' && (
          <div className="space-y-3">
            <div
              className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 flex items-center justify-between gap-3 shadow-sm`}
            >
              <div>
                <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                  10 MODULES • 228 LESSONS
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-lg sm:text-xl font-bold mt-0.5"
                >
                  Lessons & Linked Books
                </h1>
              </div>
              <button
                onClick={() => setMainSection('MAIN_MENU')}
                className="px-3 py-1.5 rounded-lg bg-[#0E4D34] text-xs font-bold text-white cursor-pointer"
              >
                ← Menu
              </button>
            </div>

            <div className="space-y-2.5">
              {visibleModules.map((mod) => {
                const isExpanded = expandedModuleListId === mod.moduleId;
                const modProg = getModuleProgressPercent(mod.moduleId);
                const modApplicableBooks = getApplicableBookChapters(mod.moduleId, 0);

                return (
                  <div
                    key={mod.moduleId}
                    className={`rounded-xl ${ui.cardBg} border ${ui.border} overflow-hidden shadow-sm`}
                  >
                    <div
                      onClick={() =>
                        setExpandedModuleListId(isExpanded ? '' : mod.moduleId)
                      }
                      className="p-3.5 space-y-2.5 cursor-pointer hover:bg-[#0E4D34]/5"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-serif text-xs font-bold flex items-center justify-center shrink-0">
                            M{mod.moduleNumber}
                          </div>
                          <div className="min-w-0">
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-sm sm:text-base font-bold truncate"
                            >
                              {mod.title}
                            </div>
                            <div className={`text-[11px] ${ui.muted} font-mono`}>
                              {mod.code} • {modProg.done}/{modProg.total} Lessons ({modProg.pct}%)
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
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
                            className="px-2.5 py-1 rounded-lg bg-[#0E4D34] hover:bg-[#146C48] text-[11px] font-bold text-white cursor-pointer"
                          >
                            Book Ch →
                          </button>
                          <ChevronDown
                            className={`w-4 h-4 ${ui.muted} transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>

                      <div className={`h-1.5 w-full rounded-full ${ui.wellBg} overflow-hidden`}>
                        <div
                          className="h-full bg-[#0E4D34] transition-all"
                          style={{ width: `${modProg.pct}%` }}
                        />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={`p-3 pt-2 border-t ${ui.border} ${ui.wellBg} space-y-2.5`}>
                        {/* Linked Standalone Books */}
                        <div className={`p-3 rounded-lg ${ui.cardBg} border ${ui.border} space-y-1.5`}>
                          <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                            LINKED BOOKS FOR MODULE {mod.moduleNumber}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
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
                                  className={`p-2 rounded-lg ${ui.wellBg} border ${ui.border} hover:border-[#0E4D34] text-left flex items-center justify-between gap-2 cursor-pointer`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold truncate">
                                      {item.book.title}
                                    </div>
                                    <div className={`text-[10px] font-mono ${ui.accentEmeraldText}`}>
                                      Ch {item.chapterNumber}: {chPct}% • Book: {bPct}%
                                    </div>
                                  </div>
                                  <span className="px-2 py-0.5 rounded bg-[#0E4D34] text-white text-[10px] font-bold shrink-0">
                                    ePub
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Module Lessons */}
                        <div className="space-y-1">
                          {mod.units.map((u) => {
                            const isDone =
                              progressMap[u.unitId] &&
                              progressMap[u.unitId].checkpoint !== 'UNSTARTED';
                            return (
                              <button
                                key={u.unitId}
                                onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                className={`w-full text-left px-3 py-2 rounded-lg ${ui.cardBg} border ${ui.border} hover:bg-[#0E4D34] hover:text-white text-xs font-semibold flex items-center justify-between gap-2 transition cursor-pointer group`}
                              >
                                <span className="truncate">
                                  <span className={`font-mono ${ui.accentBrassText} group-hover:text-[#E5A93C] mr-1.5`}>
                                    {u.unitNumber}
                                  </span>
                                  {u.title}
                                </span>
                                <span className="flex items-center gap-1 shrink-0 font-mono text-[10px]">
                                  {isDone ? (
                                    <span className={`${ui.accentEmeraldText} group-hover:text-white flex items-center gap-1`}>
                                      <CheckCircle2 className="w-3 h-3" /> 100%
                                    </span>
                                  ) : (
                                    <span className={ui.muted}>→</span>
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
            Minimalist Prev/Next buttons only (NO 'Module:...' pill!)
           ===================================================================== */}
        {mainSection === 'CLASSROOM' && (
          <div className="space-y-3.5">
            <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-3 shadow-sm`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
                  <select
                    value={activeModule.moduleId}
                    onChange={(e) => {
                      const nextMod = visibleModules.find((m) => m.moduleId === e.target.value);
                      if (nextMod) handleSelectUnit(nextMod.moduleId, nextMod.units[0].unitId);
                    }}
                    aria-label="Select Module"
                    className={`${ui.wellBg} border ${ui.border} rounded-lg px-2.5 py-1 text-xs font-semibold max-w-[190px] truncate`}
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
                    className={`${ui.wellBg} border ${ui.border} rounded-lg px-2.5 py-1 text-xs font-semibold max-w-[240px] truncate`}
                  >
                    {activeModule.units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitNumber}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Minimalist Previous & Next Lesson Buttons ONLY (Removed 'Module:...' button!) */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleStepUnit('PREV')}
                    className={`px-2.5 py-1 rounded-lg ${ui.wellBg} border ${ui.border} hover:border-[#0E4D34] text-[11px] font-semibold flex items-center gap-0.5 cursor-pointer`}
                    title="Previous Lesson"
                  >
                    <ChevronLeft className="w-3 h-3" />
                    <span>Prev</span>
                  </button>
                  <button
                    onClick={() => handleStepUnit('NEXT')}
                    className="px-2.5 py-1 rounded-lg bg-[#0E4D34] hover:bg-[#146C48] text-[11px] font-semibold text-white flex items-center gap-0.5 cursor-pointer"
                    title="Next Lesson"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-lg sm:text-xl font-bold leading-snug"
              >
                Lesson {fullUnit.unitNumber}: {fullUnit.title}
              </h1>

              {/* 4 Compact Minimalist Lesson Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {CLASS_TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveClassTab(t.id)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition cursor-pointer truncate ${
                      activeClassTab === t.id
                        ? 'bg-[#0E4D34] text-white'
                        : `${ui.wellBg} ${ui.muted}`
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeClassTab === 'TAB_1_THE_CLASS' && (
              <div className="space-y-3.5">
                {/* COMPACT CROSS-BOOK CHAPTER SWITCHER CARD */}
                {currentApplicableBookChapter && (
                  <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-2.5 shadow-sm`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                          BOOK {safeApplicableIdx + 1} OF {applicableBookChapters.length} FOR {activeModule.code}
                        </div>
                        <h2
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-sm sm:text-base font-bold truncate"
                        >
                          {currentApplicableBookChapter.book.title} — Ch.{' '}
                          {currentApplicableBookChapter.chapterNumber}:{' '}
                          {currentApplicableBookChapter.chapterTitle}
                        </h2>
                      </div>

                      {/* Minimalist Prev / Next / Open Book Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() =>
                            handleStepApplicableBookChapter(
                              (safeApplicableIdx - 1 + applicableBookChapters.length) %
                                applicableBookChapters.length
                            )
                          }
                          className={`px-2 py-1 rounded-lg ${ui.wellBg} border ${ui.border} text-[11px] font-semibold flex items-center gap-0.5 cursor-pointer`}
                        >
                          <ChevronLeft className="w-3 h-3" />
                          <span>Prev</span>
                        </button>

                        <button
                          onClick={() =>
                            handleStepApplicableBookChapter(
                              (safeApplicableIdx + 1) % applicableBookChapters.length
                            )
                          }
                          className={`px-2 py-1 rounded-lg ${ui.wellBg} border ${ui.border} text-[11px] font-semibold flex items-center gap-0.5 cursor-pointer`}
                        >
                          <span>Next</span>
                          <ChevronRight className="w-3 h-3" />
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
                          className="px-2.5 py-1 rounded-lg bg-[#0E4D34] hover:bg-[#146C48] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Read Ch</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress Bars for Current Applicable Chapter & Book */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                            <div className={`p-2 rounded-lg ${ui.wellBg} border ${ui.border} space-y-1`}>
                              <div className="flex justify-between text-[10px] font-mono">
                                <span className={ui.muted}>
                                  Chapter {currentApplicableBookChapter.chapterNumber}
                                </span>
                                <span className={`${ui.accentEmeraldText} font-bold`}>{chPct}%</span>
                              </div>
                              <div className={`h-1 w-full rounded-full ${ui.cardBg} overflow-hidden`}>
                                <div
                                  className="h-full bg-[#0E4D34]"
                                  style={{ width: `${chPct}%` }}
                                />
                              </div>
                            </div>

                            <div className={`p-2 rounded-lg ${ui.wellBg} border ${ui.border} space-y-1`}>
                              <div className="flex justify-between text-[10px] font-mono">
                                <span className={ui.muted}>
                                  Book ({currentApplicableBookChapter.book.chapters.length} Ch)
                                </span>
                                <span className={`${ui.accentBrassText} font-bold`}>{bkPct}%</span>
                              </div>
                              <div className={`h-1 w-full rounded-full ${ui.cardBg} overflow-hidden`}>
                                <div
                                  className="h-full bg-[#B8731A]"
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
                <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-3 shadow-sm`}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className={`p-3.5 rounded-lg ${ui.wellBg} border ${ui.border} space-y-1`}>
                      <div className={`text-[11px] font-mono font-bold uppercase ${ui.accentEmeraldText}`}>
                        I. Core Definition
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.streetScenarioSummary}
                      </p>
                    </div>
                    <div className={`p-3.5 rounded-lg ${ui.wellBg} border ${ui.border} space-y-1`}>
                      <div className={`text-[11px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                        II. Mechanics
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.fieldOpsScenarioSummary}
                      </p>
                    </div>
                    <div className={`p-3.5 rounded-lg ${ui.wellBg} border ${ui.border} space-y-1`}>
                      <div className={`text-[11px] font-mono font-bold uppercase ${ui.accentEmeraldText}`}>
                        III. Application
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeUnitSummary.boardroomScenarioSummary}
                      </p>
                    </div>
                  </div>

                  <div className={`p-3 rounded-lg ${ui.wellBg} border ${ui.border} text-xs font-mono`}>
                    <strong className={ui.accentBrassText}>Rule & Formula:</strong>{' '}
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
                    className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-2.5 shadow-sm`}
                  >
                    <h3
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-base font-bold"
                    >
                      {section.heading}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed">{section.corePrinciple}</p>

                    {section.keyTableOrComparison && (
                      <div className={`overflow-x-auto rounded-lg border ${ui.border}`}>
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#0C221A] text-[#E5A93C] border-b border-[#C88A2B]">
                              {section.keyTableOrComparison.headers.map((h, hIdx) => (
                                <th key={hIdx} className="p-2 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className={`divide-y ${ui.border}`}>
                            {section.keyTableOrComparison.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2 align-top">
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
           ===================================================================== */}
        {mainSection === 'STANDALONE_BOOKS' && (
          <EpubTextbookReader
            initialModuleId={selectedModuleId}
            initialBookId={selectedEpubBookId}
            initialChapterIdx={selectedEpubChapIdx}
            startInShelf={startEpubInShelf}
            isDarkMode={isCarbon}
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
          <div className="space-y-3.5">
            <div
              className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm`}
            >
              <div>
                <div className={`text-[10px] font-mono font-bold uppercase ${ui.accentBrassText}`}>
                  QUANTITATIVE & STATUTORY WORKBENCH
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-lg font-bold"
                >
                  Calculators & Simulators
                </h1>
              </div>
              <select
                value={activeModule.moduleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                aria-label="Select Calculator Module"
                className={`${ui.wellBg} border ${ui.border} rounded-lg px-2.5 py-1.5 text-xs font-bold`}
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
