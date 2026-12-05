export const PHOTO_WINDOW = .20;

export function crossingTimestamp(elapsed, dt, previous, current, line) {
  if (previous >= line || current < line || previous === current) return null;
  const fraction = (line - previous) / (current - previous);
  return elapsed - dt + fraction * dt;
}

export function measuredFinishMargin(order, driver) {
  const index = order.indexOf(driver);
  if (index < 0 || driver.finishTime === null) return null;
  const opponent = index === 0 ? order[1] : order[index - 1];
  if (opponent?.finishTime == null) return null;
  return Math.abs(opponent.finishTime - driver.finishTime);
}

const CAPTURE_METERS = 90;
const HISTORY_SECONDS = 3;

export function recordFinishApproach(driver, elapsed, finishLine) {
  if (driver.progress < finishLine - CAPTURE_METERS) return;
  const crossed = driver.finishTime !== null;
  const time = crossed ? driver.finishTime : elapsed;
  const samples = driver.finishApproach;
  if (samples.length && samples.at(-1).time >= time) return;
  samples.push({
    time,
    progress: crossed ? finishLine : driver.progress,
    lane: driver.lane,
    speed: driver.speed,
  });
  if (samples[0].time < time - HISTORY_SECONDS) samples.shift();
}

export function finishPositionAt(driver, timestamp) {
  const samples = driver.finishApproach;
  if (!samples.length || timestamp < samples[0].time || timestamp > samples.at(-1).time) return null;
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (samples[middle].time < timestamp) low = middle + 1;
    else high = middle;
  }
  const next = samples[low];
  if (next.time === timestamp || low === 0) return next;
  const previous = samples[low - 1];
  const blend = (timestamp - previous.time) / (next.time - previous.time);
  return {
    time: timestamp,
    progress: previous.progress + (next.progress - previous.progress) * blend,
    lane: previous.lane + (next.lane - previous.lane) * blend,
    speed: previous.speed + (next.speed - previous.speed) * blend,
  };
}

export function photoFinishPair(race, order) {
  const playerIndex = order.indexOf(race.player);
  const competitor = playerIndex === 0 ? order[1] : order[playerIndex - 1];
  if (!competitor || race.player.finishTime === null || competitor.finishTime === null) return null;

  const first = race.player.finishTime < competitor.finishTime ? race.player : competitor;
  const second = first === race.player ? competitor : race.player;
  const margin = Math.abs(first.finishTime - second.finishTime);
  const winner = finishPositionAt(first, first.finishTime);
  const challenger = finishPositionAt(second, first.finishTime);
  if (!winner || !challenger) return null;
  const line = race.laps * race.trackMeters;
  return {
    winner: { driver: first, frame: winner, metersToLine: line - winner.progress },
    challenger: { driver: second, frame: challenger, metersToLine: line - challenger.progress },
    timestamp: first.finishTime,
    separation: winner.progress - challenger.progress,
    margin,
  };
}

export function finishDescription(race, place) {
  if (race.ghost) return 'TIME TRIAL COMPLETE';
  if (race.player.finishTime === null) return 'DID NOT FINISH';
  const ordinal = ['1ST', '2ND', '3RD'][place - 1] ?? `${place}TH`;
  const margin = race.winnerGap;
  if (margin !== null && margin <= PHOTO_WINDOW) return `${ordinal} · PHOTO FINISH +${margin.toFixed(2)} s`;
  return `${ordinal} · CHEQUERED FLAG`;
}
