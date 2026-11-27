import {
  ConfidenceBet,
  ConsolidationCheckpointId,
  FSRSCardState,
  SleepQualityTier,
  TimeTravelMode,
  UnitConsolidationProgress,
} from '../types/curriculum';

/**
 * FSRS-5 Power-Law DSR Memory Model (Wixted & Ebbesen, 1991; Jarrett Ye, 2023)
 * combined with:
 * - Bjork & Bjork (1992, 2011) New Theory of Disuse: Storage Strength vs. Retrieval Strength
 * - Frey & Morris (1997, Nature) Synaptic Tagging and Capture (<3h Early-LTP -> Late-LTP window)
 * - Murre & Dros (2015, PLOS ONE) Ebbinghaus Replication Curve
 * - Diekelmann & Born (2010, Nature Reviews Neuroscience) Slow-Wave Sleep Triple-Phase Coupling
 * - Butterfield & Metcalfe (2006) Hypercorrection Effect
 */

export const FSRS5_FACTOR = 19 / 81; // ~0.2345679 so that R(S, S) = (1 + 19/81)^(-0.5) = 0.90
export const FSRS5_DECAY = -0.5;

export const TIME_TRAVEL_OFFSETS_MS: Record<TimeTravelMode, number> = {
  REAL_TIME: 0,
  PLUS_20M: 25 * 60 * 1000,                  // +25 minutes (passes 20m Synaptic Cliff gate)
  PLUS_24H: 25 * 60 * 60 * 1000,             // +25 hours (passes 24h Post-Sleep gate)
  PLUS_72H: 73 * 60 * 60 * 1000,             // +73 hours (passes 72h Reconsolidation gate)
  PLUS_7D: 7.5 * 24 * 60 * 60 * 1000,        // +7.5 days (passes 7d Weekly Schema gate)
  PLUS_30D: 31 * 24 * 60 * 60 * 1000,        // +31 days (passes 30d Neocortical Mastery gate)
};

export function getEffectiveNow(mode: TimeTravelMode): number {
  return Date.now() + TIME_TRAVEL_OFFSETS_MS[mode];
}

/**
 * FSRS-5 Power-Law Forgetting Curve:
 * R(t, S) = (1 + (19/81) * (t / S))^(-0.5)
 * @param elapsedDays t in days since last review
 * @param stabilityDays S in days (number of days for R to drop from 1.0 to 0.90)
 */
export function calculateRetrievability(elapsedDays: number, stabilityDays: number): number {
  if (stabilityDays <= 0) return 0;
  if (elapsedDays <= 0) return 1.0;
  const r = Math.pow(1 + FSRS5_FACTOR * (elapsedDays / stabilityDays), FSRS5_DECAY);
  return Math.max(0, Math.min(1, r));
}

/**
 * Inverse FSRS-5 Power-Law Formula for Next Optimal Interval I(S, R_target):
 * I = (81 / 19) * S * (R_target^(-2) - 1)
 * When R_target = 0.90, (0.90^(-2) - 1) = (100/81 - 1) = 19/81 => I = S days.
 */
export function calculateNextIntervalDays(stabilityDays: number, desiredRetention = 0.9): number {
  const clampedR = Math.max(0.7, Math.min(0.99, desiredRetention));
  const interval = (81 / 19) * stabilityDays * (Math.pow(clampedR, -2) - 1);
  return Math.max(0.015, Number(interval.toFixed(2)));
}

/**
 * Bjork & Bjork (2011) Storage Strength Gain Multiplier:
 * Delta S_s is proportional to (1 - R).
 * Testing immediately at t=0 when R ~ 0.99 yields near-zero storage strength growth.
 * Testing after 24h Slow-Wave Sleep when R has dropped into the desirable difficulty window yields high growth.
 */
export function calculateBjorkStorageGainFactor(currentRetrievability: number): {
  gainMultiplier: number;
  diagnosticLabel: string;
} {
  const deficit = 1 - currentRetrievability;
  if (currentRetrievability > 0.96) {
    return {
      gainMultiplier: 0.12,
      diagnosticLabel: 'Fluency Illusion Zone (R > 96%): Working-memory echo only; minimal permanent Storage Strength gain.',
    };
  }
  if (currentRetrievability >= 0.72 && currentRetrievability <= 0.93) {
    return {
      gainMultiplier: 1.0 + deficit * 2.8,
      diagnosticLabel: 'Optimal Desirable Difficulty Window (R = 72%–93%): Maximal Neocortical Storage Strength surge.',
    };
  }
  return {
    gainMultiplier: 0.85 + deficit * 1.4,
    diagnosticLabel: 'Deep Reconsolidation Zone (R < 72%): High effort retrieval; trace requires stabilization.',
  };
}

/**
 * Murre & Dros (2015, PLOS ONE) Ebbinghaus Replication Curve (Raw Unconsolidated Savings Q%)
 */
export const EBBINGHAUS_MURRE_DROS_BENCHMARKS = [
  { label: '0 min (Immediate)', hours: 0, ebbinghaus1885: 100.0, murreDros2015: 100.0, phase: 'Working Memory / Early-LTP' },
  { label: '20 minutes', hours: 0.33, ebbinghaus1885: 58.2, murreDros2015: 47.2, phase: '20-Min Cliff (Synaptic Tagging Window)' },
  { label: '1 hour', hours: 1, ebbinghaus1885: 44.2, murreDros2015: 37.3, phase: 'Frey & Morris <3h Late-LTP Capture' },
  { label: '9 hours', hours: 9, ebbinghaus1885: 35.8, murreDros2015: 27.6, phase: 'Same-Day Retroactive Interference Trough' },
  { label: '24 hours (Post-Sleep)', hours: 24, ebbinghaus1885: 33.7, murreDros2015: 31.7, phase: 'Diekelmann & Born SWS Sleep Rebound (+4.1%)' },
  { label: '48 hours (2 Days)', hours: 48, ebbinghaus1885: 27.8, murreDros2015: 23.0, phase: 'Post-Sleep Decay Without 24h Retrieval' },
  { label: '6 days (~1 Week)', hours: 144, ebbinghaus1885: 25.4, murreDros2015: 16.8, phase: 'Weekly Schema Attrition' },
  { label: '31 days (1 Month)', hours: 744, ebbinghaus1885: 21.1, murreDros2015: 4.1, phase: '95.9% Extinction Without Spaced Checkpoints' },
];

/**
 * Updates an FSRS-5 card upon review rating:
 * grade: 1 = Again (Fail), 2 = Hard, 3 = Good, 4 = Easy
 */
export function reviewFSRSCard(
  card: FSRSCardState,
  grade: 1 | 2 | 3 | 4,
  confidenceBet: ConfidenceBet,
  effectiveNowMs: number,
  sleepQuality: SleepQualityTier = 'FULL_SWS_7H_PLUS'
): FSRSCardState {
  const elapsedDays =
    card.lastReviewedAt !== null
      ? Math.max(0.005, (effectiveNowMs - card.lastReviewedAt) / (1000 * 60 * 60 * 24))
      : 0;

  const currentR = card.lastReviewedAt !== null ? calculateRetrievability(elapsedDays, card.stability) : 0.9;

  // Sleep quality modifier (Diekelmann & Born, 2010; Tononi & Cirelli, 2014)
  const sleepMultiplier =
    sleepQuality === 'FULL_SWS_7H_PLUS' ? 1.15 : sleepQuality === 'MODERATE_5_6H' ? 0.95 : 0.72;

  // Update Difficulty D in [1, 10]
  const deltaD = -0.65 * (grade - 3);
  const newDifficulty = Math.max(1, Math.min(10, Number((card.difficulty + deltaD).toFixed(2))));

  let newStability = card.stability;
  let newLapses = card.lapses;
  let isHypercorrection = card.isHypercorrectionRedVault;

  if (grade === 1) {
    // Lapse / Failure: Nader et al. (2000) Reconsolidation destabilization
    newLapses += 1;
    newStability = Math.max(0.25, Number((Math.pow(card.stability + 1, 0.35) * 0.45).toFixed(2)));
    // Butterfield & Metcalfe (2006) Hypercorrection Effect: High-confidence error!
    if (confidenceBet === 100 || confidenceBet === 66) {
      isHypercorrection = true;
    }
  } else {
    const gradeMultiplier = grade === 2 ? 0.78 : grade === 3 ? 1.0 : 1.32;
    // FSRS-5 Stability Growth factoring in (1 - R) Desirable Difficulty & Sleep Quality
    const retrievabilitySurprise = Math.exp(0.95 * (1 - currentR)) - 1;
    const effectiveSurprise = Math.max(0.18, retrievabilitySurprise);
    const growthFactor =
      1 +
      1.65 *
        ((11 - newDifficulty) / 10) *
        Math.pow(Math.max(0.5, card.stability), -0.18) *
        effectiveSurprise *
        gradeMultiplier *
        sleepMultiplier;

    newStability = Number(Math.max(0.5, card.stability * growthFactor).toFixed(2));
    if (grade >= 3 && elapsedDays >= 0.75) {
      // Cleared after a 24h post-sleep cycle
      isHypercorrection = false;
    }
  }

  const nextIntervalDays = grade === 1 ? 0.02 : calculateNextIntervalDays(newStability, 0.9);
  const nextDueAt = effectiveNowMs + nextIntervalDays * 24 * 60 * 60 * 1000;

  return {
    ...card,
    difficulty: newDifficulty,
    stability: newStability,
    lastReviewedAt: effectiveNowMs,
    nextDueAt,
    reps: card.reps + 1,
    lapses: newLapses,
    lastConfidenceBet: confidenceBet,
    isHypercorrectionRedVault: isHypercorrection,
  };
}

/**
 * Evaluates which Biological Retention Checkpoint is currently due or unlocked for a Unit
 */
export function evaluateCheckpointAvailability(
  progress: UnitConsolidationProgress | undefined,
  effectiveNowMs: number
): {
  currentStageLabel: string;
  nextGateId: ConsolidationCheckpointId;
  nextGateTitle: string;
  isNextGateTimeUnlocked: boolean;
  msRemainingUntilNextGate: number;
  biologicalRationale: string;
  provenStorageStrengthPercent: number;
} {
  if (!progress || progress.checkpoint === 'UNSTARTED') {
    return {
      currentStageLabel: 'Not Started',
      nextGateId: 'CP0_ENCODED',
      nextGateTitle: 'CP 0: Initial 7-Stage Encoding & Feynman Check',
      isNextGateTimeUnlocked: true,
      msRemainingUntilNextGate: 0,
      biologicalRationale: 'Complete the Street Dilemma, Illustrated Memory Palace walk, and Feynman Plain-English Check to encode Early-LTP.',
      provenStorageStrengthPercent: 0,
    };
  }

  const encodedAt = progress.encodedAt || effectiveNowMs;

  if (progress.checkpoint === 'CP0_ENCODED' || progress.checkpoint === 'WAKEFUL_REST_LOCKED') {
    const target20m = encodedAt + 20 * 60 * 1000;
    const remaining = Math.max(0, target20m - effectiveNowMs);
    return {
      currentStageLabel: 'CP 0 Encoded (Early-LTP Only — 0% Long-Term Proof)',
      nextGateId: 'CP1_SYNAPTIC_20M',
      nextGateTitle: 'CP 1: +20-Minute Synaptic Tag & Late-LTP Lock',
      isNextGateTimeUnlocked: remaining === 0,
      msRemainingUntilNextGate: remaining,
      biologicalRationale:
        'Murre & Dros (2015) showed 52.8% of raw memory decays in 20 minutes. Frey & Morris (1997) proved synaptic tags decay in <3h unless captured into Late-LTP.',
      provenStorageStrengthPercent: 18,
    };
  }

  if (progress.checkpoint === 'CP1_SYNAPTIC_20M') {
    const baseTime = progress.synaptic20mLockedAt || encodedAt;
    const target24h = baseTime + 18 * 60 * 60 * 1000; // 18-24h overnight sleep window
    const remaining = Math.max(0, target24h - effectiveNowMs);
    return {
      currentStageLabel: 'CP 1 Synaptically Locked (Awaiting Nocturnal Slow-Wave Sleep)',
      nextGateId: 'CP2_SLEEP_24H',
      nextGateTitle: 'CP 2: Mandatory +24-Hour Post-Sleep Cold-Recall Gate',
      isNextGateTimeUnlocked: remaining === 0,
      msRemainingUntilNextGate: remaining,
      biologicalRationale:
        'Diekelmann & Born (2010) & Bjork (2011): True Storage Strength can ONLY be verified after Slow-Wave Sleep transfers the trace from Hippocampus to Neocortex and short-term Retrieval Strength decays.',
      provenStorageStrengthPercent: 42,
    };
  }

  if (progress.checkpoint === 'CP2_SLEEP_24H') {
    const baseTime = progress.sleep24hConsolidatedAt || encodedAt;
    const target72h = baseTime + 48 * 60 * 60 * 1000; // +48h after 24h gate = 72h total
    const remaining = Math.max(0, target72h - effectiveNowMs);
    return {
      currentStageLabel: 'CP 2 Verified: 24-Hour Post-Sleep Consolidated',
      nextGateId: 'CP3_RECONSOLIDATED_72H',
      nextGateTitle: 'CP 3: +72-Hour Reconsolidation & Interleaved Discrimination Gate',
      isNextGateTimeUnlocked: remaining === 0,
      msRemainingUntilNextGate: remaining,
      biologicalRationale:
        'Nader et al. (2000) & Rohrer/Taylor (2007): Retrieving at 72h against interleaved look-alike cases re-opens the labile reconsolidation window and prevents context confusion.',
      provenStorageStrengthPercent: 74,
    };
  }

  if (progress.checkpoint === 'CP3_RECONSOLIDATED_72H') {
    const baseTime = progress.reconsolidated72hAt || encodedAt;
    const target7d = baseTime + 4 * 24 * 60 * 60 * 1000;
    const remaining = Math.max(0, target7d - effectiveNowMs);
    return {
      currentStageLabel: 'CP 3 Verified: 72-Hour Reconsolidated',
      nextGateId: 'CP4_WEEKLY_7D',
      nextGateTitle: 'CP 4: +7-Day Weekly Neocortical Schema Audit',
      isNextGateTimeUnlocked: remaining === 0,
      msRemainingUntilNextGate: remaining,
      biologicalRationale:
        'Cepeda et al. (2008) Temporal Ridgeline: 7-day verification flattens the power-law forgetting curve for multi-month exam durability.',
      provenStorageStrengthPercent: 88,
    };
  }

  if (progress.checkpoint === 'CP4_WEEKLY_7D') {
    const baseTime = progress.weekly7dVerifiedAt || encodedAt;
    const target30d = baseTime + 23 * 24 * 60 * 60 * 1000;
    const remaining = Math.max(0, target30d - effectiveNowMs);
    return {
      currentStageLabel: 'CP 4 Verified: 7-Day Schema Integrated',
      nextGateId: 'CP5_MASTERY_30D',
      nextGateTitle: 'CP 5: +30-Day Permanent Neocortical Mastery Seal',
      isNextGateTimeUnlocked: remaining === 0,
      msRemainingUntilNextGate: remaining,
      biologicalRationale:
        'Murre & Dros (2015): Unconsolidated learners retain only 4.1% savings at 31 days. Passing the 30-day cold audit proves permanent neocortical mastery.',
      provenStorageStrengthPercent: 95,
    };
  }

  return {
    currentStageLabel: 'CP 5 Verified: 30-Day Permanent Neocortical Mastery',
    nextGateId: 'CP5_MASTERY_30D',
    nextGateTitle: '30-Day Neocortical Mastery Sealed',
    isNextGateTimeUnlocked: true,
    msRemainingUntilNextGate: 0,
    biologicalRationale: 'Trace is permanently consolidated in distributed neocortical networks and maintained via FSRS-5 power-law intervals.',
    provenStorageStrengthPercent: 100,
  };
}
