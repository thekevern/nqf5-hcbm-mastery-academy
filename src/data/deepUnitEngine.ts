import {
  CurriculumUnit,
  MemoryPalaceLocus,
  TextbookBlueprintSection,
  DualHostAudioLine,
  RetentionDrillQuestion,
} from '../types/curriculum';
import {
  COMPLETE_NQF5_74_UNIT_CATALOGUE,
  MasterModuleCatalogueItem,
  SyllabusUnitSummary,
} from './curriculumCatalog';
import { EXPANDED_228_NQF5_CATALOGUE } from './expanded220Curriculum';
import { MODULE_DEEP_LECTURES_PART1 } from './moduleLecturesPart1';
import { MODULE_DEEP_LECTURES_PART2 } from './moduleLecturesPart2';

const ALL_MODULE_DEEP_LECTURES = {
  ...MODULE_DEEP_LECTURES_PART1,
  ...MODULE_DEEP_LECTURES_PART2,
};

function buildCompleteUnitFromSummary(
  mod: MasterModuleCatalogueItem,
  summary: SyllabusUnitSummary,
  unitIdx: number
): CurriculumUnit {
  const moduleDeep = ALL_MODULE_DEEP_LECTURES[mod.moduleId];

  // Lesson-specific comprehensive educational breakdown + Full Module Master Textbook Chapters
  const unitSpecificSection: TextbookBlueprintSection = {
    heading: `Lesson ${summary.unitNumber} Comprehensive Study Guide: ${summary.title}`,
    textbookCitation: `${summary.textbookReference} — ${mod.primaryTextbooks[0]}`,
    corePrinciple: `In Lesson ${summary.unitNumber} (${summary.title}), we examine the complete educational theory, statutory rules, and quantitative mechanics of ${summary.coreTopics.join(', ')}. ${summary.streetScenarioSummary} ${summary.fieldOpsScenarioSummary} ${summary.boardroomScenarioSummary}`,
    keyTableOrComparison: {
      headers: [
        'Core Concept / Pillar',
        'Plain-English Explanation (Clear to Any Intellect)',
        'Formal Textbook & Statutory Rule',
        'Exam Rubric & Method-Mark Allocation',
      ],
      rows: summary.coreTopics.map((topic, idx) => [
        `${summary.unitNumber}.${idx + 1} ${topic}`,
        `In simple terms, ${topic} explains how an organization structures, measures, and governs this stage of ${summary.title} so that cause and effect are transparent and predictable.`,
        `Prescribed under ${summary.textbookReference}: Governs how a South African enterprise defines, calculates, and complies with ${topic} under ${summary.statutoryOrFormulaAnchor}.`,
        `1. Define ${topic} clearly (1 mark) → 2. State the governing rule "${summary.statutoryOrFormulaAnchor}" (1 mark) → 3. Apply step-by-step using the PEEL structure (2 marks).`,
      ]),
    },
    formulaOrStatuteBox: {
      title: `Lesson ${summary.unitNumber} Core Formula & Statutory Rule`,
      expression: summary.statutoryOrFormulaAnchor,
      interpretation: `Memory Structure: ${summary.acrosticMnemonic}. Always write this exact rule or equation at the beginning of your assessment response to secure full method marks before substituting values or evaluating facts.`,
    },
    examMarkRubricTip: `For a 10–15 mark assessment question on ${summary.title}, organize your answer around the core pillars (${summary.coreTopics.join(' | ')}), cite ${summary.textbookReference}, and state ${summary.statutoryOrFormulaAnchor} explicitly.`,
  };

  const combinedTextbookBlueprint: TextbookBlueprintSection[] = [
    unitSpecificSection,
    ...(moduleDeep ? moduleDeep.sections : []),
  ];

  // 5 Concept Stations distributed cleanly across the Concept Map / Memory Palace
  const loci: MemoryPalaceLocus[] = [
    {
      id: `${summary.unitId}_L1`,
      stationNumber: 1,
      wing: 'STREET_COURTYARD',
      xPercent: 14,
      yPercent: 68,
      landmarkTitle: `Concept Station 1 (Core Definition): ${summary.coreTopics[0]}`,
      vonRestorffVisualCue: `Station 1 Pillar displaying the foundational definition of "${summary.coreTopics[0]}" and key code "${summary.acrosticMnemonic.split(' ')[0]}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[0]} (${summary.textbookReference}): The foundational principle and definition of ${summary.title}.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Concept Station 1, define the first foundational concept (${summary.coreTopics[0]}) and state its purpose.`,
      blindRecallKeywords: summary.coreTopics[0]
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 3)
        .slice(0, 4),
    },
    {
      id: `${summary.unitId}_L2`,
      stationNumber: 2,
      wing: 'STREET_COURTYARD',
      xPercent: 26,
      yPercent: 28,
      landmarkTitle: `Concept Station 2 (Classification & Structure): ${summary.coreTopics[1] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `Station 2 Analytical Balance comparing the structural components of "${summary.coreTopics[1] || summary.coreTopics[0]}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[1] || summary.coreTopics[0]} — prescribed under ${summary.textbookReference}.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Concept Station 2, recall and explain the second core pillar: ${summary.coreTopics[1] || summary.coreTopics[0]}.`,
      blindRecallKeywords: (summary.coreTopics[1] || summary.coreTopics[0])
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 3)
        .slice(0, 4),
    },
    {
      id: `${summary.unitId}_L3`,
      stationNumber: 3,
      wing: 'FIELD_OPS_BAY',
      xPercent: 50,
      yPercent: 50,
      landmarkTitle: `Concept Station 3 (Mechanism & Rule): ${summary.coreTopics[2] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `Station 3 Central Mechanism showing how "${summary.unitNumber}" applies ${summary.statutoryOrFormulaAnchor}.`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[2] || summary.coreTopics[0]}: Step-by-step operational and analytical execution.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Concept Station 3, explain the governing mechanism and rule for ${summary.coreTopics[2] || summary.coreTopics[0]}.`,
      blindRecallKeywords: (summary.coreTopics[2] || summary.coreTopics[0])
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 3)
        .slice(0, 4),
    },
    {
      id: `${summary.unitId}_L4`,
      stationNumber: 4,
      wing: 'BOARDROOM_VAULT',
      xPercent: 74,
      yPercent: 28,
      landmarkTitle: `Concept Station 4 (Statutory & Quantitative Analysis): ${summary.coreTopics[3] || summary.coreTopics[1] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `Station 4 Analytical Display projecting the exact rule: "${summary.statutoryOrFormulaAnchor.slice(0, 48)}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[3] || summary.coreTopics[0]}: Formal analytical and statutory governance dimension.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Concept Station 4, what analytical or statutory principle is established for ${summary.coreTopics[3] || summary.coreTopics[0]}?`,
      blindRecallKeywords: (summary.coreTopics[3] || summary.coreTopics[0])
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 3)
        .slice(0, 4),
    },
    {
      id: `${summary.unitId}_L5`,
      stationNumber: 5,
      wing: 'BOARDROOM_VAULT',
      xPercent: 86,
      yPercent: 68,
      landmarkTitle: `Concept Station 5 (Master Formula & Acrostic Lock): ${summary.coreTopics[4] || summary.acrosticMnemonic}`,
      vonRestorffVisualCue: `Station 5 Master Keystone engraved with the memory code "${summary.acrosticMnemonic}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[4] || summary.coreTopics[0]} — Master Exam Formula & Statutory Lock: ${summary.statutoryOrFormulaAnchor}`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Concept Station 5, recite the master memory code and statutory/formula rule for Lesson ${summary.unitNumber}.`,
      blindRecallKeywords: summary.acrosticMnemonic
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 2)
        .slice(0, 4),
    },
  ];

  const unitAudioIntro: DualHostAudioLine[] = [
    {
      speaker: 'HOST_A_PRAGMATIST',
      speakerLabel: 'Lead Academic Instructor (Plain-English Clarity)',
      text: `Welcome to Lesson ${summary.unitNumber}: ${summary.title}. Let us first understand this concept from first principles in clear, everyday language. ${summary.streetScenarioSummary}`,
    },
    {
      speaker: 'HOST_B_EXAMINER',
      speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
      text: `In ${summary.textbookReference}, this lesson is structured around five essential academic pillars: ${summary.coreTopics.join('; ')}.`,
    },
    {
      speaker: 'HOST_A_PRAGMATIST',
      speakerLabel: 'Lead Academic Instructor (Plain-English Clarity)',
      text: `Now let us examine how the mechanics work step by step. ${summary.fieldOpsScenarioSummary}`,
    },
    {
      speaker: 'HOST_B_EXAMINER',
      speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
      text: `And for your formal examination and assessment mastery: ${summary.boardroomScenarioSummary} Always state the governing rule: ${summary.statutoryOrFormulaAnchor}, which you can recall immediately using ${summary.acrosticMnemonic}.`,
    },
    ...(moduleDeep ? moduleDeep.lectureAudio : []),
  ];

  const retentionQuestions: RetentionDrillQuestion[] = [
    {
      id: `${summary.unitId}_Q_CP0`,
      checkpointTier: 'CP0_IMMEDIATE',
      questionType: 'SCENARIO_TRANSFER',
      prompt: `[Lesson ${summary.unitNumber} Immediate Comprehension Check] Which core statutory rule, formula, or conceptual principle governs "${summary.title}" (${summary.coreTopics[0]})?`,
      correctAnswer: summary.statutoryOrFormulaAnchor,
      acceptableKeywords: summary.acrosticMnemonic
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 2),
      options: [
        summary.statutoryOrFormulaAnchor,
        'Unstructured personal discretion without statutory or quantitative rules',
        'Historical sunk-cost guessing ignoring formal business management principles',
        'Exemption from South African statutory and academic frameworks',
      ],
      explanation: `Correct. ${summary.statutoryOrFormulaAnchor} (Memory Code: ${summary.acrosticMnemonic}) is the foundational rule governing Lesson ${summary.unitNumber} (${summary.title}).`,
      locusReferenceId: `${summary.unitId}_L3`,
    },
    {
      id: `${summary.unitId}_Q_CP1_20M`,
      checkpointTier: 'CP1_20M_SYNAPTIC',
      questionType: 'CLOZE_RECALL',
      prompt: `[+20-Minute Synaptic Review] Identify the Master Memory Code and core rule for Lesson ${summary.unitNumber} (${summary.title}):`,
      correctAnswer: `${summary.acrosticMnemonic} — ${summary.statutoryOrFormulaAnchor}`,
      acceptableKeywords: [
        ...summary.acrosticMnemonic.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1),
        ...summary.coreTopics[0].toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
      ],
      options: [
        `${summary.acrosticMnemonic} — ${summary.statutoryOrFormulaAnchor}`,
        'No statutory rule or quantitative formula applies to this topic',
        'Informal trial-and-error without structured management control',
        'Verbal override of written statutory and accounting standards',
      ],
      explanation: `Verified. The master memory code and rule for Lesson ${summary.unitNumber} is: ${summary.acrosticMnemonic} (${summary.statutoryOrFormulaAnchor}).`,
      locusReferenceId: `${summary.unitId}_L5`,
    },
    {
      id: `${summary.unitId}_Q_CP2_24H`,
      checkpointTier: 'CP2_24H_POST_SLEEP',
      questionType: 'STATUTE_APPLICATION',
      prompt: `[+24-Hour Post-Sleep Retention Audit] Recall the core rule or formula for Lesson ${summary.unitNumber} (${summary.title}) and explain how it governs ${summary.coreTopics[0]} and ${summary.coreTopics[1] || summary.title}:`,
      correctAnswer: `${summary.acrosticMnemonic}: ${summary.statutoryOrFormulaAnchor}`,
      acceptableKeywords: [
        ...summary.acrosticMnemonic.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1),
        ...summary.statutoryOrFormulaAnchor.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
      ],
      options: [
        `${summary.acrosticMnemonic}: ${summary.statutoryOrFormulaAnchor}`,
        'Informal estimation without reference to statutory or quantitative rules',
        'Ignoring the prescribed textbook framework in favour of unverified assumptions',
        'Delaying compliance until after an external audit failure occurs',
      ],
      explanation: `24-Hour Post-Sleep Retention Verified! You accurately retrieved "${summary.acrosticMnemonic}" and "${summary.statutoryOrFormulaAnchor}" for Lesson ${summary.unitNumber}.`,
      locusReferenceId: `${summary.unitId}_L4`,
    },
  ];

  return {
    id: summary.unitId,
    moduleId: mod.moduleId,
    unitNumber: summary.unitNumber,
    title: summary.title,
    creditsWeight: Number((mod.credits / mod.units.length).toFixed(2)),
    notionalHours: Math.max(1, Math.round(mod.notionalHours / mod.units.length)),
    prescribedTextbookChapters: [summary.textbookReference],
    saqaExitOutcomeAlignment: `SAQA NQF Level 5 Exit Level Outcome — Module ${mod.code} (${mod.title})`,
    bloomTargetLevel: 'Understand -> Apply -> Analyze -> Evaluate (NQF Level 5)',
    executiveOneLineSummary: `${summary.coreTopics[0]} — governed by ${summary.statutoryOrFormulaAnchor}.`,
    pretestDilemma: {
      scenarioContext: `${summary.streetScenarioSummary} ${summary.fieldOpsScenarioSummary}`,
      question: `Before studying Lesson ${summary.unitNumber} (${summary.title}), which foundational principle or statutory/quantitative rule governs this topic?`,
      options: [
        {
          id: 'OPT_CORRECT',
          label: `${summary.statutoryOrFormulaAnchor} (Code: ${summary.acrosticMnemonic})`,
          isCorrect: true,
          immediateFeedback: `Correct! That is the exact governing rule for Lesson ${summary.unitNumber}: ${summary.statutoryOrFormulaAnchor}.`,
        },
        {
          id: 'OPT_TRAP_1',
          label: `Informal assumptions replace formal rules whenever an organization operates under time pressure.`,
          isCorrect: false,
          immediateFeedback: `Common misconception! Under NQF Level 5 business standards, ${summary.statutoryOrFormulaAnchor} applies rigorously.`,
        },
        {
          id: 'OPT_TRAP_2',
          label: `${summary.coreTopics[0]} is optional and has no measurable effect on solvency, compliance, or organizational performance.`,
          isCorrect: false,
          immediateFeedback: `Incorrect. ${summary.coreTopics[0]} is a core determinant of legal compliance and operational performance.`,
        },
      ],
      whyPretestMatters: 'Testing your understanding before reading activates deeper attention and improves 24-hour retention.',
    },
    memoryPalace: {
      id: `MP_${summary.unitId}`,
      roomTitle: `Lesson ${summary.unitNumber} Concept Map: ${summary.title}`,
      architecturalTheme: `3-Tier Concept Architecture (Tier 1: Plain-English Foundation | Tier 2: Mechanics & Rules | Tier 3: Academic & Exam Synthesis)`,
      acrosticMasterMnemonic: summary.acrosticMnemonic,
      acrosticExplanation: `Inspect Stations 1 to 5 in sequence to master ${summary.coreTopics.join(' -> ')}.`,
      svgScenePreset:
        mod.moduleId === 'M01'
          ? unitIdx % 3 === 2
            ? 'CIPC_SHIELD_CITADEL'
            : 'POLC_PLANNING_WARROOM'
          : mod.moduleId === 'M02'
          ? 'FINANCIAL_LEDGER_MINT'
          : mod.moduleId === 'M03'
          ? 'MARKETING_EXCHANGE_PLAZA'
          : mod.moduleId === 'M04'
          ? 'LABOUR_TRIBUNAL_CHAMBER'
          : mod.moduleId === 'M05'
          ? 'PROJECT_CPM_GANTRY'
          : mod.moduleId === 'M06'
          ? 'CONTRACT_LAW_BASILICA'
          : mod.moduleId === 'M07'
          ? 'QUANT_STATS_OBSERVATORY'
          : mod.moduleId === 'M08'
          ? 'MACRO_RESERVE_TREASURY'
          : mod.moduleId === 'M09'
          ? 'COMMUNICATION_SIGNAL_HUB'
          : 'DIGITAL_ERP_DATACENTER',
      loci,
    },
    textbookBlueprint: combinedTextbookBlueprint,
    audioPodcastScript: unitAudioIntro,
    feynmanChallenge: {
      promptToApprentice: `Explain "${summary.title}" in clear, simple language that makes sense to any level of intellect:`,
      elaborativeWhyQuestion: `Why does "${summary.statutoryOrFormulaAnchor}" work this way, and what happens if an organization fails to apply it accurately?`,
      bannedUnhandledJargon: [
        {
          term: 'juristic personality',
          plainEnglishMeaning: 'explain that the law recognises the company as a separate legal entity distinct from its owners',
        },
        {
          term: 'ceteris paribus',
          plainEnglishMeaning: 'explain that it means holding all other variables constant',
        },
        {
          term: 'substantive fairness',
          plainEnglishMeaning: 'explain that it means having a valid, fair, and proven reason for a dismissal',
        },
        {
          term: 'procedural fairness',
          plainEnglishMeaning: 'explain that it means following the required step-by-step legal hearing or consultation process',
        },
      ],
      requiredCausalConcepts: ['because', 'therefore', 'if', 'so that'],
      modelPlainEnglishAnswer: `In clear terms: ${summary.streetScenarioSummary} ${summary.fieldOpsScenarioSummary} The governing rule is ${summary.statutoryOrFormulaAnchor} (remembered via ${summary.acrosticMnemonic}), because applying this rule ensures accurate measurement, legal compliance, and sustainable performance.`,
    },
    retentionQuestions,
  };
}

const UNIT_CACHE: Record<string, CurriculumUnit> = {};

export function getFullCurriculumUnit(unitId: string): CurriculumUnit {
  if (UNIT_CACHE[unitId]) return UNIT_CACHE[unitId];

  // Search the 228-lesson expanded catalogue first
  for (const mod of EXPANDED_228_NQF5_CATALOGUE) {
    const idx = mod.units.findIndex((u) => u.unitId === unitId);
    if (idx !== -1) {
      const built = buildCompleteUnitFromSummary(mod, mod.units[idx], idx);
      UNIT_CACHE[unitId] = built;
      return built;
    }
  }

  // Fallback support for legacy 76-unit IDs (maps e.g. M01_U01 -> M01_U01_A)
  for (const mod of EXPANDED_228_NQF5_CATALOGUE) {
    const idx = mod.units.findIndex((u) => u.unitId === `${unitId}_A`);
    if (idx !== -1) {
      const built = buildCompleteUnitFromSummary(mod, mod.units[idx], idx);
      UNIT_CACHE[unitId] = built;
      return built;
    }
  }

  for (const mod of COMPLETE_NQF5_74_UNIT_CATALOGUE) {
    const idx = mod.units.findIndex((u) => u.unitId === unitId);
    if (idx !== -1) {
      const built = buildCompleteUnitFromSummary(mod, mod.units[idx], idx);
      UNIT_CACHE[unitId] = built;
      return built;
    }
  }

  const firstMod = EXPANDED_228_NQF5_CATALOGUE[0];
  const fallback = buildCompleteUnitFromSummary(firstMod, firstMod.units[0], 0);
  UNIT_CACHE[fallback.id] = fallback;
  return fallback;
}
