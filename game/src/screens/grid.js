import { CUPS } from '../data/cups.js';
import { getCar } from '../data/cars.js';
import { startSignals, RELEASE_TIME } from '../race/startLights.js';
import { drawChaseCar } from '../ui/chaseCars.js';
import { drawWeatherLayer } from '../ui/weatherLayer.js';
import { drawChaseBackdrop } from '../ui/trackLandmarks.js';
import { buildTrackGeometry } from '../tracks/geometry.js';
import { buildChaseProjection, projectionAtDistance } from '../ui/chaseCamera.js';
import { paintProjectedRoad } from '../tracks/asphalt.js';
import { text } from '../ui/primitives.js';
import { weatherSummary } from '../race/weather.js';

const PAPER = '#fff2ce';
const GOLD = '#ffd378';
const INK = '#203a40';

export function drawGrid(ctx, app) {
  const race = app.race;
  const geometry = buildTrackGeometry(race.track, true);
  const field = [race.player, ...race.rivals];
  const origin = { progress: Math.min(...field.map(driver => driver.progress)), lane: 0 };
  const projection = buildChaseProjection(race, geometry, origin, 180);
  const cup = CUPS.find(item => item.id === race.track.cup);
  const signal = startSignals(race.startTimer);

  drawChaseBackdrop(ctx, race.track, projection, race.startTimer);
  paintProjectedRoad(ctx, cup.colors, projection);
  drawStartingGantry(ctx, signal, race.track.name);
  drawStartingPack(ctx, app, projection, origin, signal.released);
  drawWeatherLayer(ctx, race.weather, race.startTimer);
  drawGridInformation(ctx, app, signal, cup);
}

function drawStartingGantry(ctx, signal, trackName) {
  ctx.save();
  ctx.fillStyle = '#223b45';
  ctx.beginPath();
  ctx.moveTo(254, 229);
  ctx.lineTo(1026, 229);
  ctx.lineTo(988, 294);
  ctx.lineTo(292, 294);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e7ce9c';
  ctx.fillRect(267, 222, 746, 9);
  ctx.fillStyle = '#253a43';
  ctx.fillRect(286, 291, 20, 130);
  ctx.fillRect(974, 291, 20, 130);
  ctx.fillStyle = '#f2d99f';
  ctx.fillRect(275, 412, 43, 8);
  ctx.fillRect(962, 412, 43, 8);
  for (let tile = 0; tile < 30; tile += 1) {
    ctx.fillStyle = tile % 2 ? '#fff5d5' : '#df624a';
    ctx.fillRect(257 + tile * 25.5, 229, 25.5, 8);
  }
  text(ctx, `${trackName.toUpperCase()} · START / FINISH`, 640, 255, 26, PAPER, 900, 'center');
  text(ctx, signal.released ? 'LIGHTS OUT' : 'FIVE LIGHTS', 640, 273, 14, GOLD, 900, 'center');
  for (let index = 0; index < 5; index += 1) {
    const x = 556 + index * 42;
    const lit = signal.released || index < signal.lit;
    ctx.shadowColor = lit ? '#ff4439' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.fillStyle = '#111f28';
    ctx.beginPath();
    ctx.arc(x, 311, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = signal.released ? '#63c998' : lit ? '#f34f43' : '#644541';
    ctx.beginPath();
    ctx.arc(x, 311, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStartingPack(ctx, app, projection, origin, released) {
  const field = [app.race.player, ...app.race.rivals];
  field.forEach(driver => {
    const distance = driver.progress - origin.progress;
    const projected = projectionAtDistance(projection, distance);
    const width = 15 + 225 * projected.perspective;
    const length = width * .55;
    const x = projected.center + driver.lane / 29 * projected.halfWidth * .76;
    const y = projected.y - 122 * projected.perspective - length * .37;
    const car = getCar(driver.carId);
    drawChaseCar(ctx, { x, y, angle: 0 }, car, {
      width,
      length,
      launch: driver.isPlayer && app.race.launchRevs > .55 && !released,
    });
  });
}

function drawGridInformation(ctx, app, signal, cup) {
  const race = app.race;
  const title = race.ghost ? 'TIME TRIAL GRID' : 'GRAND PRIX GRID';
  ctx.fillStyle = '#122b34be';
  ctx.fillRect(22, 22, 310, 102);
  ctx.fillRect(948, 22, 310, 102);
  text(ctx, `${cup.name.toUpperCase()} · ${title}`, 38, 47, 16, GOLD, 900);
  text(ctx, race.track.name.toUpperCase(), 38, 82, 30, PAPER, 900);
  text(ctx, `${app.car.raceNumber} · ${app.car.name.toUpperCase()}`, 38, 108, 16, PAPER, 800);
  text(ctx, `${app.race.rivals.length + 1} CAR GRID`, 1238, 54, 22, PAPER, 900, 'right');
  text(ctx, `${app.race.rivals.length + 1} CARS · ${race.laps} LAPS · ${race.track.corners[0].name.toUpperCase()} FIRST`, 1238, 84, 15, GOLD, 800, 'right');
  text(ctx, weatherSummary(race.weather).toUpperCase(), 1238, 108, 14, PAPER, 800, 'right');
  const countdown = signal.released ? 'LIGHTS OUT' : `FIVE LIGHTS · RELEASE IN ${Math.max(0, RELEASE_TIME - race.startTimer).toFixed(2)} s`;
  text(ctx, countdown, 640, 772, 42, PAPER, 900, 'center');
  ctx.fillStyle = INK;
  ctx.fillRect(0, 790, 1280, 10);
}
