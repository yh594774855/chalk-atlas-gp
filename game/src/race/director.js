import { applyBrakeBoardSlingshot } from '../physics/brakeBoardSlingshot.js';
import { updatePlayerDrive, vehicleConditionFactors } from '../physics/drive.js';
import { applyKerbLift, laneSurface, surfaceRollLoss } from '../physics/surfaceResponse.js';
import { applyRivalCornerBraking } from '../ai/cornerBraking.js';
import { getCarClass } from '../data/carClasses.js';
import { getCar } from '../data/cars.js';
import { RIVALS } from '../data/rivals.js';
import { getGaps } from './finishOrder.js';
import { currentLap } from './lapProgress.js';
import { advanceFlowBoost, computeDraftTow, feedRacecraftFlow, shouldRivalUseFlow } from '../physics/draftTow.js';
import { chooseRacingLine, moveAlongRacingLine } from '../ai/lineChoice.js';
import { shouldRivalMistake } from '../ai/mistakeTiming.js';
import { advanceGhostReplay, finishGhostLap, recordGhostFrame } from './ghostReplay.js';
import { updateSectorTiming } from './sectorTiming.js';
import { crossingTimestamp, measuredFinishMargin, finishDescription, recordFinishApproach } from './photoFinish.js';
import { chooseTrafficLane, resolveRaceContacts } from '../ai/trafficRacing.js';
import { getTyreCompound } from '../data/tyreCompounds.js';
import { rivalTyreFactors, updateTyreWear } from '../physics/tyreWear.js';
import { updateWeatherState } from './weather.js';
import { weatherFactors } from '../physics/weatherResponse.js';
import { resolveTrackHazard } from './hazards.js';
import { recordApexCrossings } from './apexStamps.js';
import { recordRaceMoment } from './raceChronicle.js';

export function updateRace(race, input, dt) {
  if (race.finished) return;
  race.elapsed += dt;
  updateWeatherState(race.weather, dt);
  const previousLap = currentLap(race.player.progress, race.trackMeters, race.laps);
  const previousProgress = race.player.progress;
  const previousLane = race.player.lane;
  const previousSpeed = race.player.speed;
  const playerDraft = computeDraftTow(race, race.player);
  const playerFraction = (race.player.progress % race.trackMeters) / race.trackMeters;
  if (race.player.finishTime === null) {
    feedRacecraftFlow(race.player, playerDraft, dt);
    const flow = advanceFlowBoost(race.player, Boolean(input.boost && input.throttle), dt);
    if (flow.started) {
      race.lastEvent = { title: 'FLOW BOOST', detail: `${Math.round(race.player.flowCharge)}% charge left · slipstream to recharge` };
      race.lastEventTime = race.elapsed;
    }
  }
  const movement = race.player.finishTime === null
    ? updatePlayerDrive(race, { ...input, draft: playerDraft }, dt, race.playerCar)
    : { previousFraction: playerFraction, fraction: playerFraction, braking: false };
  if (race.ghost) advanceGhostReplay(race.ghost, dt);
  if (race.player.finishTime === null) {
    applyBrakeBoardSlingshot(race, movement.previousFraction, movement.fraction, movement.braking);
    resolveTrackHazard(race, race.player, previousProgress);
    recordApexCrossings(race, previousProgress, previousLane, previousSpeed);
  }
  updateRivalField(race, dt);
  resolveRaceContacts(race);
  if (race.player.finishTime === null) updateSectorTiming(race, previousProgress, race.player.progress, dt);
  const playerLap = currentLap(race.player.progress, race.trackMeters, race.laps);
  if (race.player.finishTime === null && playerLap === previousLap && race.player.progress < race.trackMeters * race.laps) recordGhostFrame(race);
  recordPlayerLap(race, previousLap, previousProgress, dt);
  recordPlayerFinish(race, previousProgress, dt);
  if (!race.ghost) recordFinishApproach(race.player, race.elapsed, race.laps * race.trackMeters);
  finishWhenRivalsArrive(race);
  recordRaceMoment(race);
}

function updateRivalField(race, dt) {
  for (let index = 0; index < race.rivals.length; index += 1) {
    const driver = race.rivals[index];
    if (driver.finishTime !== null) continue;
    const rival = RIVALS[index];
    const car = getCar(driver.carId);
    const fraction = (driver.progress % race.trackMeters) / race.trackMeters;
    const corner = race.track.corners.reduce((closest, item) => {
      const ahead = (item.at - fraction + 1) % 1;
      return ahead < closest.distance ? { item, distance: ahead } : closest;
    }, { item: null, distance: 1 });
    const brakeWindow = (rival.brakePoint + 36) / race.trackMeters;
    const info = corner.item && corner.distance < brakeWindow ? { corner: corner.item, approach: corner.distance * race.trackMeters } : null;
    const racingTarget = chooseRacingLine(rival, driver, race, info);
    const traffic = chooseTrafficLane(driver, race, rival, info, racingTarget);
    const oldLane = driver.lane;
    moveAlongRacingLine(driver, traffic.lane, dt, rival);
    const surface = laneSurface(race.track, driver.lane);
    const compound = getTyreCompound(driver.tyreId);
    const weather = weatherFactors(race.track, race.weather, fraction, driver.lane, surface.kind, compound);
    const tyres = rivalTyreFactors(race.track, compound, driver.tyreState, surface.kind);
    const condition = vehicleConditionFactors(driver);
    const draft = computeDraftTow(race, driver);
    feedRacecraftFlow(driver, draft, dt);
    advanceFlowBoost(driver, shouldRivalUseFlow(driver, rival, draft), dt);
    const mistake = shouldRivalMistake(rival, race.rng, dt);
    if (mistake) {
      race.fx.rivalSparkAt = race.elapsed;
      race.fx.rivalSparkDriver = driver.name;
      race.fx.rivalSparkSide = Math.sign(driver.lane || 1);
      race.fx.rivalSparkLabel = 'SCRAPE −12 km/h';
    }
    const profile = getCarClass(car.className);
    const speedBeforeBrake = driver.speed;
    if (info) applyRivalCornerBraking(race.track, driver, car, rival, info.corner, info.approach, dt, tyres.brake * weather.brake * condition.braking, tyres.grip * weather.grip * condition.grip);
    const flowSpeed = driver.flowActive ? rival.flow.speedBonus : 0;
    const target = Math.min(car.topSpeed + flowSpeed, rival.pace + flowSpeed) * condition.topSpeed * draft.multiplier - (mistake ? 12 : 0);
    const trafficTarget = traffic.speedLimit === null ? target : Math.min(target, traffic.speedLimit);
    const flowAcceleration = driver.flowActive ? rival.flow.acceleration : 1;
    const acceleration = car.accel * profile.accel * rival.accelFactor * flowAcceleration * condition.acceleration;
    driver.speed += Math.max(-75 * dt, Math.min(acceleration * dt, trafficTarget * tyres.topSpeed * weather.topSpeed - driver.speed));
    driver.lane = Math.max(-29, Math.min(29, driver.lane + weather.lanePush * Math.min(1, driver.speed / 120) * dt));
    driver.speed = Math.max(0, driver.speed - surfaceRollLoss(race.track, driver.lane) * dt);
    if (info) driver.speed = applyKerbLift(race.track, driver.lane, driver.speed, dt, profile.kerbLoss);
    const steering = Math.min(1, Math.abs(driver.lane - oldLane) / Math.max(.01, dt * 30));
    updateTyreWear(driver.tyreState, compound, {
      speed: driver.speed,
      steering,
      braking: driver.speed < speedBeforeBrake,
      drifting: false,
      surfaceKind: surface.kind,
      ambientTemperature: race.weather.ambientTemperature,
    }, dt);
    const previous = driver.progress;
    driver.progress += driver.speed / 3.6 * dt;
    resolveTrackHazard(race, driver, previous);
    recordRivalLap(race, driver, previous, dt);
    recordFinishApproach(driver, race.elapsed, race.laps * race.trackMeters);
  }
}

function recordRivalLap(race, driver, previous, dt) {
  const lap = Math.floor(Math.max(0, driver.progress) / race.trackMeters);
  if (lap > driver.lapIndex) {
    const atLine = crossingTimestamp(race.elapsed, dt, previous, driver.progress, lap * race.trackMeters);
    driver.lapTimes.push(atLine - driver.lapStart);
    driver.lapStart = atLine;
    driver.lapIndex = lap;
    if (lap >= race.laps) driver.finishTime = atLine;
  }
}

function recordPlayerLap(race, previousLap, previousProgress, dt) {
  const lap = currentLap(race.player.progress, race.trackMeters, race.laps);
  if (lap <= previousLap) return;
  const crossing = crossingTimestamp(race.elapsed, dt, previousProgress, race.player.progress, (lap - 1) * race.trackMeters);
  const lapTime = crossing - race.player.lapStart;
  race.player.lapTimes.push(lapTime);
  race.ghostCandidates.push(finishGhostLap(race.player, lapTime));
  race.player.lapStart = crossing;
  race.lastEvent = { title: `LAP ${previousLap} COMPLETE · ${race.player.cleanBoards} clean boards`, detail: 'Lap time stored · keep the draft through the final sector' };
  race.lastEventTime = race.elapsed;
  race.boardResults.clear();
  race.player.armedBoards.clear();
}

function recordPlayerFinish(race, previousProgress, dt) {
  if (race.player.progress < race.trackMeters * race.laps || race.player.finishTime !== null) return;
  const crossing = crossingTimestamp(race.elapsed, dt, previousProgress, race.player.progress, race.trackMeters * race.laps);
  const finalLap = crossing - race.player.lapStart;
  race.player.lapTimes.push(finalLap);
  race.ghostCandidates.push(finishGhostLap(race.player, finalLap));
  race.player.finishTime = crossing;
}

function finishWhenRivalsArrive(race) {
  if (race.rivals.length === 0) {
    if (race.player.finishTime !== null) {
      race.finished = true;
      race.winnerGap = 0;
      race.lastEvent = { title: 'TIME TRIAL COMPLETE', detail: 'Lap and sector times recorded' };
      race.lastEventTime = race.elapsed;
    }
    return;
  }
  const allRivalsFinished = race.rivals.every((driver) => driver.finishTime !== null);
  if (allRivalsFinished && race.allRivalsDoneAt === null) race.allRivalsDoneAt = race.elapsed;
  if (race.allRivalsDoneAt === null) return;
  if (race.player.finishTime === null && (race.player.speed > 2 || race.elapsed - race.allRivalsDoneAt < 12)) return;
  race.finished = true;
  const gaps = getGaps(race);
  const playerRank = gaps.find((entry) => entry.driver.isPlayer);
  race.winnerGap = measuredFinishMargin(gaps.map(entry => entry.driver), race.player);
  race.lastEvent = race.player.finishTime === null
    ? { title: 'RACE OVER · PLAYER DID NOT FINISH', detail: `${playerRank?.position ?? 8} / 8 · rivals completed all 3 laps` }
    : { title: finishDescription(race, playerRank.position), detail: `${playerRank.position} / ${gaps.length} · ${race.winnerGap.toFixed(2)} s at the flag` };
  race.lastEventTime = race.elapsed;
}
