import { CARS } from '../data/cars.js';
import { CUPS } from '../data/cups.js';
import { TRACKS } from '../data/tracks.js';
import { CHALLENGES } from '../data/challenges.js';
import { RIVALS } from '../data/rivals.js';
import { MODES } from '../data/modes.js';
import { CAR_CLASSES } from '../data/carClasses.js';
import { countBanner } from '../data/rosterCounts.js';
import { buildTrackGeometry, pointAt } from '../tracks/geometry.js';
import { drawCar } from '../ui/vehicle.js';
import { drawLandscape, drawPaper, roundRect, text } from '../ui/primitives.js';
import { drawRoad } from '../ui/road.js';
import { RACE_SETUPS } from '../data/raceSetups.js';
import { TYRE_COMPOUNDS } from '../data/tyreCompounds.js';

export function drawTitle(ctx, app) {
  const geometry = buildTrackGeometry(app.race.track);
  drawPaper(ctx, '#f5e7b2');
  drawLandscape(ctx, app.race.track);
  drawRoad(ctx, geometry, app.race.track, false);
  drawCar(ctx, pointAt(geometry, .57, -8), app.race.playerCar, { scale: 1.35, label: 'YOU', player: true });
  for (let index = 0; index < 5; index += 1) drawMiniDecoration(ctx, index);
  roundRect(ctx, 258, 139, 694, 415, 28, '#fff6dfec', '#17364a', 4);
  text(ctx, 'CHALK', 605, 212, 64, '#17364a', 1000, 'center');
  text(ctx, 'ATLAS GP', 605, 274, 61, '#e05d43', 1000, 'center');
  text(ctx, 'EVERY CIRCUIT IS A SHAPE YOU’D DRAW FROM MEMORY', 605, 330, 20, '#4d6854', 800, 'center');
  roundRect(ctx, 340, 374, 530, 52, 14, '#f6be45', '#17364a', 3);
  text(ctx, 'ENTER / CLICK · CHOOSE YOUR CIRCUIT', 605, 400, 23, '#17364a', 900, 'center');
  const scope = countBanner().split(' · ');
  text(ctx, scope.slice(0, 5).join(' · '), 605, 458, 18, '#17364a', 900, 'center');
  text(ctx, scope.slice(5).join(' · '), 605, 482, 17, '#17364a', 900, 'center');
  text(ctx, '↑ / W GAS   ·   ↓ / S BRAKE   ·   ← → / A D STEER   ·   SPACE DRIFT   ·   X FLOW BOOST', 605, 516, 17, '#536b55', 800, 'center');
  roundRect(ctx, 24, 700, 1232, 74, 14, '#fff4cf', '#7d885e', 2);
  text(ctx, `${TRACKS.length} CIRCUITS · ${CUPS.length} BIOMES · ${CARS.length} SILHOUETTE CARS · ${RIVALS.length} NAMED RIVALS`, 640, 725, 23, '#17364a', 900, 'center');
  text(ctx, MODES.map((mode) => mode.name).join(' · ') + ` · ${CAR_CLASSES.length} DRIVE CLASSES · ${CHALLENGES.length} LICENCE MEDALS · ${RACE_SETUPS.length} RACE SETUPS · ${TYRE_COMPOUNDS.length} TYRES`, 640, 754, 18, '#506b55', 800, 'center');
}

function drawMiniDecoration(ctx, index) {
  const x = 1020 + (index % 2) * 118;
  const y = 200 + Math.floor(index / 2) * 115;
  ctx.fillStyle = index % 2 ? '#e6a35a' : '#709b63';
  ctx.beginPath(); ctx.arc(x, y, 25 + index % 3 * 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cb'; ctx.beginPath(); ctx.arc(x - 8, y - 8, 7, 0, Math.PI * 2); ctx.fill();
}
