export function updateSectorTiming(race, previousProgress, nextProgress, dt) {
  if (nextProgress <= previousProgress) return;
  const sectorLength = race.trackMeters / race.track.sectors.length;
  const firstBoundary = Math.max(1, Math.floor(previousProgress / sectorLength) + 1);
  const lastBoundary = Math.floor(nextProgress / sectorLength);
  for (let boundary = firstBoundary; boundary <= lastBoundary; boundary += 1) {
    const progressAtBoundary = boundary * sectorLength;
    const frameProgress = nextProgress - previousProgress;
    const frameFraction = (progressAtBoundary - previousProgress) / frameProgress;
    const crossingTime = race.elapsed - dt + frameFraction * dt;
    const sectorIndex = (boundary - 1) % race.track.sectors.length;
    const sector = race.track.sectors[sectorIndex];
    const sectorTime = crossingTime - race.player.sectorStartElapsed;
    const previousBest = race.sectorRecords[race.track.id]?.[sectorIndex];
    const hasPreviousBest = Number.isFinite(previousBest);
    const delta = hasPreviousBest ? sectorTime - previousBest : null;
    const bestInRace = race.player.bestSectorTimes[sectorIndex];

    race.player.sectorTimes.push({
      lap: Math.floor((boundary - 1) / race.track.sectors.length) + 1,
      index: sectorIndex,
      time: sectorTime,
    });
    race.player.bestSectorTimes[sectorIndex] = Math.min(bestInRace, sectorTime);
    race.player.lastSector = { index: sectorIndex, name: sector.name, time: sectorTime, delta };
    race.player.sectorStartElapsed = crossingTime;
    updateSectorFeedback(race, sector, sectorTime, delta, hasPreviousBest);
  }
}

function updateSectorFeedback(race, sector, sectorTime, delta, hasPreviousBest) {
  const split = `${sectorTime.toFixed(2)} s`;
  const comparison = hasPreviousBest
    ? `${Math.abs(delta).toFixed(2)} s ${delta < 0 ? 'faster' : 'slower'} than best`
    : 'first split stored · improve it on the next run';
  race.lastEvent = {
    title: hasPreviousBest && delta < 0 ? `${sector.name} · BEST −${Math.abs(delta).toFixed(2)} s` : `${sector.name} · ${split}`,
    detail: comparison,
  };
  race.lastEventTime = race.elapsed;
}
