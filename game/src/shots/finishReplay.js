import { updateRace } from '../race/director.js';
import { runStartLights } from '../race/startLights.js';
import { STEP_SECONDS } from '../config.js';
import { createCupRun, awardCupPoints } from '../scoring/cupPoints.js';
import { scoreTrackEvent } from '../scoring/trackEvents.js';
import { closestRivalDuel, recordRivalResults, recordTimeSeconds } from '../scoring/records.js';

const PHOTO_FINISH_STEER_PHASE = 3;
const PHOTO_FINISH_DRIFT_DISTANCE = 80;
const PHOTO_FINISH_BOOST_LAP = 2.7;

function replayBoardInputs(race, frame) {
  const lap = race.player.progress / race.trackMeters;
  const ahead = corner => ((corner.board - lap) % 1 + 1) % 1 * race.trackMeters;
  const target = race.track.corners.reduce((best, corner) => ahead(corner) < ahead(best) ? corner : best);
  const distance = ahead(target);
  const brake = distance < 115 && race.player.speed > target.speed + 16;
  const drift = distance < PHOTO_FINISH_DRIFT_DISTANCE;
  const left = frame % 4 < 2;
  return { throttle: !brake, brake, drift, left: drift && left, right: drift && !left, boost: lap >= PHOTO_FINISH_BOOST_LAP };
}

export function stageCupFinish(app) {
  const race = app.race;
  const countdownTicks = Math.round(2.8 / STEP_SECONDS);
  for (let tick = 0; tick < countdownTicks; tick += 1) {
    const input = { throttle: tick >= countdownTicks - 32 };
    if (runStartLights(race, STEP_SECONDS, input)) break;
  }
  for (let tick = 0; !race.finished && tick < 9000; tick += 1) {
    const input = replayBoardInputs(race, tick + PHOTO_FINISH_STEER_PHASE);
    updateRace(race, input, STEP_SECONDS);
  }
  app.lastRecordImproved = Math.min(...race.player.lapTimes) < recordTimeSeconds(race.track.record);
  race.eventResult = scoreTrackEvent(race, app.lastRecordImproved);
  app.cupRun = awardCupPoints(createCupRun(race.track.cup, race.track.id), race);
  app.rivalRecords = recordRivalResults(app.rivalRecords, race);
  race.rivalDuel = closestRivalDuel(race, app.rivalRecords);
  app.screen = 'results';
}
