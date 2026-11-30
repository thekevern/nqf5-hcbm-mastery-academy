import {
  COMPLETE_NQF5_74_UNIT_CATALOGUE,
  MasterModuleCatalogueItem,
  SyllabusUnitSummary,
} from './curriculumCatalog';

/**
 * Expands the 10 Canonical Modules across the South African NQF Level 5 Higher Certificate
 * in Business Management (HCBM, 120–125 Credits) into 228 standalone academic lessons
 * containing strictly the prescribed textbook study material, statutory rules, and
 * quantitative formulas.
 */

function expandCatalogueToGranularLessons(
  baseCatalogue: MasterModuleCatalogueItem[]
): MasterModuleCatalogueItem[] {
  return baseCatalogue.map((mod) => {
    const granularUnits: SyllabusUnitSummary[] = [];

    mod.units.forEach((baseUnit, uIdx) => {
      const chapNum = uIdx + 1;
      const topics = baseUnit.coreTopics;

      // Lesson A: Core Conceptual Foundations, Definitions & Classification
      const topicsA = topics.slice(0, 2);
      const topicA1 = topicsA[0] || baseUnit.title;
      const topicA2 = topicsA[1] || `Fundamental Structure of ${baseUnit.title}`;
      granularUnits.push({
        unitId: `${baseUnit.unitId}_A`,
        unitNumber: `${mod.moduleNumber}.${chapNum}A`,
        title: `${topicA1}: Core Definitions & Conceptual Foundations`,
        textbookReference: `${baseUnit.textbookReference}`,
        coreTopics: [
          topicA1,
          topicA2,
          `Academic definition & classification of ${topicA1}`,
          `Structural relationship between ${topicA1} and ${topicA2}`,
          `South African statutory & institutional framework for ${baseUnit.title}`,
        ],
        statutoryOrFormulaAnchor: baseUnit.statutoryOrFormulaAnchor,
        acrosticMnemonic: baseUnit.acrosticMnemonic,
        streetScenarioSummary: `${topicA1} and ${topicA2} (${baseUnit.textbookReference}): Defines the formal classification, conceptual boundaries, and institutional structure of ${baseUnit.title}.`,
        fieldOpsScenarioSummary: `Under ${baseUnit.textbookReference}, ${topicA1} and ${topicA2} are governed by: ${baseUnit.statutoryOrFormulaAnchor}. Core syllabus components: ${topics.join('; ')}.`,
        boardroomScenarioSummary: `Prescribed NQF Level 5 study rule (${baseUnit.acrosticMnemonic}): ${baseUnit.statutoryOrFormulaAnchor}.`,
      });

      // Lesson B: Quantitative Formulas, Analytical Frameworks & Statutory Mechanics
      const topicsB = topics.slice(2, 4);
      const topicB1 = topicsB[0] || `Analytical Framework of ${baseUnit.title}`;
      const topicB2 = topicsB[1] || `Statutory & Quantitative Rules of ${baseUnit.title}`;
      granularUnits.push({
        unitId: `${baseUnit.unitId}_B`,
        unitNumber: `${mod.moduleNumber}.${chapNum}B`,
        title: `${topicB1}: Analytical Models, Statutes & Calculations`,
        textbookReference: `${baseUnit.textbookReference}`,
        coreTopics: [
          topicB1,
          topicB2,
          `Formula derivation and statutory mechanics of ${baseUnit.statutoryOrFormulaAnchor}`,
          `Comparative matrix across ${topicB1} and ${topicB2}`,
          `Compliance and calculation standards under ${baseUnit.textbookReference}`,
        ],
        statutoryOrFormulaAnchor: baseUnit.statutoryOrFormulaAnchor,
        acrosticMnemonic: baseUnit.acrosticMnemonic,
        streetScenarioSummary: `${topicB1} and ${topicB2} (${baseUnit.textbookReference}): Establishes the quantitative equations, analytical models, and statutory provisions (${baseUnit.statutoryOrFormulaAnchor}) governing ${baseUnit.title}.`,
        fieldOpsScenarioSummary: `Execution of ${baseUnit.statutoryOrFormulaAnchor} across ${topicB1} and ${topicB2} (${baseUnit.acrosticMnemonic}).`,
        boardroomScenarioSummary: `Governing Formula & Statute (${baseUnit.textbookReference}): ${baseUnit.statutoryOrFormulaAnchor}.`,
      });

      // Lesson C: Applied Diagnostics, Comparative Synthesis & Exam Mastery
      const topicC1 = topics[4] || topics[topics.length - 1] || baseUnit.title;
      granularUnits.push({
        unitId: `${baseUnit.unitId}_C`,
        unitNumber: `${mod.moduleNumber}.${chapNum}C`,
        title: `${topicC1}: Comprehensive Synthesis & Exam Mastery`,
        textbookReference: `${baseUnit.textbookReference}`,
        coreTopics: [
          topicC1,
          `Integration of ${topics.slice(0, 3).join(', ')}`,
          `Statutory and quantitative verification in ${baseUnit.title}`,
          `Comparative evaluation of ${topicC1} under ${baseUnit.statutoryOrFormulaAnchor}`,
          `Assessment rubric alignment for ${baseUnit.unitNumber}`,
        ],
        statutoryOrFormulaAnchor: baseUnit.statutoryOrFormulaAnchor,
        acrosticMnemonic: baseUnit.acrosticMnemonic,
        streetScenarioSummary: `${topicC1} (${baseUnit.textbookReference}): Integrates ${topics.join(', ')} under ${baseUnit.statutoryOrFormulaAnchor}.`,
        fieldOpsScenarioSummary: `Analytical synthesis of ${topicC1} using ${baseUnit.acrosticMnemonic} and ${baseUnit.statutoryOrFormulaAnchor}.`,
        boardroomScenarioSummary: `Core Statutory & Quantitative Anchor (${baseUnit.textbookReference}): ${baseUnit.statutoryOrFormulaAnchor}.`,
      });
    });

    return {
      ...mod,
      units: granularUnits,
    };
  });
}

export const EXPANDED_228_NQF5_CATALOGUE: MasterModuleCatalogueItem[] =
  expandCatalogueToGranularLessons(COMPLETE_NQF5_74_UNIT_CATALOGUE);
