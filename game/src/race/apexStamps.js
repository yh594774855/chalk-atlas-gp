import { addFlowCharge } from '../physics/draftTow.js';

export function createApexBook() {
  return {
    attempts: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    best: {},
    latest: null,
  };
}

export function nextPrecisionCorner(track, progress, meters) {
  if (!track.precisionCorners.length) return null;
  const lap = Math.floor(progress / meters);
  const offset = progress - lap * meters;
  const corner = track.precisionCorners.find(item => item.at * meters > offset);
  if (corner) return { corner, distance: corner.at * meters - offset };
  const first = track.precisionCorners[0];
  return { corner: first, distance: meters - offset + first.at * meters };
}

export function gradeApex(corner, lane, speed) {
  const miss = lane - corner.lane;
  const error = Math.abs(miss);
  const speedDeficit = Math.max(0, corner.minimumSpeed - speed);
  const hit = error <= corner.tolerance && speedDeficit === 0;
  const merit = hit ? Math.round(100 - 35 * error / corner.tolerance) : 0;
  let verdict = 'STAMPED';
  if (speedDeficit > 0) verdict = 'BELOW PACE';
  else if (!hit) verdict = miss > 0 ? 'WIDE RIGHT' : 'WIDE LEFT';
  return { name: corner.name, speed, lane, error, speedDeficit, hit, merit, verdict };
}

export function recordApexCrossings(race, beforeProgress, beforeLane, beforeSpeed) {
  const after = race.player.progress;
  const finish = race.trackMeters * race.laps;
  if (after <= beforeProgress || beforeProgress >= finish) return;
  const book = race.apexBook;
  const firstLap = Math.max(0, Math.floor(beforeProgress / race.trackMeters));
  const lastLap = Math.min(race.laps - 1, Math.floor(after / race.trackMeters));
  for (let lap = firstLap; lap <= lastLap; lap += 1) {
    for (const corner of race.track.precisionCorners) {
      const mark = (lap + corner.at) * race.trackMeters;
      if (mark <= beforeProgress || mark > after) continue;
      const blend = (mark - beforeProgress) / (after - beforeProgress);
      const lane = beforeLane + (race.player.lane - beforeLane) * blend;
      const speed = beforeSpeed + (race.player.speed - beforeSpeed) * blend;
      const grade = gradeApex(corner, lane, speed);
      const flowReward = grade.hit ? addFlowCharge(race.player, grade.merit * .006, 'apex stamp') : 0;
      book.attempts += 1;
      book.hits += Number(grade.hit);
      book.streak = grade.hit ? book.streak + 1 : 0;
      book.bestStreak = Math.max(book.bestStreak, book.streak);
      book.latest = { ...grade, flowReward, lap: lap + 1, time: race.elapsed };
      if (grade.hit && grade.merit > (book.best[corner.name] ?? 0)) {
        book.best[corner.name] = grade.merit;
      }
      let detail;
      if (grade.hit) {
        detail = `${grade.merit} LINE PTS · ${grade.error.toFixed(1)} m from apex · +${flowReward.toFixed(1)} FLOW`;
      } else if (grade.verdict === 'BELOW PACE') {
        detail = `${Math.round(grade.speed)} km/h · ${Math.round(grade.speedDeficit)} km/h below target`;
      } else {
        detail = `${grade.error.toFixed(1)} m wide · target ${corner.lane > lane ? 'RIGHT' : 'LEFT'}`;
      }
      race.lastEvent = {
        title: grade.hit ? `APEX STAMP · ${corner.name}` : `APEX MISS · ${corner.name}`,
        detail,
      };
      race.lastEventTime = race.elapsed;
    }
  }
}

export function mergeApexRecords(previous, race) {
  const trackBest = { ...previous?.[race.track.id] };
  for (const [name, score] of Object.entries(race.apexBook.best)) {
    trackBest[name] = Math.max(trackBest[name] ?? 0, score);
  }
  return { ...previous, [race.track.id]: trackBest };
}
