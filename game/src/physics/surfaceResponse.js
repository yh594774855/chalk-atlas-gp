import { CUPS } from '../data/cups.js';

function surfaceFor(track) {
  return CUPS.find((cup) => cup.id === track.cup) ?? CUPS[0];
}

export function surfaceGrip(track, lane = 0) {
  return laneSurface(track, lane).grip;
}

export function surfaceBrake(track, lane = 0) {
  return laneSurface(track, lane).brake;
}

export function laneSurface(track, lane = 0) {
  const cup = surfaceFor(track);
  const edge = Math.abs(lane);
  if (edge >= 28) {
    return {
      label: cup.runoffLabel,
      grip: cup.grip * cup.runoffGrip,
      brake: cup.brake * cup.runoffBrake,
      rollLoss: cup.runoffDrag,
      kind: 'runoff',
    };
  }
  if (edge >= 21) {
    return {
      label: 'KERB',
      grip: cup.grip * cup.kerbGrip,
      brake: cup.brake * cup.kerbBrake,
      rollLoss: cup.kerbDrag,
      kind: 'kerb',
    };
  }
  if (edge >= 14) {
    return {
      label: cup.lineLabel,
      grip: cup.grip * cup.lineGrip,
      brake: cup.brake * cup.lineBrake,
      rollLoss: cup.lineDrag,
      kind: 'paint',
    };
  }
  return { label: 'ASPHALT', grip: cup.grip, brake: cup.brake, rollLoss: 0, kind: 'asphalt' };
}

export function surfaceRollLoss(track, lane = 0) {
  return laneSurface(track, lane).rollLoss;
}

export function applyKerbLift(track, lane, speed, dt, vehicleKerbMultiplier = 1) {
  if (laneSurface(track, lane).kind !== 'kerb') return speed;
  return Math.max(45, speed - surfaceFor(track).kerbLoss * vehicleKerbMultiplier * dt);
}
