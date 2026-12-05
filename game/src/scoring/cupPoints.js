import { CUPS } from '../data/cups.js';
import { RIVALS } from '../data/rivals.js';
import { raceOrder } from '../race/finishOrder.js';
import { getRaceSetup } from '../data/raceSetups.js';
import { getTyreCompound } from '../data/tyreCompounds.js';

export const RACE_POINTS = [15, 12, 10, 8, 6, 4, 2, 1];

export function createCupRun(cupId, firstTrackId, carId = null, season = 1, setupId = 'touring', tyreId = 'tour') {
  const cup = CUPS.find((item) => item.id === cupId) ?? CUPS[0];
  const start = Math.max(0, cup.tracks.indexOf(firstTrackId));
  const tracks = cup.tracks.map((_, index) => cup.tracks[(start + index) % cup.tracks.length]);
  return {
    cupId: cup.id, tracks, carId, season, setupId: getRaceSetup(setupId).id,
    tyreId: getTyreCompound(tyreId).id, round: 0, results: [], points: tallyPoints([]),
  };
}

export function awardCupPoints(cupRun, race) {
  const round = race.cupRound ?? cupRun.tracks.indexOf(race.track.id);
  if (!race.finished || round < 0 || round > cupRun.round || cupRun.tracks[round] !== race.track.id) return cupRun;
  const order = raceOrder(race);
  const results = [...cupRun.results];
  results[round] = {
    trackId: race.track.id,
    finishOrder: order.map(driver => driver.name),
    classified: order.filter(driver => driver.finishTime !== null).map(driver => driver.name),
    time: race.player.finishTime,
    bestLap: race.player.lapTimes.length ? Math.min(...race.player.lapTimes) : null,
    boards: race.player.cleanBoards,
    event: race.eventResult?.name ?? null,
    eventTier: race.eventResult?.tier ?? null,
    eventPoints: race.eventResult?.points ?? 0,
  };
  return {
    ...cupRun,
    points: tallyPoints(results),
    round: results.length,
    results,
  };
}

function tallyPoints(results) {
  const points = Object.fromEntries(['YOU', ...RIVALS.map(rival => rival.name)].map(name => [name, 0]));
  for (const result of results) {
    result.finishOrder.forEach((name, index) => {
      if (result.classified && !result.classified.includes(name)) return;
      points[name] += RACE_POINTS[index] ?? 0;
    });
    points.YOU += result.eventPoints ?? 0;
  }
  return points;
}

function placings(run, driver) {
  return run.results.map(result => {
    const index = result.finishOrder.indexOf(driver);
    return index < 0 || (result.classified && !result.classified.includes(driver)) ? 9 : index + 1;
  });
}

export function cupOrder(cupRun) {
  const table = Object.entries(cupRun.points).map(([name, points]) => {
    const finishes = placings(cupRun, name);
    return { name, points, finishes, countback: [...finishes].sort((a, b) => a - b) };
  });
  table.sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    for (let i = 0; i < a.countback.length; i += 1) {
      if (a.countback[i] !== b.countback[i]) return a.countback[i] - b.countback[i];
    }
    return (a.finishes.at(-1) ?? 0) - (b.finishes.at(-1) ?? 0);
  });
  return table.map((entry, index) => ({ ...entry, position: index + 1 }));
}

export function cupComplete(cupRun) {
  return cupRun.round >= cupRun.tracks.length;
}

export function restoreCupRun(value) {
  const cup = CUPS.find(item => item.id === value?.cupId);
  if (!cup || !Array.isArray(value.tracks) || !Array.isArray(value.results)) return null;
  const run = createCupRun(cup.id, value.tracks[0], value.carId, value.season, value.setupId ?? 'touring', value.tyreId ?? 'tour');
  if (run.tracks.some((id, i) => value.tracks[i] !== id) || value.results.length > run.tracks.length) return null;
  const names = Object.keys(run.points);
  for (const [index, result] of value.results.entries()) {
    if (!result || result.trackId !== run.tracks[index] || !Array.isArray(result.finishOrder)) return null;
    if (result.finishOrder.length !== names.length || !names.every(name => result.finishOrder.includes(name))) return null;
    if (result.classified && !Array.isArray(result.classified)) return null;
  }
  return { ...run, results: value.results, round: value.results.length, points: tallyPoints(value.results) };
}
