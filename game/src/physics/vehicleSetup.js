import { getRaceSetup } from '../data/raceSetups.js';

export function prepareCarForSetup(car, setupId) {
  const setup = getRaceSetup(setupId);
  return {
    ...car,
    accel: car.accel * setup.accel,
    topSpeed: car.topSpeed * setup.topSpeed,
    grip: car.grip * setup.grip,
    brake: car.brake * setup.brake,
    drift: car.drift * setup.drift,
  };
}

export function compareSetupStats(car, setupId) {
  const tuned = prepareCarForSetup(car, setupId);
  return {
    acceleration: tuned.accel - car.accel,
    topSpeed: tuned.topSpeed - car.topSpeed,
    grip: tuned.grip - car.grip,
    brake: tuned.brake - car.brake,
    drift: tuned.drift - car.drift,
  };
}
