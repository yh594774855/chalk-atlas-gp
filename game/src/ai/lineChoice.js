const CORNER_LINES = Object.freeze({
  inside: -20,
  outside: 20,
  apex: -7,
  late: 16,
});

const APEX_BLEND = Object.freeze({
  draft: .2,
  smooth: .78,
  inside: .28,
  outside: .28,
  apex: .48,
  late: .22,
});

export function chooseRacingLine(rival, driver, race, cornerInfo) {
  if (!cornerInfo) return driver.gridLane;
  let styleTarget;
  if (rival.line === 'draft') {
    const target = race.rivals
      .filter((candidate) => candidate !== driver && candidate.progress > driver.progress)
      .sort((left, right) => left.progress - right.progress)[0];
    styleTarget = target?.lane ?? driver.gridLane;
  } else if (rival.line === 'smooth') {
    styleTarget = cornerInfo.corner.kind === 'hairpin' ? 2 : 5;
  } else {
    styleTarget = CORNER_LINES[rival.line] ?? driver.gridLane;
  }
  const apexLane = cornerInfo.corner.apexLane ?? styleTarget;
  const apexBlend = APEX_BLEND[rival.line] ?? .25;
  return styleTarget + (apexLane - styleTarget) * apexBlend;
}

export function moveAlongRacingLine(driver, target, dt, rival) {
  const boundedTarget = Math.max(-29, Math.min(29, target));
  const steeringRate = 34 + rival.aggression * 9;
  const step = Math.max(-steeringRate * dt, Math.min(steeringRate * dt, boundedTarget - driver.lane));
  driver.lane += step;
}
