import { getCarClass } from '../data/carClasses.js';
import { surfaceGrip } from '../physics/surfaceResponse.js';
import { cornerGripAtLane } from '../tracks/geometry.js';

export function applyRivalCornerBraking(track, driver, car, rival, corner, approach, dt, tyreBrake = 1, tyreGrip = 1) {
  if (approach > rival.brakePoint) return;
  const profile = getCarClass(car.className);
  const grip = surfaceGrip(track, driver.lane);
  const apexGrip = cornerGripAtLane(corner, driver.lane);
  const cornerTarget = (corner.speed + rival.cornerSpeedBias) * (.84 + grip * .16) * Math.sqrt(apexGrip * tyreGrip);
  const deceleration = .17 * car.brake / 3.6 * profile.brake * rival.brakeFactor * grip * tyreBrake;
  const approachSpeed = Math.sqrt(cornerTarget ** 2 + 2 * deceleration * Math.max(0, approach - 8) * 3.6 ** 2);
  const overspeed = Math.max(0, driver.speed - approachSpeed);
  if (overspeed > 0) {
    const brakeRate = Math.min(car.brake * 1.6, overspeed * 4.2) * profile.brake * rival.brakeFactor * tyreBrake;
    driver.speed = Math.max(approachSpeed, driver.speed - brakeRate * dt);
    return;
  }
}
