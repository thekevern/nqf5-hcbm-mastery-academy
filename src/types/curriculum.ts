export type InstitutionId =
  | 'UNIVERSAL'
  | 'MANCOSA'
  | 'REGENESYS'
  | 'MILPARK'
  | 'IIE'
  | 'UNISA'
  | 'STADIO'
  | 'BOSTON';

export interface InstitutionProfile {
  id: InstitutionId;
  name: string;
  qualificationTitle: string;
  saqaId: string;
  credits: number;
  structureSummary: string;
  assessmentSplit: string;
  activeModuleIds: string[];
  moduleCodeMap: Record<string, string>;
}

export type ConsolidationCheckpointId =
  | 'UNSTARTED'
  | 'CP0_ENCODED'
  | 'WAKEFUL_REST_LOCKED'
  | 'CP1_SYNAPTIC_20M'
  | 'CP2_SLEEP_24H'
  | 'CP3_RECONSOLIDATED_72H'
  | 'CP4_WEEKLY_7D'
  | 'CP5_MASTERY_30D';

export type TimeTravelMode =
  | 'REAL_TIME'
  | 'PLUS_20M'
  | 'PLUS_24H'
  | 'PLUS_72H'
  | 'PLUS_7D'
  | 'PLUS_30D';

export type SleepQualityTier = 'FULL_SWS_7H_PLUS' | 'MODERATE_5_6H' | 'DISRUPTED_UNDER_5H';

export type ConfidenceBet = 33 | 66 | 100;

export interface MemoryPalaceLocus {
  id: string;
  stationNumber: number;
  wing: 'STREET_COURTYARD' | 'FIELD_OPS_BAY' | 'BOARDROOM_VAULT';
  xPercent: number;
  yPercent: number;
  landmarkTitle: string;
  vonRestorffVisualCue: string;
  acrosticCode: string;
  streetStoryPlainEnglish: string;
  fieldOpsAnalogStory: string;
  corporateBoardroomStory: string;
  formalTextbookDefinition: string;
  statutoryOrFormulaAnchor: string;
  blindRecallQuestion: string;
  blindRecallKeywords: string[];
}

export interface MemoryPalaceRoom {
  id: string;
  roomTitle: string;
  architecturalTheme: string;
  acrosticMasterMnemonic: string;
  acrosticExplanation: string;
  backgroundImageUrl?: string;
  svgScenePreset:
    | 'ECONOMIC_FORGE'
    | 'ENTREPRENEUR_LAUNCHPAD'
    | 'CIPC_SHIELD_CITADEL'
    | 'THREE_RING_RADAR_DOME'
    | 'KING_IV_GOVERNANCE_COURT'
    | 'MANAGEMENT_TOWER'
    | 'POLC_PLANNING_WARROOM'
    | 'ORGANISING_MATRIX_HALL'
    | 'LEADERSHIP_POWER_REACTOR'
    | 'CONTROLLING_SCORECARD_VAULT'
    | 'FINANCIAL_LEDGER_MINT'
    | 'MARKETING_EXCHANGE_PLAZA'
    | 'LABOUR_TRIBUNAL_CHAMBER'
    | 'PROJECT_CPM_GANTRY'
    | 'CONTRACT_LAW_BASILICA'
    | 'QUANT_STATS_OBSERVATORY'
    | 'MACRO_RESERVE_TREASURY'
    | 'COMMUNICATION_SIGNAL_HUB'
    | 'DIGITAL_ERP_DATACENTER';
  loci: MemoryPalaceLocus[];
}

export interface StreetDilemmaPretest {
  scenarioContext: string;
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    immediateFeedback: string;
  }[];
  whyPretestMatters: string;
}

export interface DualHostAudioLine {
  speaker: 'HOST_A_PRAGMATIST' | 'HOST_B_EXAMINER';
  speakerLabel: string;
  text: string;
}

export interface TextbookBlueprintSection {
  heading: string;
  textbookCitation: string;
  corePrinciple: string;
  keyTableOrComparison?: {
    headers: string[];
    rows: string[][];
  };
  formulaOrStatuteBox?: {
    title: string;
    expression: string;
    interpretation: string;
  };
  examMarkRubricTip: string;
}

export interface FeynmanChallenge {
  promptToApprentice: string;
  elaborativeWhyQuestion: string;
  bannedUnhandledJargon: {
    term: string;
    plainEnglishMeaning: string;
  }[];
  requiredCausalConcepts: string[];
  modelPlainEnglishAnswer: string;
}

export interface RetentionDrillQuestion {
  id: string;
  checkpointTier: 'CP0_IMMEDIATE' | 'CP1_20M_SYNAPTIC' | 'CP2_24H_POST_SLEEP' | 'CP3_72H_INTERLEAVED' | 'CP4_7D_SCHEMA' | 'CP5_30D_MASTERY';
  questionType: 'CLOZE_RECALL' | 'SCENARIO_TRANSFER' | 'STATUTE_APPLICATION' | 'CALCULATION';
  prompt: string;
  correctAnswer: string;
  acceptableKeywords: string[];
  options?: string[];
  explanation: string;
  locusReferenceId: string;
}

export interface CurriculumUnit {
  id: string;
  moduleId: string;
  unitNumber: string;
  title: string;
  creditsWeight: number;
  notionalHours: number;
  prescribedTextbookChapters: string[];
  saqaExitOutcomeAlignment: string;
  bloomTargetLevel: string;
  executiveOneLineSummary: string;
  pretestDilemma: StreetDilemmaPretest;
  memoryPalace: MemoryPalaceRoom;
  textbookBlueprint: TextbookBlueprintSection[];
  audioPodcastScript: DualHostAudioLine[];
  feynmanChallenge: FeynmanChallenge;
  retentionQuestions: RetentionDrillQuestion[];
}

export interface CurriculumModule {
  id: string;
  moduleNumber: number;
  code: string;
  title: string;
  credits: number;
  notionalHours: number;
  prescribedTextbooks: {
    title: string;
    authors: string;
    publisher: string;
    edition: string;
    coreChapters: string;
  }[];
  saStatutesCovered: string[];
  overview: string;
  units: CurriculumUnit[];
}

export interface FSRSCardState {
  id: string;
  unitId: string;
  moduleId: string;
  frontPrompt: string;
  backAnswer: string;
  mnemonicHook: string;
  difficulty: number; // D in [1, 10]
  stability: number;  // S in days (time for R to drop from 100% to 90%)
  lastReviewedAt: number | null; // epoch ms
  nextDueAt: number; // epoch ms
  reps: number;
  lapses: number;
  lastConfidenceBet?: ConfidenceBet;
  isHypercorrectionRedVault: boolean;
}

export interface UnitConsolidationProgress {
  unitId: string;
  checkpoint: ConsolidationCheckpointId;
  pretestCompletedAt?: number;
  pretestConfidence?: ConfidenceBet;
  pretestWasHighConfidenceError?: boolean;
  palaceWalkedLociIds: string[];
  feynmanPassedAt?: number;
  feynmanLastTranscript?: string;
  feynmanClarityScore?: number;
  encodedAt?: number;           // CP0 timestamp
  wakefulRestCompletedAt?: number;
  synaptic20mLockedAt?: number; // CP1 timestamp
  sleep24hConsolidatedAt?: number; // CP2 timestamp
  sleepQualityLogged?: SleepQualityTier;
  reconsolidated72hAt?: number; // CP3 timestamp
  weekly7dVerifiedAt?: number;  // CP4 timestamp
  mastery30dSealedAt?: number;  // CP5 timestamp
  coldRecall24hScore?: number;
}

export interface HypercorrectionEntry {
  id: string;
  unitId: string;
  moduleId: string;
  questionPrompt: string;
  userWrongAnswer: string;
  correctAnswer: string;
  confidenceBet: ConfidenceBet;
  explanation: string;
  locusReferenceId: string;
  createdAt: number;
  resolvedAfter24hAt?: number;
}
