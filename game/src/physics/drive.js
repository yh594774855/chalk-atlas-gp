import { cornerSpeedLoss } from './brakeBoardSlingshot.js';
import { applyKerbLift, laneSurface, surfaceBrake } from './surfaceResponse.js';
import { getCarClass } from '../data/carClasses.js';
import { activeCorner, cornerGripAtLane } from '../tracks/geometry.js';
import { getTyreCompound } from '../data/tyreCompounds.js';
import { tyreFactors, updateTyreWear } from './tyreWear.js';
import { weatherFactors } from './weatherResponse.js';
import { addFlowCharge } from './draftTow.js';

export function createVehicleCondition() {
  return { integrity: 100, alignment: 0, impacts: 0 };
}

export function applyVehicleImpact(driver, severity, side = 0) {
  const condition = driver.vehicleCondition;
  const before = condition.integrity;
  const damage = Math.max(0, Math.min(18, severity));
  condition.integrity = Math.max(38, before - damage);
  const applied = before - condition.integrity;
  condition.alignment = Math.max(-12, Math.min(12, condition.alignment + Math.sign(side) * applied * .16));
  condition.impacts += Number(applied > 0);
  return applied;
}

export function vehicleConditionFactors(driver) {
  const condition = driver.vehicleCondition;
  const damage = 100 - condition.integrity;
  return {
    acceleration: 1 - damage * .00024,
    topSpeed: 1 - damage * .00062,
    grip: 1 - damage * .00032,
    braking: 1 - damage * .0002,
    steering: 1 - Math.abs(condition.alignment) * .006,
    pull: condition.alignment * .18,
  };
}

export function updateDriftState(player, steer, drifting, dt, car) {
  const profile = getCarClass(car.className);
  const cornering = Math.abs(steer) > .2;
  const canDrift = drifting && cornering && player.speed > 78;
  if (canDrift && !player.drift) {
    if (player.handlingState !== 'SLIDE') {
      player.handlingState = 'SLIDE';
      return;
    }
    player.handlingState = 'DRIFT';
    player.drift = true;
  }
  if (canDrift && player.drift) {
    player.driftCharge = Math.min(100, player.driftCharge + dt * (24 * car.drift * profile.driftCharge));
    player.driftSide = steer;
    return;
  }
  if (player.drift) {
    player.drift = false;
    player.handlingState = 'RECOVER';
    player.recoveryTimer = .36;
    if (player.driftCharge >= 18) {
      player.driftBoost = Math.min(14 * profile.driftBoost, player.driftCharge * .15 * profile.driftBoost);
      player.skidScore += Math.round(player.driftCharge);
      if (player.isPlayer) {
        const earned = addFlowCharge(player, Math.min(16, player.driftCharge * .15), 'drift exit');
        if (earned > 0) player.flowDriftExits += 1;
      }
    }
    player.driftCharge = Math.max(0, player.driftCharge - dt * 65);
    return;
  }
  if (player.handlingState === 'RECOVER') {
    player.recoveryTimer = Math.max(0, player.recoveryTimer - dt);
    if (player.recoveryTimer > 0) {
      player.driftCharge = Math.max(0, player.driftCharge - dt * 65);
      return;
    }
  }
  player.handlingState = cornering && player.speed > 150 ? 'SLIDE' : 'GRIP';
  player.driftCharge = Math.max(0, player.driftCharge - dt * 65);
}

export function updatePlayerDrive(race, input, dt, car) {
  const player = race.player;
  const profile = getCarClass(car.className);
  const condition = vehicleConditionFactors(player);
  const before = player.progress;
  const fraction = (player.progress % race.trackMeters) / race.trackMeters;
  const apexCorner = activeCorner(race.track, fraction);
  const apexGrip = cornerGripAtLane(apexCorner, player.lane);
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const braking = Boolean(input.brake);
  updateDriftState(player, steer, input.drift, dt, car);
  const draft = input.draft ?? { multiplier: 1, active: false, name: null };
  player.slipstream = draft;
  const initialSurface = laneSurface(race.track, player.lane);
  const compound = getTyreCompound(player.tyreId);
  let tyres = tyreFactors(race.track, compound, player.tyreState, initialSurface.kind);
  let weather = weatherFactors(race.track, race.weather, fraction, player.lane, initialSurface.kind, compound);
  const steeringGrip = initialSurface.grip * tyres.grip * weather.grip * apexGrip * condition.grip;
  const lateralRate = input.drift && player.drift
    ? 112 * profile.steering * steeringGrip * condition.steering
    : 156 * car.grip * profile.steering * steeringGrip * condition.steering;
  const windDrift = weather.lanePush * Math.min(1, player.speed / 120);
  player.lane = Math.max(-29, Math.min(29, player.lane + (steer * lateralRate + windDrift - condition.pull) * dt));
  const surface = laneSurface(race.track, player.lane);
  tyres = tyreFactors(race.track, compound, player.tyreState, surface.kind);
  weather = weatherFactors(race.track, race.weather, fraction, player.lane, surface.kind, compound);
  const flowAcceleration = player.flowActive ? profile.flowAcceleration : 1;
  const startAcceleration = race.launchEffectTime > 0 ? race.launchMultiplier : 1;
  race.launchEffectTime = Math.max(0, race.launchEffectTime - dt);
  if (input.throttle) player.speed += car.accel * profile.accel * condition.acceleration * flowAcceleration * startAcceleration * dt * draft.multiplier;
  if (braking) player.speed -= car.brake * profile.brake * condition.braking * surfaceBrake(race.track, player.lane) * tyres.brake * weather.brake * Math.min(1, apexGrip) * dt;
  const { drag, corner } = cornerSpeedLoss(race.track, fraction, player.speed, braking, car, player.lane);
  player.speed -= (drag + surface.rollLoss) * dt;
  const flowSpeed = player.flowActive ? profile.flowSpeed : 0;
  player.speed = Math.max(0, Math.min(car.topSpeed * condition.topSpeed * tyres.topSpeed * weather.topSpeed * draft.multiplier + player.driftBoost + flowSpeed, player.speed));
  if (player.understeerTime > 0) {
    player.understeerTime = Math.max(0, player.understeerTime - dt);
    const excess = Math.max(0, player.speed - player.understeerLimit);
    player.speed -= Math.min(excess, (55 + excess * 2) * dt);
  }
  if (player.driftBoost > 0) player.driftBoost = Math.max(0, player.driftBoost - dt * 10);
  if (surface.kind !== player.surfaceKind) {
    player.surfaceKind = surface.kind;
    if (race.elapsed - player.surfaceNoticeAt > 1.1) {
      race.lastEvent = {
        title: `${surface.label} · ${Math.round(surface.grip * 100)}% GRIP`,
        detail: `${Math.round(surface.brake * 100)}% braking · return inside the painted line for a clean exit`,
      };
      race.lastEventTime = race.elapsed;
      player.surfaceNoticeAt = race.elapsed;
    }
  }
  if (Math.abs(player.lane) > 28 && Math.abs(steer) > 0) player.scrapeTimer += dt;
  else player.scrapeTimer = Math.max(0, player.scrapeTimer - dt * 2.4);
  if (player.scrapeTimer > .36) {
    player.speed = Math.max(50, player.speed - 14);
    player.scrapeTimer = 0;
    race.lastEvent = { title: 'SCRAPE · clipped the wall −14 km/h', detail: 'Outside paint · bring the line 9 m inward' };
    race.lastEventTime = race.elapsed;
    race.fx.playerSparkAt = race.elapsed;
    race.fx.playerSparkSide = Math.sign(player.lane);
    race.fx.playerSparkLabel = 'SCRAPE −14 km/h';
    player.scrapeCount += 1;
    applyVehicleImpact(player, 2.5, Math.sign(player.lane));
  }
  if (corner) player.speed = applyKerbLift(race.track, player.lane, player.speed, dt, profile.kerbLoss);
  updateTyreWear(player.tyreState, compound, {
    speed: player.speed,
    steering: Math.abs(steer),
    braking,
    drifting: player.drift,
    surfaceKind: surface.kind,
    ambientTemperature: race.weather.ambientTemperature,
  }, dt);
  const speedRatio = player.speed / 3.6;
  if (draft.active) {
    player.draftMeters += speedRatio * dt;
    player.draftSeconds += dt;
  }
  player.progress += Math.max(0, speedRatio) * dt;
  const nextFraction = (player.progress % race.trackMeters) / race.trackMeters;
  if (player.progress < before) player.progress = before;
  return { previousFraction: fraction, fraction: nextFraction, braking };
}
