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

  // Unit-specific granular breakdown section + Complete Module Master Lecture sections
  const unitSpecificSection: TextbookBlueprintSection = {
    heading: `Unit ${summary.unitNumber} Complete Lecture: ${summary.title}`,
    textbookCitation: `${summary.textbookReference} — ${mod.primaryTextbooks[0]}`,
    corePrinciple: `In Unit ${summary.unitNumber} (${summary.title}), we examine every operational, statutory, and quantitative detail of ${summary.coreTopics.join(', ')}. First, anchor the concept in real life: ${summary.streetScenarioSummary} Next, see how it scales to technical field operations: ${summary.fieldOpsScenarioSummary} Finally, see how executives govern it in the corporate boardroom: ${summary.boardroomScenarioSummary}`,
    keyTableOrComparison: {
      headers: [
        'Sub-Topic / Pillar',
        'Complete NQF 5 Textbook Definition & Rule',
        'Applied Real-World Cause & Effect',
        'Exam Rubric & Method-Mark Focus',
      ],
      rows: summary.coreTopics.map((topic, idx) => [
        `${summary.unitNumber}.${idx + 1} ${topic}`,
        `Prescribed under ${summary.textbookReference}: Governs how a South African enterprise structures, calculates, or complies with ${topic} under ${summary.statutoryOrFormulaAnchor}.`,
        idx % 3 === 0
          ? summary.streetScenarioSummary
          : idx % 3 === 1
          ? summary.fieldOpsScenarioSummary
          : summary.boardroomScenarioSummary,
        `1. Define ${topic} (1 mark) -> 2. State the rule "${summary.statutoryOrFormulaAnchor}" (1 mark) -> 3. Apply directly to the case study entity using PEEL (2 marks).`,
      ]),
    },
    formulaOrStatuteBox: {
      title: `Unit ${summary.unitNumber} Statutory & Mathematical Formula Lock`,
      expression: summary.statutoryOrFormulaAnchor,
      interpretation: `Memory Shortcut: ${summary.acrosticMnemonic}. Always write this rule or formula explicitly at the start of your exam answer to lock in 50% method marks before plugging in numbers or case facts.`,
    },
    examMarkRubricTip: `For a 10–15 mark question on ${summary.title}, structure your paragraphs using the sub-topics above (${summary.coreTopics.join(' | ')}), cite ${summary.textbookReference}, and apply every point to the case study facts.`,
  };

  const combinedTextbookBlueprint: TextbookBlueprintSection[] = [
    unitSpecificSection,
    ...(moduleDeep ? moduleDeep.sections : []),
  ];

  // 5 Non-Overlapping Spatial Loci distributed cleanly across the 3 Wings of the Memory Palace
  const loci: MemoryPalaceLocus[] = [
    {
      id: `${summary.unitId}_L1`,
      stationNumber: 1,
      wing: 'STREET_COURTYARD',
      xPercent: 14,
      yPercent: 68,
      landmarkTitle: `Station 1 (Street Courtyard): ${summary.coreTopics[0]}`,
      vonRestorffVisualCue: `A glowing amber market canopy flashing "${summary.acrosticMnemonic.split(' ')[0]}" over a South African street business stall.`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[0]} (${summary.textbookReference}): The foundational real-world mechanism of ${summary.title}.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Station 1 (Street Courtyard Stall), what everyday story and first topic (${summary.coreTopics[0]}) are anchored here?`,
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
      landmarkTitle: `Station 2 (Courtyard Scale): ${summary.coreTopics[1] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `A giant brass balance scale at the courtyard gate weighing inputs against outputs with golden sparks.`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[1] || summary.coreTopics[0]} — prescribed under ${summary.textbookReference}.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Station 2 (Courtyard Brass Scale), recall the second pillar: ${summary.coreTopics[1] || summary.coreTopics[0]}.`,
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
      landmarkTitle: `Station 3 (Field Operations Bay): ${summary.coreTopics[2] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `An armored field engineering turbine in the center bay stamping "${summary.unitNumber}" into steel plates.`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[2] || summary.coreTopics[0]}: Applied operational execution and risk control.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Station 3 (Center Field Operations Bay), what operational rule and field scenario are anchored here?`,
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
      landmarkTitle: `Station 4 (Boardroom Table): ${summary.coreTopics[3] || summary.coreTopics[1] || summary.coreTopics[0]}`,
      vonRestorffVisualCue: `An obsidian boardroom table projecting a glowing 3D hologram of "${summary.statutoryOrFormulaAnchor.slice(0, 42)}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[3] || summary.coreTopics[0]}: Strategic & executive governance dimension.`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Station 4 (Executive Boardroom Table), what corporate governance or strategic principle is projected here?`,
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
      landmarkTitle: `Station 5 (Statutory & Formula Vault): ${summary.coreTopics[4] || summary.acrosticMnemonic}`,
      vonRestorffVisualCue: `A 10-ton emerald-and-gold titanium vault door engraved with "${summary.acrosticMnemonic}".`,
      acrosticCode: summary.acrosticMnemonic,
      streetStoryPlainEnglish: summary.streetScenarioSummary,
      fieldOpsAnalogStory: summary.fieldOpsScenarioSummary,
      corporateBoardroomStory: summary.boardroomScenarioSummary,
      formalTextbookDefinition: `${summary.coreTopics[4] || summary.coreTopics[0]} — Master Exam Formula & Statutory Lock: ${summary.statutoryOrFormulaAnchor}`,
      statutoryOrFormulaAnchor: summary.statutoryOrFormulaAnchor,
      blindRecallQuestion: `At Station 5 (Titanium Vault Door), recite the master mnemonic and statutory/formula rule engraved on the vault.`,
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
      speakerLabel: 'Sipho (Practical Business Coach)',
      text: `Let’s break down Class ${summary.unitNumber}: ${summary.title} in plain English first. Look at how this works on the street: ${summary.streetScenarioSummary}`,
    },
    {
      speaker: 'HOST_B_EXAMINER',
      speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
      text: `And in ${summary.textbookReference}, that exact cause-and-effect is structured into five exam pillars: ${summary.coreTopics.join('; ')}.`,
    },
    {
      speaker: 'HOST_A_PRAGMATIST',
      speakerLabel: 'Sipho (Practical Business Coach)',
      text: `Now compare that to high-stakes field operations: ${summary.fieldOpsScenarioSummary}`,
    },
    {
      speaker: 'HOST_B_EXAMINER',
      speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
      text: `And in the corporate boardroom: ${summary.boardroomScenarioSummary}. The golden formula and statutory rule you must quote in the exam is: ${summary.statutoryOrFormulaAnchor}, anchored by the mnemonic ${summary.acrosticMnemonic}.`,
    },
    ...(moduleDeep ? moduleDeep.lectureAudio : []),
  ];

  const retentionQuestions: RetentionDrillQuestion[] = [
    {
      id: `${summary.unitId}_Q_CP0`,
      checkpointTier: 'CP0_IMMEDIATE',
      questionType: 'SCENARIO_TRANSFER',
      prompt: `[Class ${summary.unitNumber} Verification] Based on the 3 Real-World Scenarios for "${summary.title}", which core statutory or mathematical rule governs: "${summary.fieldOpsScenarioSummary}"?`,
      correctAnswer: summary.statutoryOrFormulaAnchor,
      acceptableKeywords: summary.acrosticMnemonic
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 2),
      options: [
        summary.statutoryOrFormulaAnchor,
        'Unregulated informal discretion without statutory or quantitative constraints',
        'Pure sunk-cost historical accounting ignoring marginal or statutory rules',
        'Automatic exemption from all South African statutory and economic principles',
      ],
      explanation: `Correct! ${summary.statutoryOrFormulaAnchor} (Hook: ${summary.acrosticMnemonic}) is the invariant rule linking the street, field operations, and boardroom scenarios in Class ${summary.unitNumber}.`,
      locusReferenceId: `${summary.unitId}_L3`,
    },
    {
      id: `${summary.unitId}_Q_CP1_20M`,
      checkpointTier: 'CP1_20M_SYNAPTIC',
      questionType: 'CLOZE_RECALL',
      prompt: `[+20-Minute Memory Check] Identify the Master Acrostic Hook and core rule anchored at Station 5 of the Memory Palace for Class ${summary.unitNumber} (${summary.title}):`,
      correctAnswer: `${summary.acrosticMnemonic} — ${summary.statutoryOrFormulaAnchor}`,
      acceptableKeywords: [
        ...summary.acrosticMnemonic.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1),
        ...summary.coreTopics[0].toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
      ],
      options: [
        `${summary.acrosticMnemonic} — ${summary.statutoryOrFormulaAnchor}`,
        'No mnemonic or statutory rule applies to this operational domain',
        'Arbitrary trial-and-error without structured planning or control',
        'Verbal handshake override of written statutory provisions',
      ],
      explanation: `Locked in! The master hook at Station 5 is: ${summary.acrosticMnemonic} (${summary.statutoryOrFormulaAnchor}).`,
      locusReferenceId: `${summary.unitId}_L5`,
    },
    {
      id: `${summary.unitId}_Q_CP2_24H`,
      checkpointTier: 'CP2_24H_POST_SLEEP',
      questionType: 'STATUTE_APPLICATION',
      prompt: `[+24-Hour Post-Sleep Cold Recall] Without looking at notes, write the core rule or mnemonic for Class ${summary.unitNumber} (${summary.title}) and explain how it applies to: "${summary.boardroomScenarioSummary}"`,
      correctAnswer: `${summary.acrosticMnemonic}: ${summary.statutoryOrFormulaAnchor}`,
      acceptableKeywords: [
        ...summary.acrosticMnemonic.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1),
        ...summary.statutoryOrFormulaAnchor.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
      ],
      explanation: `24-Hour Post-Sleep Retention Verified! You retrieved "${summary.acrosticMnemonic}" and "${summary.statutoryOrFormulaAnchor}" from long-term memory after sleep.`,
      locusReferenceId: `${summary.unitId}_L4`,
    },
  ];

  return {
    id: summary.unitId,
    moduleId: mod.moduleId,
    unitNumber: summary.unitNumber,
    title: summary.title,
    creditsWeight: Number((mod.credits / mod.units.length).toFixed(1)),
    notionalHours: Math.round(mod.notionalHours / mod.units.length),
    prescribedTextbookChapters: [summary.textbookReference],
    saqaExitOutcomeAlignment: `SAQA NQF Level 5 Exit Level Outcome — Module ${mod.code} (${mod.title})`,
    bloomTargetLevel: 'Understand -> Apply -> Analyze -> Evaluate (NQF Level 5)',
    executiveOneLineSummary: `${summary.streetScenarioSummary} -> Formalized via ${summary.statutoryOrFormulaAnchor}.`,
    pretestDilemma: {
      scenarioContext: `${summary.streetScenarioSummary} Meanwhile, in an enterprise setting: ${summary.fieldOpsScenarioSummary}`,
      question: `Before reading the formal notes for Class ${summary.unitNumber} (${summary.title}), which underlying rule governs what happens next?`,
      options: [
        {
          id: 'OPT_CORRECT',
          label: `${summary.statutoryOrFormulaAnchor} (Hook: ${summary.acrosticMnemonic})`,
          isCorrect: true,
          immediateFeedback: `Spot on! Your intuition identified the exact structural rule: ${summary.statutoryOrFormulaAnchor}.`,
        },
        {
          id: 'OPT_TRAP_1',
          label: `Informal goodwill and verbal assumptions override the structural rule because the business is still small.`,
          isCorrect: false,
          immediateFeedback: `Common Exam Trap! Whether the business is a street stall or a JSE giant, ${summary.statutoryOrFormulaAnchor} applies unforgivingly.`,
        },
        {
          id: 'OPT_TRAP_2',
          label: `Only large JSE-listed corporations are affected by ${summary.coreTopics[0]}; small or field operations are exempt.`,
          isCorrect: false,
          immediateFeedback: `Careful! The structural law of ${summary.coreTopics[0]} governs every scale of business.`,
        },
      ],
      whyPretestMatters: 'Making a quick prediction before reading primes your brain to lock in the lesson 55% faster.',
    },
    memoryPalace: {
      id: `MP_${summary.unitId}`,
      roomTitle: `Class ${summary.unitNumber} Memory Palace: ${summary.title}`,
      architecturalTheme: `3-Wing Spatial Hall (Wing I: Street Courtyard | Wing II: Field Ops Bay | Wing III: Boardroom Vault)`,
      acrosticMasterMnemonic: summary.acrosticMnemonic,
      acrosticExplanation: `Walk Stations 1 to 5 from Left to Right to encode ${summary.coreTopics.join(' -> ')}.`,
      svgScenePreset:
        mod.moduleId === 'M01'
          ? unitIdx === 2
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
      promptToApprentice: `Explain "${summary.title}" in plain street English to a 16-year-old apprentice using a real-world example:`,
      elaborativeWhyQuestion: `Why must "${summary.statutoryOrFormulaAnchor}" work this way? What breaks in a business if a manager ignores it?`,
      bannedUnhandledJargon: [
        {
          term: 'juristic personality',
          plainEnglishMeaning: 'explain that the law treats the company as a separate person with its own ID and wallet shield',
        },
        {
          term: 'ceteris paribus',
          plainEnglishMeaning: 'say "holding everything else constant/unchanged"',
        },
        {
          term: 'substantive fairness',
          plainEnglishMeaning: 'say "having a real, valid, proven reason for firing someone"',
        },
        {
          term: 'procedural fairness',
          plainEnglishMeaning: 'say "following a fair step-by-step hearing before making the decision"',
        },
      ],
      requiredCausalConcepts: ['because', 'example', 'if', 'so that'],
      modelPlainEnglishAnswer: `In plain English: ${summary.streetScenarioSummary} The core rule that controls this is: ${summary.statutoryOrFormulaAnchor}. We remember it with the hook "${summary.acrosticMnemonic}" because if a manager ignores this rule, either the business bleeds cash, fails an audit, or loses at the CCMA/court.`,
    },
    retentionQuestions,
  };
}

const UNIT_CACHE: Record<string, CurriculumUnit> = {};

export function getFullCurriculumUnit(unitId: string): CurriculumUnit {
  if (UNIT_CACHE[unitId]) return UNIT_CACHE[unitId];

  for (const mod of COMPLETE_NQF5_74_UNIT_CATALOGUE) {
    const idx = mod.units.findIndex((u) => u.unitId === unitId);
    if (idx !== -1) {
      const built = buildCompleteUnitFromSummary(mod, mod.units[idx], idx);
      UNIT_CACHE[unitId] = built;
      return built;
    }
  }

  const firstMod = COMPLETE_NQF5_74_UNIT_CATALOGUE[0];
  const fallback = buildCompleteUnitFromSummary(firstMod, firstMod.units[0], 0);
  UNIT_CACHE[fallback.id] = fallback;
  return fallback;
}
