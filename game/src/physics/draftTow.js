export function computeDraftTow(race, driver) {
  let nearest = null;
  let nearestDistance = Infinity;
  const playerDistance = race.player.progress - driver.progress;
  if (race.player !== driver && playerDistance > 0 && playerDistance <= 12) {
    nearest = race.player;
    nearestDistance = playerDistance;
  }
  for (const other of race.rivals) {
    if (other === driver || other.progress <= driver.progress) continue;
    const distance = other.progress - driver.progress;
    if (distance <= 12 && distance < nearestDistance) {
      nearest = other;
      nearestDistance = distance;
    }
  }
  return nearest
    ? { active: true, multiplier: 1.06, gapMeters: nearestDistance, name: nearest.name }
    : { active: false, multiplier: 1, gapMeters: 0, name: null };
}

export function addFlowCharge(driver, amount, source) {
  if (!(amount > 0)) return 0;
  const chargeBefore = driver.flowCharge;
  driver.flowCharge = Math.min(100, chargeBefore + amount);
  const earned = driver.flowCharge - chargeBefore;
  if (earned > 0) {
    driver.flowEarned += earned;
    driver.flowSource = source;
  }
  return earned;
}

export function feedRacecraftFlow(driver, draft, dt) {
  if (!draft.active) return;
  const rate = driver.isPlayer ? 6.5 : 4.6;
  addFlowCharge(driver, rate * dt, 'slipstream');
  if (driver.isPlayer) driver.flowDraftSeconds += dt;
}

export function advanceFlowBoost(driver, requested, dt) {
  const wasActive = driver.flowActive;
  driver.flowCooldown = Math.max(0, driver.flowCooldown - dt);
  if (!driver.flowActive && requested && driver.flowCharge >= 32 && driver.flowCooldown === 0) {
    driver.flowActive = true;
    driver.flowUses += 1;
    driver.flowDuration = 0;
  }
  if (driver.flowActive) {
    driver.flowCharge = Math.max(0, driver.flowCharge - 36 * dt);
    driver.flowDuration += dt;
    driver.flowDistance += Math.max(0, driver.speed) / 3.6 * dt;
    if (driver.flowCharge === 0) {
      driver.flowActive = false;
      driver.flowCooldown = .55;
    }
  }
  return { started: !wasActive && driver.flowActive, ended: wasActive && !driver.flowActive };
}

export function shouldRivalUseFlow(driver, rival, draft) {
  if (driver.flowCharge < rival.flow.minimumCharge) return false;
  return driver.trafficIntent.startsWith('PASS') || (draft.active && draft.gapMeters <= 12);
}
