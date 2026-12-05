import { trackEventFor } from '../data/trackEvents.js';

function metricValue(event, race, recordImproved) {
  const player = race.player;
  if (event.metric === 'recordImproved') return recordImproved ? 1 : 0;
  if (event.metric === 'cleanBoards' && event.rule === 'clean') {
    return player.scrapeCount === 0 ? player.cleanBoards : 0;
  }
  return player[event.metric] ?? 0;
}

function awardTier(event, value) {
  if (event.rule === 'max') {
    if (value <= event.goldTarget) return 'GOLD';
    if (value <= event.target) return 'SILVER';
    return null;
  }
  if (event.rule === 'clean') {
    if (value >= event.goldTarget) return 'GOLD';
    if (value >= event.target) return 'SILVER';
    return null;
  }
  if (value >= event.goldTarget) return 'GOLD';
  if (value >= event.target) return 'SILVER';
  return null;
}

export function scoreTrackEvent(race, recordImproved = false) {
  const event = trackEventFor(race.track.id);
  const value = metricValue(event, race, recordImproved);
  const tier = awardTier(event, value);
  const points = tier === 'GOLD' ? event.cupPoints + 2 : tier === 'SILVER' ? event.cupPoints : 0;
  return {
    id: event.id, name: event.name, corner: event.corner, metric: event.metric,
    value: Number(value.toFixed?.(2) ?? value), target: event.target,
    goldTarget: event.goldTarget, unit: event.unit, tier, points,
    description: event.description,
  };
}

export function eventProgress(event, race) {
  if (!race?.player) return 0;
  return Number((race.player[event.metric] ?? 0).toFixed?.(2) ?? race.player[event.metric] ?? 0);
}

export function recordTrackEvent(records, result) {
  const old = records[result.id] ?? { attempts: 0, silver: 0, gold: 0, best: null };
  const score = result.value;
  let best = old.best;
  if (best === null || (result.metric === 'finishTime' || result.metric === 'lateBoards' || result.metric === 'scrapeCount'
    ? score < best : score > best)) best = score;
  return {
    ...records,
    [result.id]: {
      attempts: old.attempts + 1,
      silver: old.silver + Number(result.tier !== null),
      gold: old.gold + Number(result.tier === 'GOLD'),
      best,
      latestTier: result.tier,
      latestPoints: result.points,
    },
  };
}
