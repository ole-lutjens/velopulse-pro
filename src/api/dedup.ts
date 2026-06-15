import type { Activity } from '../types';

interface DedupMatch {
  index: number;
  confidence: number;
}

/**
 * Find a duplicate of `incoming` in `existing` activities.
 * Returns the index and confidence level, or null if no match.
 */
export function findDuplicate(incoming: Activity, existing: Activity[]): DedupMatch | null {
  for (let i = 0; i < existing.length; i++) {
    const e = existing[i];

    // Tier 1: External ID match (100%)
    if (incoming.platform_ids && e.platform_ids) {
      // Strava external_id often contains Garmin activityId
      if (incoming.platform_ids.strava && e.platform_ids.strava &&
          incoming.platform_ids.strava === e.platform_ids.strava) {
        return { index: i, confidence: 1.0 };
      }
      if (incoming.platform_ids.garmin && e.platform_ids.garmin &&
          incoming.platform_ids.garmin === e.platform_ids.garmin) {
        return { index: i, confidence: 1.0 };
      }
    }

    // Tier 2: Timestamp + Duration match (95%)
    const inDate = new Date(incoming.date).getTime();
    const exDate = new Date(e.date).getTime();
    const dateDiffMs = Math.abs(inDate - exDate);
    const durationDiff = Math.abs(incoming.duration_min - e.duration_min);

    if (dateDiffMs <= 86400000 && durationDiff <= 1) { // same day + ±1 min duration
      // Check if names are similar (levenshtein would be overkill — just check overlap)
      if (incoming.name === e.name) {
        return { index: i, confidence: 0.95 };
      }
      // Same day, same duration, same power = very likely same ride
      if (incoming.avg_power_w !== null && e.avg_power_w !== null &&
          Math.abs(incoming.avg_power_w - e.avg_power_w) <= 3) {
        return { index: i, confidence: 0.95 };
      }
    }

    // Tier 3: Same date + similar duration + similar distance-proxy (85%)
    if (dateDiffMs === 0 && durationDiff <= 2) {
      return { index: i, confidence: 0.85 };
    }
  }

  return null;
}

/**
 * Merge two activity records, preferring the richest data from each.
 * Priority: TrainingPeaks (TSS/NP) > Garmin (HR/samples) > Strava (social)
 */
export function mergeActivities(existing: Activity, incoming: Activity): Activity {
  const merged = { ...existing };

  // Merge platform IDs
  merged.platform_ids = {
    ...existing.platform_ids,
    ...incoming.platform_ids,
  };

  // NP: prefer TrainingPeaks > Strava > calculated
  const npPriority = { trainingpeaks: 3, strava: 2, calculated: 1, undefined: 0 };
  const existingNpRank = npPriority[existing.np_source ?? 'undefined'];
  const incomingNpRank = npPriority[incoming.np_source ?? 'undefined'];
  if (incoming.np_w !== null && incomingNpRank > existingNpRank) {
    merged.np_w = incoming.np_w;
    merged.np_source = incoming.np_source;
  }

  // TSS: prefer TrainingPeaks > calculated
  const tssPriority = { trainingpeaks: 2, calculated: 1, undefined: 0 };
  const existingTssRank = tssPriority[existing.tss_source ?? 'undefined'];
  const incomingTssRank = tssPriority[incoming.tss_source ?? 'undefined'];
  if (incoming.tss !== null && incomingTssRank > existingTssRank) {
    merged.tss = incoming.tss;
    merged.tss_source = incoming.tss_source;
  }

  // IF: take whichever is non-null (prefer higher-ranked source)
  if (incoming.if !== null && existing.if === null) {
    merged.if = incoming.if;
  }

  // Fill in any null fields from incoming
  if (merged.avg_power_w === null && incoming.avg_power_w !== null) merged.avg_power_w = incoming.avg_power_w;
  if (merged.ftp_recorded === null && incoming.ftp_recorded !== null) merged.ftp_recorded = incoming.ftp_recorded;

  // Garmin-unique fields
  if (incoming.training_effect_aerobic != null) merged.training_effect_aerobic = incoming.training_effect_aerobic;
  if (incoming.training_effect_anaerobic != null) merged.training_effect_anaerobic = incoming.training_effect_anaerobic;
  if (incoming.vo2_max != null) merged.vo2_max = incoming.vo2_max;

  // Temperature: body temp only from Garmin FIT
  if (incoming.core_body_temp_c != null) merged.core_body_temp_c = incoming.core_body_temp_c;
  if (incoming.skin_temp_c != null) merged.skin_temp_c = incoming.skin_temp_c;
  if (incoming.ambient_temp_c != null && merged.ambient_temp_c == null) {
    merged.ambient_temp_c = incoming.ambient_temp_c;
  }

  return merged;
}

/**
 * Merge a batch of incoming activities into an existing list, deduplicating.
 * Returns the merged list and count of new activities added.
 */
export function mergeActivityBatch(
  existing: Activity[],
  incoming: Activity[]
): { merged: Activity[]; newCount: number } {
  const result = [...existing];
  let newCount = 0;

  for (const activity of incoming) {
    const match = findDuplicate(activity, result);
    if (match) {
      // Merge enriching data
      result[match.index] = mergeActivities(result[match.index], activity);
    } else {
      // New activity
      result.push(activity);
      newCount++;
    }
  }

  // Sort by date descending
  result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { merged: result, newCount };
}
