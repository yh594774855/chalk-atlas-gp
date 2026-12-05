import { CUPS } from '../data/cups.js';

function cupFor(track) {
  return CUPS.find((cup) => cup.id === track.cup) ?? CUPS[0];
}

export function compoundGrip(track, compound, surfaceKind = 'asphalt') {
  const cup = cupFor(track);
  if (surfaceKind === 'runoff') return compound.looseGrip;
  if (surfaceKind === 'paint' && cup.lineLabel === 'WET PAINT') return compound.wetGrip;
  return compound.dryGrip;
}

export function tyreFactors(track, compound, state, surfaceKind = 'asphalt') {
  const temperatureExcess = Math.max(0, Math.abs(state.temperature - compound.optimalTemp) - 10);
  const temperatureGrip = Math.max(.78, 1 - temperatureExcess * .004);
  const remainingGrip = 1 - state.wear * compound.wearGripLoss;
  return {
    grip: compoundGrip(track, compound, surfaceKind) * temperatureGrip * remainingGrip,
    brake: compound.brake * (1 - state.wear * .16) * temperatureGrip,
    topSpeed: 1 - state.wear * .035,
  };
}

export function rivalTyreFactors(track, compound, state, surfaceKind = 'asphalt') {
  const fullResponse = tyreFactors(track, compound, state, surfaceKind);
  return {
    grip: 1 + (fullResponse.grip - 1) * .2,
    brake: 1 + (fullResponse.brake - 1) * .2,
    topSpeed: 1 + (fullResponse.topSpeed - 1) * .2,
  };
}

export function updateTyreWear(state, compound, driving, dt) {
  const runoffHeat = driving.surfaceKind === 'runoff' ? 10 : 0;
  const targetTemperature = Math.max(42, Math.min(124,
    (driving.ambientTemperature ?? 26) + 32 + driving.speed * .12 + driving.steering * 9 + (driving.drifting ? 9 : 0) - runoffHeat,
  ));
  state.temperature += (targetTemperature - state.temperature) * Math.min(1, dt * .35);

  const wearLoad = .0014 + driving.steering * .0014 + (driving.drifting ? .0016 : 0) +
    (driving.braking ? .001 : 0) + (driving.surfaceKind === 'runoff' ? .0015 : 0);
  state.wear = Math.min(1, state.wear + dt * wearLoad * compound.wearRate);
}

export function createTyreCondition() {
  return { wear: 0, temperature: 74 };
}

