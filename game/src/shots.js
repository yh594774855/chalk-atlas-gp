import { createRace, restoreRaceShot } from './race/state.js';
import { stageCupFinish } from './shots/finishReplay.js';
import { updateRace } from './race/director.js';
import { runStartLights } from './race/startLights.js';
import { updateEffects } from './fx.js';
import { STEP_SECONDS } from './config.js';
import { TRACKS, getTrack } from './data/tracks.js';
import { CARS } from './data/cars.js';
import { DEFAULT_TYRE } from './data/tyreCompounds.js';
import { RACE_SETUPS } from './data/raceSetups.js';

export function stageScreenshot(app, name) {
  app.staticShot = true;
  app.track = name === 'start' ? getTrack('moth') : TRACKS[0];
  app.car = CARS[0];
  app.setupId = RACE_SETUPS.find((setup) => setup.id === 'touring').id;
  app.tyreId = DEFAULT_TYRE.id;
  app.mode = 'GRAND PRIX';
  app.race = createRace({
    seed: app.seed, trackId: app.track.id, carId: app.car.id,
    setupId: app.setupId, tyreId: app.tyreId, mode: app.mode,
  });
  app.screen = 'select';
  if (name === 'select') return;
  if (name === 'start') {
    app.screen = 'grid';
    const stagedTime = 2.48;
    const stagedTicks = Math.round(stagedTime / STEP_SECONDS);
    for (let tick = 0; tick < stagedTicks; tick += 1) {
      const throttle = tick >= Math.round(1.95 / STEP_SECONDS);
      runStartLights(app.race, STEP_SECONDS, { throttle });
    }
    return;
  }
  if (name === 'finish') {
    stageCupFinish(app);
    return;
  }
  restoreRaceShot(app.race, 'race');
  for (let frame = 0; frame < 24; frame += 1) {
    updateRace(app.race, { throttle: frame >= 18, brake: frame < 18, left: false, right: false, drift: false }, STEP_SECONDS);
    updateEffects(app.race, STEP_SECONDS);
  }
  app.race.cameraBack = 20;
  app.race.player.lane = -7;
  app.race.player.drift = true;
  app.race.player.handlingState = 'DRIFT';
  app.race.player.driftCharge = 72;
  app.race.player.driftSide = -1;
  app.race.player.speed = 247;
  app.race.player.flowCharge = 56;
  app.race.player.flowActive = true;
  app.race.player.flowUses = 1;
  app.race.player.flowDistance = 38;
  app.screen = 'race';
}
