export function currentLap(progress, trackMeters, laps) {
  return Math.max(1, Math.min(laps, Math.floor(progress / trackMeters) + 1));
}
