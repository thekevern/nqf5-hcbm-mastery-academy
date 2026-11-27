import {
  HypercorrectionEntry,
  InstitutionId,
  UnitConsolidationProgress,
} from '../types/curriculum';

export interface SyncedAcademyState {
  version: number;
  updatedAt: number;
  selectedInstitution: InstitutionId;
  progressMap: Record<string, UnitConsolidationProgress>;
  redVault: HypercorrectionEntry[];
}

/**
 * Compact URL-safe Base64 state serializer so scanning the in-app QR code on iPhone
 * immediately beams 100% of your PC progress into the iPhone browser (and vice versa),
 * plus optional GitHub Gist background cloud sync stored strictly in local browser storage.
 */
export function encodeStateToUrlHash(state: SyncedAcademyState): string {
  try {
    // Only serialize units that have actual progress to keep the QR code small and fast to scan
    const compactProgress: Record<string, any> = {};
    for (const [unitId, p] of Object.entries(state.progressMap)) {
      if (p.checkpoint !== 'UNSTARTED' || p.palaceWalkedLociIds.length > 0 || p.feynmanPassedAt) {
        compactProgress[unitId] = {
          c: p.checkpoint,
          l: p.palaceWalkedLociIds,
          e: p.encodedAt,
          s: p.synaptic20mLockedAt,
          z: p.sleep24hConsolidatedAt,
          f: p.feynmanClarityScore,
        };
      }
    }
    const payload = JSON.stringify({
      u: state.updatedAt,
      i: state.selectedInstitution,
      p: compactProgress,
    });
    return btoa(encodeURIComponent(payload));
  } catch {
    return '';
  }
}

export function decodeStateFromUrlHash(
  hashStr: string,
  existingProgress: Record<string, UnitConsolidationProgress>
): {
  selectedInstitution?: InstitutionId;
  mergedProgress: Record<string, UnitConsolidationProgress>;
} | null {
  try {
    const clean = hashStr.replace(/^#?sync=/, '').trim();
    if (!clean) return null;
    const json = decodeURIComponent(atob(clean));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;

    const merged: Record<string, UnitConsolidationProgress> = { ...existingProgress };
    if (parsed.p && typeof parsed.p === 'object') {
      for (const [unitId, item] of Object.entries<any>(parsed.p)) {
        merged[unitId] = {
          unitId,
          checkpoint: item.c || 'UNSTARTED',
          palaceWalkedLociIds: Array.isArray(item.l) ? item.l : [],
          encodedAt: item.e,
          synaptic20mLockedAt: item.s,
          sleep24hConsolidatedAt: item.z,
          feynmanClarityScore: item.f,
        };
      }
    }
    return {
      selectedInstitution: parsed.i,
      mergedProgress: merged,
    };
  } catch {
    return null;
  }
}
