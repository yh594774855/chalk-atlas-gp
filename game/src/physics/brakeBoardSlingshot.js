import { activeCorner, cornerGripAtLane, distanceToCorner } from '../tracks/geometry.js';
import { surfaceGrip } from './surfaceResponse.js';
import { getCarClass } from '../data/carClasses.js';
import { addFlowCharge } from './draftTow.js';

export function brakeAdvice(track, fraction, speed) {
  const corner = activeCorner(track, fraction);
  if (!corner) return null;
  const boardMeters = Math.max(0, Math.round(corner.boardDistance * 1200));
  const approach = Math.max(0, Math.round(corner.ahead * 1200));
  return { corner, boardMeters, approach, advisedSpeed: corner.speed };
}

export function applyBrakeBoardSlingshot(race, previousFraction, fraction, braking) {
  if (braking) {
    for (const corner of race.track.corners) {
      const approach = distanceToCorner(previousFraction, corner.at);
      if (approach > 0 && approach <= .11) race.player.armedBoards.add(corner.name);
    }
  }
  for (const corner of race.track.corners) {
    const before = distanceToCorner(previousFraction, corner.board);
    const after = distanceToCorner(fraction, corner.board);
    if (before > 0 && after <= 0 && !race.boardResults.has(corner.name)) {
      race.boardResults.add(corner.name);
      const clean = (braking || race.player.armedBoards.has(corner.name)) && race.player.speed <= corner.speed + 24;
      race.player.armedBoards.delete(corner.name);
      const draftNote = race.player.slipstream?.active
        ? `${race.player.slipstream.name} slipstream +6%`
        : 'hold the draft';
      const overTarget = Math.max(0, race.player.speed - corner.speed);
      const recovery = 2 + Math.min(1.4, Math.max(0, overTarget - 30) / 45);
      const scrub = clean ? 0 : Math.min(72, Math.max(28, Math.round(overTarget * .48)));
      race.lastEvent = clean
        ? { title: `EARLY BRAKE · ${corner.name}`, detail: `+10 km/h exit burst · ${draftNote}` }
        : { title: `LATE BRAKE · −${scrub} km/h`, detail: `${corner.name} · ${recovery.toFixed(1)} s grip recovery · ${Math.round(overTarget)} over target` };
      race.lastEventTime = race.elapsed;
      if (clean) {
        race.player.speed += 10;
        race.player.flowCleanBoards += 1;
        addFlowCharge(race.player, 9, 'clean brake board');
      } else {
        race.player.understeerTime = recovery;
        race.player.understeerLimit = corner.speed + 9;
        race.player.speed = Math.max(0, race.player.speed - scrub);
      }
      race.player.cleanBoards += clean ? 1 : 0;
      race.player.lateBoards += clean ? 0 : 1;
      return race.bus.emit('brake-board', { corner, clean });
    }
  }
  return undefined;
}

export function cornerSpeedLoss(track, fraction, speed, braking, car, lane = 0) {
  const corner = activeCorner(track, fraction);
  if (!corner) return { drag: 0, corner: null };
  const apexGrip = cornerGripAtLane(corner, lane);
  const allowed = (corner.speed + (braking ? 22 : 0)) * Math.sqrt(apexGrip);
  const overspeed = Math.max(0, speed - allowed);
  const grip = surfaceGrip(track, lane) * apexGrip;
  const profile = getCarClass(car.className);
  const drag = overspeed * (braking ? .07 : .86) / (car.grip * grip * profile.cornerGrip);
  return { drag, corner };
}
