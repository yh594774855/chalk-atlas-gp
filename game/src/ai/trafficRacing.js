import { applyVehicleImpact } from '../physics/drive.js';

const PASS_LANES = Object.freeze([-18, 18]);
const BLOCKER_DISTANCE = 28;
const BODY_CLEARANCE = 13;
const CONTACT_LENGTH = 10.5;
const CONTACT_WIDTH = 8.5;

function nearbyCars(race, driver) {
  return [race.player, ...race.rivals].filter(candidate => candidate !== driver && candidate.finishTime === null);
}

function distanceAhead(driver, other) {
  return other.progress - driver.progress;
}

function findBlocker(driver, cars, lineTarget, rivalry) {
  return cars
    .map(other => ({ other, distance: distanceAhead(driver, other) }))
    .filter(({ other, distance }) => distance > 0 && distance <= BLOCKER_DISTANCE && Math.abs(other.lane - driver.lane) < 18)
    .filter(({ other }) => Math.abs(other.lane - lineTarget) < 22 * rivalry)
    .sort((a, b) => a.distance - b.distance)[0];
}

function laneTrafficCost(driver, cars, candidate) {
  let risk = 0;
  for (const other of cars) {
    const distance = Math.abs(other.progress - driver.progress);
    const lateral = Math.abs(other.lane - candidate);
    if (distance < 21 && lateral < BODY_CLEARANCE) risk += (21 - distance) * (BODY_CLEARANCE - lateral);
  }
  return risk;
}

function preferredLane(rival, cornerInfo, currentLine) {
  if (cornerInfo?.corner?.apexLane !== undefined) return cornerInfo.corner.apexLane;
  if (rival.line === 'inside') return -20;
  if (rival.line === 'outside') return 20;
  if (rival.line === 'late') return 16;
  return currentLine;
}

function chooseClearLane(driver, cars, rival, cornerInfo, lineTarget) {
  const preference = preferredLane(rival, cornerInfo, lineTarget);
  const ranked = PASS_LANES.map(lane => ({
    lane,
    risk: laneTrafficCost(driver, cars, lane),
    cost: Math.abs(lane - preference) + laneTrafficCost(driver, cars, lane) * .04,
  })).sort((a, b) => a.cost - b.cost);
  return ranked.find(option => option.risk === 0) ?? ranked[0];
}

function trafficDecision(lane, intent, speedLimit = null) {
  return { lane, intent, speedLimit };
}

function continuePass(driver, cars) {
  const maneuver = driver.passManeuver;
  if (!maneuver) return null;
  const blocker = cars.find(other => other.name === maneuver.blocker);
  if (!blocker) {
    driver.passManeuver = null;
    return null;
  }
  if (driver.progress > blocker.progress + BODY_CLEARANCE) {
    driver.passCount += 1;
    driver.passManeuver = null;
    return null;
  }
  if (laneTrafficCost(driver, cars, maneuver.lane) > 0) {
    driver.passManeuver = null;
    return null;
  }
  return trafficDecision(maneuver.lane, `PASS ${maneuver.side}`);
}

function queueBehind(driver, blocker) {
  const distance = distanceAhead(driver, blocker.other);
  const speedLimit = distance < 8 ? blocker.other.speed + Math.max(0, (distance - 3) * 1.2) : null;
  return trafficDecision(blocker.other.lane, `HOLD ${blocker.other.name}`, speedLimit);
}

export function chooseTrafficLane(driver, race, rival, cornerInfo, lineTarget) {
  const cars = nearbyCars(race, driver);
  const passing = continuePass(driver, cars);
  if (passing) {
    driver.trafficIntent = passing.intent;
    return passing;
  }

  const blocker = findBlocker(driver, cars, lineTarget, .8 + rival.aggression * .2);
  if (!blocker) {
    driver.trafficIntent = cornerInfo ? 'APEX LINE' : 'RACING LINE';
    return trafficDecision(lineTarget, driver.trafficIntent);
  }

  const option = chooseClearLane(driver, cars, rival, cornerInfo, lineTarget);
  if (option.risk > 0) {
    const holding = queueBehind(driver, blocker);
    driver.passManeuver = null;
    driver.trafficIntent = holding.intent;
    return holding;
  }

  const side = option.lane < blocker.other.lane ? 'INSIDE' : 'OUTSIDE';
  driver.passManeuver = { blocker: blocker.other.name, lane: option.lane, side };
  driver.trafficIntent = `PASS ${side}`;
  return trafficDecision(option.lane, driver.trafficIntent);
}

export function resolveRaceContacts(race) {
  const field = [race.player, ...race.rivals];
  for (let firstIndex = 0; firstIndex < field.length; firstIndex += 1) {
    const first = field[firstIndex];
    if (first.finishTime !== null) continue;
    for (let secondIndex = firstIndex + 1; secondIndex < field.length; secondIndex += 1) {
      const second = field[secondIndex];
      if (second.finishTime !== null) continue;
      const pairId = firstIndex * field.length + secondIndex;
      const distance = second.progress - first.progress;
      const gap = distance - Math.round(distance / race.trackMeters) * race.trackMeters;
      const overlap = CONTACT_LENGTH - Math.abs(gap);
      if (overlap <= 0 || Math.abs(second.lane - first.lane) >= CONTACT_WIDTH) {
        race.contactPairs.delete(pairId);
        continue;
      }
      if (race.contactPairs.has(pairId)) continue;
      const trailing = gap >= 0 ? first : second;
      const leading = gap >= 0 ? second : first;
      const closingSpeed = trailing.speed - leading.speed;
      if (closingSpeed < 55) continue;
      race.contactPairs.add(pairId);
      resolveCarImpact(race, trailing, leading, closingSpeed, overlap, firstIndex + secondIndex);
    }
  }
}

function resolveCarImpact(race, trailing, leading, closingSpeed, overlap, order) {
  const impactSpeed = Math.min(90, closingSpeed + overlap * 2.8);
  const speedLoss = 3.3 + impactSpeed * .066;
  const side = Math.sign(trailing.lane - leading.lane) || (order % 2 ? 1 : -1);
  trailing.speed = Math.max(0, trailing.speed - speedLoss);
  leading.speed = Math.max(0, leading.speed - speedLoss * .12);
  trailing.lane = Math.max(-29, Math.min(29, trailing.lane + side * 4.7));
  leading.lane = Math.max(-29, Math.min(29, leading.lane - side * 4.2));
  const severity = 1 + impactSpeed * .055;
  applyVehicleImpact(trailing, severity, side);
  applyVehicleImpact(leading, severity * .32, -side);
  trailing.contactCount += 1;
  leading.contactCount += 1;
  if (trailing.isPlayer || leading.isPlayer) {
    const playerLoss = speedLoss * (trailing.isPlayer ? 1 : .12);
    const other = trailing.isPlayer ? leading : trailing;
    race.lastEvent = {
      title: `CAR CONTACT · −${Math.round(playerLoss)} km/h`,
      detail: `${other.name} · chassis ${Math.round(race.player.vehicleCondition.integrity)}% · find a clear lane`,
    };
    race.lastEventTime = race.elapsed;
    race.fx.playerSparkAt = race.elapsed;
    race.fx.playerSparkSide = trailing.isPlayer ? side : -side;
    race.fx.playerSparkLabel = 'CAR CONTACT';
  } else {
    race.fx.rivalSparkAt = race.elapsed;
    race.fx.rivalSparkDriver = trailing.name;
    race.fx.rivalSparkSide = side;
    race.fx.rivalSparkLabel = 'CAR CONTACT';
  }
}

export function inspectTrafficChoices() {
  const rival = { line: 'outside', aggression: 1 };
  const driver = { name: 'PASSER', progress: 500, lane: 0, finishTime: null, passManeuver: null, passCount: 0 };
  const blocker = { name: 'BLOCKER', progress: 513, lane: 0, speed: 108, finishTime: null };
  const passingRace = { player: { ...blocker, name: 'YOU' }, rivals: [driver, blocker] };
  const passing = chooseTrafficLane(driver, passingRace, rival, null, 0);
  driver.progress = 530;
  const completed = chooseTrafficLane(driver, passingRace, rival, null, 0);

  const holding = { name: 'HOLD', progress: 800, lane: 0, speed: 180, finishTime: null, passManeuver: null, passCount: 0 };
  const traffic = [
    { name: 'AHEAD', progress: 807, lane: 0, speed: 108, finishTime: null },
    { name: 'LEFT', progress: 799, lane: -25, speed: 112, finishTime: null },
    { name: 'RIGHT', progress: 803, lane: 25, speed: 110, finishTime: null },
  ];
  const queue = chooseTrafficLane(holding, { player: traffic[0], rivals: [holding, ...traffic] }, rival, null, 0);
  return {
    passLane: passing.lane,
    passIntent: passing.intent,
    completedPasses: driver.passCount,
    clearLane: completed.lane,
    queueLane: queue.lane,
    queueSpeedLimit: queue.speedLimit,
    holdIntent: queue.intent,
  };
}
