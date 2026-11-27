import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Search,
  Volume2,
  Square,
  Sun,
  Moon,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Scale,
  ArrowLeft,
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from '../data/expanded220Curriculum';
import { getFullCurriculumUnit } from '../data/deepUnitEngine';
import { PRESCRIBED_TEXTBOOK_CATALOGUE, SA_STATUTORY_CANON } from '../data/statutesAndTextbooks';

type ReaderTheme = 'NIGHT_DARK' | 'WARM_SEPIA' | 'DAYLIGHT_WHITE';
type ReaderFont = 'SERIF' | 'SANS' | 'MONO';

interface EpubTextbookReaderProps {
  initialModuleId?: string;
  onOpenLessonInClassroom: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  onOpenLessonInClassroom,
}) => {
  const [viewMode, setViewMode] = useState<'BOOKSHELF' | 'READER' | 'STATUTES'>('READER');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModuleId);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number>(0);
  const [tocOpen, setTocOpen] = useState<boolean>(false);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('NIGHT_DARK');
  const [readerFont, setReaderFont] = useState<ReaderFont>('SERIF');
  const [fontSizePx, setFontSizePx] = useState<number>(17);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedModuleId(initialModuleId);
  }, [initialModuleId]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentModule =
    EXPANDED_228_NQF5_CATALOGUE.find((m) => m.moduleId === selectedModuleId) ||
    EXPANDED_228_NQF5_CATALOGUE[0];

  const currentBookMeta =
    PRESCRIBED_TEXTBOOK_CATALOGUE.find((b) => b.moduleId === currentModule.moduleId) ||
    PRESCRIBED_TEXTBOOK_CATALOGUE[0];

  const filteredChapters = currentModule.units.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.title.toLowerCase().includes(q) ||
      u.unitNumber.toLowerCase().includes(q) ||
      u.statutoryOrFormulaAnchor.toLowerCase().includes(q) ||
      u.coreTopics.some((t) => t.toLowerCase().includes(q))
    );
  });

  const safeIdx = Math.min(selectedChapterIdx, Math.max(0, currentModule.units.length - 1));
  const activeUnitSummary = currentModule.units[safeIdx] || currentModule.units[0];
  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const moduleStatutes = SA_STATUTORY_CANON.filter((s) =>
    s.moduleIds.includes(currentModule.moduleId)
  );

  const handleToggleReadAloud = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = [
      `Chapter ${activeUnitSummary.unitNumber}: ${activeUnitSummary.title}.`,
      activeUnitSummary.streetScenarioSummary,
      activeUnitSummary.fieldOpsScenarioSummary,
      activeUnitSummary.boardroomScenarioSummary,
      `Core Rule and Formula: ${activeUnitSummary.statutoryOrFormulaAnchor}.`,
      ...fullUnit.textbookBlueprint.map((sec) => `${sec.heading}. ${sec.corePrinciple}`),
    ].join(' ');

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 1.05;
    utterance.onend = () => setIsReadingAloud(false);
    utterance.onerror = () => setIsReadingAloud(false);
    setIsReadingAloud(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectBook = (moduleId: string) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedModuleId(moduleId);
    setSelectedChapterIdx(0);
    setViewMode('READER');
  };

  const handleChangeChapter = (newIdx: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedChapterIdx(newIdx);
    setTocOpen(false);
  };

  const themeStyles: Record<
    ReaderTheme,
    {
      pageBg: string;
      cardBg: string;
      textPrimary: string;
      textSecondary: string;
      border: string;
      accentBg: string;
      tableHeaderBg: string;
    }
  > = {
    NIGHT_DARK: {
      pageBg: 'bg-[#121022]',
      cardBg: 'bg-[#1C1933]',
      textPrimary: 'text-[#F2F0FF]',
      textSecondary: 'text-[#9A96B8]',
      border: 'border-[#2C2850]',
      accentBg: 'bg-[#252142]',
      tableHeaderBg: 'bg-[#161329]',
    },
    WARM_SEPIA: {
      pageBg: 'bg-[#F4ECD8]',
      cardBg: 'bg-[#FAF4E4]',
      textPrimary: 'text-[#2C221E]',
      textSecondary: 'text-[#6E5A4F]',
      border: 'border-[#DECZV8] border-[#D8CBB3]',
      accentBg: 'bg-[#EFE4CA]',
      tableHeaderBg: 'bg-[#E6D8B8]',
    },
    DAYLIGHT_WHITE: {
      pageBg: 'bg-[#F6F5F9]',
      cardBg: 'bg-white',
      textPrimary: 'text-[#1B1830]',
      textSecondary: 'text-[#6A6784]',
      border: 'border-[#E4E1EE]',
      accentBg: 'bg-[#ECEAF3]',
      tableHeaderBg: 'bg-[#F0EEF7]',
    },
  };

  const currentTheme = themeStyles[readerTheme];
  const fontClass =
    readerFont === 'SERIF'
      ? 'font-serif'
      : readerFont === 'MONO'
      ? 'font-mono'
      : 'font-sans';

  return (
    <div className="space-y-4">
      {/* Top ePub Library Switcher Bar (100% Solid Opaque) */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setViewMode('BOOKSHELF')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'BOOKSHELF'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>10 Textbooks Shelf</span>
          </button>

          <button
            onClick={() => setViewMode('READER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'READER'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Active ePub Reader ({currentModule.code})</span>
          </button>

          <button
            onClick={() => setViewMode('STATUTES')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'STATUTES'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>SA Statutory Compendium (15 Acts)</span>
          </button>
        </div>

        {/* Quick Book Selector Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end min-w-0">
          <select
            value={selectedModuleId}
            onChange={(e) => handleSelectBook(e.target.value)}
            aria-label="Select ePub Textbook"
            className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-[#F2F0FF] focus:outline-none focus:border-[#9A82FF] w-full sm:w-72 truncate"
          >
            {EXPANDED_228_NQF5_CATALOGUE.map((m) => (
              <option key={m.moduleId} value={m.moduleId}>
                Book {m.moduleNumber}: {m.code} — {m.title} ({m.units.length} Chapters)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* VIEW 1: 10-VOLUME EPUB BOOKSHELF */}
      {viewMode === 'BOOKSHELF' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
              COMPLETE NQF LEVEL 5 DIGITAL EPUB TEXTBOOK LIBRARY (228 CHAPTERS)
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">
              Select Any Prescribed Textbook to Open in the Interactive ePub Reader
            </h2>
            <p className="text-xs text-[#9A96B8] mt-1">
              Synthesizes the South African NQF Level 5 prescribed textbook canon (Oxford University
              Press SA, Juta, LexisNexis, Van Schaik) with OpenStax peer-reviewed business volumes.
              Every chapter includes plain-English explanations, full comparison tables, formulas,
              worked examples, and statutory anchors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXPANDED_228_NQF5_CATALOGUE.map((mod) => {
              const bookMeta = PRESCRIBED_TEXTBOOK_CATALOGUE.find(
                (b) => b.moduleId === mod.moduleId
              );
              return (
                <div
                  key={mod.moduleId}
                  onClick={() => handleSelectBook(mod.moduleId)}
                  className="bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] rounded-2xl p-5 flex flex-col justify-between gap-4 transition cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#6D4AFF] text-white">
                        VOLUME {mod.moduleNumber} • {mod.code}
                      </span>
                      <span className="text-xs font-mono text-[#6EE7B0] font-bold">
                        {mod.units.length} ePub Chapters • {mod.credits} Credits
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-white group-hover:text-[#9A82FF] transition">
                      {bookMeta?.title || mod.title}
                    </h3>
                    <div className="text-xs text-[#9A96B8]">
                      <strong>Authors:</strong> {bookMeta?.authors || mod.primaryTextbooks[0]} •{' '}
                      <span>{bookMeta?.publisher}</span>
                    </div>

                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {mod.units.slice(0, 6).map((u) => (
                        <span
                          key={u.unitId}
                          className="px-2 py-0.5 rounded bg-[#121022] border border-[#2C2850] text-[11px] text-[#F2F0FF]"
                        >
                          Ch {u.unitNumber}: {u.title.split(':')[0]}
                        </span>
                      ))}
                      {mod.units.length > 6 && (
                        <span className="px-2 py-0.5 rounded bg-[#121022] text-[11px] font-mono text-[#9A82FF]">
                          +{mod.units.length - 6} more chapters
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#2C2850] flex items-center justify-between">
                    <span className="text-xs font-mono text-[#9A96B8]">
                      Full Text + Worked Examples + Audio
                    </span>
                    <span className="px-4 py-2 rounded-xl bg-[#6D4AFF] group-hover:bg-[#7E5FFF] text-white font-bold text-xs flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open ePub Book →</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: FULL IN-APP EPUB E-BOOK READER */}
      {viewMode === 'READER' && (
        <div
          className={`${currentTheme.pageBg} ${currentTheme.textPrimary} border ${currentTheme.border} rounded-2xl overflow-hidden shadow-2xl`}
        >
          {/* ePub Reader Controls Header (100% Solid Opaque) */}
          <div className="bg-[#1C1933] border-b border-[#2C2850] p-3.5 flex flex-wrap items-center justify-between gap-3 text-[#F2F0FF]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTocOpen((prev) => !prev)}
                className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <List className="w-4 h-4 text-[#9A82FF]" />
                <span>Table of Contents ({currentModule.units.length} Ch)</span>
              </button>

              <button
                onClick={() => setViewMode('BOOKSHELF')}
                className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold hidden sm:flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 10 Books</span>
              </button>
            </div>

            {/* Reader Typography, Theme & Read-Aloud Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Read Aloud Audio Narrator */}
              <button
                onClick={handleToggleReadAloud}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                  isReadingAloud
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-[#121022] text-[#6EE7B0] border-[#2C2850] hover:border-[#6EE7B0]'
                }`}
              >
                {isReadingAloud ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Chapter Aloud</span>
                  </>
                )}
              </button>

              {/* Theme Switcher: Night / Sepia / Daylight */}
              <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                <button
                  onClick={() => setReaderTheme('NIGHT_DARK')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    readerTheme === 'NIGHT_DARK'
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  <span>Night</span>
                </button>
                <button
                  onClick={() => setReaderTheme('WARM_SEPIA')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    readerTheme === 'WARM_SEPIA'
                      ? 'bg-[#DEC69A] text-[#2C221E]'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  Sepia
                </button>
                <button
                  onClick={() => setReaderTheme('DAYLIGHT_WHITE')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    readerTheme === 'DAYLIGHT_WHITE'
                      ? 'bg-white text-[#1B1830]'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  <span>Daylight</span>
                </button>
              </div>

              {/* Font Family */}
              <div className="hidden md:flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                {(['SERIF', 'SANS', 'MONO'] as ReaderFont[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setReaderFont(f)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      readerFont === f
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8] hover:text-white'
                    }`}
                  >
                    {f === 'SERIF' ? 'Serif' : f === 'SANS' ? 'Sans' : 'Mono'}
                  </button>
                ))}
              </div>

              {/* Font Size A- / A+ */}
              <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                <button
                  onClick={() => setFontSizePx((s) => Math.max(14, s - 1))}
                  className="px-2 py-1 rounded text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  title="Decrease Font Size"
                >
                  A-
                </button>
                <span className="text-[11px] font-mono px-1">{fontSizePx}px</span>
                <button
                  onClick={() => setFontSizePx((s) => Math.min(24, s + 1))}
                  className="px-2 py-1 rounded text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  title="Increase Font Size"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Main ePub Body Grid: Left Collapsible TOC Drawer + Right Book Page */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Table of Contents Sidebar (Always visible on desktop lg:col-span-4 or toggled on mobile) */}
            <div
              className={`${
                tocOpen ? 'block' : 'hidden lg:block'
              } lg:col-span-4 border-b lg:border-b-0 lg:border-r ${currentTheme.border} ${
                currentTheme.cardBg
              } p-4 space-y-3 max-h-[820px] overflow-y-auto`}
            >
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF]">
                  VOLUME {currentModule.moduleNumber} • {currentModule.code}
                </div>
                <h3 className="text-sm font-extrabold leading-snug">
                  {currentBookMeta?.title || currentModule.title}
                </h3>
                <p className={`text-xs ${currentTheme.textSecondary}`}>
                  {currentBookMeta?.authors} ({currentBookMeta?.edition})
                </p>
              </div>

              {/* Chapter Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9A96B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters, formulas, statutes..."
                  className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border ${currentTheme.border} ${currentTheme.pageBg} ${currentTheme.textPrimary} focus:outline-none`}
                />
              </div>

              {/* Chapter List */}
              <div className="space-y-1.5">
                {filteredChapters.map((unit) => {
                  const realIdx = currentModule.units.findIndex((u) => u.unitId === unit.unitId);
                  const isCurrent = realIdx === safeIdx;
                  const isBookmarked = Boolean(bookmarks[unit.unitId]);
                  return (
                    <button
                      key={unit.unitId}
                      onClick={() => handleChangeChapter(realIdx)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-start justify-between gap-2 cursor-pointer ${
                        isCurrent
                          ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-bold shadow-md'
                          : `${currentTheme.pageBg} ${currentTheme.border} ${currentTheme.textPrimary} hover:border-[#6D4AFF]`
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] opacity-85">
                          Chapter {unit.unitNumber}
                        </div>
                        <div className="leading-snug mt-0.5">{unit.title}</div>
                      </div>
                      {isBookmarked && (
                        <BookMarked className="w-3.5 h-3.5 shrink-0 text-amber-400 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right ePub Page Canvas */}
            <div className="lg:col-span-8 p-5 sm:p-8 lg:p-10 space-y-8 max-w-4xl mx-auto w-full">
              {/* Top Chapter Running Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-4 border-b ${currentTheme.border}`}
              >
                <div>
                  <span className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                    {currentModule.code} • CHAPTER {activeUnitSummary.unitNumber} OF{' '}
                    {currentModule.units.length}
                  </span>
                  <div className={`text-xs ${currentTheme.textSecondary}`}>
                    Source Reference: {activeUnitSummary.textbookReference}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setBookmarks((prev) => ({
                        ...prev,
                        [activeUnitSummary.unitId]: !prev[activeUnitSummary.unitId],
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${currentTheme.border} flex items-center gap-1.5 cursor-pointer`}
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#6D4AFF]" />
                    <span>
                      {bookmarks[activeUnitSummary.unitId] ? 'Bookmarked ✓' : 'Bookmark Page'}
                    </span>
                  </button>

                  <button
                    onClick={() =>
                      onOpenLessonInClassroom(currentModule.moduleId, activeUnitSummary.unitId)
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Practice This Chapter in Classroom →</span>
                  </button>
                </div>
              </div>

              {/* Main Chapter Title & Core Learning Outcomes */}
              <div className={`space-y-4 ${fontClass}`} style={{ fontSize: `${fontSizePx}px` }}>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  Chapter {activeUnitSummary.unitNumber}: {activeUnitSummary.title}
                </h1>

                {/* Learning Objectives Box */}
                <div
                  className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.accentBg} space-y-2`}
                >
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#6D4AFF]">
                    CHAPTER LEARNING OBJECTIVES & SYLLABUS PILLARS
                  </div>
                  <ul className="space-y-1.5 text-sm">
                    {activeUnitSummary.coreTopics.map((topic, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1B7F43] shrink-0 mt-0.5" />
                        <span>
                          <strong>
                            {activeUnitSummary.unitNumber}.{i + 1}:
                          </strong>{' '}
                          {topic}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 1: Clear First-Principles Educational Explanation */}
                <div
                  className={`p-6 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 leading-relaxed`}
                >
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#6D4AFF]">
                    SECTION 1 • FIRST-PRINCIPLES EDUCATIONAL EXPLANATION
                  </div>
                  <p>{activeUnitSummary.streetScenarioSummary}</p>
                  <p>{activeUnitSummary.fieldOpsScenarioSummary}</p>
                  <p>{activeUnitSummary.boardroomScenarioSummary}</p>

                  <div
                    className={`p-4 rounded-xl border ${currentTheme.border} ${currentTheme.accentBg} font-mono text-sm space-y-1`}
                  >
                    <div className="font-bold text-[#6D4AFF]">
                      Governing Formula / Statutory Rule:
                    </div>
                    <div>{activeUnitSummary.statutoryOrFormulaAnchor}</div>
                    <div className="text-xs opacity-80">
                      Memory Structure Code: <strong>{activeUnitSummary.acrosticMnemonic}</strong>
                    </div>
                  </div>
                </div>

                {/* Section 2: Comprehensive Multi-Section Textbook Deep-Dive */}
                {fullUnit.textbookBlueprint.map((section, sIdx) => (
                  <div
                    key={sIdx}
                    className={`p-6 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 leading-relaxed`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-current/10">
                      <h2 className="text-lg sm:text-xl font-extrabold">
                        Section {sIdx + 2}: {section.heading}
                      </h2>
                      <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#6D4AFF]/15 text-[#6D4AFF] font-bold">
                        {section.textbookCitation}
                      </span>
                    </div>

                    <p className="leading-relaxed">{section.corePrinciple}</p>

                    {section.keyTableOrComparison && (
                      <div className="overflow-x-auto rounded-xl border border-current/15 my-3">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                          <thead>
                            <tr className={`${currentTheme.tableHeaderBg} border-b border-current/15`}>
                              {section.keyTableOrComparison.headers.map((h, hIdx) => (
                                <th key={hIdx} className="p-3 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-current/10">
                            {section.keyTableOrComparison.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`p-3 align-top ${
                                      cIdx === 0 ? 'font-bold' : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {section.formulaOrStatuteBox && (
                      <div
                        className={`p-4 rounded-xl border ${currentTheme.border} ${currentTheme.accentBg} space-y-1.5`}
                      >
                        <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                          {section.formulaOrStatuteBox.title}
                        </div>
                        <div className="font-mono font-bold text-sm sm:text-base">
                          {section.formulaOrStatuteBox.expression}
                        </div>
                        <p className="text-xs sm:text-sm opacity-90">
                          {section.formulaOrStatuteBox.interpretation}
                        </p>
                      </div>
                    )}

                    {section.workedCalculationExample && (
                      <div
                        className={`p-5 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} space-y-3`}
                      >
                        <div className="text-xs font-mono font-bold uppercase text-[#1B7F43]">
                          STEP-BY-STEP WORKED EXAMPLE: {section.workedCalculationExample.title}
                        </div>
                        <p className="text-xs sm:text-sm font-medium">
                          <strong>Problem Statement:</strong>{' '}
                          {section.workedCalculationExample.scenario}
                        </p>
                        <div className="space-y-1.5 font-mono text-xs sm:text-sm">
                          {section.workedCalculationExample.steps.map((st, idx) => (
                            <div
                              key={idx}
                              className={`p-2.5 rounded-lg border ${currentTheme.border} ${currentTheme.cardBg}`}
                            >
                              {st}
                            </div>
                          ))}
                        </div>
                        <div className="p-3 rounded-xl bg-[#1B7F43]/15 border border-[#1B7F43]/40 text-xs sm:text-sm font-bold">
                          Final Conclusion: {section.workedCalculationExample.finalConclusion}
                        </div>
                      </div>
                    )}

                    <div
                      className={`p-3.5 rounded-xl border ${currentTheme.border} ${currentTheme.accentBg} text-xs sm:text-sm`}
                    >
                      <strong>Assessment & Exam Rubric Guide:</strong> {section.examMarkRubricTip}
                    </div>
                  </div>
                ))}

                {/* Section: Applicable South African Statutes for This Module */}
                {moduleStatutes.length > 0 && (
                  <div
                    className={`p-6 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4`}
                  >
                    <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                      SOUTH AFRICAN STATUTORY & GOVERNANCE REFERENCE FOR {currentModule.code}
                    </div>
                    {moduleStatutes.map((stat) => (
                      <div
                        key={stat.id}
                        className={`p-4 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} space-y-2`}
                      >
                        <div className="font-bold text-base">{stat.fullCitation}</div>
                        <p className="text-xs sm:text-sm opacity-90">{stat.corePurpose}</p>
                        <div className="space-y-1.5 pt-1">
                          {stat.keyExamSections.map((sec, idx) => (
                            <div key={idx} className="text-xs sm:text-sm">
                              • <strong>{sec.section}:</strong> {sec.rule}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom ePub Page Turn Footer */}
              <div
                className={`pt-6 border-t ${currentTheme.border} flex flex-wrap items-center justify-between gap-3`}
              >
                <button
                  disabled={safeIdx <= 0}
                  onClick={() => handleChangeChapter(Math.max(0, safeIdx - 1))}
                  className={`px-4 py-2.5 rounded-xl border ${currentTheme.border} font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>
                    Previous Chapter (
                    {safeIdx > 0 ? currentModule.units[safeIdx - 1].unitNumber : 'Start'})
                  </span>
                </button>

                <span className="text-xs font-mono">
                  Page {safeIdx + 1} of {currentModule.units.length} in {currentModule.code}
                </span>

                <button
                  disabled={safeIdx >= currentModule.units.length - 1}
                  onClick={() =>
                    handleChangeChapter(Math.min(currentModule.units.length - 1, safeIdx + 1))
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <span>
                    Next Chapter (
                    {safeIdx < currentModule.units.length - 1
                      ? currentModule.units[safeIdx + 1].unitNumber
                      : 'End'}
                    )
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SA STATUTORY COMPENDIUM */}
      {viewMode === 'STATUTES' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5">
            <div className="text-xs font-mono font-bold uppercase text-[#6EE7B0]">
              SOUTH AFRICAN STATUTORY & CORPORATE GOVERNANCE COMPENDIUM
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">
              All 15 Prescribed South African Acts & King IV Principles
            </h2>
          </div>

          <div className="space-y-4">
            {SA_STATUTORY_CANON.map((statute) => (
              <div
                key={statute.id}
                className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-white">{statute.fullCitation}</h3>
                  <span className="px-2.5 py-1 rounded-lg bg-[#121022] border border-[#2C2850] text-xs font-mono text-[#9A82FF]">
                    Modules: {statute.moduleIds.join(', ')}
                  </span>
                </div>
                <p className="text-xs text-[#F2F0FF]">{statute.corePurpose}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {statute.keyExamSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1.5"
                    >
                      <div className="text-xs font-bold text-[#9A82FF]">{sec.section}</div>
                      <p className="text-xs text-[#F2F0FF] leading-relaxed">{sec.rule}</p>
                      <p className="text-[11px] text-[#6EE7B0] pt-1">
                        <strong>Practical Effect:</strong> {sec.realWorldImpact}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
