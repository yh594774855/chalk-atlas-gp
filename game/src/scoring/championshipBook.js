import { CUPS } from '../data/cups.js';
import { getTrack } from '../data/tracks.js';
import { getCar } from '../data/cars.js';
import { createCupRun, cupComplete, cupOrder, restoreCupRun } from './cupPoints.js';

export function loadChampionshipBook(saved) {
  const book = { active: {}, trophies: {}, lastCup: null };
  for (const cup of CUPS) {
    const run = restoreCupRun(saved?.active?.[cup.id]);
    if (run && !cupComplete(run)) book.active[cup.id] = run;
    const trophy = saved?.trophies?.[cup.id];
    if (trophy?.completed > 0 && trophy.best?.position >= 1 && trophy.best.position <= 8) {
      book.trophies[cup.id] = trophy;
    }
  }
  if (book.active[saved?.lastCup]) book.lastCup = saved.lastCup;
  return book;
}

export function prepareCupGrid(app, replay) {
  const book = app.championships;
  const cupId = app.track.cup;
  const retry = replay && app.cupRun?.cupId === cupId && Number.isInteger(app.race.cupRound);
  const run = retry ? app.cupRun : book.active[cupId] ?? createCupRun(
    cupId, app.track.id, app.car.id, (book.trophies[cupId]?.completed ?? 0) + 1, app.setupId, app.tyreId,
  );
  const index = retry ? app.race.cupRound : run.round;
  app.track = getTrack(run.tracks[index]);
  app.car = getCar(run.carId ?? app.car.id);
  app.setupId = run.setupId ?? app.setupId;
  app.tyreId = run.tyreId ?? app.tyreId;
  app.cupRun = run;
  if (!cupComplete(run)) book.active[cupId] = run;
  book.lastCup = cupId;
  return index;
}

export function storeCupRound(book, run) {
  if (!cupComplete(run)) {
    book.active[run.cupId] = run;
    book.lastCup = run.cupId;
    return;
  }
  const player = cupOrder(run).find(entry => entry.name === 'YOU');
  const entry = {
    carId: run.carId, setupId: run.setupId, tyreId: run.tyreId,
    position: player.position, points: player.points,
    finishes: player.finishes, tracks: run.tracks, season: run.season,
  };
  const previous = book.trophies[run.cupId];
  const previousSeasonBest = previous?.latest?.season === run.season ? previous.previousSeasonBest : previous?.best;
  const improves = !previousSeasonBest || entry.position < previousSeasonBest.position ||
    (entry.position === previousSeasonBest.position && entry.points > previousSeasonBest.points);
  book.trophies[run.cupId] = {
    completed: Math.max(previous?.completed ?? 0, run.season),
    latest: entry,
    previousSeasonBest: previousSeasonBest ?? null,
    best: improves ? entry : previousSeasonBest,
  };
  delete book.active[run.cupId];
  if (book.lastCup === run.cupId) book.lastCup = Object.keys(book.active)[0] ?? null;
}
