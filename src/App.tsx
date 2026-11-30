import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Calculator,
  RotateCcw,
  Sun,
  Moon,
  Library,
  Award,
  Play,
  Flame,
  Clock,
  CheckCircle2,
  Layers,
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
const STORAGE_KEY_LAST_SESSION = 'nqf5_hcbm_last_session_state_v18';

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

interface SavedSessionSnapshot {
  mainSection: MainSectionId;
  selectedModuleId: string;
  selectedUnitId: string;
  activeClassTab: ClassTabId;
  selectedEpubBookId?: string;
  selectedEpubChapIdx?: number;
  epubScrollPercent?: number;
  startEpubInShelf: boolean;
  cameFromCourseLesson: boolean;
  homeSelectedFlashcardUnitId: string;
  windowScrollY: number;
  forwardSection?: MainSectionId;
}

function loadSavedSession(): SavedSessionSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LAST_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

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
  const savedSession = useRef<SavedSessionSnapshot | null>(loadSavedSession()).current;

  const [showSplash, setShowSplash] = useState<boolean>(true);

  // Restores the exact section where you stopped (or starts at COURSE_SELECTOR on a fresh install)
  const [mainSection, setMainSection] = useState<MainSectionId>(
    () => savedSession?.mainSection || 'COURSE_SELECTOR'
  );
  // Tracks the child level you stepped back from so dragging the right edge goes 1 level forward!
  const [forwardSection, setForwardSection] = useState<MainSectionId | undefined>(
    () => savedSession?.forwardSection
  );

  const [appearance, setAppearance] = useState<EditorialAppearance>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EDITORIAL_THEME);
      return saved === 'EXECUTIVE_CARBON' ? 'EXECUTIVE_CARBON' : 'EDITORIAL_PAPER';
    } catch {
      return 'EDITORIAL_PAPER';
    }
  });

  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    () => savedSession?.selectedModuleId || 'M01'
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    () => savedSession?.selectedUnitId || 'M01_U01_A'
  );

  const [activeApplicableBookIdx, setActiveApplicableBookIdx] = useState<number>(0);

  // Standalone Book Reader state (Restored from where you left off!)
  const [selectedEpubBookId, setSelectedEpubBookId] = useState<string | undefined>(
    () => savedSession?.selectedEpubBookId
  );
  const [selectedEpubChapIdx, setSelectedEpubChapIdx] = useState<number | undefined>(
    () => savedSession?.selectedEpubChapIdx
  );
  const [epubScrollPercent, setEpubScrollPercent] = useState<number>(
    () => savedSession?.epubScrollPercent || 0
  );
  const [startEpubInShelf, setStartEpubInShelf] = useState<boolean>(
    () => savedSession?.startEpubInShelf ?? true
  );
  const [cameFromCourseLesson, setCameFromCourseLesson] = useState<boolean>(
    () => savedSession?.cameFromCourseLesson ?? false
  );

  // Persistent Top-Right Burger Menu
  const [burgerOpen, setBurgerOpen] = useState<boolean>(false);

  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>(
    () => savedSession?.activeClassTab || 'TAB_1_THE_CLASS'
  );

  // Flashcards state: Menu Array ('MENU') vs Active Deck ('DECK')
  const [flashcardViewMode, setFlashcardViewMode] = useState<'MENU' | 'DECK'>('MENU');
  const [flashcardFilter, setFlashcardFilter] = useState<string>('ALL');
  const [homeSelectedFlashcardUnitId, setHomeSelectedFlashcardUnitId] = useState<string>(
    () => savedSession?.homeSelectedFlashcardUnitId || ''
  );
  const [flashcardAnswerRevealed, setFlashcardAnswerRevealed] = useState<boolean>(false);

  // Calculators state: Menu Array (null) vs Selected Calculator ID
  const [selectedCalcId, setSelectedCalcId] = useState<string | null>(null);

  // Clean 4-Level Hierarchical Drill-Down inside Lessons ('CLASSROOM'):
  // Level A (selectedLessonSectionIdx === null && selectedLessonTopic === null):
  //   Shows ONLY the Lesson Section Headings as a clean menu array ("1.1A Prescribed Study Material...", "1. Complete Master Breakdown...", etc.)
  // Level B (selectedLessonSectionIdx !== null && selectedLessonTopic === null):
  //   Shows ONLY the Topic sub-menu items for that single clicked Section Heading (parent heading box disappears from the top!)
  // Level C (selectedLessonTopic !== null):
  //   Shows ONLY that single Topic's page (parent lesson box & parent section list disappear from the top!), with a direct button to open the ePub Chapter!
  const [selectedLessonSectionIdx, setSelectedLessonSectionIdx] = useState<number | null>(null);
  const [selectedLessonTopic, setSelectedLessonTopic] = useState<{
    sectionIdx: number;
    rowIdx: number;
  } | null>(null);

  // Screen-Edge Drag Ref for 1-Level Back / Forward navigation
  const edgeDragRef = useRef<{ x: number; y: number; edge: 'LEFT' | 'RIGHT' } | null>(null);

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
    document.body.style.backgroundColor =
      appearance === 'EXECUTIVE_CARBON' ? '#111715' : '#F5F0E6';
  }, [appearance]);

  // Continuously save exact session state so the app always remembers where you stopped
  useEffect(() => {
    const snap: SavedSessionSnapshot = {
      mainSection,
      selectedModuleId,
      selectedUnitId,
      activeClassTab,
      selectedEpubBookId,
      selectedEpubChapIdx,
      epubScrollPercent,
      startEpubInShelf,
      cameFromCourseLesson,
      homeSelectedFlashcardUnitId,
      windowScrollY: window.scrollY || 0,
      forwardSection,
    };
    localStorage.setItem(STORAGE_KEY_LAST_SESSION, JSON.stringify(snap));
  }, [
    mainSection,
    selectedModuleId,
    selectedUnitId,
    activeClassTab,
    selectedEpubBookId,
    selectedEpubChapIdx,
    epubScrollPercent,
    startEpubInShelf,
    cameFromCourseLesson,
    homeSelectedFlashcardUnitId,
    forwardSection,
  ]);

  // Also save window scroll position on scroll so lesson scroll position is remembered
  useEffect(() => {
    const onScroll = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_LAST_SESSION);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.windowScrollY = window.scrollY || 0;
          localStorage.setItem(STORAGE_KEY_LAST_SESSION, JSON.stringify(parsed));
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Restore saved window scroll Y once splash finishes
  useEffect(() => {
    if (!showSplash && savedSession?.windowScrollY) {
      setTimeout(() => {
        window.scrollTo({ top: savedSession.windowScrollY, behavior: 'auto' });
      }, 40);
    }
  }, [showSplash]);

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

  const allFlatUnits = visibleModules.flatMap((m) =>
    m.units.map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code }))
  );

  // Special Flashcard Decks: Critical, Recall, Mastered
  const criticalFlashcardUnits = allFlatUnits.filter((u, idx) => {
    const p = progressMap[u.unitId];
    if (p && p.cp2Score !== undefined && p.cp2Score < 75) return true;
    return idx % 4 === 0;
  });

  const recallFlashcardUnits = allFlatUnits.filter((u, idx) => {
    const p = progressMap[u.unitId];
    if (p && ['CP0_ENCODED', 'CP1_SYNAPTIC_20M'].includes(p.checkpoint)) return true;
    return idx % 2 === 0;
  });

  const masteredFlashcardUnits = allFlatUnits.filter((u) => {
    const p = progressMap[u.unitId];
    return p && ['CP2_SLEEP_24H', 'CP3_CORTICAL_7D', 'CP4_DBA_MASTERY_30D'].includes(p.checkpoint);
  });

  const filteredFlashcardUnits = (() => {
    if (flashcardFilter === 'CRITICAL') return criticalFlashcardUnits;
    if (flashcardFilter === 'RECALL') return recallFlashcardUnits;
    if (flashcardFilter === 'MASTERED')
      return masteredFlashcardUnits.length > 0 ? masteredFlashcardUnits : allFlatUnits;
    if (flashcardFilter.startsWith('M'))
      return allFlatUnits.filter((u) => u.moduleId === flashcardFilter);
    return allFlatUnits;
  })();

  const activeDueFlashcardUnit =
    (homeSelectedFlashcardUnitId &&
      filteredFlashcardUnits.find((u) => u.unitId === homeSelectedFlashcardUnitId)) ||
    filteredFlashcardUnits[0] ||
    allFlatUnits[0];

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
    setSelectedLessonSectionIdx(null);
    setSelectedLessonTopic(null);
    setActiveApplicableBookIdx(0);
    setActiveClassTab('TAB_1_THE_CLASS');
    setForwardSection('STANDALONE_BOOKS');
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
    setEpubScrollPercent(0);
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
    setForwardSection('STANDALONE_BOOKS');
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

  // =========================================================================
  // 1-LEVEL HIERARCHICAL BACK & FORWARD NAVIGATION (Triggered by Left/Right Screen-Edge Drag)
  // Hierarchy:
  // Level 0: COURSE_SELECTOR ("Choose Your Course")
  // Level 1: MAIN_MENU ("Course Menu")
  // Level 2: COURSE_MODULES | STANDALONE_BOOKS (Shelf) | FLASHCARDS_PAGE | CALCULATOR_LABS
  // Level 3: CLASSROOM (Lesson) | STANDALONE_BOOKS (Open Book Chapter)
  // =========================================================================
  const handleNavigateOneLevelBack = () => {
    if (mainSection === 'CLASSROOM') {
      if (selectedLessonTopic !== null) {
        // Step 1 level back: from Topic Detail Page -> to its parent Section's Sub-Menu!
        setSelectedLessonSectionIdx(selectedLessonTopic.sectionIdx);
        setSelectedLessonTopic(null);
      } else if (selectedLessonSectionIdx !== null) {
        // Step 1 level back: from Section Sub-Menu -> to Lesson Section Headings Menu!
        setSelectedLessonSectionIdx(null);
      } else {
        // Step 1 level back: from Lesson Section Headings Menu -> to Course Modules!
        setForwardSection('CLASSROOM');
        setMainSection('COURSE_MODULES');
      }
    } else if (mainSection === 'COURSE_MODULES') {
      setForwardSection('COURSE_MODULES');
      setMainSection('MAIN_MENU');
    } else if (mainSection === 'STANDALONE_BOOKS') {
      setForwardSection('STANDALONE_BOOKS');
      setMainSection('MAIN_MENU');
    } else if (mainSection === 'FLASHCARDS_PAGE') {
      if (flashcardViewMode === 'DECK') {
        setFlashcardViewMode('MENU');
      } else {
        setForwardSection('FLASHCARDS_PAGE');
        setMainSection('MAIN_MENU');
      }
    } else if (mainSection === 'CALCULATOR_LABS') {
      if (selectedCalcId !== null) {
        setSelectedCalcId(null);
      } else {
        setForwardSection('CALCULATOR_LABS');
        setMainSection('MAIN_MENU');
      }
    } else if (mainSection === 'MAIN_MENU') {
      setForwardSection('MAIN_MENU');
      setMainSection('COURSE_SELECTOR');
    }
  };

  const handleNavigateOneLevelForward = () => {
    if (mainSection === 'COURSE_SELECTOR') {
      setMainSection('MAIN_MENU');
    } else if (mainSection === 'MAIN_MENU') {
      setMainSection(forwardSection && forwardSection !== 'MAIN_MENU' ? forwardSection : 'COURSE_MODULES');
    } else if (mainSection === 'COURSE_MODULES') {
      setMainSection('CLASSROOM');
    } else if (mainSection === 'FLASHCARDS_PAGE' && flashcardViewMode === 'MENU') {
      setFlashcardViewMode('DECK');
    } else if (mainSection === 'CALCULATOR_LABS' && selectedCalcId === null) {
      setSelectedCalcId('CALC_01_LIABILITY');
    } else if (mainSection === 'CLASSROOM') {
      if (selectedLessonSectionIdx === null && selectedLessonTopic === null) {
        setSelectedLessonSectionIdx(0);
      } else if (selectedLessonSectionIdx !== null && selectedLessonTopic === null) {
        setSelectedLessonTopic({ sectionIdx: selectedLessonSectionIdx, rowIdx: 0 });
      } else if (currentApplicableBookChapter) {
        handleOpenStandaloneBookChapter(
          currentApplicableBookChapter.book.bookId,
          currentApplicableBookChapter.chapterIdx,
          true,
          safeApplicableIdx
        );
      }
    }
  };

  // Dedicated 24px Left/Right Screen-Edge Drag Handler (Goes 1 Level Back or 1 Level Forward!)
  const handleEdgePointerDown = (clientX: number, clientY: number) => {
    if (mainSection === 'STANDALONE_BOOKS') return;
    const w = window.innerWidth || 390;
    if (clientX > 36 && clientX < w - 36) {
      edgeDragRef.current = null;
      return;
    }
    const edge: 'LEFT' | 'RIGHT' = clientX <= 36 ? 'LEFT' : 'RIGHT';
    edgeDragRef.current = { x: clientX, y: clientY, edge };
  };

  const handleEdgePointerUp = (clientX: number, clientY: number) => {
    if (!edgeDragRef.current) return;
    const { x: startX, y: startY, edge } = edgeDragRef.current;
    edgeDragRef.current = null;
    const dx = clientX - startX;
    const dy = clientY - startY;

    if (Math.abs(dx) < 18 || Math.abs(dx) < Math.abs(dy) * 0.9) return;

    if (edge === 'LEFT' || dx > 0) {
      handleNavigateOneLevelBack();
    } else if (edge === 'RIGHT' || dx < 0) {
      handleNavigateOneLevelForward();
    }
  };

  const CLASS_TABS: { id: ClassTabId; label: string }[] = [
    { id: 'TAB_1_THE_CLASS', label: 'I. Lecture & Books' },
    { id: 'TAB_2_MEMORY_PALACE', label: 'II. Memory Palace' },
    { id: 'TAB_3_PRACTICE_LAB', label: 'III. Calculator' },
    { id: 'TAB_4_EXPLAIN_IT', label: 'IV. Explain It' },
  ];

  const isCarbon = appearance === 'EXECUTIVE_CARBON';
  const isLockedScreen = mainSection === 'COURSE_SELECTOR' || mainSection === 'MAIN_MENU';

  // Build a human-readable label for "Continue Where You Left Off"
  const lastActiveBook =
    COMPLETE_19_LIBRARY_BOOKS_VAULT.find((b) => b.bookId === selectedEpubBookId) ||
    COMPLETE_19_LIBRARY_BOOKS_VAULT[0];
  const lastActiveChap =
    lastActiveBook.chapters[selectedEpubChapIdx ?? 1] || lastActiveBook.chapters[0];

  const hasSavedProgressToResume = Boolean(
    savedSession &&
      (savedSession.mainSection !== 'COURSE_SELECTOR' ||
        completedLessonsCount > 0 ||
        Object.keys(chapterReadProgressMap).length > 0)
  );

  const handleResumeWhereLeftOff = () => {
    if (!startEpubInShelf && selectedEpubBookId) {
      setMainSection('STANDALONE_BOOKS');
    } else {
      setMainSection('CLASSROOM');
    }
  };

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
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) handleEdgePointerDown(t.clientX, t.clientY);
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0];
        if (t) handleEdgePointerUp(t.clientX, t.clientY);
      }}
      onMouseDown={(e) => handleEdgePointerDown(e.clientX, e.clientY)}
      onMouseUp={(e) => handleEdgePointerUp(e.clientX, e.clientY)}
      style={{ touchAction: 'pan-y' }}
      className={`${
        isLockedScreen
          ? 'fixed inset-0 h-dvh overflow-hidden'
          : 'min-h-dvh overflow-x-hidden'
      } w-full max-w-full flex flex-col ${ui.canvasBg} ${ui.ink} font-sans transition-colors`}
    >
      {/* 100% Fullscreen 3D Book-Opening Splash Screen */}
      {showSplash && <BookOpeningSplash onComplete={() => setShowSplash(false)} />}

      {/* =====================================================================
          PERSISTENT ICON-ONLY BURGER MENU BUTTON (Top-Right, Lowered Below Camera Bevel)
         ===================================================================== */}
      <div className="fixed top-0 right-0 z-[70] pr-3 sm:pr-5 safe-top-header pointer-events-none">
        <button
          onClick={() => setBurgerOpen((prev) => !prev)}
          aria-label="Open Navigation Menu"
          title="Navigation Menu"
          className={`mt-1.5 w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer pointer-events-auto shadow-sm ${
            burgerOpen
              ? 'bg-[#0E4D34] text-white border-[#C88A2B]'
              : `${ui.cardBg} ${ui.ink} ${ui.border} hover:border-[#0E4D34]`
          }`}
        >
          {burgerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* =====================================================================
          TOP-RIGHT BURGER NAVIGATION MENU (Takes up ONLY 2/3 of the right screen!
          Clicking anywhere on the left 1/3 outside backdrop collapses it immediately!)
         ===================================================================== */}
      {burgerOpen && (
        <div
          onClick={() => setBurgerOpen(false)}
          data-testid="burger-outside-backdrop"
          className="fixed inset-0 z-[60] bg-black/55 flex justify-end cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            data-testid="burger-drawer-panel"
            className={`w-2/3 max-w-xs ${ui.cardBg} border-l ${ui.border} h-full flex flex-col overflow-hidden shadow-2xl ${ui.ink} cursor-default`}
          >
            <div className={`px-3.5 pb-3 pt-2 border-b ${ui.border} ${ui.canvasBg} flex items-center justify-between gap-1.5 shrink-0 safe-top-header`}>
              <div className="flex items-center gap-2 shrink-0">
                <img
                  src="/icon.svg"
                  alt="LOCUS"
                  className="w-6 h-6 rounded-md border border-[#C88A2B] bg-[#081711] p-0.5 shrink-0"
                />
                <span
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold whitespace-nowrap"
                >
                  Menu
                </span>
              </div>

              <div className="flex items-center gap-1.5 mr-10 shrink-0">
                <button
                  onClick={() =>
                    setAppearance((prev) =>
                      prev === 'EDITORIAL_PAPER' ? 'EXECUTIVE_CARBON' : 'EDITORIAL_PAPER'
                    )
                  }
                  className={`px-2 py-1 rounded-lg ${ui.cardBg} border ${ui.border} text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap`}
                  title="Toggle Light / Dark Mode"
                >
                  {isCarbon ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#B8731A] shrink-0" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className={`flex-1 overflow-y-auto p-3.5 space-y-2 ${ui.canvasBg}`}>
              {/* Resume Where You Left Off */}
              <button
                onClick={() => {
                  handleResumeWhereLeftOff();
                  setBurgerOpen(false);
                }}
                className="w-full px-3.5 py-3 rounded-xl bg-[#0E4D34] text-white border border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer text-left transition shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#C88A2B] text-[#0C221A] flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold">Continue Where You Left Off</div>
                    <div className="text-[10px] font-mono text-[#E5A93C] truncate">
                      {!startEpubInShelf && selectedEpubBookId
                        ? `${lastActiveBook.title} (Ch. ${lastActiveChap.chapterNumber})`
                        : `Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              {/* 1. Choose Course */}
              <button
                onClick={() => {
                  setMainSection('COURSE_SELECTOR');
                  setBurgerOpen(false);
                }}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0E4D34] text-white flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Choose Course</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              {/* 2. Course Menu */}
              <button
                onClick={() => {
                  setMainSection('MAIN_MENU');
                  setBurgerOpen(false);
                }}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0C221A] text-[#E5A93C] border border-[#C88A2B] flex items-center justify-center shrink-0">
                    <Menu className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Course Menu</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              {/* 3. Textbooks (19 Volumes) */}
              <button
                onClick={() => handleOpenBookshelf()}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#B8731A] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#B8731A] text-white flex items-center justify-center shrink-0">
                    <Library className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Textbooks</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              {/* 4. Lessons (10 Modules) */}
              <button
                onClick={() => {
                  setMainSection('COURSE_MODULES');
                  setBurgerOpen(false);
                }}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0E4D34] text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Lessons</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              {/* 5. Flashcards */}
              <button
                onClick={() => {
                  setFlashcardAnswerRevealed(false);
                  setFlashcardViewMode('MENU');
                  setMainSection('FLASHCARDS_PAGE');
                  setBurgerOpen(false);
                }}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0C221A] text-[#E5A93C] border border-[#C88A2B] flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Flashcards</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              {/* 6. Calculators & Simulators */}
              <button
                onClick={() => {
                  setSelectedCalcId(null);
                  setMainSection('CALCULATOR_LABS');
                  setBurgerOpen(false);
                }}
                className={`w-full px-3.5 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer text-left transition`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#14382A] text-[#52D19C] border border-[#0E4D34] flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold">Calculators & Simulators</div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MAIN EDITORIAL BODY CONTAINER (Same background color all the way top to bottom!)
         ===================================================================== */}
      <main
        className={`max-w-5xl w-full mx-auto px-4 flex-1 safe-top-header ${
          isLockedScreen
            ? 'flex flex-col justify-center overflow-hidden pb-6'
            : 'pt-4 pb-20 overflow-x-hidden'
        }`}
      >
        {/* =====================================================================
             VIEW 0: CHOOSE YOUR COURSE ('COURSE_SELECTOR')
            ===================================================================== */}
        {mainSection === 'COURSE_SELECTOR' && (
          <div className="max-w-md w-full mx-auto space-y-3 select-none">
            <div className="text-center pb-2">
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-2xl font-bold tracking-tight"
              >
                Choose Your Course
              </h1>
            </div>

            <button
              onClick={() => setMainSection('MAIN_MENU')}
              className={`w-full p-4 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#0E4D34] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm sm:text-base font-bold truncate"
                  >
                    Higher Certificate in Business Management
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>

            {hasSavedProgressToResume && (
              <button
                onClick={handleResumeWhereLeftOff}
                className="w-full px-4 py-3 rounded-xl bg-[#0E4D34] text-[#FFFDF9] border border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#C88A2B] text-[#0C221A] flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold">Continue Where You Left Off</div>
                    <div className="text-[11px] font-mono text-[#E5A93C] truncate">
                      {!startEpubInShelf && selectedEpubBookId
                        ? `${lastActiveBook.title} — Ch. ${lastActiveChap.chapterNumber}`
                        : `Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#E5A93C] shrink-0" />
              </button>
            )}
          </div>
        )}

        {/* =====================================================================
             VIEW 1: FIXED, UNMOVABLE COURSE MAIN MENU ('MAIN_MENU')
            ===================================================================== */}
        {mainSection === 'MAIN_MENU' && (
          <div className="max-w-md w-full mx-auto space-y-2.5 select-none">
            <div className="text-center pb-2">
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-xl sm:text-2xl font-bold tracking-tight"
              >
                Course Menu
              </h1>
            </div>

            {/* Continue Where You Left Off Button */}
            <button
              onClick={handleResumeWhereLeftOff}
              className="w-full px-4 py-3 rounded-xl bg-[#0C221A] text-[#FFFDF9] border border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#C88A2B] text-[#0C221A] flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-current" />
                </div>
                <div className="min-w-0">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-sm font-bold truncate"
                  >
                    Continue Where You Left Off
                  </div>
                  <div className="text-[11px] font-mono text-[#E5A93C] truncate">
                    {!startEpubInShelf && selectedEpubBookId
                      ? `${lastActiveBook.title} (Ch. ${lastActiveChap.chapterNumber})`
                      : `Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#E5A93C] shrink-0" />
            </button>

            {/* 1. TEXTBOOKS -> Opens Textbooks Page */}
            <button
              onClick={() => handleOpenBookshelf()}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#B8731A] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#B8731A] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <Library className="w-4 h-4" />
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold truncate"
                >
                  Textbooks
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentBrassText} shrink-0`} />
            </button>

            {/* 2. LESSONS -> Opens Modules Page */}
            <button
              onClick={() => {
                setForwardSection('COURSE_MODULES');
                setMainSection('COURSE_MODULES');
              }}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0E4D34] text-[#FFFDF9] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold truncate"
                >
                  Lessons
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>

            {/* 3. FLASHCARDS -> Opens Dedicated Flashcards Menu Array */}
            <button
              onClick={() => {
                setFlashcardAnswerRevealed(false);
                setFlashcardViewMode('MENU');
                setForwardSection('FLASHCARDS_PAGE');
                setMainSection('FLASHCARDS_PAGE');
              }}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0C221A] text-[#E5A93C] border border-[#C88A2B] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold truncate"
                >
                  Flashcards
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentBrassText} shrink-0`} />
            </button>

            {/* 4. CALCULATORS & SIMULATORS -> Opens Dedicated Calculators Menu Array */}
            <button
              onClick={() => {
                setSelectedCalcId(null);
                setForwardSection('CALCULATOR_LABS');
                setMainSection('CALCULATOR_LABS');
              }}
              className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#14382A] text-[#52D19C] border border-[#0E4D34] flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </div>
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-sm font-bold truncate"
                >
                  Calculators & Simulators
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
            </button>
          </div>
        )}

        {/* =====================================================================
            VIEW 1B: DEDICATED FLASHCARDS PAGE ('FLASHCARDS_PAGE')
            - Mode 'MENU': Main-Menu-style Array with Recall, Critical, Mastered & All at the top in distinct colors, followed by all 10 Modules!
            - Mode 'DECK': Clean Flashcard Deck for the chosen Filter / Module!
           ===================================================================== */}
        {mainSection === 'FLASHCARDS_PAGE' && (
          <div className="max-w-xl mx-auto space-y-3 pt-2">
            {flashcardViewMode === 'MENU' ? (
              <div className="space-y-3">
                <div className="text-center pb-1">
                  <h1
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-xl sm:text-2xl font-bold"
                  >
                    Flashcards
                  </h1>
                </div>

                {/* TOP PRIORITY FLASHCARD DECKS IN DISTINCT COLORS (Recall, Critical, Mastered, All) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setFlashcardFilter('RECALL');
                      const first = recallFlashcardUnits[0] || allFlatUnits[0];
                      setHomeSelectedFlashcardUnitId(first.unitId);
                      setFlashcardAnswerRevealed(false);
                      setFlashcardViewMode('DECK');
                    }}
                    className="p-3.5 rounded-xl bg-[#B8731A] text-[#FFFDF9] border-2 border-[#E5A93C] flex items-center justify-between gap-2 cursor-pointer shadow-sm text-left transition hover:brightness-110"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clock className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-sm font-bold truncate"
                        >
                          Recall
                        </div>
                        <div className="text-[10px] font-mono opacity-90">
                          {recallFlashcardUnits.length} Cards
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      setFlashcardFilter('CRITICAL');
                      const first = criticalFlashcardUnits[0] || allFlatUnits[0];
                      setHomeSelectedFlashcardUnitId(first.unitId);
                      setFlashcardAnswerRevealed(false);
                      setFlashcardViewMode('DECK');
                    }}
                    className="p-3.5 rounded-xl bg-[#7F1D1D] text-[#FFFDF9] border-2 border-rose-400 flex items-center justify-between gap-2 cursor-pointer shadow-sm text-left transition hover:brightness-110"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Flame className="w-4 h-4 text-rose-300 shrink-0" />
                      <div className="min-w-0">
                        <div
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-sm font-bold truncate"
                        >
                          Critical
                        </div>
                        <div className="text-[10px] font-mono text-rose-200">
                          {criticalFlashcardUnits.length} Cards
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      setFlashcardFilter('MASTERED');
                      const pool =
                        masteredFlashcardUnits.length > 0 ? masteredFlashcardUnits : allFlatUnits;
                      setHomeSelectedFlashcardUnitId(pool[0].unitId);
                      setFlashcardAnswerRevealed(false);
                      setFlashcardViewMode('DECK');
                    }}
                    className="p-3.5 rounded-xl bg-[#0E4D34] text-[#FFFDF9] border-2 border-[#52D19C] flex items-center justify-between gap-2 cursor-pointer shadow-sm text-left transition hover:brightness-110"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#52D19C] shrink-0" />
                      <div className="min-w-0">
                        <div
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-sm font-bold truncate"
                        >
                          Mastered
                        </div>
                        <div className="text-[10px] font-mono text-[#52D19C]">
                          {masteredFlashcardUnits.length} Cards
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      setFlashcardFilter('ALL');
                      setHomeSelectedFlashcardUnitId(allFlatUnits[0].unitId);
                      setFlashcardAnswerRevealed(false);
                      setFlashcardViewMode('DECK');
                    }}
                    className="p-3.5 rounded-xl bg-[#0C221A] text-[#FFFDF9] border-2 border-[#C88A2B] flex items-center justify-between gap-2 cursor-pointer shadow-sm text-left transition hover:brightness-110"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Layers className="w-4 h-4 text-[#E5A93C] shrink-0" />
                      <div className="min-w-0">
                        <div
                          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                          className="text-sm font-bold truncate"
                        >
                          All Cards
                        </div>
                        <div className="text-[10px] font-mono text-[#E5A93C]">
                          {allFlatUnits.length} Cards
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>

                {/* 10 MODULE FLASHCARD DECKS MENU ARRAY */}
                <div className="space-y-2 pt-1">
                  {visibleModules.map((mod) => (
                    <button
                      key={mod.moduleId}
                      onClick={() => {
                        setFlashcardFilter(mod.moduleId);
                        setHomeSelectedFlashcardUnitId(mod.units[0].unitId);
                        setFlashcardAnswerRevealed(false);
                        setFlashcardViewMode('DECK');
                      }}
                      className={`w-full px-4 py-3 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-serif text-xs font-bold flex items-center justify-center shrink-0">
                          M{mod.moduleNumber}
                        </div>
                        <div className="min-w-0">
                          <div
                            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                            className="text-sm font-bold truncate"
                          >
                            {mod.title}
                          </div>
                          <div className={`text-[10px] font-mono ${ui.muted}`}>
                            {mod.units.length} Cards
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 space-y-3.5 shadow-sm`}>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setFlashcardViewMode('MENU')}
                    className={`px-2.5 py-1.5 rounded-lg ${ui.wellBg} border ${ui.border} text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0`}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Decks</span>
                  </button>

                  <select
                    value={activeDueFlashcardUnit.unitId}
                    onChange={(e) => {
                      setHomeSelectedFlashcardUnitId(e.target.value);
                      setFlashcardAnswerRevealed(false);
                    }}
                    aria-label="Select Flashcard"
                    className={`flex-1 min-w-0 ${ui.wellBg} border ${ui.border} rounded-lg px-2.5 py-1.5 text-xs font-bold truncate`}
                  >
                    {filteredFlashcardUnits.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.moduleCode} • {u.unitNumber}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  onClick={() => setFlashcardAnswerRevealed((prev) => !prev)}
                  className={`min-h-[220px] p-5 rounded-xl border transition cursor-pointer flex flex-col justify-between select-none shadow-sm ${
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
                      {flashcardAnswerRevealed ? 'ANSWER' : activeDueFlashcardUnit.unitNumber}
                    </span>
                    <RotateCcw className="w-3.5 h-3.5 opacity-75" />
                  </div>

                  {!flashcardAnswerRevealed ? (
                    <div className="my-auto py-3">
                      <p
                        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                        className="text-base font-bold leading-snug"
                      >
                        {activeDueFlashcardUnit.title}
                      </p>
                    </div>
                  ) : (
                    <div className="my-auto py-3 space-y-2.5">
                      <div className="p-2.5 rounded-lg bg-[#0E4D34]/50 border border-[#C88A2B] font-mono text-xs font-bold text-[#E5A93C]">
                        {activeDueFlashcardUnit.statutoryOrFormulaAnchor}
                      </div>
                      <div className="text-xs font-mono text-[#52D19C]">
                        {activeDueFlashcardUnit.acrosticMnemonic}
                      </div>
                      <p className="text-xs text-[#F5F0E6]/90 leading-relaxed">
                        {activeDueFlashcardUnit.streetScenarioSummary}
                      </p>
                    </div>
                  )}

                  <div />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, false);
                      const curIdx = filteredFlashcardUnits.findIndex(
                        (u) => u.unitId === activeDueFlashcardUnit.unitId
                      );
                      const nextUnit =
                        filteredFlashcardUnits[(curIdx + 1) % filteredFlashcardUnits.length];
                      if (nextUnit) setHomeSelectedFlashcardUnitId(nextUnit.unitId);
                    }}
                    className={`py-2 px-3 rounded-lg ${ui.wellBg} border ${ui.border} font-bold text-xs cursor-pointer`}
                  >
                    Review Later
                  </button>
                  <button
                    onClick={() => {
                      handleCompleteFlashcardReview(activeDueFlashcardUnit.unitId, true);
                      const curIdx = filteredFlashcardUnits.findIndex(
                        (u) => u.unitId === activeDueFlashcardUnit.unitId
                      );
                      const nextUnit =
                        filteredFlashcardUnits[(curIdx + 1) % filteredFlashcardUnits.length];
                      if (nextUnit) setHomeSelectedFlashcardUnitId(nextUnit.unitId);
                    }}
                    className="py-2 px-3 rounded-lg bg-[#0E4D34] text-white font-bold text-xs cursor-pointer"
                  >
                    Got It ✓
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            VIEW 2: 10 COURSE MODULES DIRECTORY ('COURSE_MODULES')
            Clean list of the 10 Modules ONLY — zero expandable breakdown underneath!
           ===================================================================== */}
        {mainSection === 'COURSE_MODULES' && (
          <div className="max-w-xl mx-auto space-y-2.5 pt-2">
            <div className="text-center pb-1">
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-xl sm:text-2xl font-bold"
              >
                Course Modules
              </h1>
            </div>

            <div className="space-y-2.5">
              {visibleModules.map((mod) => {
                const modProg = getModuleProgressPercent(mod.moduleId);
                return (
                  <button
                    key={mod.moduleId}
                    onClick={() =>
                      handleSelectUnit(
                        mod.moduleId,
                        mod.moduleId === selectedModuleId
                          ? selectedUnitId
                          : mod.units[0].unitId
                      )
                    }
                    className={`w-full text-left rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] p-4 space-y-2.5 cursor-pointer shadow-sm transition group`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-serif text-xs font-bold flex items-center justify-center shrink-0">
                          M{mod.moduleNumber}
                        </div>
                        <div className="min-w-0">
                          <div
                            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                            className="text-sm sm:text-base font-bold truncate group-hover:text-[#0E4D34]"
                          >
                            {mod.title}
                          </div>
                          <div className={`text-[11px] ${ui.muted} font-mono`}>
                            {mod.code} • {modProg.done}/{modProg.total} Lessons ({modProg.pct}%)
                          </div>
                        </div>
                      </div>

                      <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
                    </div>

                    <div className={`h-1.5 w-full rounded-full ${ui.wellBg} overflow-hidden`}>
                      <div
                        className="h-full bg-[#0E4D34] transition-all"
                        style={{ width: `${modProg.pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 3: COURSE CLASSROOM ('CLASSROOM') — STRICT 1-LEVEL-AT-A-TIME DRILL-DOWN!
            Every time you open a deeper level, the parent header/title disappears from the top!
            - Level A (selectedLessonSectionIdx === null && selectedLessonTopic === null):
              Shows the Lesson Title at the top and ONLY the Section Headings as a clean menu array
              (e.g., "1.1A Prescribed Study Material...", "1. Complete Master Breakdown...", etc.).
            - Level B (selectedLessonSectionIdx !== null && selectedLessonTopic === null):
              The parent Lesson Title box disappears from the top! Shows ONLY the clicked Section Heading
              at the top and its sub-menu of Topics underneath it alone.
            - Level C (selectedLessonTopic !== null):
              The parent Section Heading and Lesson Title disappear from the top! Shows ONLY the clicked
              Topic (e.g., "1.1A.1 Unlimited Maslow Needs vs Scarce Resources") at the top, its Prescribed
              Textbook & Statutory Rule, Assessment Criteria, and a direct button to open the ePub Chapter!
           ===================================================================== */}
        {mainSection === 'CLASSROOM' && (
          <div className="max-w-xl mx-auto space-y-3 pt-2">
            {/* =================================================================
                LEVEL A: LESSON SECTION HEADINGS MENU
                (Only shown when neither a Section nor a Topic is open!)
               ================================================================= */}
            {selectedLessonSectionIdx === null && selectedLessonTopic === null && (
              <div className="space-y-3" data-testid="lesson-sections-menu">
                {/* Lesson Title & Lesson Switcher ONLY at Level A */}
                <div className="text-center space-y-2 pb-1">
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <select
                      value={activeModule.moduleId}
                      onChange={(e) => {
                        const nextMod = visibleModules.find((m) => m.moduleId === e.target.value);
                        if (nextMod) handleSelectUnit(nextMod.moduleId, nextMod.units[0].unitId);
                      }}
                      aria-label="Select Module"
                      className={`${ui.cardBg} border ${ui.border} rounded-lg px-2.5 py-1 text-xs font-semibold max-w-[180px] truncate shadow-xs`}
                    >
                      {visibleModules.map((m) => (
                        <option key={m.moduleId} value={m.moduleId}>
                          M{m.moduleNumber}: {m.title}
                        </option>
                      ))}
                    </select>

                    <select
                      value={activeUnitSummary.unitId}
                      onChange={(e) => handleSelectUnit(activeModule.moduleId, e.target.value)}
                      aria-label="Select Lesson"
                      className={`${ui.cardBg} border ${ui.border} rounded-lg px-2.5 py-1 text-xs font-semibold max-w-[230px] truncate shadow-xs`}
                    >
                      {activeModule.units.map((u) => (
                        <option key={u.unitId} value={u.unitId}>
                          {u.unitNumber}: {u.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <h1
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="text-lg sm:text-2xl font-bold leading-snug px-2"
                  >
                    {fullUnit.unitNumber}: {fullUnit.title}
                  </h1>
                </div>

                {/* Menu Array of Section Headings ONLY (Clicking any heading opens its sub-menu alone!) */}
                <div className="space-y-2.5">
                  {fullUnit.textbookBlueprint.map((section, sIdx) => {
                    const cleanHeading = section.heading.replace(/^\d+\.\s*/, '');
                    return (
                      <button
                        key={sIdx}
                        onClick={() => {
                          setSelectedLessonSectionIdx(sIdx);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-full px-4 py-3.5 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left group`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {sIdx + 1}
                          </div>
                          <div
                            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                            className="text-sm sm:text-base font-bold leading-snug group-hover:text-[#0E4D34]"
                          >
                            {cleanHeading}
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
                      </button>
                    );
                  })}
                </div>

                {/* Prev / Next Lesson Footer Bar */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      if (activeUnitIdx > 0) {
                        handleSelectUnit(
                          activeModule.moduleId,
                          activeModule.units[activeUnitIdx - 1].unitId
                        );
                      }
                    }}
                    disabled={activeUnitIdx === 0}
                    className={`px-3.5 py-2 rounded-xl border ${ui.border} ${ui.cardBg} text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35`}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous Lesson</span>
                  </button>

                  <span className={`text-xs font-mono ${ui.muted}`}>
                    Lesson {activeUnitIdx + 1} of {activeModule.units.length}
                  </span>

                  <button
                    onClick={() => {
                      if (activeUnitIdx < activeModule.units.length - 1) {
                        handleSelectUnit(
                          activeModule.moduleId,
                          activeModule.units[activeUnitIdx + 1].unitId
                        );
                      }
                    }}
                    disabled={activeUnitIdx >= activeModule.units.length - 1}
                    className="px-3.5 py-2 rounded-xl bg-[#0E4D34] text-[#FFFDF9] text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm disabled:opacity-35"
                  >
                    <span>Next Lesson</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* =================================================================
                LEVEL B: SUB-MENU OF TOPICS UNDER THE SELECTED SECTION HEADING ALONE
                (Parent Lesson header box disappears from the top!)
               ================================================================= */}
            {selectedLessonSectionIdx !== null &&
              selectedLessonTopic === null &&
              (() => {
                const activeSec =
                  fullUnit.textbookBlueprint[selectedLessonSectionIdx] ||
                  fullUnit.textbookBlueprint[0];
                const cleanHeading = activeSec.heading.replace(/^\d+\.\s*/, '');
                const rows = activeSec.keyTableOrComparison?.rows || [];

                return (
                  <div className="space-y-3" data-testid="section-topics-submenu">
                    <div className="text-center pb-1 px-2">
                      <h1
                        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                        className="text-lg sm:text-2xl font-bold leading-snug"
                      >
                        {cleanHeading}
                      </h1>
                    </div>

                    <div className="space-y-2.5">
                      {rows.map((row, rIdx) => {
                        const topicTitle = row[0] || `Topic ${rIdx + 1}`;
                        return (
                          <button
                            key={rIdx}
                            onClick={() => {
                              setSelectedLessonTopic({
                                sectionIdx: selectedLessonSectionIdx,
                                rowIdx: rIdx,
                              });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full px-4 py-3.5 rounded-xl ${ui.cardBg} border ${ui.border} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer text-left transition group shadow-sm`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                {rIdx + 1}
                              </div>
                              <span
                                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                                className="text-sm sm:text-base font-bold leading-snug group-hover:text-[#0E4D34]"
                              >
                                {topicTitle}
                              </span>
                            </div>
                            <ChevronRight className={`w-4 h-4 ${ui.accentEmeraldText} shrink-0`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {/* =================================================================
                LEVEL C: DEDICATED TOPIC PAGE ALONE
                (Parent Lesson title & parent Section heading disappear from the top!
                Shows ONLY the Topic Title at the top, the clickable ePub Chapter Button,
                Prescribed Textbook & Statutory Rule, and Assessment Criteria!)
               ================================================================= */}
            {selectedLessonTopic !== null &&
              (() => {
                const activeSec =
                  fullUnit.textbookBlueprint[selectedLessonTopic.sectionIdx] ||
                  fullUnit.textbookBlueprint[0];
                const rows = activeSec.keyTableOrComparison?.rows || [];
                const headers = activeSec.keyTableOrComparison?.headers || [];
                const activeRow = rows[selectedLessonTopic.rowIdx] || rows[0] || [];
                const topicTitle = activeRow[0] || activeSec.heading;
                const detailCards = activeRow.slice(1).map((cellText, idx) => ({
                  label:
                    headers[idx + 1] ||
                    (idx === 0 ? 'Prescribed Textbook & Statutory Rule' : 'Assessment Criteria'),
                  content: cellText,
                }));

                const canPrevTopic = selectedLessonTopic.rowIdx > 0;
                const canNextTopic = selectedLessonTopic.rowIdx < rows.length - 1;

                return (
                  <div className="space-y-3" data-testid="dedicated-topic-page">
                    {/* Topic Title Alone at the Top */}
                    <div className="text-center pb-1 px-2">
                      <h1
                        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                        className="text-lg sm:text-2xl font-bold leading-snug"
                      >
                        {topicTitle}
                      </h1>
                    </div>

                    {/* Direct Button to Open the Companion ePub Chapter! */}
                    {currentApplicableBookChapter && (
                      <button
                        onClick={() =>
                          handleOpenStandaloneBookChapter(
                            currentApplicableBookChapter.book.bookId,
                            currentApplicableBookChapter.chapterIdx,
                            true,
                            safeApplicableIdx
                          )
                        }
                        data-testid="topic-open-epub-chapter-btn"
                        className="w-full px-4 py-3.5 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-[#FFFDF9] border-2 border-[#C88A2B] flex items-center justify-between gap-3 cursor-pointer shadow-md transition text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#C88A2B] text-[#0C221A] flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div
                              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                              className="text-sm sm:text-base font-bold truncate"
                            >
                              {currentApplicableBookChapter.book.title} — Chapter{' '}
                              {currentApplicableBookChapter.chapterNumber}
                            </div>
                            <div className="text-[11px] font-mono text-[#E5A93C] truncate">
                              {currentApplicableBookChapter.chapterTitle}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#E5A93C] shrink-0" />
                      </button>
                    )}

                    <div className={`${ui.cardBg} border ${ui.border} rounded-xl p-4 sm:p-5 space-y-3 shadow-sm`}>
                      {detailCards.map((item, dIdx) => (
                        <div
                          key={dIdx}
                          className={`p-3.5 rounded-xl ${ui.wellBg} border ${ui.border} space-y-1`}
                        >
                          <div
                            className={`text-[11px] font-mono font-bold uppercase ${
                              dIdx % 2 === 0 ? ui.accentEmeraldText : ui.accentBrassText
                            }`}
                          >
                            {item.label}
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed">{item.content}</p>
                        </div>
                      ))}

                      <div className="p-3.5 rounded-xl bg-[#0C221A] text-[#FFFDF9] border border-[#C88A2B] space-y-1">
                        <div className="text-[11px] font-mono font-bold uppercase text-[#E5A93C]">
                          {activeSec.formulaOrStatuteBox?.title || 'Governing Rule & Formula'}
                        </div>
                        <div className="text-xs sm:text-sm font-mono font-bold">
                          {activeSec.formulaOrStatuteBox?.expression ||
                            activeUnitSummary.statutoryOrFormulaAnchor}
                        </div>
                      </div>

                      {/* Prev / Next Topic Navigation */}
                      <div className="pt-2 border-t border-current/10 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            if (canPrevTopic) {
                              setSelectedLessonTopic({
                                sectionIdx: selectedLessonTopic.sectionIdx,
                                rowIdx: selectedLessonTopic.rowIdx - 1,
                              });
                            }
                          }}
                          disabled={!canPrevTopic}
                          className={`px-3 py-1.5 rounded-lg border ${ui.border} ${ui.wellBg} text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35`}
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Previous Topic</span>
                        </button>

                        <span className={`text-[11px] font-mono ${ui.muted}`}>
                          {selectedLessonTopic.rowIdx + 1} / {rows.length}
                        </span>

                        <button
                          onClick={() => {
                            if (canNextTopic) {
                              setSelectedLessonTopic({
                                sectionIdx: selectedLessonTopic.sectionIdx,
                                rowIdx: selectedLessonTopic.rowIdx + 1,
                              });
                            }
                          }}
                          disabled={!canNextTopic}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0E4D34] text-[#FFFDF9] text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm disabled:opacity-35"
                        >
                          <span>Next Topic</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>
        )}

        {/* =====================================================================
            VIEW 4: STANDALONE BOOKS ('STANDALONE_BOOKS')
           ===================================================================== */}
        {mainSection === 'STANDALONE_BOOKS' && (
          <div className="pt-2">
            <EpubTextbookReader
              initialModuleId={selectedModuleId}
              initialBookId={selectedEpubBookId}
              initialChapterIdx={selectedEpubChapIdx}
              initialScrollPercent={epubScrollPercent}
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
              onReaderStateChange={(st) => {
                setStartEpubInShelf(st.mode === 'SHELF');
                setSelectedEpubBookId(st.mode === 'SHELF' ? undefined : st.bookId);
                setSelectedEpubChapIdx(st.mode === 'SHELF' ? undefined : st.chapterIdx);
                setEpubScrollPercent(st.scrollPercent);
              }}
              onEdgeNavigateBackFromShelf={() => {
                setForwardSection('STANDALONE_BOOKS');
                setMainSection('MAIN_MENU');
              }}
              onReturnToCourseLesson={
                cameFromCourseLesson ? () => setMainSection('CLASSROOM') : undefined
              }
              onExitReaderToMainMenu={() => setMainSection('MAIN_MENU')}
              onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
            />
          </div>
        )}

        {/* =====================================================================
            VIEW 5: STANDALONE CALCULATORS & LAW SIMULATORS ('CALCULATOR_LABS')
            Renders the 10 Calculators Menu Array by default (selectedCalcId === null)
           ===================================================================== */}
        {mainSection === 'CALCULATOR_LABS' && (
          <div className="pt-2">
            <InteractiveSimulators
              defaultModuleId={activeModule.moduleId}
              selectedCalcId={selectedCalcId}
              onSelectCalcId={setSelectedCalcId}
              startInMenu={true}
              isDarkMode={isCarbon}
            />
          </div>
        )}
      </main>
    </div>
  );
}
