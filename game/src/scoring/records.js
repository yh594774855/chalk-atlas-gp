export function updatePersonalRecord(records, trackId, lapTimes) {
  const previous = Number(records[trackId] ?? Infinity);
  const best = lapTimes.length ? Math.min(...lapTimes) : Infinity;
  const improved = best < previous;
  const updated = improved ? { ...records, [trackId]: best } : records;
  return { records: updated, best: Math.min(previous, best), improved };
}

export function recordTimeSeconds(trackRecord) {
  const [minutes, seconds] = trackRecord.split(':').map(Number);
  return minutes * 60 + seconds;
}

export function formatRecordSeconds(seconds) {
  if (!Number.isFinite(seconds)) return 'NO TIME';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds % 60).toFixed(2).padStart(5, '0')}`;
}

export function recordRivalResults(previous, race) {
  if (!race.rivals.length) return previous;
  const updated = { ...previous };
  for (const rival of race.rivals) {
    const old = previous[rival.name] ?? {};
    const duel = resultAgainst(race.player.finishTime, rival.finishTime);
    const track = old.tracks?.[race.track.id] ?? {};
    const trackRecord = updateRivalCounts(track, duel.outcome, duel.photo);
    const summary = updateRivalCounts(old, duel.outcome, duel.photo);
    updated[rival.name] = {
      ...summary,
      bestWinMargin: duel.gap > 0 ? Math.max(finiteOrZero(old.bestWinMargin), duel.gap) : finiteOrZero(old.bestWinMargin),
      worstDefeatMargin: duel.gap < 0 ? Math.max(finiteOrZero(old.worstDefeatMargin), Math.abs(duel.gap)) : finiteOrZero(old.worstDefeatMargin),
      lastGap: duel.gap,
      lastTrack: race.track.id,
      lastResult: duel.outcome,
      tracks: { ...old.tracks, [race.track.id]: trackRecord },
    };
  }
  return updated;
}

export function closestRivalDuel(race, records) {
  if (!race.rivals.length) return null;
  const raceTime = Number.isFinite(race.player.finishTime) ? race.player.finishTime : race.elapsed;
  const rival = race.rivals.reduce((closest, next) => {
    const nextTime = Number.isFinite(next.finishTime) ? next.finishTime : race.elapsed;
    const closestTime = Number.isFinite(closest.finishTime) ? closest.finishTime : race.elapsed;
    return Math.abs(nextTime - raceTime) < Math.abs(closestTime - raceTime) ? next : closest;
  });
  const rivalTime = Number.isFinite(rival.finishTime) ? rival.finishTime : race.elapsed;
  const gap = Number.isFinite(race.player.finishTime) && Number.isFinite(rival.finishTime)
    ? rival.finishTime - race.player.finishTime
    : null;
  const record = records[rival.name] ?? {};
  return {
    name: rival.name,
    outcome: gap === null ? 'PLAYER DNF' : gap > 0 ? 'DUEL WON' : gap < 0 ? 'DUEL LOST' : 'DRAW',
    gap,
    photo: gap !== null && Math.abs(gap) <= .25,
    playerWins: finiteOrZero(record.playerWins),
    rivalWins: finiteOrZero(record.rivalWins),
    photoFinishes: finiteOrZero(record.photoFinishes),
  };
}

export function rankedRivalRecords(records, rivals) {
  return rivals.map((rival, index) => ({
    ...rival,
    index,
    record: records[rival.name] ?? {},
  })).sort((left, right) => {
    const leftRecord = left.record;
    const rightRecord = right.record;
    const leftThreat = finiteOrZero(leftRecord.rivalWins) - finiteOrZero(leftRecord.playerWins);
    const rightThreat = finiteOrZero(rightRecord.rivalWins) - finiteOrZero(rightRecord.playerWins);
    return rightThreat - leftThreat
      || finiteOrZero(rightRecord.photoFinishes) - finiteOrZero(leftRecord.photoFinishes)
      || left.index - right.index;
  });
}

function resultAgainst(playerTime, rivalTime) {
  if (!Number.isFinite(playerTime) && !Number.isFinite(rivalTime)) return { outcome: 'DRAW', photo: false, gap: null };
  if (!Number.isFinite(playerTime)) return { outcome: 'RIVAL WIN', photo: false, gap: null };
  if (!Number.isFinite(rivalTime)) return { outcome: 'PLAYER WIN', photo: false, gap: null };
  const gap = rivalTime - playerTime;
  return {
    outcome: gap > 0 ? 'PLAYER WIN' : gap < 0 ? 'RIVAL WIN' : 'DRAW',
    photo: Math.abs(gap) <= .25,
    gap,
  };
}

function updateRivalCounts(previous, outcome, photo) {
  const result = {
    races: finiteOrZero(previous.races) + 1,
    playerWins: finiteOrZero(previous.playerWins) + Number(outcome === 'PLAYER WIN'),
    rivalWins: finiteOrZero(previous.rivalWins) + Number(outcome === 'RIVAL WIN'),
    draws: finiteOrZero(previous.draws) + Number(outcome === 'DRAW'),
    photoFinishes: finiteOrZero(previous.photoFinishes) + Number(photo),
  };
  const priorStreak = Number.isFinite(previous.streak) ? previous.streak : 0;
  const sign = outcome === 'PLAYER WIN' ? 1 : outcome === 'RIVAL WIN' ? -1 : 0;
  result.streak = sign === 0 ? 0 : Math.sign(priorStreak) === sign ? priorStreak + sign : sign;
  return result;
}

function finiteOrZero(value) {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}
