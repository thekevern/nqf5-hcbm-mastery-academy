import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Flame,
  Play,
  ShieldCheck,
  BookOpen,
  RotateCcw,
  Sparkles,
  Brain,
} from 'lucide-react';
import {
  ConfidenceBet,
  ConsolidationCheckpointId,
  HypercorrectionEntry,
  UnitConsolidationProgress,
} from '../types/curriculum';
import { EXPANDED_228_NQF5_CATALOGUE } from '../data/expanded220Curriculum';
import { getFullCurriculumUnit } from '../data/deepUnitEngine';
import { EBBINGHAUS_MURRE_DROS_BENCHMARKS } from '../engine/fsrs5';

interface RetentionReviewCenterProps {
  progressMap: Record<string, UnitConsolidationProgress>;
  effectiveNowMs: number;
  redVault: HypercorrectionEntry[];
  onRecordReviewPass: (
    unitId: string,
    nextCheckpoint: ConsolidationCheckpointId,
    score: number,
    newRedVaultItem?: HypercorrectionEntry
  ) => void;
  onResolveRedVaultEntry: (id: string) => void;
  onOpenLessonInClassroom: (moduleId: string, unitId: string) => void;
}

export const RetentionReviewCenter: React.FC<RetentionReviewCenterProps> = ({
  progressMap,
  effectiveNowMs,
  redVault,
  onRecordReviewPass,
  onResolveRedVaultEntry,
  onOpenLessonInClassroom,
}) => {
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('ALL');
  const [activeQuizUnitId, setActiveQuizUnitId] = useState<string>(() => {
    const firstStarted = Object.keys(progressMap)[0];
    return firstStarted || EXPANDED_228_NQF5_CATALOGUE[0].units[0].unitId;
  });
  const [confidenceBet, setConfidenceBet] = useState<ConfidenceBet>(100);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [writtenRecall, setWrittenRecall] = useState<string>('');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    passed: boolean;
    message: string;
    explanation: string;
  } | null>(null);

  const all228Units = EXPANDED_228_NQF5_CATALOGUE.flatMap((mod) =>
    mod.units.map((u) => ({ ...u, moduleId: mod.moduleId, moduleCode: mod.code }))
  );

  const filteredUnits = all228Units.filter(
    (u) => selectedModuleFilter === 'ALL' || u.moduleId === selectedModuleFilter
  );

  const retainedUnitsCount = all228Units.filter((u) => {
    const p = progressMap[u.unitId];
    return (
      p &&
      ['CP2_SLEEP_24H', 'CP3_RECONSOLIDATED_72H', 'CP4_WEEKLY_7D', 'CP5_MASTERY_30D'].includes(
        p.checkpoint
      )
    );
  }).length;

  const startedAwait24hUnits = all228Units.filter((u) => {
    const p = progressMap[u.unitId];
    return p && ['CP0_ENCODED', 'CP1_SYNAPTIC_20M'].includes(p.checkpoint);
  });

  const activeFullUnit = getFullCurriculumUnit(activeQuizUnitId);
  const activeQuizQuestion =
    activeFullUnit.retentionQuestions.find((q) => q.checkpointTier === 'CP2_24H_POST_SLEEP') ||
    activeFullUnit.retentionQuestions[0];

  const handleSelectUnitFor24hReview = (unitId: string) => {
    setActiveQuizUnitId(unitId);
    setSelectedAnswer('');
    setWrittenRecall('');
    setFeedbackBanner(null);
  };

  const handleSubmit24hReviewAnswer = () => {
    const isCorrectOption =
      selectedAnswer === activeQuizQuestion.correctAnswer ||
      (writtenRecall.trim().length >= 15 &&
        activeQuizQuestion.acceptableKeywords.some((kw) =>
          writtenRecall.toLowerCase().includes(kw.toLowerCase())
        ));

    const score = isCorrectOption ? 100 : 0;
    const triggeredHypercorrection =
      !isCorrectOption && (confidenceBet === 100 || confidenceBet === 66);

    let redVaultItem: HypercorrectionEntry | undefined;
    if (triggeredHypercorrection) {
      redVaultItem = {
        id: `RV_24H_${activeFullUnit.id}_${Date.now()}`,
        unitId: activeFullUnit.id,
        moduleId: activeFullUnit.moduleId,
        questionPrompt: activeQuizQuestion.prompt,
        userWrongAnswer: selectedAnswer || writtenRecall || 'Incorrect 24h Recall',
        correctAnswer: activeQuizQuestion.correctAnswer,
        confidenceBet,
        explanation: activeQuizQuestion.explanation,
        locusReferenceId: activeQuizQuestion.locusReferenceId,
        createdAt: effectiveNowMs,
      };
    }

    onRecordReviewPass(
      activeFullUnit.id,
      isCorrectOption ? 'CP2_SLEEP_24H' : progressMap[activeFullUnit.id]?.checkpoint || 'CP0_ENCODED',
      score,
      redVaultItem
    );

    setFeedbackBanner({
      passed: isCorrectOption,
      message: isCorrectOption
        ? `24-Hour Retention Verified (100%)! Lesson ${activeFullUnit.unitNumber} is now marked Retained (${
            retainedUnitsCount + 1
          } / ${all228Units.length}).`
        : triggeredHypercorrection
        ? `High-Confidence Error (${confidenceBet}% Bet): Added to Red-Vault for immediate review.`
        : `Incorrect answer. Review the governing rule below and try again.`,
      explanation: activeQuizQuestion.explanation,
    });
  };

  const handleNextReviewUnit = () => {
    const currentIndex = filteredUnits.findIndex((u) => u.unitId === activeQuizUnitId);
    const nextUnit = filteredUnits[(currentIndex + 1) % filteredUnits.length];
    if (nextUnit) {
      handleSelectUnitFor24hReview(nextUnit.unitId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Summary Banner */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
            INTERACTIVE 24-HOUR SPACED-REPETITION & RETENTION TESTING ARENA
          </div>
          <h2 className="text-xl font-extrabold text-white mt-1">
            24-Hour Post-Sleep Review & Active Recall Runner
          </h2>
          <p className="text-xs text-[#9A96B8] mt-1">
            Select any lesson below or test your pending lessons right now to lock in 24-hour
            post-sleep retention across all {all228Units.length} lessons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
            <div className="text-[11px] font-mono text-[#9A96B8]">24h Retained</div>
            <div className="text-lg font-extrabold text-[#6EE7B0]">
              {retainedUnitsCount} / {all228Units.length}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
            <div className="text-[11px] font-mono text-[#9A96B8]">Awaiting 24h Test</div>
            <div className="text-lg font-extrabold text-[#F5C75B]">
              {startedAwait24hUnits.length}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
            <div className="text-[11px] font-mono text-[#9A96B8]">Red-Vault Errors</div>
            <div className="text-lg font-extrabold text-[#FF8A8F]">{redVault.length}</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive 24h Review Runner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 Cols: Active 24-Hour Test Card */}
        <div className="lg:col-span-7 bg-[#1C1933] border border-[#2C2850] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2850] pb-4">
            <div>
              <span className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-xs font-mono font-bold">
                LIVE 24-HOUR RETENTION AUDIT • LESSON {activeFullUnit.unitNumber}
              </span>
              <h3 className="text-lg font-extrabold text-white mt-2">{activeFullUnit.title}</h3>
              <p className="text-xs text-[#9A96B8] mt-0.5">
                Reference: {activeFullUnit.prescribedTextbookChapters[0]}
              </p>
            </div>

            <button
              onClick={() =>
                onOpenLessonInClassroom(activeFullUnit.moduleId, activeFullUnit.id)
              }
              className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-[#F2F0FF] flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#9A82FF]" />
              <span>Open Lesson Notes</span>
            </button>
          </div>

          {/* Step 1: Confidence Bet */}
          <div className="p-4 rounded-xl bg-[#121022] border border-[#2C2850] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#F2F0FF]">
                1. Select Confidence Level Before Answering
              </div>
              <div className="text-[11px] text-[#9A96B8]">
                High-confidence errors are flagged in your Red-Vault for rapid correction.
              </div>
            </div>
            <div className="flex items-center gap-2">
              {([33, 66, 100] as ConfidenceBet[]).map((bet) => (
                <button
                  key={bet}
                  onClick={() => setConfidenceBet(bet)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                    confidenceBet === bet
                      ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                      : 'bg-[#1C1933] text-[#9A96B8] border-[#2C2850] hover:text-white'
                  }`}
                >
                  {bet}%
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: 24-Hour Review Prompt & Options */}
          <div className="p-5 rounded-xl bg-[#121022] border border-[#2C2850] space-y-4">
            <div className="text-xs font-mono font-bold text-[#F5C75B]">
              24-HOUR POST-SLEEP RETENTION QUESTION
            </div>
            <p className="text-sm font-bold text-white leading-relaxed">
              {activeQuizQuestion.prompt}
            </p>

            {activeQuizQuestion.options && (
              <div className="space-y-2">
                {activeQuizQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedAnswer(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs transition cursor-pointer ${
                      selectedAnswer === opt
                        ? 'bg-[#6D4AFF]/25 border-[#9A82FF] text-white font-bold'
                        : 'bg-[#1C1933] border-[#2C2850] text-[#F2F0FF] hover:border-[#6D4AFF]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2">
              <label className="block text-xs font-bold text-[#9A96B8] mb-1">
                Optional Written Cold-Recall (Type the mnemonic or statutory rule from memory):
              </label>
              <input
                type="text"
                value={writtenRecall}
                onChange={(e) => setWrittenRecall(e.target.value)}
                placeholder={`e.g., ${activeFullUnit.memoryPalace.acrosticMasterMnemonic}`}
                className="w-full bg-[#1C1933] border border-[#2C2850] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#9A82FF]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={handleSubmit24hReviewAnswer}
                className="px-5 py-2.5 rounded-xl bg-[#1B7F43] hover:bg-[#229952] text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify 24-Hour Retention Answer</span>
              </button>

              <button
                onClick={handleNextReviewUnit}
                className="px-4 py-2.5 rounded-xl bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next Lesson in Queue →</span>
              </button>
            </div>
          </div>

          {feedbackBanner && (
            <div
              className={`p-4 rounded-xl border ${
                feedbackBanner.passed
                  ? 'bg-[#12301C] border-[#6EE7B0] text-[#6EE7B0]'
                  : 'bg-[#3A1A24] border-[#FF8A8F] text-[#FF8A8F]'
              } space-y-1.5`}
            >
              <div className="text-sm font-extrabold">{feedbackBanner.message}</div>
              <p className="text-xs text-white/90 leading-relaxed">{feedbackBanner.explanation}</p>
            </div>
          )}
        </div>

        {/* Right 5 Cols: 228-Lesson Review Queue Selector & Red-Vault */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">
                Select Lesson to Test ({filteredUnits.length} Lessons)
              </h3>
              <select
                value={selectedModuleFilter}
                onChange={(e) => setSelectedModuleFilter(e.target.value)}
                aria-label="Filter 24h Review by Module"
                className="bg-[#121022] border border-[#2C2850] rounded-xl px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <option value="ALL">All 10 Modules (228)</option>
                {EXPANDED_228_NQF5_CATALOGUE.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    {m.code} ({m.units.length})
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-[360px] overflow-y-auto space-y-1.5 pr-1">
              {filteredUnits.map((u) => {
                const p = progressMap[u.unitId];
                const isRetained =
                  p &&
                  [
                    'CP2_SLEEP_24H',
                    'CP3_RECONSOLIDATED_72H',
                    'CP4_WEEKLY_7D',
                    'CP5_MASTERY_30D',
                  ].includes(p.checkpoint);
                const isStarted = p && p.checkpoint !== 'UNSTARTED';
                const isActive = u.unitId === activeQuizUnitId;

                return (
                  <button
                    key={u.unitId}
                    onClick={() => handleSelectUnitFor24hReview(u.unitId)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-bold'
                        : 'bg-[#121022] border-[#2C2850] text-[#F2F0FF] hover:border-[#6D4AFF]'
                    }`}
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono font-bold mr-1.5">{u.unitNumber}</span>
                      <span>{u.title}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                        isRetained
                          ? 'bg-[#12301C] text-[#6EE7B0]'
                          : isStarted
                          ? 'bg-[#3A2C10] text-[#F5C75B]'
                          : 'bg-[#2B2840] text-[#9A96B8]'
                      }`}
                    >
                      {isRetained ? 'Retained ✓' : isStarted ? 'Due 24h' : 'Test Now'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Red-Vault Errors Box */}
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#FF8A8F]" />
                <h4 className="text-sm font-extrabold text-white">
                  High-Confidence Errors (Red-Vault)
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#3A1A24] text-[#FF8A8F] text-xs font-mono font-bold">
                {redVault.length}
              </span>
            </div>

            {redVault.length === 0 ? (
              <p className="text-xs text-[#9A96B8]">
                No unresolved high-confidence errors. Any 66% or 100% confidence mistake appears
                here for immediate review.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {redVault.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-[#121022] border border-[#FF8A8F]/40 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-white">{item.questionPrompt}</div>
                    <div className="text-xs text-[#6EE7B0]">
                      Correct Rule: {item.correctAnswer}
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleSelectUnitFor24hReview(item.unitId)}
                        className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Re-Test Now
                      </button>
                      <button
                        onClick={() => onResolveRedVaultEntry(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-[#1B7F43] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Mark Resolved ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ebbinghaus vs Active Recall Reference Curve */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3">
        <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
          EMPIRICAL RETENTION BENCHMARK (EBBINGHAUS / MURRE & DROS 2015)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#121022] text-[#9A96B8] border-b border-[#2C2850]">
                <th className="p-2.5">Interval</th>
                <th className="p-2.5">Passive Reading Only</th>
                <th className="p-2.5">Active 24h Spaced Recall</th>
                <th className="p-2.5">Memory Consolidation Mechanism</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2850] text-[#F2F0FF]">
              {EBBINGHAUS_MURRE_DROS_BENCHMARKS.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-2.5 font-mono font-bold">{row.label}</td>
                  <td className="p-2.5 font-mono text-[#FF8A8F]">
                    {row.passiveRetentionPercent}%
                  </td>
                  <td className="p-2.5 font-mono font-bold text-[#6EE7B0]">
                    {row.engineeredTargetPercent}%
                  </td>
                  <td className="p-2.5 text-[#9A96B8]">{row.checkpointRole}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
