export function createGhostReplay(samples, recordSeconds, trackMeters) {
  const hasRecordedLap = Array.isArray(samples) && samples.length > 1;
  return {
    targetLapSeconds: recordSeconds,
    samples: hasRecordedLap ? samples : null,
    isPersonalRecord: hasRecordedLap,
    index: 0,
    progress: hasRecordedLap ? samples[0][0] : 0,
    lane: hasRecordedLap ? samples[0][1] : 0,
    trackMeters,
  };
}

export function advanceGhostReplay(ghost, dt) {
  if (ghost.samples) {
    ghost.index = (ghost.index + 1) % ghost.samples.length;
    ghost.progress = ghost.samples[ghost.index][0];
    ghost.lane = ghost.samples[ghost.index][1];
    return;
  }
  ghost.progress = (ghost.progress + ghost.trackMeters / ghost.targetLapSeconds * dt) % ghost.trackMeters;
}

export function recordGhostFrame(race) {
  const progress = race.player.progress % race.trackMeters;
  race.player.ghostCapture.push([Math.round(progress * 10) / 10, Math.round(race.player.lane * 10) / 10]);
}

export function finishGhostLap(player, lapTime) {
  const candidate = { lapTime, samples: player.ghostCapture };
  player.ghostCapture = [[0, Math.round(player.lane * 10) / 10]];
  return candidate;
}
