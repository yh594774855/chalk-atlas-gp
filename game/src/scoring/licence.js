import { measureBoardMedal } from './licence/boardMedal.js';
import { measureCleanLapMedal } from './licence/cleanLapMedal.js';
import { measureDraftMedal } from './licence/draftMedal.js';
import { measureDriftMedal } from './licence/driftMedal.js';
import { measureRecordMedal } from './licence/recordMedal.js';

const MEDAL_METRICS = {
  board: measureBoardMedal,
  drift: measureDriftMedal,
  draft: measureDraftMedal,
  clean: measureCleanLapMedal,
  record: measureRecordMedal,
};

export function licenceMetric(challenge, race, recordImproved) {
  const measure = MEDAL_METRICS[challenge.unit] ?? measureRecordMedal;
  return measure(race, recordImproved);
}

export function completeLicenceChallenge(challenge, race, recordImproved) {
  if (!challenge) return false;
  return challenge.trackId === race.track.id && licenceMetric(challenge, race, recordImproved) >= challenge.target;
}

export function updateLicenceRecords(previous, challenge, race, recordImproved) {
  if (!challenge || challenge.trackId !== race.track.id) return previous;
  const metric = Math.max(0, licenceMetric(challenge, race, recordImproved));
  const old = previous[challenge.id] ?? {};
  const best = Math.max(finiteOrZero(old.best), metric);
  const earned = Boolean(old.earned) || best >= challenge.target;
  return {
    ...previous,
    [challenge.id]: {
      attempts: finiteOrZero(old.attempts) + 1,
      best,
      last: metric,
      grade: licenceGrade(best, challenge.target),
      earned,
    },
  };
}

export function licenceGrade(metric, target) {
  if (metric >= target * 2) return 'ATLAS';
  if (metric >= target * 1.5) return 'GOLD';
  if (metric >= target * 1.25) return 'SILVER';
  if (metric >= target) return 'BRONZE';
  return 'TRAINING';
}

function finiteOrZero(value) {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}
