import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Search,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Home,
  Play,
  Layers,
  X,
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from './data/expanded220Curriculum';
import { getFullCurriculumUnit } from './data/deepUnitEngine';
import { COMPLETE_19_LIBRARY_BOOKS_VAULT } from './data/complete19BooksVault';
import {
  UnitConsolidationProgress,
  ConsolidationCheckpointId,
  HypercorrectionEntry,
} from './types/curriculum';
import { MemoryPalaceCanvas } from './components/MemoryPalaceCanvas';
import { DualHostAudioPlayer, FeynmanVoiceExaminer } from './components/DualHostAudioAndFeynman';
import { InteractiveSimulators } from './components/InteractiveSimulators';
import { CheckpointExamAndRedVault } from './components/CheckpointExamAndRedVault';
import { EpubTextbookReader } from './components/EpubTextbookReader';
import { RetentionReviewCenter } from './components/RetentionReviewCenter';
import { BookOpeningSplash } from './components/BookOpeningSplash';

const STORAGE_KEY_PROGRESS = 'nqf5_hcbm_consolidation_progress_v3';
const STORAGE_KEY_RED_VAULT = 'nqf5_hcbm_red_vault_v3';

type MainSectionId = 'HOME' | 'CLASSROOM' | 'EPUB_TEXTBOOKS' | 'RETENTION_24H';

type ClassTabId =
  | 'TAB_1_THE_CLASS'
  | 'TAB_2_MEMORY_PALACE'
  | 'TAB_3_PRACTICE_LAB'
  | 'TAB_4_EXPLAIN_IT'
  | 'TAB_5_24H_TEST';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [mainSection, setMainSection] = useState<MainSectionId>('HOME');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('M01_U01_A');
  const [selectedEpubBookId, setSelectedEpubBookId] = useState<string | undefined>(undefined);
  const [selectedEpubChapIdx, setSelectedEpubChapIdx] = useState<number | undefined>(undefined);

  const [expandedHomeModuleId, setExpandedHomeModuleId] = useState<string>('');
  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>('TAB_1_THE_CLASS');
  const [homeSearchQuery, setHomeSearchQuery] = useState<string>('');

  const [progressMap, setProgressMap] = useState<Record<string, UnitConsolidationProgress>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [redVault, setRedVault] = useState<HypercorrectionEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_RED_VAULT);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressMap));
  }, [progressMap]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_RED_VAULT, JSON.stringify(redVault));
  }, [redVault]);

  const effectiveNow = Date.now();
  const visibleModules = EXPANDED_228_NQF5_CATALOGUE;

  const activeModule =
    visibleModules.find((m) => m.moduleId === selectedModuleId) || visibleModules[0];

  const activeUnitSummary =
    activeModule.units.find((u) => u.unitId === selectedUnitId) || activeModule.units[0];

  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const totalUnitsCount = visibleModules.reduce((acc, m) => acc + m.units.length, 0);
  const retained24hCount = Object.values(progressMap).filter((p) =>
    ['CP2_SLEEP_24H', 'CP3_RECONSOLIDATED_72H', 'CP4_WEEKLY_7D', 'CP5_MASTERY_30D'].includes(
      p.checkpoint
    )
  ).length;

  const activeUnitProgress = progressMap[fullUnit.id];

  const handleSelectUnit = (moduleId: string, unitId: string) => {
    setSelectedModuleId(moduleId);
    setSelectedUnitId(unitId);
    setActiveClassTab('TAB_1_THE_CLASS');
    setMainSection('CLASSROOM');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEpub = (moduleId: string, bookId?: string, chapIdx?: number) => {
    setSelectedModuleId(moduleId);
    setSelectedEpubBookId(bookId);
    setSelectedEpubChapIdx(chapIdx);
    setMainSection('EPUB_TEXTBOOKS');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectLocus = (locusId: string) => {
    const existing = progressMap[fullUnit.id] || {
      unitId: fullUnit.id,
      checkpoint: 'UNSTARTED',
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
      checkpoint: 'UNSTARTED',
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

  const handleRecordUnitCheckpoint = (
    targetUnitId: string,
    nextCheckpoint: ConsolidationCheckpointId,
    score: number,
    newRedVaultItem?: HypercorrectionEntry
  ) => {
    const existing = progressMap[targetUnitId] || {
      unitId: targetUnitId,
      checkpoint: 'UNSTARTED',
      palaceWalkedLociIds: [],
    };
    const updated: UnitConsolidationProgress = {
      ...existing,
      checkpoint: nextCheckpoint,
      cp2Sleep24hAt: effectiveNow,
      cp2Score: score,
    };
    setProgressMap((prev) => ({ ...prev, [targetUnitId]: updated }));
    if (newRedVaultItem) {
      setRedVault((prev) => [newRedVaultItem, ...prev]);
    }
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
    { id: 'TAB_1_THE_CLASS', label: '1. Lesson' },
    { id: 'TAB_2_MEMORY_PALACE', label: '2. Concept Map' },
    { id: 'TAB_3_PRACTICE_LAB', label: '3. Calculator' },
    { id: 'TAB_4_EXPLAIN_IT', label: '4. Explain It' },
    { id: 'TAB_5_24H_TEST', label: '5. 24h Test' },
  ];

  const homeMatches = homeSearchQuery.trim()
    ? visibleModules.flatMap((m) =>
        m.units
          .filter((u) =>
            `${u.unitNumber} ${u.title} ${u.statutoryOrFormulaAnchor}`
              .toLowerCase()
              .includes(homeSearchQuery.toLowerCase())
          )
          .map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code }))
      )
    : [];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#121022] text-[#F2F0FF] font-sans">
      {showSplash && <BookOpeningSplash onComplete={() => setShowSplash(false)} />}
      {/* RADICALLY MINIMALIST TOP HEADER BAR (Only Brand + 4 Tabs + Progress Score) */}
      <header className="sticky top-0 z-40 bg-[#121022] border-b border-[#2C2850]">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <div
            onClick={() => setMainSection('HOME')}
            className="flex items-center gap-2 cursor-pointer shrink-0"
          >
            <img
              src="/icon.svg"
              alt="LOCUS"
              className="w-8 h-8 rounded-xl border border-[#6D4AFF]/50 bg-[#1C1933] shrink-0"
            />
            <span className="hidden sm:inline text-base font-extrabold tracking-tight text-white">
              LOCUS
            </span>
          </div>

          {/* 4 Minimalist Navigation Tabs */}
          <nav className="flex items-center bg-[#1C1933] border border-[#2C2850] rounded-xl p-1 gap-1">
            <button
              onClick={() => setMainSection('HOME')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                mainSection === 'HOME'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setMainSection('CLASSROOM')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                mainSection === 'CLASSROOM'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Class</span>
            </button>

            <button
              onClick={() => setMainSection('EPUB_TEXTBOOKS')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                mainSection === 'EPUB_TEXTBOOKS'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>ePub</span>
            </button>

            <button
              onClick={() => setMainSection('RETENTION_24H')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                mainSection === 'RETENTION_24H'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>24h</span>
            </button>
          </nav>

          <button
            onClick={() => setMainSection('RETENTION_24H')}
            className="px-2 py-1.5 rounded-xl bg-[#1C1933] border border-[#2C2850] text-[11px] font-mono font-bold text-[#6EE7B0] cursor-pointer shrink-0"
          >
            {retained24hCount}/{totalUnitsCount}
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-4xl w-full mx-auto px-4 py-5 flex-1">
        {/* =====================================================================
            1. MINIMALIST HOME SCREEN (Like Trig's `start.html` — Zero Clutter!)
           ===================================================================== */}
        {mainSection === 'HOME' && (
          <div className="space-y-5">
            {/* Hero Continue Card */}
            <div className="p-6 rounded-3xl bg-[#6D4AFF] text-white space-y-4 shadow-xl">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold uppercase text-white/80">
                  {activeModule.code} • LESSON {fullUnit.unitNumber}
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {fullUnit.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setMainSection('CLASSROOM')}
                  className="px-5 py-3 rounded-2xl bg-white text-[#121022] font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Continue Lesson</span>
                </button>

                <button
                  onClick={() => handleOpenEpub(activeModule.moduleId)}
                  className="px-4 py-3 rounded-2xl bg-[#121022]/35 hover:bg-[#121022]/55 border border-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open ePub Reader (19 Books)</span>
                </button>

                <button
                  onClick={() => setMainSection('RETENTION_24H')}
                  className="px-4 py-3 rounded-2xl bg-[#121022]/35 hover:bg-[#121022]/55 border border-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  <span>24h Review ({retained24hCount}/{totalUnitsCount})</span>
                </button>
              </div>
            </div>

            {/* Clean Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#9A96B8] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={homeSearchQuery}
                onChange={(e) => setHomeSearchQuery(e.target.value)}
                placeholder="Search lessons, formulas, or statutes..."
                className="w-full bg-[#1C1933] border border-[#2C2850] rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-[#9A96B8] focus:outline-none focus:border-[#9A82FF]"
              />
            </div>

            {homeSearchQuery.trim() !== '' ? (
              <div className="space-y-2">
                {homeMatches.slice(0, 15).map((item) => (
                  <button
                    key={item.unitId}
                    onClick={() => handleSelectUnit(item.moduleId, item.unitId)}
                    className="w-full text-left p-4 rounded-2xl bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-[#9A82FF]">
                        {item.moduleCode} • Lesson {item.unitNumber}
                      </div>
                      <div className="text-sm font-bold text-white truncate">{item.title}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9A96B8] shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              /* Minimalist 10-Module List (Tap a module to expand its lessons or open its ePub) */
              <div className="space-y-2.5">
                {visibleModules.map((mod) => {
                  const isExpanded = expandedHomeModuleId === mod.moduleId;
                  const modBooks = COMPLETE_19_LIBRARY_BOOKS_VAULT.filter(
                    (b) =>
                      b.primaryModuleId === mod.moduleId ||
                      b.relatedModuleIds.includes(mod.moduleId)
                  );
                  return (
                    <div
                      key={mod.moduleId}
                      className="rounded-2xl bg-[#1C1933] border border-[#2C2850] overflow-hidden"
                    >
                      <div
                        onClick={() =>
                          setExpandedHomeModuleId(isExpanded ? '' : mod.moduleId)
                        }
                        className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#221E3D] transition"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#121022] border border-[#2C2850] text-[#9A82FF] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                            {mod.moduleNumber}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-extrabold text-white truncate">
                              {mod.title}
                            </div>
                            <div className="text-xs text-[#9A96B8]">
                              {mod.units.length} Lessons • {modBooks.length} ePub Books
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEpub(mod.moduleId, modBooks[0]?.bookId, 1);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#121022] hover:bg-[#6D4AFF] border border-[#2C2850] text-xs font-bold text-white cursor-pointer"
                          >
                            ePub
                          </button>
                          <ChevronDown
                            className={`w-4 h-4 text-[#9A96B8] transition-transform ${
                              isExpanded ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-3 pt-2 border-t border-[#2C2850] bg-[#121022] space-y-1.5">
                          {mod.units.map((u) => (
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
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            2. EMBEDDED EPUB READER ('EPUB_TEXTBOOKS')
           ===================================================================== */}
        {mainSection === 'EPUB_TEXTBOOKS' && (
          <EpubTextbookReader
            initialModuleId={selectedModuleId}
            initialBookId={selectedEpubBookId}
            initialChapterIdx={selectedEpubChapIdx}
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            3. 24-HOUR REVIEW ('RETENTION_24H')
           ===================================================================== */}
        {mainSection === 'RETENTION_24H' && (
          <RetentionReviewCenter
            progressMap={progressMap}
            effectiveNowMs={effectiveNow}
            redVault={redVault}
            onRecordReviewPass={handleRecordUnitCheckpoint}
            onResolveRedVaultEntry={(id) =>
              setRedVault((prev) => prev.filter((item) => item.id !== id))
            }
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            4. MINIMALIST LESSON CLASSROOM ('CLASSROOM')
           ===================================================================== */}
        {mainSection === 'CLASSROOM' && (
          <div className="space-y-4">
            {/* Compact Top Lesson Switcher Bar */}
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
                    className="bg-[#121022] border border-[#6D4AFF] rounded-xl px-3 py-1.5 text-xs font-bold text-[#6EE7B0] max-w-[260px] truncate"
                  >
                    {activeModule.units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitNumber}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEpub(activeModule.moduleId)}
                    className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] text-xs font-bold text-[#9A82FF] cursor-pointer"
                  >
                    Read ePub
                  </button>
                  <button
                    onClick={() => handleStepUnit('PREV')}
                    className="p-1.5 rounded-xl bg-[#121022] border border-[#2C2850] text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleStepUnit('NEXT')}
                    className="p-1.5 rounded-xl bg-[#6D4AFF] text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h1 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                Lesson {fullUnit.unitNumber}: {fullUnit.title}
              </h1>

              {/* 5 Minimalist Lesson Tabs */}
              <div className="grid grid-cols-5 gap-1.5">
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

            {activeClassTab === 'TAB_5_24H_TEST' && (
              <CheckpointExamAndRedVault
                unit={fullUnit}
                progress={activeUnitProgress}
                effectiveNowMs={effectiveNow}
                redVaultEntries={redVault}
                onPassCheckpointGate={(nextCp, score, item) =>
                  handleRecordUnitCheckpoint(fullUnit.id, nextCp, score, item)
                }
                onResolveRedVaultEntry={(id) =>
                  setRedVault((prev) => prev.filter((item) => item.id !== id))
                }
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
