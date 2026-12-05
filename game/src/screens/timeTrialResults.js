import { text } from '../ui/primitives.js';
import { formatRecordSeconds } from '../scoring/records.js';
import { getRaceSetup } from '../data/raceSetups.js';
import { getTyreCompound } from '../data/tyreCompounds.js';

function compareTime(actual, target) {
  const delta = actual - target;
  return delta < 0 ? `${Math.abs(delta).toFixed(2)} s ahead` : `${delta.toFixed(2)} s behind`;
}

export function drawTimeTrialResults(ctx, app) {
  const race = app.race;
  const laps = race.player.lapTimes;
  const best = Math.min(...laps);
  const ghost = race.ghost;
  ctx.fillStyle = '#fcf1d8';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#213a42';
  ctx.fillRect(0, 0, 1280, 149);
  text(ctx, 'TIME TRIAL  /  CLASSIFICATION', 37, 34, 20, '#ffcc67', 900);
  text(ctx, race.track.name, 35, 98, 61, '#fff4da', 900);
  const setup = getRaceSetup(race.setupId);
  const tyre = getTyreCompound(race.tyreId);
  text(ctx, `${race.weather.shortName} · WATER ${Math.round(race.weather.wetness * 100)}% · ${setup.shortName} · ${tyre.shortName} · WEAR ${Math.round(race.player.tyreState.wear * 100)}% · ${Math.round(race.player.tyreState.temperature)}°C`, 38, 128, 16, '#a4cabf', 800);
  text(ctx, 'BEST LAP', 1235, 42, 18, '#a4cabf', 800, 'right');
  text(ctx, formatRecordSeconds(best), 1235, 99, 61, '#ffdd87', 900, 'right');
  text(ctx, 'LAP TIMES', 48, 200, 26, '#26454b', 900);
  text(ctx, ghost.isPersonalRecord ? 'PERSONAL GHOST' : 'ATLAS PACE', 715, 200, 19, '#52746a', 800, 'right');
  laps.forEach((lap, index) => {
    const y = 247 + index * 78;
    ctx.fillStyle = lap === best ? '#f9d47f' : '#e0e8ce';
    ctx.fillRect(42, y - 26, 684, 61);
    text(ctx, `LAP ${index + 1}`, 60, y + 4, 24, '#233e43', 900);
    text(ctx, formatRecordSeconds(lap), 231, y + 4, 31, '#233e43', 900);
    text(ctx, compareTime(lap, ghost.targetLapSeconds), 706, y + 4, 22, '#345e53', 800, 'right');
  });
  text(ctx, 'FASTEST SECTORS', 790, 200, 26, '#26454b', 900);
  race.player.bestSectorTimes.forEach((split, index) => {
    const y = 247 + index * 78;
    text(ctx, race.track.sectors[index].name, 792, y - 2, 19, '#3f6e66', 800);
    text(ctx, `${split.toFixed(2)} s`, 792, y + 23, 24, '#213a42', 900);
  });
  ctx.fillStyle = '#d5e3c7';
  ctx.fillRect(0, 509, 1280, 128);
  text(ctx, app.lastRecordImproved ? 'NEW PERSONAL RECORD' : 'PERSONAL RECORD', 44, 546, 23, '#35755e', 900);
  text(ctx, formatRecordSeconds(app.records[race.track.id] ?? best), 44, 593, 45, '#203e45', 900);
  text(ctx, `${race.player.cleanBoards} CLEAN BOARDS   ·   ${race.player.skidScore} DRIFT POINTS`, 1229, 579, 24, '#365d57', 900, 'right');
  ctx.fillStyle = '#ecba53';
  ctx.fillRect(0, 713, 1280, 87);
  text(ctx, 'NEXT CIRCUIT', 640, 755, 30, '#25414a', 900, 'center');
}
