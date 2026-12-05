import { CARS } from '../data/cars.js';
import { getCarClass } from '../data/carClasses.js';
import { CUPS } from '../data/cups.js';
import { TRACKS } from '../data/tracks.js';
import { CHALLENGES } from '../data/challenges.js';
import { MODES } from '../data/modes.js';
import { getRaceSetup, cycleRaceSetup } from '../data/raceSetups.js';
import { getTyreCompound, cycleTyreCompound } from '../data/tyreCompounds.js';
import { prepareCarForSetup } from '../physics/vehicleSetup.js';
import { compoundGrip } from '../physics/tyreWear.js';
import { drawCar } from '../ui/vehicle.js';
import { drawPaper, roundRect, text } from '../ui/primitives.js';
import { countBanner } from '../data/rosterCounts.js';
import { weatherForTrack } from '../data/weather.js';
import { formatRecordSeconds } from '../scoring/records.js';
import { drawTrackEmblem } from '../ui/trackArtwork.js';

export function drawSelect(ctx, app) {
  drawPaper(ctx, '#f0e2b4');
  text(ctx, 'RACE GARAGE', 34, 36, 32, '#17364a', 900);
  text(ctx, countBanner(), 1244, 37, 16, '#42634f', 900, 'right');
  MODES.forEach((mode, index) => {
    const x = 32 + index * 172;
    roundRect(ctx, x, 62, 160, 38, 10, app.mode === mode.name ? '#f6be45' : '#fff6df', '#17364a', 2);
    text(ctx, mode.name, x + 80, 81, 16, '#17364a', 900, 'center');
  });
  const setup = getRaceSetup(app.setupId);
  const tyre = getTyreCompound(app.tyreId);
  roundRect(ctx, 555, 62, 230, 38, 10, '#dcebc2', '#17364a', 2);
  ctx.fillStyle = '#7c9d72'; ctx.fillRect(670, 64, 1, 34);
  text(ctx, `Q/E ${setup.shortName}`, 612, 81, 15, '#17364a', 900, 'center');
  text(ctx, `T ${tyre.shortName}`, 728, 81, 15, '#17364a', 900, 'center');
  const cup = CUPS.find((item) => item.id === app.track.cup);
  CUPS.forEach((item, index) => {
    const x = 803 + index * 109;
    roundRect(ctx, x, 62, 101, 38, 9, item.id === cup.id ? '#f6be45' : '#fff6df', '#17364a', 2);
    text(ctx, item.name.split(' ')[0], x + 50, 81, 16, '#17364a', 900, 'center');
  });
  text(ctx, `SETUP · ${setup.focus.toUpperCase()}`, 32, 113, 16, '#536b55', 800);
  text(ctx, `TYRE · ${tyre.shortName}`, 650, 113, 15, '#536b55', 900, 'center');
  text(ctx, `WEATHER · ${weatherForTrack(app.track).shortName} · ${cup.surface.toUpperCase()}`, 1240, 113, 16, '#536b55', 800, 'right');
  drawTrackCards(ctx, app);
  drawCarCards(ctx, app);
  roundRect(ctx, 32, 658, 1214, 44, 10, '#fff1c0', '#9d8b55', 2);
  const challenge = CHALLENGES[app.medalProgress];
  const licenceStatus = challenge
    ? `LICENCE ${app.medalProgress}/40 · ${challenge.title} · TARGET ${challenge.target} ${challenge.metricLabel}`
    : 'LICENCE COMPLETE · 40/40 MEDALS';
  text(ctx, `${licenceStatus} · CLICK FOR RECORDS`, 639, 680, 20, '#17364a', 900, 'center');
  text(ctx, 'CUP · TRACK · CAR · G GARAGE · Q/E SETUP · T TYRE · R RECORDS · ENTER GRID · ←→ STEER · ↑ GAS · ↓ BRAKE · SPACE DRIFT · X FLOW BOOST', 639, 742, 16, '#42634f', 800, 'center');
  roundRect(ctx, 471, 757, 338, 36, 10, '#f6be45', '#17364a', 2);
  text(ctx, 'ENTER · GRID UP', 640, 775, 20, '#17364a', 900, 'center');
}

function drawTrackCards(ctx, app) {
  const cup = CUPS.find((item) => item.id === app.track.cup);
  const tracks = TRACKS.filter((track) => track.cup === cup.id);
  const activeIndex = Math.max(0, tracks.findIndex((track) => track.id === app.track.id));
  const visible = [tracks[activeIndex], tracks[(activeIndex + 1) % tracks.length]];
  visible.forEach((track, index) => {
    const x = 32 + index * 612;
    const y = 132;
    const chosen = track.id === app.track.id;
    const targetTrack = track.id === CHALLENGES[app.medalProgress]?.trackId;
    const outline = chosen ? '#e65b43' : targetTrack ? '#2d8e81' : '#87936e';
    roundRect(ctx, x, y, 596, 240, 15, chosen ? '#fff0b8' : '#fff9e7', outline, chosen || targetTrack ? 4 : 2);
    text(ctx, chosen ? `YOUR CIRCUIT · ${track.name}` : `NEXT CIRCUIT · ${track.name}`, x + 18, y + 34, 27, '#17364a', 900);
    text(ctx, `${track.corners.length + track.precisionCorners.length} CORNERS`, x + 573, y + 34, 16, '#536b55', 800, 'right');
    drawTrackIcon(ctx, track, x + 18, y + 53, 407, 126);
    drawTrackEmblem(ctx, track, x + 511, y + 115, 78);
    text(ctx, track.corners.map((corner) => corner.name).join(' · '), x + 19, y + 204, 14, '#536b55', 800);
    const personalBest = app.records[track.id];
    const record = personalBest ? `PERSONAL  ${formatRecordSeconds(personalBest)}` : `ATLAS LAP  ${track.record}`;
    text(ctx, record, x + 20, y + 229, 23, '#17364a', 900);
  });
}

function drawCarCards(ctx, app) {
  const cars = CARS.slice(app.garagePage * 4, app.garagePage * 4 + 4);
  roundRect(ctx, 905, 382, 337, 31, 9, '#dcebc2', '#597651', 2);
  text(ctx, `GARAGE ${app.garagePage + 1}/2 · G MORE CARS`, 1074, 398, 17, '#17364a', 900, 'center');
  cars.forEach((car, index) => {
    const x = 32 + index * 305;
    const y = 418;
    const chosen = car.id === app.car.id;
    const tuned = prepareCarForSetup(car, app.setupId);
    const tyre = getTyreCompound(app.tyreId);
    roundRect(ctx, x, y, 294, 224, 14, chosen ? '#e9f0c9' : '#fff9e7', chosen ? '#2d8e81' : '#87936e', chosen ? 4 : 2);
    ctx.fillStyle = car.color;
    ctx.fillRect(x + 14, y + 12, 54, 6);
    drawCar(ctx, { x: x + 147, y: y + 71, angle: -.13 }, car, { scale: 1.82 });
    const profile = getCarClass(car.className);
    text(ctx, `${car.name} · #${car.raceNumber}`, x + 147, y + 135, 21, '#17364a', 900, 'center');
    text(ctx, `${car.className} · ${Math.round(tuned.topSpeed)} km/h`, x + 147, y + 159, 18, '#42634f', 800, 'center');
    drawStatBar(ctx, x + 25, y + 182, 71, 'GRIP', tuned.grip * compoundGrip(app.track, tyre), 1.4, '#368d76');
    drawStatBar(ctx, x + 111, y + 182, 71, 'BRAKE', tuned.brake * tyre.brake / 150, 1, '#d36e49');
    drawStatBar(ctx, x + 197, y + 182, 71, 'DRIFT', tuned.drift / 1.4, 1, '#7d70b0');
    text(ctx, profile.callout.toUpperCase(), x + 147, y + 211, 16, '#a3543e', 800, 'center');
  });
}

function drawStatBar(ctx, x, y, width, label, value, ceiling, color) {
  text(ctx, label, x + width / 2, y, 16, '#536b55', 900, 'center');
  roundRect(ctx, x, y + 9, width, 7, 3, '#d2d9bd');
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 9, width * Math.min(1, value / ceiling), 7);
}

function drawTrackIcon(ctx, track, x, y, width, height) {
  ctx.save(); ctx.beginPath();
  track.points.forEach((point, index) => {
    const px = x + 5 + point[0] * (width - 10);
    const py = y + 3 + point[1] * (height - 7);
    if (index === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath(); ctx.lineWidth = 8; ctx.strokeStyle = '#60767a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff5d5'; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  const hazardPoint = track.points[Math.floor(track.hazard.at * track.points.length) % track.points.length];
  const hazardX = x + 5 + hazardPoint[0] * (width - 10);
  const hazardY = y + 3 + hazardPoint[1] * (height - 7);
  ctx.fillStyle = '#cf563c';
  ctx.strokeStyle = '#fff5d5';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(hazardX, hazardY, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function hitSelect(app, x, y) {
  if (y >= 62 && y <= 100 && x >= 555 && x < 670) {
    app.setupId = cycleRaceSetup(app.setupId);
    return true;
  }
  if (y >= 62 && y <= 100 && x >= 670 && x < 785) {
    app.tyreId = cycleTyreCompound(app.tyreId);
    return true;
  }
  const modeIndex = y >= 62 && y <= 100 && x >= 32 && x < 548 ? Math.floor((x - 32) / 172) : -1;
  if (modeIndex >= 0 && modeIndex < MODES.length) { app.mode = MODES[modeIndex].name; return true; }
  if (y >= 62 && y <= 100 && x >= 803 && x <= 1235) {
    const cup = CUPS[Math.min(CUPS.length - 1, Math.floor((x - 803) / 109))];
    if (cup.id !== app.track.cup) app.track = TRACKS.find((track) => track.cup === cup.id);
    return true;
  }
  if (y >= 132 && y < 372) {
    const column = Math.floor((x - 32) / 612);
    const tracks = TRACKS.filter((item) => item.cup === app.track.cup);
    const activeIndex = Math.max(0, tracks.findIndex((track) => track.id === app.track.id));
    if (column === 0) return true;
    if (column === 1 && tracks.length > 1) { app.track = tracks[(activeIndex + 1) % tracks.length]; return true; }
  }
  if (y >= 418 && y < 642) {
    const column = Math.floor((x - 32) / 305);
    const car = CARS[app.garagePage * 4 + column];
    if (column >= 0 && column < 4 && car) { app.car = car; return true; }
  }
  if (y >= 382 && y < 414 && x >= 905 && x <= 1242) { app.garagePage = (app.garagePage + 1) % 2; return true; }
  if (y >= 658 && y < 703 && x >= 32 && x <= 1246) { app.screen = 'records'; return true; }
  return x >= 471 && x <= 809 && y >= 757 && y <= 793 ? 'start' : false;
}
