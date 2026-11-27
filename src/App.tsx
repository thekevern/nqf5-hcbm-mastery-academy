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
  ChevronDown,
  HelpCircle,
  Mic,
  MapPin,
  SlidersHorizontal,
  Circle,
  Flame,
  Home,
  Sun,
  Moon,
  Play,
  Layers,
  Video,
  Image as ImageIcon,
  ExternalLink,
  Library,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SA_INSTITUTIONS } from './data/institutions';
import {
  MasterModuleCatalogueItem,
  SyllabusUnitSummary,
} from './data/curriculumCatalog';
import { EXPANDED_228_NQF5_CATALOGUE } from './data/expanded220Curriculum';
import { getFullCurriculumUnit } from './data/deepUnitEngine';
import { COMPLETE_19_LIBRARY_BOOKS_VAULT } from './data/complete19BooksVault';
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
} from './engine/fsrs5';
import { encodeStateToUrlHash, decodeStateFromUrlHash } from './engine/cloudSync';
import { MemoryPalaceCanvas } from './components/MemoryPalaceCanvas';
import { DualHostAudioPlayer, FeynmanVoiceExaminer } from './components/DualHostAudioAndFeynman';
import { InteractiveSimulators } from './components/InteractiveSimulators';
import { CheckpointExamAndRedVault } from './components/CheckpointExamAndRedVault';
import { WakefulRestOverlay } from './components/WakefulRestOverlay';
import { EpubTextbookReader } from './components/EpubTextbookReader';
import { RetentionReviewCenter } from './components/RetentionReviewCenter';

const STORAGE_KEY_PROGRESS = 'nqf5_hcbm_consolidation_progress_v3';
const STORAGE_KEY_INSTITUTION = 'nqf5_hcbm_institution_v3';
const STORAGE_KEY_RED_VAULT = 'nqf5_hcbm_red_vault_v3';
const STORAGE_KEY_THEME = 'nqf5_hcbm_theme_v3';

type MainSectionId = 'HOME' | 'CLASSROOM' | 'EPUB_TEXTBOOKS' | 'RETENTION_24H';

type ClassTabId =
  | 'TAB_1_THE_CLASS'
  | 'TAB_2_MEMORY_PALACE'
  | 'TAB_3_PRACTICE_LAB'
  | 'TAB_4_EXPLAIN_IT'
  | 'TAB_5_24H_TEST';

const HOW_TO_USE_LOCUS_QA = [
  {
    q: '1. How are the 228 lessons & 10 modules structured?',
    a: 'Every one of the 10 South African NQF Level 5 Business Management modules (120–125 Credits) is broken into granular, self-contained lessons (Part A: Foundations & Definitions; Part B: Analytical Models, Formulas & Statutes; Part C: Synthesis & Exam Mastery) totaling 228 lessons.',
  },
  {
    q: '2. How does the In-App ePub Textbook Reader work?',
    a: 'Click "Textbooks (ePub)" in the top bar or from any module card. Every textbook opens like an ePub book with a Table of Contents drawer, Night / Sepia / Daylight reading themes, adjustable font sizes (A- / A+), Read-Aloud audio narration, and full worked examples.',
  },
  {
    q: '3. How does the 24-Hour Post-Sleep Review work?',
    a: 'Click "24h Review" to open the interactive Retention Testing Arena. Select your confidence level (33%, 66%, or 100%) and answer the recall prompt for any lesson to verify and lock your 24-hour retention progress.',
  },
  {
    q: '4. What do the status colours mean?',
    a: 'Emerald Green = 24-Hour Post-Sleep Retained (CP2+); Amber Gold = Studied Today / Awaiting 24-Hour Review (CP0/CP1); Red = High-Confidence Error in the Red-Vault requiring immediate correction; Indigo Violet = Active / Selected Lesson.',
  },
  {
    q: '5. How do I sync my progress between my PC, iPad, and iPhone?',
    a: 'Click the QR Sync icon in the top bar. Scan the generated QR code with your phone camera or copy the encrypted sync URL—your entire 228-lesson progress merges automatically offline without needing an account.',
  },
];

export default function App() {
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionId>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_INSTITUTION) as InstitutionId | null;
    return saved || 'UNIVERSAL';
  });

  const [lookMode, setLookMode] = useState<'DARK' | 'DAYLIGHT'>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    return saved === 'DAYLIGHT' ? 'DAYLIGHT' : 'DARK';
  });

  const [workingAsMode, setWorkingAsMode] = useState<'GUIDED_STUDY' | 'EXAM_MASTERY'>(
    'GUIDED_STUDY'
  );
  const [timeTravelMode, setTimeTravelMode] = useState<TimeTravelMode>('REAL_TIME');
  const [sleepQuality, setSleepQuality] = useState<SleepQualityTier>('FULL_SWS_7H_PLUS');
  const [mainSection, setMainSection] = useState<MainSectionId>('HOME');

  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('M01_U01_A');
  const [expandedHomeModuleId, setExpandedHomeModuleId] = useState<string>('M01');
  const [activeClassTab, setActiveClassTab] = useState<ClassTabId>('TAB_1_THE_CLASS');

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [showToolsPopover, setShowToolsPopover] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [wakefulRestSeconds, setWakefulRestSeconds] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [homeSearchQuery, setHomeSearchQuery] = useState<string>('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Warm-up Pre-Test State inside The Class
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
    localStorage.setItem(STORAGE_KEY_THEME, lookMode);
  }, [lookMode]);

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

  const visibleModules = EXPANDED_228_NQF5_CATALOGUE.filter((m) =>
    currentInstitution.activeModuleIds.includes(m.moduleId)
  );

  const activeModule: MasterModuleCatalogueItem =
    visibleModules.find((m) => m.moduleId === selectedModuleId) || visibleModules[0];

  const activeUnitSummary: SyllabusUnitSummary =
    activeModule.units.find((u) => u.unitId === selectedUnitId) || activeModule.units[0];

  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const totalUnitsCount = EXPANDED_228_NQF5_CATALOGUE.reduce(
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

  const handleOpenModuleEpub = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setMainSection('EPUB_TEXTBOOKS');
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
    };

    if (nextCheckpoint === 'CP0_ENCODED') {
      updated.cp0EncodedAt = effectiveNow;
      updated.cp0Score = score;
    } else if (nextCheckpoint === 'CP1_SYNAPTIC_20M') {
      updated.cp1Synaptic20mAt = effectiveNow;
      updated.cp1Score = score;
    } else if (nextCheckpoint === 'CP2_SLEEP_24H') {
      updated.cp2Sleep24hAt = effectiveNow;
      updated.cp2Score = score;
      updated.sleepQualityReported = sleepQuality;
    } else if (nextCheckpoint === 'CP3_RECONSOLIDATED_72H') {
      updated.cp3Recon72hAt = effectiveNow;
      updated.cp3Score = score;
    } else if (nextCheckpoint === 'CP4_WEEKLY_7D') {
      updated.cp4Weekly7dAt = effectiveNow;
      updated.cp4Score = score;
    } else if (nextCheckpoint === 'CP5_MASTERY_30D') {
      updated.cp5Mastery30dAt = effectiveNow;
      updated.cp5Score = score;
    }

    setProgressMap((prev) => ({
      ...prev,
      [targetUnitId]: updated,
    }));

    if (newRedVaultItem) {
      setRedVault((prev) => [newRedVaultItem, ...prev]);
    }
  };

  const handlePassCheckpointGate = (
    nextCheckpoint: ConsolidationCheckpointId,
    score: number,
    newRedVaultItem?: HypercorrectionEntry
  ) => {
    handleRecordUnitCheckpoint(fullUnit.id, nextCheckpoint, score, newRedVaultItem);
  };

  const handleResolveRedVaultEntry = (id: string) => {
    setRedVault((prev) => prev.filter((item) => item.id !== id));
  };

  const handleStepUnit = (direction: 'PREV' | 'NEXT') => {
    const flatUnits: { moduleId: string; unitId: string }[] = [];
    visibleModules.forEach((m) => {
      m.units.forEach((u) => flatUnits.push({ moduleId: m.moduleId, unitId: u.unitId }));
    });
    const currentIndex = flatUnits.findIndex((item) => item.unitId === activeUnitSummary.unitId);
    if (currentIndex === -1) return;
    const nextIndex =
      direction === 'NEXT'
        ? (currentIndex + 1) % flatUnits.length
        : (currentIndex - 1 + flatUnits.length) % flatUnits.length;
    handleSelectUnit(flatUnits[nextIndex].moduleId, flatUnits[nextIndex].unitId);
  };

  const syncUrl = encodeStateToUrlHash(progressMap, selectedInstitution);

  const CLASS_TABS: {
    id: ClassTabId;
    stepNum: string;
    label: string;
    done: boolean;
  }[] = [
    {
      id: 'TAB_1_THE_CLASS',
      stepNum: '1',
      label: '1. Lesson & Audio',
      done: Boolean(activeUnitProgress?.pretestCompletedAt || activeUnitProgress?.cp0EncodedAt),
    },
    {
      id: 'TAB_2_MEMORY_PALACE',
      stepNum: '2',
      label: '2. Concept Map',
      done:
        (activeUnitProgress?.palaceWalkedLociIds?.length || 0) >=
        fullUnit.memoryPalace.loci.length,
    },
    {
      id: 'TAB_3_PRACTICE_LAB',
      stepNum: '3',
      label: '3. Calculator Lab',
      done: Boolean(activeUnitProgress?.cp0EncodedAt),
    },
    {
      id: 'TAB_4_EXPLAIN_IT',
      stepNum: '4',
      label: '4. Explain It',
      done: Boolean(activeUnitProgress?.feynmanCompletedAt),
    },
    {
      id: 'TAB_5_24H_TEST',
      stepNum: '5',
      label: '5. 24h Test',
      done: Boolean(activeUnitProgress?.cp0EncodedAt),
    },
  ];

  // Global search filter for Home screen across all 228 lessons
  const homeMatchingLessons = homeSearchQuery.trim()
    ? visibleModules.flatMap((m) =>
        m.units
          .filter((u) => {
            const q = homeSearchQuery.toLowerCase();
            return (
              u.title.toLowerCase().includes(q) ||
              u.unitNumber.toLowerCase().includes(q) ||
              u.statutoryOrFormulaAnchor.toLowerCase().includes(q) ||
              u.coreTopics.some((t) => t.toLowerCase().includes(q))
            );
          })
          .map((u) => ({ ...u, moduleId: m.moduleId, moduleCode: m.code }))
      )
    : [];

  const isDaylight = lookMode === 'DAYLIGHT';

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans ${
        isDaylight ? 'bg-[#F6F5F9] text-[#1B1830]' : 'bg-[#121022] text-[#F2F0FF]'
      }`}
    >
      {/* Full-Screen Black Eyes-Closed Wakeful Rest Overlay */}
      <WakefulRestOverlay
        secondsRemaining={wakefulRestSeconds}
        unitTitle={`${fullUnit.unitNumber}: ${fullUnit.title}`}
        acrosticMnemonic={fullUnit.memoryPalace.acrosticMasterMnemonic}
        onClose={() => setWakefulRestSeconds(null)}
      />

      {/* QR Sync Toast Notice */}
      {syncNotice && (
        <div className="bg-[#1B7F43] text-white font-bold text-xs px-4 py-2 text-center">
          {syncNotice}
        </div>
      )}

      {/* TOP HEADER BAR — 100% SOLID OPAQUE (NO TRANSPARENCY) */}
      <header className="sticky top-0 z-40 bg-[#121022] border-b border-[#2C2850] text-[#F2F0FF] shadow-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          {/* Left: Solid Menu Button + App Icon & Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl bg-[#1C1933] border border-[#2C2850] text-white hover:border-[#9A82FF] shrink-0 cursor-pointer"
              aria-label="Toggle Curriculum Drawer"
            >
              {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div
              onClick={() => setMainSection('HOME')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
            >
              <img
                src="/icon.svg"
                alt="LOCUS Icon"
                className="w-9 h-9 rounded-xl shrink-0 border border-[#6D4AFF]/50 shadow-sm bg-[#1C1933]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-extrabold tracking-tight text-white group-hover:text-[#9A82FF] transition">
                    LOCUS
                  </span>
                  <span className="hidden xl:inline-block px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md bg-[#6D4AFF] text-white whitespace-nowrap">
                    NQF 5 HCBM • 228 LESSONS
                  </span>
                </div>
                <p className="text-[11px] text-[#9A96B8] truncate hidden xl:block">
                  Higher Certificate in Business Management • Pure Educational Mastery
                </p>
              </div>
            </div>
          </div>

          {/* Center: 4 Main Navigation Pills (Desktop/Tablet) — 100% Solid Opaque */}
          <div className="hidden sm:flex items-center bg-[#1C1933] border border-[#2C2850] rounded-xl p-1">
            <button
              onClick={() => setMainSection('HOME')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                mainSection === 'HOME'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setMainSection('CLASSROOM')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                mainSection === 'CLASSROOM'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Classroom</span>
            </button>

            <button
              onClick={() => setMainSection('EPUB_TEXTBOOKS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                mainSection === 'EPUB_TEXTBOOKS'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Textbooks (ePub)</span>
            </button>

            <button
              onClick={() => setMainSection('RETENTION_24H')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                mainSection === 'RETENTION_24H'
                  ? 'bg-[#6D4AFF] text-white'
                  : 'text-[#9A96B8] hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>24h Review</span>
              {redVault.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-mono">
                  {redVault.length}
                </span>
              )}
            </button>
          </div>

          {/* Right: Progress Pill, Help (?), QR Sync & Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setMainSection('RETENTION_24H')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1C1933] border border-[#2C2850] hover:border-[#6EE7B0] text-[11px] font-mono cursor-pointer"
              title="Open 24-Hour Retention Testing Arena"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B0] shrink-0" />
              <span className="text-white font-bold">
                {retained24hCount}/{totalUnitsCount}
              </span>
              <span className="text-[#9A96B8] hidden xl:inline">Retained</span>
            </button>

            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2 rounded-xl bg-[#1C1933] hover:bg-[#2B2840] border border-[#2C2850] text-[#F2F0FF] relative cursor-pointer"
              title="How to use LOCUS"
              aria-label="How to use LOCUS"
            >
              <HelpCircle className="w-4 h-4 text-[#9A82FF]" />
              <span className="w-2 h-2 rounded-full bg-[#6D4AFF] absolute top-1 right-1" />
            </button>

            <button
              onClick={() => setShowQrModal(true)}
              className="p-2 rounded-xl bg-[#1C1933] hover:bg-[#2B2840] border border-[#2C2850] text-[#F2F0FF] cursor-pointer"
              title="Sync Progress via QR Code"
              aria-label="Sync Progress via QR Code"
            >
              <QrCode className="w-4 h-4 text-[#6EE7B0]" />
            </button>

            <button
              onClick={() => setShowToolsPopover((prev) => !prev)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                showToolsPopover
                  ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                  : 'bg-[#1C1933] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
              }`}
              title="Settings, Theme, Institution & Time-Travel"
              aria-label="Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Secondary 4-Tab Bar (<640px) — 100% Solid Opaque */}
        <div className="sm:hidden border-t border-[#2C2850] bg-[#121022] px-2 py-1.5 grid grid-cols-4 gap-1">
          <button
            onClick={() => setMainSection('HOME')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              mainSection === 'HOME'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#1C1933] text-[#9A96B8]'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Home</span>
          </button>

          <button
            onClick={() => setMainSection('CLASSROOM')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              mainSection === 'CLASSROOM'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#1C1933] text-[#9A96B8]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Class</span>
          </button>

          <button
            onClick={() => setMainSection('EPUB_TEXTBOOKS')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              mainSection === 'EPUB_TEXTBOOKS'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#1C1933] text-[#9A96B8]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">ePub</span>
          </button>

          <button
            onClick={() => setMainSection('RETENTION_24H')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              mainSection === 'RETENTION_24H'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#1C1933] text-[#9A96B8]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">24h Test</span>
          </button>
        </div>

        {/* Settings & Study Tools Drawer — 100% Solid Opaque */}
        {showToolsPopover && (
          <div className="border-t border-[#2C2850] bg-[#1C1933] px-4 py-3">
            <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#9A96B8]">Institution:</span>
                  <select
                    value={selectedInstitution}
                    onChange={(e) => setSelectedInstitution(e.target.value as InstitutionId)}
                    aria-label="Select Institution"
                    className="bg-[#121022] border border-[#2C2850] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    {SA_INSTITUTIONS.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.shortName} (SAQA {inst.saqaId})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Look Toggle (Dark vs Daylight) inspired by TRIG */}
                <div className="flex items-center gap-1.5 bg-[#121022] border border-[#2C2850] rounded-lg p-1">
                  <span className="text-[11px] font-mono text-[#9A96B8] px-1.5">Look:</span>
                  <button
                    onClick={() => setLookMode('DARK')}
                    className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      lookMode === 'DARK'
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8] hover:text-white'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>Dark</span>
                  </button>
                  <button
                    onClick={() => setLookMode('DAYLIGHT')}
                    className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      lookMode === 'DAYLIGHT'
                        ? 'bg-white text-[#1B1830]'
                        : 'text-[#9A96B8] hover:text-white'
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>Daylight</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 bg-[#121022] border border-[#2C2850] rounded-lg p-1">
                  <span className="text-[11px] font-mono text-[#9A96B8] px-1.5">
                    Test Clock Override:
                  </span>
                  {(
                    [
                      { id: 'REAL_TIME', label: 'Live' },
                      { id: 'SIMULATE_20M_CLIFF', label: '+20m' },
                      { id: 'SIMULATE_24H_SLEEP', label: '+24h' },
                      { id: 'SIMULATE_72H_INTERLEAVE', label: '+72h' },
                      { id: 'SIMULATE_30D_MASTERY', label: '+30d' },
                    ] as { id: TimeTravelMode; label: string }[]
                  ).map((tm) => (
                    <button
                      key={tm.id}
                      onClick={() => setTimeTravelMode(tm.id)}
                      className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition cursor-pointer ${
                        timeTravelMode === tm.id
                          ? 'bg-[#6D4AFF] text-white'
                          : 'text-[#9A96B8] hover:text-white'
                      }`}
                    >
                      {tm.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setWakefulRestSeconds(360);
                    setShowToolsPopover(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#121022] hover:bg-[#2B2840] border border-[#2C2850] text-[#9A82FF] text-xs font-mono font-bold cursor-pointer"
                >
                  Start 6-Min Eyes-Closed Rest
                </button>
                <button
                  onClick={() => setShowToolsPopover(false)}
                  className="text-xs text-[#9A96B8] hover:text-white px-2 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* "HOW TO USE LOCUS" MODAL (INSPIRED BY TRIG'S '?' HELP OVERLAY) */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl text-[#F2F0FF]">
            <div className="flex items-center justify-between border-b border-[#2C2850] pb-4">
              <div className="flex items-center gap-2.5">
                <img src="/icon.svg" alt="LOCUS" className="w-8 h-8 rounded-lg" />
                <div>
                  <h3 className="text-lg font-extrabold text-white">How to Use LOCUS</h3>
                  <p className="text-xs text-[#9A96B8]">
                    Quick Start Guide, Colour Legend & Written Answers
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-2 rounded-xl bg-[#121022] border border-[#2C2850] text-[#9A96B8] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4 Quick Starter Cards (Inspired by Trig's "Before your first job") */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                QUICK START WORKFLOWS (TAP TO LAUNCH)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setMainSection('CLASSROOM');
                  }}
                  className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">1. Study a Granular Lesson</span>
                    <span className="text-xs font-mono text-[#9A82FF]">5 steps</span>
                  </div>
                  <p className="text-xs text-[#9A96B8] mt-1">
                    Plain-English foundation, textbook tables, audio & concept map
                  </p>
                </button>

                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setMainSection('EPUB_TEXTBOOKS');
                  }}
                  className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">2. Read an ePub Textbook</span>
                    <span className="text-xs font-mono text-[#6EE7B0]">10 volumes</span>
                  </div>
                  <p className="text-xs text-[#9A96B8] mt-1">
                    Chapter TOC, Night/Sepia/Daylight themes, Read-Aloud audio
                  </p>
                </button>

                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setMainSection('RETENTION_24H');
                  }}
                  className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">3. Run 24-Hour Review</span>
                    <span className="text-xs font-mono text-[#F5C75B]">228 lessons</span>
                  </div>
                  <p className="text-xs text-[#9A96B8] mt-1">
                    Confidence betting, active recall test, Red-Vault error repair
                  </p>
                </button>

                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setMainSection('CLASSROOM');
                    setActiveClassTab('TAB_3_PRACTICE_LAB');
                  }}
                  className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">4. Interactive Calculators</span>
                    <span className="text-xs font-mono text-[#9A82FF]">10 labs</span>
                  </div>
                  <p className="text-xs text-[#9A96B8] mt-1">
                    Accounting Equation, 15% VAT, CVP Break-Even, EOQ, Stats & Law
                  </p>
                </button>
              </div>
            </div>

            {/* Written Q&A Answers */}
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                FREQUENTLY ASKED ANSWERS
              </div>
              {HOW_TO_USE_LOCUS_QA.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] space-y-1"
                >
                  <div className="text-xs font-bold text-white">{item.q}</div>
                  <p className="text-xs text-[#9A96B8] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QR SYNC MODAL */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-[#F2F0FF]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#6EE7B0]" />
                <h3 className="text-base font-bold text-white">PC ↔ iPhone / iPad Progress Sync</h3>
              </div>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-[#9A96B8] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#9A96B8] leading-relaxed">
              Scan this QR code with your phone camera to beam your 228-lesson retention state
              directly across devices.
            </p>
            <div className="bg-white p-4 rounded-2xl flex items-center justify-center mx-auto w-fit">
              <QRCodeSVG value={syncUrl} size={200} level="M" />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={syncUrl}
                className="flex-1 bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-[11px] font-mono text-[#F2F0FF]"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(syncUrl);
                  setSyncNotice('Sync link copied ✓');
                  setTimeout(() => setSyncNotice(null), 3000);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#6D4AFF] text-white font-bold text-xs cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN BODY CONTAINER */}
      <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-5 flex-1">
        {/* =====================================================================
            SECTION 1: TRIG-INSPIRED COUNCIL HOME DASHBOARD ('HOME')
           ===================================================================== */}
        {mainSection === 'HOME' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Top Status & Study Mode Switcher (Inspired by Trig's `Working as` segmented control) */}
            <div className="bg-[#1C1933] border border-[#2C2850] rounded-3xl p-5 sm:p-6 space-y-5 text-[#F2F0FF] shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/icon.svg"
                    alt="LOCUS"
                    className="w-12 h-12 rounded-2xl border border-[#6D4AFF]/50 bg-[#121022]"
                  />
                  <div>
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                      SOUTH AFRICAN NQF LEVEL 5 • 120–125 CREDITS • 10 MODULES • 228 LESSONS
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      Higher Certificate in Business Management
                    </h1>
                    <p className="text-xs text-[#9A96B8]">
                      Saved on this device as you study •{' '}
                      <button
                        onClick={() => setShowQrModal(true)}
                        className="text-[#9A82FF] hover:underline font-semibold cursor-pointer"
                      >
                        Beam progress via QR Sync
                      </button>
                    </p>
                  </div>
                </div>

                {/* Live Retention Counters */}
                <div className="flex items-center gap-2.5">
                  <div className="px-3.5 py-2 rounded-2xl bg-[#121022] border border-[#2C2850] text-center">
                    <div className="text-[10px] font-mono uppercase text-[#9A96B8]">
                      24h Retained
                    </div>
                    <div className="text-base font-extrabold text-[#6EE7B0]">
                      {retained24hCount} / {totalUnitsCount}
                    </div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-[#121022] border border-[#2C2850] text-center">
                    <div className="text-[10px] font-mono uppercase text-[#9A96B8]">
                      Studied Today
                    </div>
                    <div className="text-base font-extrabold text-[#F5C75B]">
                      {learnedTodayCount}
                    </div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-[#121022] border border-[#2C2850] text-center">
                    <div className="text-[10px] font-mono uppercase text-[#9A96B8]">
                      Red-Vault
                    </div>
                    <div className="text-base font-extrabold text-[#FF8A8F]">
                      {redVault.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* WORKING AS Segmented Control (Guided Study vs Exam & 24h Mastery) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#9A96B8] shrink-0">
                  STUDYING AS
                </span>
                <div className="grid grid-cols-2 gap-2 flex-1 bg-[#121022] p-1.5 rounded-2xl border border-[#2C2850]">
                  <button
                    onClick={() => setWorkingAsMode('GUIDED_STUDY')}
                    className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                      workingAsMode === 'GUIDED_STUDY'
                        ? 'bg-[#9A82FF] text-[#121022] shadow'
                        : 'text-[#F2F0FF] hover:bg-[#1C1933]'
                    }`}
                  >
                    Guided Lesson & Textbook Reader
                  </button>
                  <button
                    onClick={() => setWorkingAsMode('EXAM_MASTERY')}
                    className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                      workingAsMode === 'EXAM_MASTERY'
                        ? 'bg-[#9A82FF] text-[#121022] shadow'
                        : 'text-[#F2F0FF] hover:bg-[#1C1933]'
                    }`}
                  >
                    Exam Prep, Calculators & 24h Recall
                  </button>
                </div>
              </div>

              {/* CONTINUE HERO CARD (Inspired by Trig's `#6D4AFF` Continue Card) */}
              <div className="p-5 rounded-2xl bg-[#6D4AFF] text-white flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div className="space-y-1 max-w-2xl">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/80">
                    CONTINUE ACTIVE LESSON • MODULE {activeModule.code}
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold leading-snug">
                    Lesson {fullUnit.unitNumber}: {fullUnit.title}
                  </div>
                  <p className="text-xs text-white/90">
                    Rule: {activeUnitSummary.statutoryOrFormulaAnchor} • Code:{' '}
                    <strong>{activeUnitSummary.acrosticMnemonic}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => setMainSection('CLASSROOM')}
                    className="px-5 py-3 rounded-xl bg-white text-[#121022] hover:bg-[#F2F0FF] font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Resume Lesson {fullUnit.unitNumber}</span>
                  </button>
                  <button
                    onClick={() => handleOpenModuleEpub(activeModule.moduleId)}
                    className="px-4 py-3 rounded-xl bg-[#121022]/40 hover:bg-[#121022]/60 border border-white/30 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Open ePub Chapter</span>
                  </button>
                </div>
              </div>

              {/* 3 Primary Action Buttons Row (Like Trig's `+ New site | Open a site file | Map of sites`) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <button
                  onClick={() => setMainSection('CLASSROOM')}
                  className="sm:col-span-6 py-3.5 px-5 rounded-2xl bg-[#9A82FF] hover:bg-[#ADA0FF] text-[#121022] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Open Lesson Classroom ({totalUnitsCount} Lessons)</span>
                </button>

                <button
                  onClick={() => setMainSection('EPUB_TEXTBOOKS')}
                  className="sm:col-span-3 py-3.5 px-4 rounded-2xl bg-[#121022] hover:bg-[#252142] border border-[#2C2850] text-[#9A82FF] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>ePub Library (19 Books)</span>
                </button>

                <button
                  onClick={() => setMainSection('RETENTION_24H')}
                  className="sm:col-span-3 py-3.5 px-4 rounded-2xl bg-[#121022] hover:bg-[#252142] border border-[#2C2850] text-[#6EE7B0] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  <span>24-Hour Review</span>
                </button>
              </div>

              {/* 2 Feature Bands (Like Trig's `Estates` & `Licences` rounded feature bands) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div
                  onClick={() => setMainSection('EPUB_TEXTBOOKS')}
                  className="p-4 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] flex items-center justify-between gap-3 cursor-pointer group transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#9A82FF] text-[#121022] flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-white group-hover:text-[#9A82FF]">
                        19-Volume ePub Textbook Library
                      </div>
                      <div className="text-xs text-[#9A96B8]">
                        19 Full Books • 569 Chapters • 407 Figures • 175 Videos
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#9A96B8] group-hover:text-white shrink-0" />
                </div>

                <div
                  onClick={() => setMainSection('RETENTION_24H')}
                  className="p-4 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] flex items-center justify-between gap-3 cursor-pointer group transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#6EE7B0] text-[#121022] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-white group-hover:text-[#6EE7B0]">
                        24-Hour Retention & Recall Arena
                      </div>
                      <div className="text-xs text-[#9A96B8]">
                        {retained24hCount} of {totalUnitsCount} Retained • {learnedTodayCount}{' '}
                        Studied • {redVault.length} Red-Vault
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#9A96B8] group-hover:text-white shrink-0" />
                </div>
              </div>
            </div>

            {/* YOUR 10 MODULES & 228 LESSONS ACCORDION LIBRARY (Inspired by Trig's `Your sites` & `All lessons A-M`) */}
            <div className="bg-[#1C1933] border border-[#2C2850] rounded-3xl p-5 sm:p-6 space-y-4 text-[#F2F0FF] shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                    COMPLETE CURRICULUM DIRECTORY
                  </div>
                  <h2 className="text-xl font-extrabold text-white">
                    Your 10 Modules & {totalUnitsCount} Granular Lessons
                  </h2>
                </div>

                <span className="text-xs font-mono text-[#6EE7B0] font-bold">
                  100% Pure Educational Explanations • Zero Fictional Analogies
                </span>
              </div>

              {/* Search Bar across all 228 lessons */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#9A96B8] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={homeSearchQuery}
                  onChange={(e) => setHomeSearchQuery(e.target.value)}
                  placeholder="Search all 228 lessons, formulas, statutes, ratios, or textbook chapters..."
                  className="w-full bg-[#121022] border border-[#2C2850] rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white placeholder-[#9A96B8] focus:outline-none focus:border-[#9A82FF]"
                />
              </div>

              {/* Instant Search Results if query typed */}
              {homeSearchQuery.trim() !== '' ? (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-[#9A96B8]">
                    Found {homeMatchingLessons.length} matching lessons for "{homeSearchQuery}"
                  </div>
                  <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                    {homeMatchingLessons.map((item) => (
                      <div
                        key={item.unitId}
                        onClick={() => handleSelectUnit(item.moduleId, item.unitId)}
                        className="p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-bold text-[#9A82FF]">
                            {item.moduleCode} • Lesson {item.unitNumber}
                          </div>
                          <div className="text-sm font-bold text-white truncate">{item.title}</div>
                          <div className="text-xs text-[#9A96B8] truncate">
                            {item.statutoryOrFormulaAnchor}
                          </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold shrink-0">
                          Open Lesson →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* 10 Collapsible Module Cards (Like Trig's A–M All Lessons Accordion) */
                <div className="space-y-2.5">
                  {visibleModules.map((mod) => {
                    const isExpanded = expandedHomeModuleId === mod.moduleId;
                    const modRetainedCount = mod.units.filter((u) => {
                      const p = progressMap[u.unitId];
                      return (
                        p &&
                        [
                          'CP2_SLEEP_24H',
                          'CP3_RECONSOLIDATED_72H',
                          'CP4_WEEKLY_7D',
                          'CP5_MASTERY_30D',
                        ].includes(p.checkpoint)
                      );
                    }).length;
                    const modStartedCount = mod.units.filter((u) => {
                      const p = progressMap[u.unitId];
                      return p && p.checkpoint !== 'UNSTARTED';
                    }).length;

                    return (
                      <div
                        key={mod.moduleId}
                        className="rounded-2xl bg-[#121022] border border-[#2C2850] overflow-hidden"
                      >
                        {/* Module Header Row */}
                        <div
                          onClick={() =>
                            setExpandedHomeModuleId(isExpanded ? '' : mod.moduleId)
                          }
                          className="p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[#18152D] transition"
                        >
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-[#2B2840] border border-[#3A3563] text-[#F2F0FF] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                              M{mod.moduleNumber}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm sm:text-base font-extrabold text-white">
                                  {mod.title}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#1C1933] border border-[#2C2850] text-[10px] font-mono text-[#9A82FF]">
                                  {mod.code} • {mod.credits} Credits
                                </span>
                              </div>
                              <p className="text-xs text-[#9A96B8] truncate mt-0.5">
                                {mod.primaryTextbooks[0]}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenModuleEpub(mod.moduleId);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#1C1933] hover:bg-[#6D4AFF] border border-[#2C2850] text-xs font-bold text-[#F2F0FF] flex items-center gap-1.5 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-[#9A82FF]" />
                              <span className="hidden sm:inline">Read ePub</span>
                            </button>

                            <span
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                                modRetainedCount === mod.units.length
                                  ? 'bg-[#12301C] text-[#6EE7B0]'
                                  : modStartedCount > 0
                                  ? 'bg-[#3A2C10] text-[#F5C75B]'
                                  : 'bg-[#1C1933] text-[#9A96B8]'
                              }`}
                            >
                              {modRetainedCount} of {mod.units.length}
                            </span>

                            <ChevronDown
                              className={`w-4 h-4 text-[#9A96B8] transition-transform ${
                                isExpanded ? 'rotate-180 text-white' : ''
                              }`}
                            />
                          </div>
                        </div>

                        {/* Expanded Granular Lessons List inside Module */}
                        {isExpanded && (
                          <div className="p-3 pt-0 border-t border-[#2C2850] bg-[#161329] space-y-2">
                            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 px-1">
                              <span className="text-[11px] font-mono text-[#9A96B8]">
                                {mod.units.length} Granular Lessons in Module {mod.moduleNumber} (
                                {mod.code})
                              </span>
                              <button
                                onClick={() => handleOpenModuleEpub(mod.moduleId)}
                                className="text-xs font-bold text-[#9A82FF] hover:underline cursor-pointer"
                              >
                                Open Complete {mod.code} ePub Textbook →
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              {mod.units.map((u) => {
                                const uProg = progressMap[u.unitId];
                                const isRetained =
                                  uProg &&
                                  [
                                    'CP2_SLEEP_24H',
                                    'CP3_RECONSOLIDATED_72H',
                                    'CP4_WEEKLY_7D',
                                    'CP5_MASTERY_30D',
                                  ].includes(uProg.checkpoint);
                                const isStarted =
                                  uProg && uProg.checkpoint !== 'UNSTARTED';

                                return (
                                  <button
                                    key={u.unitId}
                                    onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                                    className="p-3 rounded-xl bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] text-left flex flex-col justify-between gap-2 transition cursor-pointer group"
                                  >
                                    <div className="space-y-1">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="px-2 py-0.5 rounded bg-[#121022] border border-[#2C2850] font-mono text-[11px] font-bold text-[#9A82FF]">
                                          {u.unitNumber}
                                        </span>
                                        <span
                                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                            isRetained
                                              ? 'bg-[#12301C] text-[#6EE7B0]'
                                              : isStarted
                                              ? 'bg-[#3A2C10] text-[#F5C75B]'
                                              : 'text-[#9A96B8]'
                                          }`}
                                        >
                                          {isRetained
                                            ? '24h Retained ✓'
                                            : isStarted
                                            ? 'In Progress'
                                            : '5 steps'}
                                        </span>
                                      </div>
                                      <div className="text-xs font-bold text-white group-hover:text-[#9A82FF] line-clamp-2 leading-snug">
                                        {u.title}
                                      </div>
                                    </div>
                                    <div className="text-[11px] font-mono text-[#9A96B8] truncate">
                                      {u.acrosticMnemonic}
                                    </div>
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
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            SECTION 2: IN-APP EPUB E-BOOK TEXTBOOK READER ('EPUB_TEXTBOOKS')
           ===================================================================== */}
        {mainSection === 'EPUB_TEXTBOOKS' && (
          <EpubTextbookReader
            initialModuleId={selectedModuleId}
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            SECTION 3: WORKING 24-HOUR RETENTION & REVIEW CENTER ('RETENTION_24H')
           ===================================================================== */}
        {mainSection === 'RETENTION_24H' && (
          <RetentionReviewCenter
            progressMap={progressMap}
            effectiveNowMs={effectiveNow}
            redVault={redVault}
            onRecordReviewPass={handleRecordUnitCheckpoint}
            onResolveRedVaultEntry={handleResolveRedVaultEntry}
            onOpenLessonInClassroom={(moduleId, unitId) => handleSelectUnit(moduleId, unitId)}
          />
        )}

        {/* =====================================================================
            SECTION 4: LESSON CLASSROOM ('CLASSROOM') — 100% SOLID OPAQUE SIDEBAR
           ===================================================================== */}
        {mainSection === 'CLASSROOM' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT SIDEBAR: 100% SOLID OPAQUE (`bg-[#1C1933]`, ZERO TRANSPARENCY) */}
            <aside
              className={`${
                mobileSidebarOpen ? 'block' : 'hidden lg:block'
              } lg:col-span-3 bg-[#1C1933] border border-[#2C2850] rounded-2xl p-3.5 space-y-3 lg:sticky lg:top-16 text-[#F2F0FF] shadow-xl`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#9A82FF] font-bold">
                  10 Modules • {totalUnitsCount} Lessons
                </span>
                <button
                  onClick={() => setMainSection('HOME')}
                  className="text-[11px] font-mono text-[#6EE7B0] hover:underline cursor-pointer"
                >
                  All Modules
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9A96B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter lessons..."
                  className="w-full bg-[#121022] border border-[#2C2850] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#9A82FF]"
                />
              </div>

              {/* Module Selector Dropdown */}
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9A96B8] mb-1">
                  Active Module
                </label>
                <select
                  value={activeModule.moduleId}
                  onChange={(e) => {
                    const nextMod = visibleModules.find((m) => m.moduleId === e.target.value);
                    if (nextMod) {
                      handleSelectUnit(nextMod.moduleId, nextMod.units[0].unitId);
                    }
                  }}
                  aria-label="Select Active Module"
                  className="w-full bg-[#121022] border border-[#2C2850] rounded-xl px-2.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#9A82FF]"
                >
                  {visibleModules.map((m) => (
                    <option key={m.moduleId} value={m.moduleId}>
                      M{m.moduleNumber} ({m.code}): {m.title} ({m.units.length})
                    </option>
                  ))}
                </select>
              </div>

              {/* Lesson List for Active Module */}
              <div className="space-y-1 max-h-[520px] overflow-y-auto pr-1">
                {activeModule.units
                  .filter((u) => {
                    if (!searchQuery.trim()) return true;
                    const q = searchQuery.toLowerCase();
                    return (
                      u.title.toLowerCase().includes(q) ||
                      u.unitNumber.toLowerCase().includes(q) ||
                      u.coreTopics.some((t) => t.toLowerCase().includes(q))
                    );
                  })
                  .map((u) => {
                    const uProg = progressMap[u.unitId];
                    const isSelected = u.unitId === activeUnitSummary.unitId;
                    const is24hDone =
                      uProg &&
                      [
                        'CP2_SLEEP_24H',
                        'CP3_RECONSOLIDATED_72H',
                        'CP4_WEEKLY_7D',
                        'CP5_MASTERY_30D',
                      ].includes(uProg.checkpoint);
                    const isEncoded = uProg && uProg.checkpoint !== 'UNSTARTED';

                    return (
                      <button
                        key={u.unitId}
                        onClick={() => handleSelectUnit(activeModule.moduleId, u.unitId)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-start justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[#6D4AFF] border-[#9A82FF] text-white font-bold shadow'
                            : 'bg-[#121022] border-[#2C2850] text-[#F2F0FF] hover:border-[#6D4AFF]'
                        }`}
                      >
                        <div className="leading-snug">
                          <span className="font-mono font-bold mr-1.5">{u.unitNumber}</span>
                          <span>{u.title}</span>
                        </div>
                        <div className="shrink-0 mt-0.5">
                          {is24hDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B0]" />
                          ) : isEncoded ? (
                            <Clock className="w-3.5 h-3.5 text-[#F5C75B]" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-[#9A96B8]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </aside>

            {/* RIGHT 9 COLS: FOCUSED CLASSROOM CANVAS */}
            <main className="lg:col-span-9 space-y-4 min-w-0">
              {/* Top Lesson Header Card — 100% Solid Opaque */}
              <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 sm:p-5 space-y-4 text-[#F2F0FF]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#6D4AFF] text-white">
                      {activeModule.code} • LESSON {fullUnit.unitNumber}
                    </span>
                    <span className="text-xs font-mono text-[#9A96B8]">
                      {fullUnit.prescribedTextbookChapters[0]}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenModuleEpub(activeModule.moduleId)}
                      className="px-2.5 py-1 rounded-lg bg-[#121022] hover:bg-[#2B2840] border border-[#2C2850] text-xs font-bold text-[#9A82FF] flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open in ePub Reader</span>
                    </button>
                    <button
                      onClick={() => handleStepUnit('PREV')}
                      className="px-2.5 py-1 rounded-lg bg-[#121022] hover:bg-[#2B2840] border border-[#2C2850] text-xs text-white flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <button
                      onClick={() => handleStepUnit('NEXT')}
                      className="px-2.5 py-1 rounded-lg bg-[#121022] hover:bg-[#2B2840] border border-[#2C2850] text-xs text-white flex items-center gap-1 cursor-pointer"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h1 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                    {fullUnit.title}
                  </h1>
                  <p className="text-xs text-[#9A96B8] mt-1">
                    Memory Structure Code:{' '}
                    <strong className="text-[#F5C75B] font-mono">
                      {fullUnit.memoryPalace.acrosticMasterMnemonic}
                    </strong>{' '}
                    • Governing Rule:{' '}
                    <span className="text-[#6EE7B0] font-mono">
                      {activeUnitSummary.statutoryOrFormulaAnchor}
                    </span>
                  </p>
                </div>

                {/* 5-Tab Lesson Navigation Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
                  {CLASS_TABS.map((t) => {
                    const active = activeClassTab === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setActiveClassTab(t.id)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-extrabold shadow'
                            : t.done
                            ? 'bg-[#12301C] text-[#6EE7B0] border-[#1B7F43]'
                            : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                        }`}
                      >
                        <span className="text-xs truncate">{t.label}</span>
                        {t.done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* =========================================================
                  TAB 1: THE LESSON (PURE EDUCATIONAL BREAKDOWN + AUDIO + TEXTBOOK)
                 ========================================================= */}
              {activeClassTab === 'TAB_1_THE_CLASS' && (
                <div className="space-y-4">
                  {/* 1. First-Principles Educational Breakdown (3 Progressive Steps — Zero Fictional Analogies) */}
                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-4 text-[#F2F0FF]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2850] pb-3">
                      <div>
                        <span className="text-[11px] font-mono uppercase font-bold text-[#9A82FF]">
                          STEP-BY-STEP EDUCATIONAL EXPLANATION (CLEAR TO ANY LEVEL OF INTELLECT)
                        </span>
                        <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                          First-Principles Concept Breakdown, Mechanics & Statutory Rule
                        </h2>
                      </div>

                      <button
                        onClick={() => setShowWarmupDilemma((prev) => !prev)}
                        className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-[#9A82FF] cursor-pointer"
                      >
                        {showWarmupDilemma ? 'Hide Pre-Check' : 'Try 30s Pre-Check Question'}
                      </button>
                    </div>

                    {/* Optional 30s Warm-Up Pre-Check */}
                    {showWarmupDilemma && (
                      <div className="p-4 rounded-xl bg-[#121022] border border-[#6D4AFF]/50 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#9A82FF]">
                            30-Second Pre-Check: Predict the Governing Rule Before Reading
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-[#9A96B8]">Confidence:</span>
                            {([33, 66, 100] as ConfidenceBet[]).map((bet) => (
                              <button
                                key={bet}
                                onClick={() => setPretestConfidence(bet)}
                                className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold cursor-pointer ${
                                  pretestConfidence === bet
                                    ? 'bg-[#6D4AFF] text-white'
                                    : 'bg-[#1C1933] text-[#9A96B8]'
                                }`}
                              >
                                {bet}%
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-white font-semibold">
                          {fullUnit.pretestDilemma.question}
                        </p>
                        <div className="space-y-1.5">
                          {fullUnit.pretestDilemma.options.map((opt) => {
                            const chosen = selectedPretestOptId === opt.id;
                            const revealed = selectedPretestOptId !== null;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => handleAnswerPretest(opt.id, opt.isCorrect)}
                                className={`w-full text-left p-2.5 rounded-lg border text-xs transition cursor-pointer ${
                                  !revealed
                                    ? 'bg-[#1C1933] border-[#2C2850] text-[#F2F0FF] hover:border-[#9A82FF]'
                                    : opt.isCorrect
                                    ? 'bg-[#12301C] border-[#6EE7B0] text-[#6EE7B0]'
                                    : chosen
                                    ? 'bg-[#3A1A24] border-[#FF8A8F] text-[#FF8A8F]'
                                    : 'bg-[#121022] border-[#2C2850] text-[#9A96B8]'
                                }`}
                              >
                                <div>{opt.label}</div>
                                {revealed && (chosen || opt.isCorrect) && (
                                  <div className="mt-1 text-[11px] text-white/90">
                                    → {opt.immediateFeedback}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 3 Progressive Educational Explanation Cards (Foundation -> Mechanics -> Exam Synthesis) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-2">
                        <div className="flex items-center gap-2 text-[#9A82FF] font-bold text-xs">
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>1. Plain-English Foundation</span>
                        </div>
                        <p className="text-xs text-[#F2F0FF] leading-relaxed">
                          {activeUnitSummary.streetScenarioSummary}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-2">
                        <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                          <Layers className="w-4 h-4 shrink-0" />
                          <span>2. Structural & Formula Mechanics</span>
                        </div>
                        <p className="text-xs text-[#F2F0FF] leading-relaxed">
                          {activeUnitSummary.fieldOpsScenarioSummary}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] space-y-2">
                        <div className="flex items-center gap-2 text-[#6EE7B0] font-bold text-xs">
                          <GraduationCap className="w-4 h-4 shrink-0" />
                          <span>3. Academic & Exam Mastery</span>
                        </div>
                        <p className="text-xs text-[#F2F0FF] leading-relaxed">
                          {activeUnitSummary.boardroomScenarioSummary}
                        </p>
                      </div>
                    </div>

                    {/* Core Statutory / Mathematical Formula Lock Banner */}
                    <div className="p-4 rounded-xl bg-[#121022] border border-[#6D4AFF]/50 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[11px] font-mono uppercase text-[#9A82FF] font-bold">
                          CORE FORMULA, STATUTE & MEMORY CODE TO COMMIT TO MEMORY
                        </div>
                        <div className="text-xs sm:text-sm font-mono font-bold text-white">
                          {activeUnitSummary.statutoryOrFormulaAnchor}
                        </div>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg bg-[#6D4AFF]/20 border border-[#9A82FF]/40 text-xs font-mono font-bold text-[#F5C75B]">
                        Code: {activeUnitSummary.acrosticMnemonic}
                      </div>
                    </div>
                  </div>

                  {/* 2. Audio Lecture Player */}
                  <DualHostAudioPlayer
                    unitTitle={`Lesson ${fullUnit.unitNumber}: ${fullUnit.title}`}
                    script={fullUnit.audioPodcastScript}
                  />

                  {/* 3. Complete Textbook Notes, Tables & Worked Calculations */}
                  <div className="space-y-4">
                    {fullUnit.textbookBlueprint.map((section, idx) => (
                      <div
                        key={idx}
                        className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-4 text-[#F2F0FF]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2850] pb-3">
                          <h3 className="text-base font-bold text-white">{section.heading}</h3>
                          <span className="text-xs font-mono text-[#9A82FF] bg-[#121022] border border-[#2C2850] px-2.5 py-1 rounded">
                            {section.textbookCitation}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#F2F0FF] leading-relaxed">
                          {section.corePrinciple}
                        </p>

                        {section.keyTableOrComparison && (
                          <div className="overflow-x-auto rounded-xl border border-[#2C2850]">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-[#121022] text-[#9A96B8] border-b border-[#2C2850]">
                                  {section.keyTableOrComparison.headers.map((h, hIdx) => (
                                    <th key={hIdx} className="p-3 font-bold">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#2C2850] bg-[#161329]">
                                {section.keyTableOrComparison.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-[#1C1933]">
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className={`p-3 align-top leading-relaxed ${
                                          cIdx === 0
                                            ? 'font-bold text-[#9A82FF]'
                                            : 'text-[#F2F0FF]'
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
                          <div className="p-4 rounded-xl bg-[#121022] border border-[#6D4AFF]/40 space-y-1">
                            <div className="text-xs font-mono font-bold text-[#9A82FF]">
                              {section.formulaOrStatuteBox.title}
                            </div>
                            <div className="text-sm font-mono font-bold text-white">
                              {section.formulaOrStatuteBox.expression}
                            </div>
                            <p className="text-xs text-[#9A96B8] leading-relaxed">
                              {section.formulaOrStatuteBox.interpretation}
                            </p>
                          </div>
                        )}

                        {section.workedCalculationExample && (
                          <div className="p-4 rounded-xl bg-[#121022] border border-[#1B7F43] space-y-2.5">
                            <div className="text-xs font-mono font-bold uppercase text-[#6EE7B0]">
                              STEP-BY-STEP WORKED EXAMPLE: {section.workedCalculationExample.title}
                            </div>
                            <p className="text-xs text-[#F2F0FF] font-medium">
                              <strong>Scenario:</strong>{' '}
                              {section.workedCalculationExample.scenario}
                            </p>
                            <div className="space-y-1.5 font-mono text-xs text-white">
                              {section.workedCalculationExample.steps.map((st, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="p-2 rounded bg-[#1C1933] border border-[#2C2850]"
                                >
                                  {st}
                                </div>
                              ))}
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#12301C] border border-[#6EE7B0]/40 text-xs font-bold text-[#6EE7B0]">
                              Conclusion: {section.workedCalculationExample.finalConclusion}
                            </div>
                          </div>
                        )}

                        <div className="p-3 rounded-xl bg-[#121022] border border-[#2C2850] flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#6EE7B0] shrink-0 mt-0.5" />
                          <div className="text-xs text-[#F2F0FF]">
                            <strong className="text-[#6EE7B0]">How to Score 100% in Exams:</strong>{' '}
                            {section.examMarkRubricTip}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 3.5 Integrated Library eBooks, Textbook Figures & Video Lectures for This Module */}
                  {(() => {
                    const moduleLibraryBooks = COMPLETE_19_LIBRARY_BOOKS_VAULT.filter(
                      (b) =>
                        b.primaryModuleId === activeModule.moduleId ||
                        b.relatedModuleIds.includes(activeModule.moduleId)
                    );
                    const moduleFigures = moduleLibraryBooks.flatMap((b) =>
                      b.galleryImages.slice(0, 4).map((img) => ({ ...img, bookTitle: b.title, bookId: b.bookId }))
                    );
                    const moduleVideos = moduleLibraryBooks.flatMap((b) =>
                      b.videoLinks.slice(0, 4).map((v) => ({ ...v, bookTitle: b.title }))
                    );

                    return (
                      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-5 text-[#F2F0FF]">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2850] pb-3">
                          <div>
                            <span className="text-[11px] font-mono uppercase font-bold text-[#6EE7B0]">
                              LIBRARY EBOOKS, VISUAL FIGURES & VIDEO LECTURES FOR MODULE {activeModule.code}
                            </span>
                            <h3 className="text-base font-extrabold text-white mt-0.5">
                              {moduleLibraryBooks.length} Full Library Books • {moduleFigures.length} Visual Figures • {moduleVideos.length} Video Lectures
                            </h3>
                          </div>
                          <button
                            onClick={() => handleOpenModuleEpub(activeModule.moduleId)}
                            className="px-3.5 py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Library className="w-3.5 h-3.5" />
                            <span>Open All {moduleLibraryBooks.length} Books in ePub Reader →</span>
                          </button>
                        </div>

                        {/* Module Books Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {moduleLibraryBooks.map((mb) => (
                            <div
                              key={mb.bookId}
                              onClick={() => handleOpenModuleEpub(activeModule.moduleId)}
                              className="p-3 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] flex items-start gap-3 cursor-pointer transition"
                            >
                              {mb.coverImageUrl && (
                                <img
                                  src={mb.coverImageUrl}
                                  alt={mb.title}
                                  className="w-12 h-16 object-cover rounded-lg border border-[#2C2850] shrink-0"
                                />
                              )}
                              <div className="min-w-0 space-y-1">
                                <div className="text-xs font-bold text-white line-clamp-2 leading-snug">
                                  {mb.title}
                                </div>
                                <div className="text-[11px] font-mono text-[#6EE7B0]">
                                  {mb.totalChapters} Ch • {mb.totalImages} Fig • {mb.videoLinks.length} Videos
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Module Visual Figures */}
                        {moduleFigures.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-mono font-bold text-[#9A82FF] flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>TEXTBOOK FIGURES & DIAGRAMS FOR {activeModule.code}</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {moduleFigures.slice(0, 4).map((fig, fIdx) => (
                                <div
                                  key={fIdx}
                                  onClick={() => handleOpenModuleEpub(activeModule.moduleId)}
                                  className="rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] overflow-hidden cursor-pointer flex flex-col justify-between"
                                >
                                  <img
                                    src={fig.url}
                                    alt={fig.caption}
                                    className="w-full h-32 object-contain bg-white p-1.5"
                                  />
                                  <div className="p-2 text-[10px] text-[#F2F0FF] line-clamp-2">
                                    {fig.caption}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Module Video Lectures */}
                        {moduleVideos.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-mono font-bold text-[#F5C75B] flex items-center gap-1.5">
                              <Video className="w-3.5 h-3.5" />
                              <span>EMBEDDED BOOK VIDEO LECTURES & MULTIMEDIA LINKS</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {moduleVideos.slice(0, 6).map((vid, vIdx) => (
                                <a
                                  key={vIdx}
                                  href={vid.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-3 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#F5C75B] flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[10px] font-mono text-rose-400 font-bold">
                                      VIDEO • {vid.bookTitle}
                                    </div>
                                    <div className="text-xs font-bold text-white truncate">
                                      {vid.contextTitle}
                                    </div>
                                    <div className="text-[10px] font-mono text-[#9A96B8] truncate">
                                      {vid.url}
                                    </div>
                                  </div>
                                  <ExternalLink className="w-4 h-4 text-[#9A82FF] shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Next Step Footer Bar */}
                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#9A96B8]">
                      Finished reading the lesson notes? Walk the 5 Concept Stations next to lock it
                      into spatial memory.
                    </span>
                    <button
                      onClick={() => setActiveClassTab('TAB_2_MEMORY_PALACE')}
                      className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs cursor-pointer"
                    >
                      Next: Step 2 Concept Map →
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 2: VISUAL CONCEPT MAP & MEMORY PALACE
                 ========================================================= */}
              {activeClassTab === 'TAB_2_MEMORY_PALACE' && (
                <div className="space-y-4">
                  <MemoryPalaceCanvas
                    room={fullUnit.memoryPalace}
                    walkedLociIds={activeUnitProgress?.palaceWalkedLociIds || []}
                    onInspectLocus={handleInspectLocus}
                  />

                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveClassTab('TAB_1_THE_CLASS')}
                      className="px-4 py-2 rounded-xl bg-[#121022] border border-[#2C2850] text-xs text-white cursor-pointer"
                    >
                      ← Back to Lesson Notes
                    </button>
                    <button
                      onClick={() => setActiveClassTab('TAB_3_PRACTICE_LAB')}
                      className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs cursor-pointer"
                    >
                      Next: Step 3 Calculator Lab →
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 3: HANDS-ON CALCULATOR & LAW LAB
                 ========================================================= */}
              {activeClassTab === 'TAB_3_PRACTICE_LAB' && (
                <div className="space-y-4">
                  <InteractiveSimulators activeModuleId={activeModule.moduleId} />

                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveClassTab('TAB_2_MEMORY_PALACE')}
                      className="px-4 py-2 rounded-xl bg-[#121022] border border-[#2C2850] text-xs text-white cursor-pointer"
                    >
                      ← Back to Concept Map
                    </button>
                    <button
                      onClick={() => setActiveClassTab('TAB_4_EXPLAIN_IT')}
                      className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs cursor-pointer"
                    >
                      Next: Step 4 Self-Explanation →
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 4: EXPLAIN IT (SELF-EXPLANATION CLARITY CHECK)
                 ========================================================= */}
              {activeClassTab === 'TAB_4_EXPLAIN_IT' && (
                <div className="space-y-4">
                  <FeynmanVoiceExaminer
                    challenge={fullUnit.feynmanChallenge}
                    savedTranscript={activeUnitProgress?.feynmanTranscript}
                    onPassFeynman={handlePassFeynman}
                  />

                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveClassTab('TAB_3_PRACTICE_LAB')}
                      className="px-4 py-2 rounded-xl bg-[#121022] border border-[#2C2850] text-xs text-white cursor-pointer"
                    >
                      ← Back to Calculator Lab
                    </button>
                    <button
                      onClick={() => setActiveClassTab('TAB_5_24H_TEST')}
                      className="px-5 py-2.5 rounded-xl bg-[#1B7F43] hover:bg-[#229952] text-white font-bold text-xs cursor-pointer"
                    >
                      Next: Step 5 24-Hour Retention Test →
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 5: 24-HOUR RETENTION TEST
                 ========================================================= */}
              {activeClassTab === 'TAB_5_24H_TEST' && (
                <div className="space-y-4">
                  <CheckpointExamAndRedVault
                    unit={fullUnit}
                    progress={activeUnitProgress}
                    effectiveNowMs={effectiveNow}
                    redVaultEntries={redVault}
                    onPassCheckpointGate={handlePassCheckpointGate}
                    onResolveRedVaultEntry={handleResolveRedVaultEntry}
                  />

                  <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveClassTab('TAB_4_EXPLAIN_IT')}
                      className="px-4 py-2 rounded-xl bg-[#121022] border border-[#2C2850] text-xs text-white cursor-pointer"
                    >
                      ← Back to Explain It
                    </button>
                    <button
                      onClick={() => handleStepUnit('NEXT')}
                      className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs cursor-pointer"
                    >
                      Proceed to Next Lesson →
                    </button>
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
