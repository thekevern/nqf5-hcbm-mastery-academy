import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Brain,
  Building2,
  Clock,
  CheckCircle2,
  Sparkles,
  QrCode,
  Calculator,
  Scale,
  Layers,
  FastForward,
  Moon,
  Flame,
  ShieldCheck,
  Search,
  GraduationCap,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Volume2,
  Mic,
  MapPin,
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
import { MemoryPalaceCanvas } from './components/MemoryPalaceCanvas';
import { DualHostAudioPlayer, FeynmanVoiceExaminer } from './components/DualHostAudioAndFeynman';
import { InteractiveSimulators } from './components/InteractiveSimulators';
import { CheckpointExamAndRedVault } from './components/CheckpointExamAndRedVault';
import { WakefulRestOverlay } from './components/WakefulRestOverlay';

const STORAGE_KEY_PROGRESS = 'nqf5_hcbm_consolidation_progress_v2';
const STORAGE_KEY_INSTITUTION = 'nqf5_hcbm_institution_v2';
const STORAGE_KEY_RED_VAULT = 'nqf5_hcbm_red_vault_v2';

type LessonStageId =
  | 'STAGE_1_PRETEST'
  | 'STAGE_2_3_MEMORY_PALACE'
  | 'STAGE_4_TEXTBOOK_AUDIO'
  | 'STAGE_5_SIMULATOR_LAB'
  | 'STAGE_6_FEYNMAN_VOICE'
  | 'STAGE_7_COLD_RECALL_GATE';

export default function App() {
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionId>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_INSTITUTION) as InstitutionId | null;
    return saved || 'UNIVERSAL';
  });

  const [timeTravelMode, setTimeTravelMode] = useState<TimeTravelMode>('REAL_TIME');
  const [sleepQuality, setSleepQuality] = useState<SleepQualityTier>('FULL_SWS_7H_PLUS');
  const [activeTopView, setActiveTopView] = useState<
    'GUIDED_PLAYER' | 'SYLLABUS_MAP' | 'TEXTBOOKS_STATUTES' | 'RETENTION_TELEMETRY'
  >('GUIDED_PLAYER');

  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('M01_U03');
  const [activeStage, setActiveStage] = useState<LessonStageId>('STAGE_1_PRETEST');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [wakefulRestSeconds, setWakefulRestSeconds] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Stage 1 Pretest State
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
  const encodedUnitsCount = Object.values(progressMap).filter(
    (p) => p.checkpoint !== 'UNSTARTED'
  ).length;
  const consolidated24hCount = Object.values(progressMap).filter((p) =>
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
    setActiveStage('STAGE_1_PRETEST');
    setActiveTopView('GUIDED_PLAYER');
    setDrawerOpen(false);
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
          userWrongAnswer: wrongOpt?.label || 'Incorrect Pretest Choice',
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

  const STAGES: { id: LessonStageId; stepNum: string; label: string; icon: any }[] = [
    { id: 'STAGE_1_PRETEST', stepNum: '1', label: '30s Street Dilemma Pretest', icon: HelpCircle },
    {
      id: 'STAGE_2_3_MEMORY_PALACE',
      stepNum: '2 & 3',
      label: 'Illustrated Memory Palace & Triad Stories',
      icon: MapPin,
    },
    {
      id: 'STAGE_4_TEXTBOOK_AUDIO',
      stepNum: '4',
      label: 'Full Textbook Canon & 2-Host Audio',
      icon: BookOpen,
    },
    {
      id: 'STAGE_5_SIMULATOR_LAB',
      stepNum: '5',
      label: 'Interactive Quantitative & Law Lab',
      icon: Calculator,
    },
    {
      id: 'STAGE_6_FEYNMAN_VOICE',
      stepNum: '6',
      label: 'Mic Feynman Apprentice Check',
      icon: Mic,
    },
    {
      id: 'STAGE_7_COLD_RECALL_GATE',
      stepNum: '7',
      label: '24h Post-Sleep Cold-Recall Gate',
      icon: ShieldCheck,
    },
  ];

  const currentStageIdx = STAGES.findIndex((s) => s.id === activeStage);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Full-Screen Pitch-Black Eyes-Closed Wakeful Rest Overlay (Dewar et al. 2012) */}
      <WakefulRestOverlay
        secondsRemaining={wakefulRestSeconds}
        onClose={() => setWakefulRestSeconds(null)}
      />

      {/* Top Sovereign Command Header */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs hover:bg-amber-400 transition cursor-pointer shadow"
            >
              <Menu className="w-4 h-4" />
              <span>All 10 Modules / {totalUnitsCount} Units</span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-amber-400">
                  MODULE {String(activeModule.moduleNumber).padStart(2, '0')} • UNIT{' '}
                  {activeUnitSummary.unitNumber}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Storage Strength: {checkpointStatus.provenStorageStrengthPercent}%
                </span>
                {redVault.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Red-Vault: {redVault.length}
                  </span>
                )}
              </div>
              <h1 className="text-sm font-bold text-white truncate max-w-xl">
                {activeUnitSummary.title}
              </h1>
            </div>
          </div>

          {/* Right Controls: Institution Filter + Time-Travel Simulator + 6m Blackout Rest + iPhone QR */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <select
                value={selectedInstitution}
                onChange={(e) => setSelectedInstitution(e.target.value as InstitutionId)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
                aria-label="Institution Filter"
              >
                {SA_INSTITUTIONS.map((inst) => (
                  <option key={inst.id} value={inst.id} className="bg-slate-900 text-slate-100">
                    {inst.name} ({inst.saqaId})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 bg-slate-950 border border-emerald-500/30 rounded-lg px-2 py-1">
              <FastForward className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-mono text-emerald-300">Gate Clock:</span>
              {(
                [
                  { id: 'REAL_TIME', label: 'Real' },
                  { id: 'PLUS_20M', label: '+20m' },
                  { id: 'PLUS_24H', label: '+24h Sleep' },
                  { id: 'PLUS_72H', label: '+72h' },
                  { id: 'PLUS_7D', label: '+7d' },
                  { id: 'PLUS_30D', label: '+30d' },
                ] as { id: TimeTravelMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setTimeTravelMode(m.id)}
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded transition cursor-pointer ${
                    timeTravelMode === m.id
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setWakefulRestSeconds(360)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/15 border border-indigo-500/40 text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
              title="Launch Full-Screen Black Eyes-Closed 6-Minute Hippocampal Replay Screen"
            >
              <Brain className="w-3.5 h-3.5 text-indigo-400" />
              <span>6m Eyes-Closed Replay</span>
            </button>

            <button
              onClick={() => setShowQrModal(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>iPhone QR</span>
            </button>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="max-w-[1600px] mx-auto mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'GUIDED_PLAYER', label: '7-Stage Guided Lesson & Memory Palace Player', icon: Sparkles },
                { id: 'SYLLABUS_MAP', label: `Full 10-Module / ${totalUnitsCount}-Unit Curriculum Map`, icon: Layers },
                { id: 'TEXTBOOKS_STATUTES', label: 'Prescribed SA Textbooks & Statutory Act Vault', icon: Scale },
                { id: 'RETENTION_TELEMETRY', label: '24h Post-Sleep Retention & Ebbinghaus Telemetry', icon: Clock },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveTopView(v.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeTopView === v.id
                      ? 'bg-slate-100 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white bg-slate-950/60 border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            CP0 Encoded: <strong className="text-amber-400">{encodedUnitsCount}/{totalUnitsCount}</strong> •
            24h Sleep-Consolidated: <strong className="text-emerald-400">{consolidated24hCount}/{totalUnitsCount}</strong>
          </div>
        </div>
      </header>

      {/* Collapsible 10-Module / 74-Unit Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex">
          <div className="w-full max-w-2xl bg-slate-900 border-r border-slate-800 h-full flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  Complete NQF Level 5 Higher Certificate Curriculum ({totalUnitsCount} Units)
                </h2>
                <p className="text-xs text-slate-400">
                  Select any Module and Unit to launch its 7-Stage Guided Lesson & Memory Palace
                </p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold uppercase text-amber-400 mb-2">
                  10 Canonical Modules
                </div>
                {visibleModules.map((mod) => (
                  <button
                    key={mod.moduleId}
                    onClick={() => setSelectedModuleId(mod.moduleId)}
                    className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      mod.moduleId === activeModule.moduleId
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between text-[10px] font-mono text-amber-400">
                      <span>MODULE {String(mod.moduleNumber).padStart(2, '0')}</span>
                      <span>{mod.units.length} Units • {mod.credits} Cr</span>
                    </div>
                    <div className="text-xs font-bold mt-0.5">{mod.title}</div>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold uppercase text-emerald-400 mb-2">
                  Units in Module {String(activeModule.moduleNumber).padStart(2, '0')}
                </div>
                {activeModule.units.map((u) => {
                  const st = evaluateCheckpointAvailability(progressMap[u.unitId], effectiveNow);
                  return (
                    <button
                      key={u.unitId}
                      onClick={() => handleSelectUnit(activeModule.moduleId, u.unitId)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        u.unitId === activeUnitSummary.unitId
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-amber-300 font-bold">UNIT {u.unitNumber}</span>
                        <span className="text-emerald-400">Storage: {st.provenStorageStrengthPercent}%</span>
                      </div>
                      <div className="text-xs font-semibold mt-0.5">{u.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{u.textbookReference}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* MAIN VIEWPORT */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto p-4 space-y-4">
        {activeTopView === 'GUIDED_PLAYER' && (
          <>
            {/* 7-Stage Linear Guided Progress Stepper (One Cognitive Stage at a Time) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {STAGES.map((st, idx) => {
                  const Icon = st.icon;
                  const isCurrent = st.id === activeStage;
                  const isCompleted = idx < currentStageIdx;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setActiveStage(st.id)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-amber-500 text-slate-950 border-white font-extrabold shadow-lg'
                          : isCompleted
                          ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200 hover:border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span>STAGE {st.stepNum}</span>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-xs font-bold mt-1 leading-tight">{st.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ACTIVE STAGE VIEWPORT (ONE FOCUSED STAGE AT A TIME) */}
            {activeStage === 'STAGE_1_PRETEST' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      STAGE 1: PRODUCTIVE FAILURE & PRETESTING EFFECT (KAPUR, 2008; RICHLAND ET AL., 2009)
                    </span>
                    <h2 className="text-xl font-bold text-white mt-1">
                      Unit {fullUnit.unitNumber}: {fullUnit.title} — 30-Second Street Dilemma
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {fullUnit.pretestDilemma.whyPretestMatters}
                    </p>
                  </div>
                  <div className="text-xs font-mono text-amber-300 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg">
                    Prescribed: {fullUnit.prescribedTextbookChapters.join(', ')}
                  </div>
                </div>

                {/* Real-World Scenario Dilemma Box */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3">
                  <div className="text-xs font-mono uppercase font-bold text-amber-400">
                    The Real-World Dilemma (Make a Gut Call Before Seeing the Lesson)
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {fullUnit.pretestDilemma.scenarioContext}
                  </p>
                  <div className="text-base font-bold text-white pt-1">
                    {fullUnit.pretestDilemma.question}
                  </div>
                </div>

                {/* Step A: Confidence Bet */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-300">
                    1. Select Your Confidence Bet Before Clicking Your Answer:
                  </span>
                  <div className="flex items-center gap-2">
                    {([33, 66, 100] as ConfidenceBet[]).map((bet) => (
                      <button
                        key={bet}
                        onClick={() => setPretestConfidence(bet)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                          pretestConfidence === bet
                            ? 'bg-indigo-500 text-slate-950 border-white'
                            : 'bg-slate-900 text-slate-300 border-slate-700'
                        }`}
                      >
                        {bet === 33 ? '33% Guessing' : bet === 66 ? '66% Fairly Sure' : '100% Certain'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step B: Decision Options */}
                <div className="space-y-3">
                  {fullUnit.pretestDilemma.options.map((opt) => {
                    const isPicked = selectedPretestOptId === opt.id;
                    return (
                      <div key={opt.id} className="space-y-2">
                        <button
                          onClick={() => handleAnswerPretest(opt.id, opt.isCorrect)}
                          className={`w-full text-left p-4 rounded-xl border transition cursor-pointer ${
                            isPicked
                              ? opt.isCorrect
                                ? 'bg-emerald-500/20 border-emerald-400 text-white'
                                : 'bg-rose-500/20 border-rose-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-amber-400/60'
                          }`}
                        >
                          <div className="text-xs font-bold">{opt.label}</div>
                        </button>
                        {isPicked && (
                          <div
                            className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                              opt.isCorrect
                                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                                : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                            }`}
                          >
                            {opt.immediateFeedback}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeStage === 'STAGE_2_3_MEMORY_PALACE' && (
              <MemoryPalaceCanvas
                room={fullUnit.memoryPalace}
                walkedLociIds={activeUnitProgress?.palaceWalkedLociIds || []}
                onInspectLocus={handleInspectLocus}
              />
            )}

            {activeStage === 'STAGE_4_TEXTBOOK_AUDIO' && (
              <div className="space-y-5">
                {/* In-App Dual-Host Audio Overview Podcast Player */}
                <DualHostAudioPlayer
                  unitTitle={`Unit ${fullUnit.unitNumber}: ${fullUnit.title}`}
                  script={fullUnit.audioPodcastScript}
                />

                {/* Complete Self-Contained Textbook Sections, Tables, Formulas & Exam Rubrics */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div className="border-b border-slate-800 pb-4">
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      STAGE 4: COMPLETE SELF-CONTAINED TEXTBOOK, STATUTORY & EXAM RUBRIC BLUEPRINT
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      Unit {fullUnit.unitNumber}: {fullUnit.title}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Prescribed Source: {fullUnit.prescribedTextbookChapters.join(' | ')} •{' '}
                      {fullUnit.saqaExitOutcomeAlignment}
                    </p>
                  </div>

                  {fullUnit.textbookBlueprint.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-amber-300">{sec.heading}</h4>
                        <span className="text-xs font-mono text-slate-400">
                          {sec.textbookCitation}
                        </span>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed">{sec.corePrinciple}</p>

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
                        <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-1.5">
                          <div className="text-xs font-bold text-indigo-300">
                            {sec.formulaOrStatuteBox.title}
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-900 font-mono text-xs font-bold text-amber-300">
                            {sec.formulaOrStatuteBox.expression}
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {sec.formulaOrStatuteBox.interpretation}
                          </p>
                        </div>
                      )}

                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                        <strong>How to Score 100% on the Exam Rubric:</strong> {sec.examMarkRubricTip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStage === 'STAGE_5_SIMULATOR_LAB' && (
              <InteractiveSimulators defaultModuleId={activeModule.moduleId} />
            )}

            {activeStage === 'STAGE_6_FEYNMAN_VOICE' && (
              <FeynmanVoiceExaminer
                challenge={fullUnit.feynmanChallenge}
                savedTranscript={activeUnitProgress?.feynmanLastTranscript}
                onPassFeynman={handlePassFeynman}
              />
            )}

            {activeStage === 'STAGE_7_COLD_RECALL_GATE' && (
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

            {/* Bottom Stage Navigation Footer */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => {
                  if (currentStageIdx > 0) {
                    setActiveStage(STAGES[currentStageIdx - 1].id);
                  }
                }}
                disabled={currentStageIdx === 0}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  currentStageIdx > 0
                    ? 'bg-slate-800 text-white hover:bg-slate-700 cursor-pointer'
                    : 'bg-slate-950 text-slate-600 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Stage</span>
              </button>

              <div className="text-xs font-mono text-slate-400">
                Unit {fullUnit.unitNumber} • Stage {currentStageIdx + 1} of {STAGES.length}
              </div>

              {currentStageIdx < STAGES.length - 1 ? (
                <button
                  onClick={() => setActiveStage(STAGES[currentStageIdx + 1].id)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition cursor-pointer"
                >
                  <span>Proceed to Stage {STAGES[currentStageIdx + 1].stepNum}: {STAGES[currentStageIdx + 1].label}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition cursor-pointer"
                >
                  <span>Select Next Curriculum Unit</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </>
        )}

        {activeTopView === 'SYLLABUS_MAP' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">
                Complete Zero-Gap NQF Level 5 Higher Certificate Curriculum Map (10 Modules •{' '}
                {totalUnitsCount} Units)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Click any unit card below to launch its 7-Stage Guided Lesson & Illustrated Memory
                Palace.
              </p>
            </div>

            <div className="space-y-6">
              {visibleModules.map((mod) => (
                <div
                  key={mod.moduleId}
                  className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs font-mono font-bold text-amber-400">
                        MODULE {String(mod.moduleNumber).padStart(2, '0')} • {mod.code}
                      </span>
                      <h3 className="text-lg font-bold text-white">{mod.title}</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {mod.credits} Credits • {mod.units.length} Units
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {mod.units.map((u) => {
                      const st = evaluateCheckpointAvailability(progressMap[u.unitId], effectiveNow);
                      return (
                        <button
                          key={u.unitId}
                          onClick={() => handleSelectUnit(mod.moduleId, u.unitId)}
                          className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400 transition cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="font-bold text-amber-400">UNIT {u.unitNumber}</span>
                              <span className="text-emerald-400">
                                Storage: {st.provenStorageStrengthPercent}%
                              </span>
                            </div>
                            <div className="text-xs font-bold text-white mt-1">{u.title}</div>
                            <div className="text-[11px] text-slate-400 font-mono mt-1">
                              {u.textbookReference}
                            </div>
                          </div>
                          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] font-mono text-indigo-300 truncate">
                            Hook: {u.acrosticMnemonic}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTopView === 'TEXTBOOKS_STATUTES' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Prescribed South African Textbooks & Statutory Act Vault
                </h2>
                <p className="text-xs text-slate-400">
                  Every prescribed textbook, chapter list, and South African statutory Act tested
                  across NQF Level 5 exams.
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
                      {tb.authors} ({tb.edition}) — {tb.isbnOrNote}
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
                      <span className="text-sm font-bold text-emerald-300">{st.shortTitle}</span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Modules: {st.moduleIds.join(', ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{st.corePurpose}</p>
                    <div className="text-[11px] font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded px-2.5 py-1">
                      Mnemonic: {st.mnemonicHook}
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
                            Practical Impact: {sec.realWorldImpact}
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

        {activeTopView === 'RETENTION_TELEMETRY' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  6-Checkpoint Biological Consolidation & Ebbinghaus / Murre & Dros (2015) Telemetry
                </h2>
                <p className="text-xs text-slate-400">
                  Tracks your nocturnal Slow-Wave Sleep consolidation modifier and FSRS-5 power-law
                  stability across all {totalUnitsCount} units.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                <Moon className="w-4 h-4 text-indigo-400" />
                <span className="text-xs text-slate-300">Last Night’s Slow-Wave Sleep:</span>
                <select
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(e.target.value as SleepQualityTier)}
                  className="bg-slate-900 text-xs font-mono text-indigo-300 border border-slate-700 rounded px-2 py-1"
                >
                  <option value="FULL_SWS_7H_PLUS">Full SWS (7h+ → 1.15x Stability)</option>
                  <option value="MODERATE_5_6H">Moderate Sleep (5–6h → 0.95x Stability)</option>
                  <option value="DISRUPTED_UNDER_5H">
                    Disrupted (&lt;5h → 0.72x + Extra 48h Check)
                  </option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-2.5 px-3">Retention Interval</th>
                    <th className="py-2.5 px-3">Ebbinghaus (1885) Savings Q%</th>
                    <th className="py-2.5 px-3">Murre & Dros (2015) Replication Q%</th>
                    <th className="py-2.5 px-3">Neurobiological Phase & App Countermeasure</th>
                  </tr>
                </thead>
                <tbody>
                  {EBBINGHAUS_MURRE_DROS_BENCHMARKS.map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-800/60">
                      <td className="py-2.5 px-3 font-mono font-bold text-white">{row.label}</td>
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
      </main>

      {/* iPhone QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 text-center">
            <h3 className="text-lg font-bold text-white">
              Scan with iPhone Camera (Remote Control & Mobile Study)
            </h3>
            <p className="text-xs text-slate-300">
              1. Left QR: Open <strong>Antigravity Remote Control</strong> (
              <code className="text-amber-300">kevern-starlit-flux</code>).
              <br />
              2. Right QR: Open this live local NQF 5 app on your iPhone over Wi-Fi.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-white p-3 rounded-xl flex flex-col items-center">
                <QRCodeSVG value="https://antigravity.google.com" size={140} />
                <span className="text-[11px] font-mono font-bold text-slate-900 mt-2">
                  Antigravity Remote IDE
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl flex flex-col items-center">
                <QRCodeSVG value={window.location.href} size={140} />
                <span className="text-[11px] font-mono font-bold text-slate-900 mt-2">
                  Local NQF 5 App URL
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
