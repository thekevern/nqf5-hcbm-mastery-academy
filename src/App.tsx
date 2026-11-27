import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Brain,
  Clock,
  CheckCircle2,
  QrCode,
  Calculator,
  Scale,
  Search,
  GraduationCap,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Mic,
  MapPin,
  Settings,
  SlidersHorizontal,
  Store,
  Wrench,
  Building2,
  Circle,
  Lock,
  Flame,
  Smartphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SA_INSTITUTIONS } from './data/institutions';
import {
  COMPLETE_NQF5_74_UNIT_CATALOGUE,
  MasterModuleCatalogueItem,
  SyllabusUnitSummary,
} from './data/curriculumCatalog';
import { getFullCurriculumUnit } from './data/deepUnitEngine';
import { SA_STATUTORY_CANON, PRESCRIBED_TEXTBOOK_CATALOGUE } from './data/statutesAndTextbooks';
import {
  InstitutionId,
  TimeTravelMode,
  UnitConsolidationProgress,
  SleepQualityTier,
  ConfidenceBet,
  ConsolidationCheckpointId,
  HypercorrectionEntry,
} from './types/curriculum';
import {
  getEffectiveNow,
  evaluateCheckpointAvailability,
  EBBINGHAUS_MURRE_DROS_BENCHMARKS,
} from './engine/fsrs5';
import { encodeStateToUrlHash, decodeStateFromUrlHash } from './engine/cloudSync';
import { MemoryPalaceCanvas } from './components/MemoryPalaceCanvas';
import { DualHostAudioPlayer, FeynmanVoiceExaminer } from './components/DualHostAudioAndFeynman';
import { InteractiveSimulators } from './components/InteractiveSimulators';
import { CheckpointExamAndRedVault } from './components/CheckpointExamAndRedVault';
import { WakefulRestOverlay } from './components/WakefulRestOverlay';

const STORAGE_KEY_PROGRESS = 'nqf5_hcbm_consolidation_progress_v2';
const STORAGE_KEY_INSTITUTION = 'nqf5_hcbm_institution_v2';
const STORAGE_KEY_RED_VAULT = 'nqf5_hcbm_red_vault_v2';

type ClassTabId =
  | 'TAB_1_THE_CLASS'
  | 'TAB_2_MEMORY_PALACE'
  | 'TAB_3_PRACTICE_LAB'
  | 'TAB_4_EXPLAIN_IT'
  | 'TAB_5_24H_TEST';

export default function App() {
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionId>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_INSTITUTION) as InstitutionId | null;
    return saved || 'UNIVERSAL';
  });

  const [timeTravelMode, setTimeTravelMode] = useState<TimeTravelMode>('REAL_TIME');
  const [sleepQuality, setSleepQuality] = useState<SleepQualityTier>('FULL_SWS_7H_PLUS');
  const [mainSection, setMainSection] = useState<'CLASSROOM' | 'REFERENCE_VAULT' | 'RETENTION_24H'>(
    'CLASSROOM'
  );

  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('M01_U01');
  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>('TAB_1_THE_CLASS');

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [showToolsPopover, setShowToolsPopover] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [wakefulRestSeconds, setWakefulRestSeconds] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Warm-up Dilemma State inside The Class
  const [showWarmupDilemma, setShowWarmupDilemma] = useState<boolean>(false);
  const [pretestConfidence, setPretestConfidence] = useState<ConfidenceBet>(100);
  const [selectedPretestOptId, setSelectedPretestOptId] = useState<string | null>(null);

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

  // Check URL hash for beamed PC <-> iPhone progress sync on boot
  useEffect(() => {
    if (window.location.hash.startsWith('#sync=')) {
      const decoded = decodeStateFromUrlHash(window.location.hash, progressMap);
      if (decoded) {
        setProgressMap(decoded.mergedProgress);
        if (decoded.selectedInstitution) {
          setSelectedInstitution(decoded.selectedInstitution);
        }
        setSyncNotice('Progress synced from QR scan ✓');
        window.history.replaceState(null, '', window.location.pathname);
        setTimeout(() => setSyncNotice(null), 4000);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_INSTITUTION, selectedInstitution);
  }, [selectedInstitution]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressMap));
  }, [progressMap]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_RED_VAULT, JSON.stringify(redVault));
  }, [redVault]);

  useEffect(() => {
    if (wakefulRestSeconds === null || wakefulRestSeconds <= 0) return;
    const timer = setInterval(() => {
      setWakefulRestSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [wakefulRestSeconds]);

  const currentInstitution =
    SA_INSTITUTIONS.find((inst) => inst.id === selectedInstitution) || SA_INSTITUTIONS[0];

  const effectiveNow = getEffectiveNow(timeTravelMode);

  const visibleModules = COMPLETE_NQF5_74_UNIT_CATALOGUE.filter((m) =>
    currentInstitution.activeModuleIds.includes(m.moduleId)
  );

  const activeModule: MasterModuleCatalogueItem =
    visibleModules.find((m) => m.moduleId === selectedModuleId) || visibleModules[0];

  const activeUnitSummary: SyllabusUnitSummary =
    activeModule.units.find((u) => u.unitId === selectedUnitId) || activeModule.units[0];

  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const totalUnitsCount = COMPLETE_NQF5_74_UNIT_CATALOGUE.reduce(
    (acc, m) => acc + m.units.length,
    0
  );
  const learnedTodayCount = Object.values(progressMap).filter(
    (p) => p.checkpoint !== 'UNSTARTED'
  ).length;
  const retained24hCount = Object.values(progressMap).filter((p) =>
    ['CP2_SLEEP_24H', 'CP3_RECONSOLIDATED_72H', 'CP4_WEEKLY_7D', 'CP5_MASTERY_30D'].includes(
      p.checkpoint
    )
  ).length;

  const activeUnitProgress = progressMap[fullUnit.id];
  const checkpointStatus = evaluateCheckpointAvailability(activeUnitProgress, effectiveNow);

  const handleSelectUnit = (moduleId: string, unitId: string) => {
    setSelectedModuleId(moduleId);
    setSelectedUnitId(unitId);
    setSelectedPretestOptId(null);
    setShowWarmupDilemma(false);
    setActiveClassTab('TAB_1_THE_CLASS');
    setMainSection('CLASSROOM');
    setMobileSidebarOpen(false);
  };

  const handleAnswerPretest = (optId: string, isCorrect: boolean) => {
    setSelectedPretestOptId(optId);
    const existing = progressMap[fullUnit.id] || {
      unitId: fullUnit.id,
      checkpoint: 'UNSTARTED',
      palaceWalkedLociIds: [],
    };
    const isHighConfError = !isCorrect && (pretestConfidence === 100 || pretestConfidence === 66);

    setProgressMap((prev) => ({
      ...prev,
      [fullUnit.id]: {
        ...existing,
        pretestCompletedAt: effectiveNow,
        pretestConfidence,
        pretestWasHighConfidenceError: isHighConfError,
      },
    }));

    if (isHighConfError) {
      const correctOpt = fullUnit.pretestDilemma.options.find((o) => o.isCorrect);
      const wrongOpt = fullUnit.pretestDilemma.options.find((o) => o.id === optId);
      setRedVault((prev) => [
        {
          id: `RV_PRE_${fullUnit.id}_${Date.now()}`,
          unitId: fullUnit.id,
          moduleId: fullUnit.moduleId,
          questionPrompt: fullUnit.pretestDilemma.question,
          userWrongAnswer: wrongOpt?.label || 'Incorrect Choice',
          correctAnswer: correctOpt?.label || fullUnit.memoryPalace.acrosticMasterMnemonic,
          confidenceBet: pretestConfidence,
          explanation: correctOpt?.immediateFeedback || '',
          locusReferenceId: fullUnit.memoryPalace.loci[0]?.id || '',
          createdAt: effectiveNow,
        },
        ...prev,
      ]);
    }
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
        feynmanPassedAt: effectiveNow,
        feynmanLastTranscript: transcript,
        feynmanClarityScore: score,
      },
    }));
  };

  const handlePassCheckpointGate = (
    nextCheckpoint: ConsolidationCheckpointId,
    score: number,
    newRedVaultItem?: HypercorrectionEntry
  ) => {
    if (newRedVaultItem) {
      setRedVault((prev) => [newRedVaultItem, ...prev]);
    }
    const existing = progressMap[fullUnit.id] || {
      unitId: fullUnit.id,
      checkpoint: 'UNSTARTED',
      palaceWalkedLociIds: [],
    };

    const updated: UnitConsolidationProgress = {
      ...existing,
      checkpoint: nextCheckpoint,
    };

    if (nextCheckpoint === 'CP0_ENCODED') {
      updated.encodedAt = effectiveNow;
    } else if (nextCheckpoint === 'CP1_SYNAPTIC_20M') {
      updated.synaptic20mLockedAt = effectiveNow;
    } else if (nextCheckpoint === 'CP2_SLEEP_24H') {
      updated.sleep24hConsolidatedAt = effectiveNow;
      updated.sleepQualityLogged = sleepQuality;
      updated.coldRecall24hScore = score;
    } else if (nextCheckpoint === 'CP3_RECONSOLIDATED_72H') {
      updated.reconsolidated72hAt = effectiveNow;
    } else if (nextCheckpoint === 'CP4_WEEKLY_7D') {
      updated.weekly7dVerifiedAt = effectiveNow;
    } else if (nextCheckpoint === 'CP5_MASTERY_30D') {
      updated.mastery30dSealedAt = effectiveNow;
    }

    setProgressMap((prev) => ({
      ...prev,
      [fullUnit.id]: updated,
    }));
  };

  const CLASS_TABS: { id: ClassTabId; num: string; label: string; badge?: string }[] = [
    { id: 'TAB_1_THE_CLASS', num: '1', label: 'The Class' },
    {
      id: 'TAB_2_MEMORY_PALACE',
      num: '2',
      label: 'Memory Palace',
      badge: `${activeUnitProgress?.palaceWalkedLociIds.length || 0}/${fullUnit.memoryPalace.loci.length}`,
    },
    { id: 'TAB_3_PRACTICE_LAB', num: '3', label: 'Calculator Lab' },
    {
      id: 'TAB_4_EXPLAIN_IT',
      num: '4',
      label: 'Explain It',
      badge: activeUnitProgress?.feynmanPassedAt ? '✓' : undefined,
    },
    {
      id: 'TAB_5_24H_TEST',
      num: '5',
      label: '24h Retention Check',
      badge: `${checkpointStatus.provenStorageStrengthPercent}%`,
    },
  ];

  const currentTabIdx = CLASS_TABS.findIndex((t) => t.id === activeClassTab);

  // Build dynamic sync URL for iPhone QR
  const baseAppUrl = window.location.origin + window.location.pathname;
  const syncHash = encodeStateToUrlHash({
    version: 2,
    updatedAt: Date.now(),
    selectedInstitution,
    progressMap,
    redVault,
  });
  const syncableAppUrl = syncHash ? `${baseAppUrl}#sync=${syncHash}` : baseAppUrl;

  return (
    <div className="min-h-screen max-w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col">
      {/* Full-Screen Pitch-Black Eyes-Closed Wakeful Rest Overlay */}
      <WakefulRestOverlay
        secondsRemaining={wakefulRestSeconds}
        onClose={() => setWakefulRestSeconds(null)}
      />

      {/* MINIMALIST RESPONSIVE HEADER (Zero clipping on iPhone 390px, iPad 820px, or PC 1440px) */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur border-b border-slate-800/80 px-3 sm:px-4 py-2">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Brand & Course Progress */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 shrink-0"
              aria-label="Toggle Class List"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/icon.svg"
                alt="LOCUS Icon"
                className="w-8 h-8 rounded-lg shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold tracking-wider text-amber-400">LOCUS</span>
                  <span className="hidden xl:inline text-xs font-semibold text-slate-300 truncate">
                    NQF 5 Business Management
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                  <span className="hidden sm:inline truncate">
                    {currentInstitution.name.split('(')[0].trim()} •
                  </span>
                  <span className="text-emerald-400 font-medium shrink-0">
                    {retained24hCount}/{totalUnitsCount} Retained
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Clean 3-Pill Primary Navigation (Desktop & Tablet >= 640px) */}
          <nav className="hidden sm:flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 shrink-0">
            {(
              [
                { id: 'CLASSROOM', label: 'Classroom' },
                { id: 'REFERENCE_VAULT', label: 'Textbooks & Law' },
                {
                  id: 'RETENTION_24H',
                  label: `24h Review${redVault.length > 0 ? ` (${redVault.length})` : ''}`,
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setMainSection(item.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  mainSection === item.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Sync / QR + Tools Popover */}
          <div className="flex items-center gap-1.5 relative shrink-0">
            {syncNotice && (
              <span className="hidden md:inline text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                {syncNotice}
              </span>
            )}

            {timeTravelMode !== 'REAL_TIME' && (
              <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {timeTravelMode.replace('PLUS_', '+')}
              </span>
            )}

            <button
              onClick={() => setShowQrModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition cursor-pointer"
              title="Sync Progress & Open on iPhone"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden md:inline">iPhone Sync</span>
            </button>

            <button
              onClick={() => setShowToolsPopover((v) => !v)}
              className={`p-2 rounded-lg border transition cursor-pointer ${
                showToolsPopover
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
              title="Study Tools, Institution Filter & 24h Clock Simulator"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Minimalist Tools Popover */}
            {showToolsPopover && (
              <div className="absolute right-0 top-11 w-72 sm:w-80 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-4 space-y-4 z-50">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-white">Study Tools & Settings</span>
                  <button
                    onClick={() => setShowToolsPopover(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 block">
                    Institution Syllabus Filter
                  </label>
                  <select
                    value={selectedInstitution}
                    onChange={(e) => setSelectedInstitution(e.target.value as InstitutionId)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    {SA_INSTITUTIONS.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name} ({inst.saqaId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 block">
                    24h Retention Clock Simulator
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'REAL_TIME', label: 'Real Time' },
                        { id: 'PLUS_20M', label: '+20m' },
                        { id: 'PLUS_24H', label: '+24h Sleep' },
                        { id: 'PLUS_72H', label: '+72h' },
                        { id: 'PLUS_7D', label: '+7 Days' },
                        { id: 'PLUS_30D', label: '+30 Days' },
                      ] as { id: TimeTravelMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setTimeTravelMode(m.id)}
                        className={`py-1 px-2 text-[11px] font-mono rounded-lg border cursor-pointer ${
                          timeTravelMode === m.id
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setShowToolsPopover(false);
                      setWakefulRestSeconds(360);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Brain className="w-4 h-4" />
                    <span>Start 6-Minute Eyes-Closed Memory Rest</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile (<640px) Full-Width 3-Pill Switcher (Zero overflow on iPhone 390px!) */}
        <nav className="flex sm:hidden items-center bg-slate-900 p-1 rounded-xl border border-slate-800 mt-2">
          {(
            [
              { id: 'CLASSROOM', label: 'Classroom' },
              { id: 'REFERENCE_VAULT', label: 'Textbooks & Law' },
              {
                id: 'RETENTION_24H',
                label: `24h Review${redVault.length > 0 ? ` (${redVault.length})` : ''}`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setMainSection(item.id)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold text-center transition cursor-pointer ${
                mainSection === item.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* BODY: Permanent Left Class Sidebar + Focused Main Stage */}
      <div className="flex-1 flex overflow-hidden">
        {/* PERMANENT LEFT CLASS SIDEBAR (280px) */}
        <aside
          className={`${
            mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-40 flex' : 'hidden lg:flex'
          } w-72 bg-slate-900/70 border-r border-slate-800/80 flex-col shrink-0`}
        >
          {/* Module Selector Dropdown at Top of Sidebar */}
          <div className="p-3.5 border-b border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Select Module (1–10)
              </span>
              {mobileSidebarOpen && (
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="lg:hidden text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <select
              value={activeModule.moduleId}
              onChange={(e) => {
                const mod = visibleModules.find((m) => m.moduleId === e.target.value);
                if (mod) {
                  handleSelectUnit(mod.moduleId, mod.units[0].unitId);
                }
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {visibleModules.map((mod) => (
                <option key={mod.moduleId} value={mod.moduleId}>
                  M{String(mod.moduleNumber).padStart(2, '0')}: {mod.title}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-400 flex items-center justify-between px-1">
              <span>{activeModule.units.length} Classes in Module</span>
              <span>{activeModule.credits} Credits</span>
            </div>
          </div>

          {/* Clean List of Classes (Units) in Active Module */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
            {activeModule.units.map((u) => {
              const isSelected = u.unitId === activeUnitSummary.unitId && mainSection === 'CLASSROOM';
              const uProg = progressMap[u.unitId];
              const isRetained24h =
                uProg &&
                ['CP2_SLEEP_24H', 'CP3_RECONSOLIDATED_72H', 'CP4_WEEKLY_7D', 'CP5_MASTERY_30D'].includes(
                  uProg.checkpoint
                );
              const isEncodedToday = uProg && uProg.checkpoint !== 'UNSTARTED' && !isRetained24h;

              return (
                <button
                  key={u.unitId}
                  onClick={() => handleSelectUnit(activeModule.moduleId, u.unitId)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isRetained24h ? (
                      <CheckCircle2
                        className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-emerald-400'}`}
                      />
                    ) : isEncodedToday ? (
                      <Clock
                        className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-amber-400'}`}
                      />
                    ) : (
                      <Circle
                        className={`w-4 h-4 ${isSelected ? 'text-slate-950/60' : 'text-slate-600'}`}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[11px] font-mono ${
                        isSelected ? 'text-slate-900 font-bold' : 'text-amber-400'
                      }`}
                    >
                      Class {u.unitNumber}
                    </div>
                    <div className="text-xs leading-snug line-clamp-2 mt-0.5">{u.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sidebar Legend */}
          <div className="p-3 border-t border-slate-800/80 bg-slate-950/50 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Circle className="w-3 h-3 text-slate-600" /> To Do
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-400" /> 24h Lock
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Retained
            </span>
          </div>
        </aside>

        {/* MAIN STAGE VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-5xl mx-auto space-y-5">
            {mainSection === 'CLASSROOM' && (
              <>
                {/* GLANCEABLE CLASS HEADER (Know what's going on in 0.5 seconds) */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono text-amber-400">
                        Module {activeModule.moduleNumber}: {activeModule.title} • Class{' '}
                        {fullUnit.unitNumber} ({fullUnit.prescribedTextbookChapters.join(', ')})
                      </div>
                      <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
                        {fullUnit.title}
                      </h1>
                    </div>

                    {/* Clear Status Pill */}
                    <div
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 shrink-0 ${
                        checkpointStatus.provenStorageStrengthPercent >= 74
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : checkpointStatus.provenStorageStrengthPercent > 0
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {checkpointStatus.provenStorageStrengthPercent >= 74 ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>24h Retained ({checkpointStatus.provenStorageStrengthPercent}%)</span>
                        </>
                      ) : checkpointStatus.provenStorageStrengthPercent > 0 ? (
                        <>
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>Learned Today • Awaiting 24h Sleep Check</span>
                        </>
                      ) : (
                        <span>Not Yet Verified</span>
                      )}
                    </div>
                  </div>

                  {/* Clean 5-Tab Class Navigation Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
                    {CLASS_TABS.map((tab) => {
                      const isActive = activeClassTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveClassTab(tab.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 shadow'
                              : 'bg-slate-950/70 text-slate-300 hover:text-white border border-slate-800'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-mono flex items-center justify-center ${
                              isActive ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {tab.num}
                          </span>
                          <span>{tab.label}</span>
                          {tab.badge && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-mono rounded ${
                                isActive
                                  ? 'bg-slate-950/20 text-slate-950 font-extrabold'
                                  : 'bg-slate-800 text-emerald-400'
                              }`}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TAB 1: THE CLASS (Complete Lesson, Audio Teacher, 3 Real-World Stories, Full Textbook Breakdown) */}
                {activeClassTab === 'TAB_1_THE_CLASS' && (
                  <div className="space-y-5">
                    {/* 1. Understand First: The 3 Real-World Stories (Street -> Field Ops -> Boardroom) */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-base font-bold text-white">
                            Part 1: Understand the Concept First (3 Real-World Scenarios)
                          </h2>
                          <p className="text-xs text-slate-400">
                            Read the plain-English stories below first so the concept makes 100%
                            common sense before looking at textbook definitions.
                          </p>
                        </div>

                        <button
                          onClick={() => setShowWarmupDilemma((v) => !v)}
                          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/10 cursor-pointer"
                        >
                          {showWarmupDilemma ? 'Hide 30s Warm-Up Quiz' : 'Try 30s Warm-Up Dilemma'}
                        </button>
                      </div>

                      {/* Optional 30s Warm-Up Dilemma */}
                      {showWarmupDilemma && (
                        <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3">
                          <div className="text-xs font-bold text-amber-300">
                            {fullUnit.pretestDilemma.question}
                          </div>
                          <div className="space-y-2">
                            {fullUnit.pretestDilemma.options.map((opt) => {
                              const isPicked = selectedPretestOptId === opt.id;
                              return (
                                <div key={opt.id} className="space-y-1.5">
                                  <button
                                    onClick={() => handleAnswerPretest(opt.id, opt.isCorrect)}
                                    className={`w-full text-left p-3 rounded-lg border text-xs transition cursor-pointer ${
                                      isPicked
                                        ? opt.isCorrect
                                          ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                                          : 'bg-rose-500/20 border-rose-400 text-white font-bold'
                                        : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-amber-400/50'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                  {isPicked && (
                                    <div className="p-2.5 rounded-lg bg-slate-900 text-xs text-slate-300">
                                      {opt.immediateFeedback}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 3 Clean Side-by-Side Scenario Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                            <Store className="w-4 h-4" />
                            <span>1. Everyday Street Story</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {activeUnitSummary.streetScenarioSummary}
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-950 border border-sky-500/30 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                            <Wrench className="w-4 h-4" />
                            <span>2. Field Operations Scenario</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {activeUnitSummary.fieldOpsScenarioSummary}
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                            <Building2 className="w-4 h-4" />
                            <span>3. Corporate Boardroom</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {activeUnitSummary.boardroomScenarioSummary}
                          </p>
                        </div>
                      </div>

                      {/* Golden Rule & Memory Hook Banner */}
                      <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-mono uppercase text-indigo-300 font-bold">
                            Key Rule & Memory Shortcut
                          </div>
                          <div className="text-xs font-mono text-white">
                            {activeUnitSummary.statutoryOrFormulaAnchor}
                          </div>
                        </div>
                        <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-indigo-400/40 text-xs font-mono font-bold text-amber-300">
                          Hook: {activeUnitSummary.acrosticMnemonic}
                        </div>
                      </div>
                    </div>

                    {/* 2. Audio Class Discussion (Listen to the 2 Teachers) */}
                    <DualHostAudioPlayer
                      unitTitle={`Class ${fullUnit.unitNumber}: ${fullUnit.title}`}
                      script={fullUnit.audioPodcastScript}
                    />

                    {/* 3. Complete Textbook Lesson, Tables, Formulas & Exam Rubric */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Part 2: Complete Textbook Notes, Tables & Exam Guide
                        </h2>
                        <p className="text-xs text-slate-400">
                          Source: {fullUnit.prescribedTextbookChapters.join(' • ')}
                        </p>
                      </div>

                      {fullUnit.textbookBlueprint.map((sec, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-amber-300">{sec.heading}</h3>
                            <span className="text-[11px] font-mono text-slate-400">
                              {sec.textbookCitation}
                            </span>
                          </div>

                          <p className="text-xs text-slate-200 leading-relaxed">
                            {sec.corePrinciple}
                          </p>

                          {sec.keyTableOrComparison && (
                            <div className="overflow-x-auto rounded-xl border border-slate-800">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                  <tr className="bg-slate-900 border-b border-slate-800 text-amber-300 font-mono">
                                    {sec.keyTableOrComparison.headers.map((h, hIdx) => (
                                      <th key={hIdx} className="py-2.5 px-3">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {sec.keyTableOrComparison.rows.map((row, rIdx) => (
                                    <tr
                                      key={rIdx}
                                      className="border-b border-slate-800/70 hover:bg-slate-900/40"
                                    >
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`py-2.5 px-3 leading-relaxed ${
                                            cIdx === 0 ? 'font-bold text-white' : 'text-slate-300'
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

                          {sec.formulaOrStatuteBox && (
                            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                              <div className="text-xs font-bold text-indigo-300">
                                {sec.formulaOrStatuteBox.title}
                              </div>
                              <div className="font-mono text-xs font-bold text-amber-300">
                                {sec.formulaOrStatuteBox.expression}
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                                {sec.formulaOrStatuteBox.interpretation}
                              </p>
                            </div>
                          )}

                          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                            <strong>Exam Tip:</strong> {sec.examMarkRubricTip}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 2: ILLUSTRATED MEMORY PALACE */}
                {activeClassTab === 'TAB_2_MEMORY_PALACE' && (
                  <MemoryPalaceCanvas
                    room={fullUnit.memoryPalace}
                    walkedLociIds={activeUnitProgress?.palaceWalkedLociIds || []}
                    onInspectLocus={handleInspectLocus}
                  />
                )}

                {/* TAB 3: INTERACTIVE PRACTICE LAB */}
                {activeClassTab === 'TAB_3_PRACTICE_LAB' && (
                  <InteractiveSimulators defaultModuleId={activeModule.moduleId} />
                )}

                {/* TAB 4: EXPLAIN IT (MIC FEYNMAN CHECK) */}
                {activeClassTab === 'TAB_4_EXPLAIN_IT' && (
                  <FeynmanVoiceExaminer
                    challenge={fullUnit.feynmanChallenge}
                    savedTranscript={activeUnitProgress?.feynmanLastTranscript}
                    onPassFeynman={handlePassFeynman}
                  />
                )}

                {/* TAB 5: 24H RETENTION CHECK */}
                {activeClassTab === 'TAB_5_24H_TEST' && (
                  <CheckpointExamAndRedVault
                    unit={fullUnit}
                    progress={activeUnitProgress}
                    effectiveNowMs={effectiveNow}
                    redVaultEntries={redVault}
                    onPassCheckpointGate={handlePassCheckpointGate}
                    onResolveRedVaultEntry={(id) =>
                      setRedVault((prev) => prev.filter((item) => item.id !== id))
                    }
                  />
                )}

                {/* Clean Next/Previous Tab Footer */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      if (currentTabIdx > 0) {
                        setActiveClassTab(CLASS_TABS[currentTabIdx - 1].id);
                      }
                    }}
                    disabled={currentTabIdx === 0}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      currentTabIdx > 0
                        ? 'bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 cursor-pointer'
                        : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous: {CLASS_TABS[currentTabIdx - 1]?.label}</span>
                  </button>

                  {currentTabIdx < CLASS_TABS.length - 1 && (
                    <button
                      onClick={() => setActiveClassTab(CLASS_TABS[currentTabIdx + 1].id)}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition cursor-pointer shadow"
                    >
                      <span>Next: {CLASS_TABS[currentTabIdx + 1].label}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            )}

            {mainSection === 'REFERENCE_VAULT' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Prescribed South African Textbooks & Statutory Act Vault
                    </h2>
                    <p className="text-xs text-slate-400">
                      Every prescribed textbook, chapter list, and South African Act tested in NQF 5
                      exams.
                    </p>
                  </div>
                  <div className="relative w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search statutes, sections, textbooks..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      Prescribed South African Textbooks (All 10 Modules)
                    </h3>
                    {PRESCRIBED_TEXTBOOK_CATALOGUE.filter(
                      (tb) =>
                        !searchQuery ||
                        tb.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        tb.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        tb.completeChapterList.some((c) =>
                          c.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                    ).map((tb) => (
                      <div
                        key={tb.id}
                        className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                          <span>
                            {tb.moduleId} • {tb.moduleCode}
                          </span>
                          <span>{tb.publisher}</span>
                        </div>
                        <div className="text-sm font-bold text-white">{tb.title}</div>
                        <div className="text-xs text-slate-400">
                          {tb.authors} ({tb.edition})
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {tb.completeChapterList.map((ch, idx) => (
                            <div key={idx} className="text-[11px] text-slate-300 truncate">
                              • {ch}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      South African Statutory Acts & Exam Sections
                    </h3>
                    {SA_STATUTORY_CANON.filter(
                      (st) =>
                        !searchQuery ||
                        st.shortTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        st.corePurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        st.keyExamSections.some(
                          (s) =>
                            s.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            s.rule.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                    ).map((st) => (
                      <div
                        key={st.id}
                        className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-emerald-300">
                            {st.shortTitle}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            Modules: {st.moduleIds.join(', ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{st.corePurpose}</p>
                        <div className="text-[11px] font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded px-2.5 py-1">
                          Hook: {st.mnemonicHook}
                        </div>
                        <div className="space-y-1.5 pt-1">
                          {st.keyExamSections.map((sec, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80"
                            >
                              <div className="text-xs font-bold text-amber-300">{sec.section}</div>
                              <p className="text-xs text-slate-300 mt-0.5">{sec.rule}</p>
                              <p className="text-[11px] text-emerald-400 mt-1">
                                Impact: {sec.realWorldImpact}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mainSection === 'RETENTION_24H' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      24-Hour Post-Sleep Retention Queue & Ebbinghaus Curve
                    </h2>
                    <p className="text-xs text-slate-400">
                      Classes learned today unlock their 24-hour verification test after a night of
                      sleep.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                    <Moon className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs text-slate-300">Last Night’s Sleep:</span>
                    <select
                      value={sleepQuality}
                      onChange={(e) => setSleepQuality(e.target.value as SleepQualityTier)}
                      className="bg-slate-900 text-xs font-mono text-indigo-300 border border-slate-700 rounded px-2 py-1"
                    >
                      <option value="FULL_SWS_7H_PLUS">Full Sleep (7h+)</option>
                      <option value="MODERATE_5_6H">Moderate (5–6h)</option>
                      <option value="DISRUPTED_UNDER_5H">Disrupted (&lt;5h)</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="py-2.5 px-3">Time Elapsed</th>
                        <th className="py-2.5 px-3">Ebbinghaus (1885)</th>
                        <th className="py-2.5 px-3">Murre & Dros (2015)</th>
                        <th className="py-2.5 px-3">Why We Re-Test Here</th>
                      </tr>
                    </thead>
                    <tbody>
                      {EBBINGHAUS_MURRE_DROS_BENCHMARKS.map((row, idx) => (
                        <tr key={idx} className="border-b border-slate-800/60">
                          <td className="py-2.5 px-3 font-mono font-bold text-white">
                            {row.label}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-amber-300">
                            {row.ebbinghaus1885}%
                          </td>
                          <td className="py-2.5 px-3 font-mono text-emerald-300">
                            {row.murreDros2015}%
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">{row.phase}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* iPhone QR & Cross-Device Progress Sync Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 text-center">
            <h3 className="text-lg font-bold text-white">
              iPhone Instant Progress Sync & Mobile Access
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Scan the <strong>Right QR Code</strong> with your iPhone Camera to open this app on
              your phone with <strong>100% of your current PC progress automatically synced</strong>.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-white p-3 rounded-xl flex flex-col items-center">
                <QRCodeSVG value="https://antigravity.google.com" size={140} />
                <span className="text-[11px] font-mono font-bold text-slate-900 mt-2">
                  Antigravity Remote IDE
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl flex flex-col items-center">
                <QRCodeSVG value={syncableAppUrl} size={140} />
                <span className="text-[11px] font-mono font-bold text-slate-900 mt-2">
                  Open App + Sync Progress
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
