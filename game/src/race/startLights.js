const LIGHT_INTERVAL = .40;
const FIRST_LIGHT = .28;
export const RELEASE_TIME = 2.80;

export function gridBox(index) {
  const row = Math.floor(index / 2);
  const right = index % 2 === 1;
  return {
    progress: -3 - row * 19 - (right ? 3.8 : 0),
    lane: right ? 13 : -13,
    row: row + 1,
  };
}

export function seatDriverOnGrid(driver, index) {
  const box = gridBox(index);
  driver.progress = box.progress;
  driver.lane = box.lane;
  driver.gridLane = box.lane;
  driver.speed = 0;
}

export function startSignals(timer) {
  const released = timer >= RELEASE_TIME - 1e-9;
  const lit = released ? 0 : Math.max(0, Math.min(5, Math.floor((timer - FIRST_LIGHT) / LIGHT_INTERVAL) + 1));
  return { lit, released };
}

export function judgeLaunchRevs(revs) {
  if (revs < .45) return { label: 'UNDER-REV START', multiplier: .72, duration: .9 };
  if (revs < .72) return { label: 'SOFT START', multiplier: .9, duration: .65 };
  if (revs <= .88) return { label: 'CLEAN LAUNCH', multiplier: 1.3, duration: .85 };
  return { label: 'WHEELSPIN', multiplier: .62, duration: .9 };
}

export function runStartLights(race, dt, input) {
  race.startTimer += dt;
  const targetRevs = input.throttle ? 1 : .12;
  const rise = input.throttle ? 1.4 : 2.8;
  race.launchRevs += Math.max(-rise * dt, Math.min(rise * dt, targetRevs - race.launchRevs));
  const released = startSignals(race.startTimer).released;
  if (released && !race.launchJudged) {
    const result = judgeLaunchRevs(race.launchRevs);
    race.launchJudged = true;
    race.launchResult = result.label;
    race.launchMultiplier = result.multiplier;
    race.launchEffectTime = result.duration;
    const percentage = Math.round(race.launchRevs * 100);
    race.lastEvent = result.label === 'CLEAN LAUNCH'
      ? { title: `${result.label} · +30% DRIVE`, detail: `Released at ${percentage}% revs · hold the slipstream to extend the gap` }
      : { title: result.label, detail: `Released at ${percentage}% revs · ${Math.round(result.multiplier * 100)}% launch power for ${result.duration.toFixed(2)} s` };
    race.lastEventTime = race.elapsed;
  }
  return released;
}
