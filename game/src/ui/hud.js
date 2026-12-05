import { laneSurface } from '../physics/surfaceResponse.js';
import { getGaps } from '../race/finishOrder.js';
import { drawMiniTrack } from './road.js';
import { text } from './primitives.js';
import { countBanner } from '../data/rosterCounts.js';
import { CUPS } from '../data/cups.js';
import { eventProgress } from '../scoring/trackEvents.js';
import { getRaceSetup } from '../data/raceSetups.js';
import { getTyreCompound } from '../data/tyreCompounds.js';
import { tyreFactors } from '../physics/tyreWear.js';
import { weatherFactors } from '../physics/weatherResponse.js';
import { hazardApproach } from '../race/hazards.js';
import { nextPrecisionCorner } from '../race/apexStamps.js';

const INK = '#1d373e';
const PAPER = '#fff4d8';
const GOLD = '#ffcb59';
const MUTED = '#a5c6bc';
const RED = '#c74d37';

function plate(ctx, x, y, w, h, color, bevel = 12) {
  ctx.save();
  ctx.globalAlpha *= .68;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - bevel);
  ctx.lineTo(x + w - bevel, y + h);
  ctx.lineTo(x, y + h);
  ctx.fill();
  ctx.restore();
}

export function drawRaceHeader(ctx, race, geometry) {
  const cup = CUPS.find(item => item.id === race.track.cup);
  plate(ctx, 1008, 18, 250, 173, '#11252e', 15);
  text(ctx, cup.name + '  /  ' + race.weather.shortName, 1133, 35, 14, GOLD, 900, 'center');
  text(ctx, race.track.name, 1133, 64, 28, PAPER, 900, 'center');
  drawMiniTrack(ctx, geometry, race, { x: 1025, y: 82, width: 216, height: 94 });
}

function drawCornerCall(ctx, race) {
  const fraction = race.player.progress / race.trackMeters;
  const ahead = c => ((c.at - fraction) % 1 + 1) % 1;
  const corner = race.track.corners.reduce((best, next) => ahead(next) < ahead(best) ? next : best);
  const meters = Math.round(ahead(corner) * race.trackMeters);
  plate(ctx, 1000, 76, 270, 125, INK, 12);
  ctx.fillStyle = RED;
  ctx.fillRect(1000, 76, 7, 101);
  const setup = getRaceSetup(race.setupId);
  text(ctx, `BRAKE ${meters} m · ${setup.shortName}`, 1014, 93, 14, GOLD, 800);
  text(ctx, corner.name, 1014, 118, 19, PAPER, 900);
  text(ctx, `${corner.speed} km/h`, 1014, 147, 26, PAPER, 900);
  text(ctx, `${corner.apexLabel} · ${Math.round(corner.apexGrip * 100)}% · WET ${Math.round(race.weather.wetness * 100)}%`, 1014, 167, 14, PAPER, 800);
  const gate = nextPrecisionCorner(race.track, race.player.progress, race.trackMeters);
  if (gate && race.player.progress + gate.distance < race.laps * race.trackMeters) {
    fitSingleLine(ctx, `APEX · ${gate.corner.name} · ≥${gate.corner.minimumSpeed}`, 1014, 193, 247, 16, GOLD);
  } else {
    text(ctx, `${race.apexBook.hits} APEX STAMPS · FINISH AHEAD`, 1014, 193, 15, GOLD, 900);
  }
}

function drawGhostTiming(ctx, race) {
  const ghost = race.ghost;
  plate(ctx, 20, 150, 230, 135, INK);
  text(ctx, ghost.isPersonalRecord ? 'PERSONAL GHOST' : 'ATLAS PACE', 35, 172, 16, GOLD, 900);
  text(ctx, formatTime(ghost.targetLapSeconds), 35, 206, 34, PAPER, 900);
  const split = race.player.lastSector;
  text(ctx, split ? 'SECTOR ' + (split.index + 1) + ' · ' + split.time.toFixed(2) + ' s' : 'FIRST SECTOR', 35, 238, 17, MUTED, 800);
  text(ctx, 'LAP CLOCK  ' + formatTime(race.elapsed - race.player.lapStart), 35, 263, 17, PAPER, 800);
}

function drawLeadBadge(ctx, race) {
  const entries = getGaps(race);
  const position = entries.find(entry => entry.driver.isPlayer).position;
  const lap = Math.max(1, Math.min(race.laps, Math.floor(race.player.progress / race.trackMeters) + 1));
  plate(ctx, 20, 18, 229, 118, '#10252e');
  ctx.fillStyle = GOLD;
  ctx.fillRect(20, 18, 6, 118);
  text(ctx, race.mode, 37, 37, 15, GOLD, 900);
  text(ctx, race.ghost ? 'SOLO' : 'P' + position + '/' + entries.length, 35, 77, 48, PAPER, 900);
  text(ctx, 'LAP ' + lap + '/' + race.laps, 37, 116, 25, PAPER, 900);
  text(ctx, formatTime(race.elapsed), 230, 116, 18, GOLD, 800, 'right');
}

function drawStandingTower(ctx, race) {
  if (race.ghost) return;
  const entries = getGaps(race);
  ctx.save();
  ctx.globalAlpha = .82;
  plate(ctx, 18, 151, 236, 224, INK, 9);
  ctx.restore();
  text(ctx, 'INTERVALS', 31, 167, 15, GOLD, 900);
  text(ctx, 'GAP AHEAD', 235, 167, 14, PAPER, 800, 'right');
  entries.forEach((entry, index) => {
    const y = 191 + index * 24;
    ctx.fillStyle = entry.driver.isPlayer ? '#ffcb59d9' : '#18323dc7';
    ctx.fillRect(26, y - 10, 220, 22);
    const color = entry.driver.isPlayer ? INK : PAPER;
    text(ctx, `${entry.position}  ${entry.driver.name.toUpperCase()}`, 38, y, 14, color, 900);
    text(ctx, index ? `+${entry.seconds.toFixed(1)}s` : 'LEAD', 238, y, 14, color, 900, 'right');
  });
}

function drawEventPanel(ctx, race) {
  const event = race.trackEvent;
  const value = event.rule === 'clean' && race.player.scrapeCount > 0
    ? 0
    : eventProgress(event, race);
  const attained = event.rule === 'max'
    ? value <= event.target
    : value >= event.target && (event.rule !== 'clean' || race.player.scrapeCount === 0);
  plate(ctx, 1000, 329, 260, 103, INK, 10);
  ctx.fillStyle = '#cf6547';
  ctx.fillRect(1000, 329, 6, 103);
  text(ctx, event.name, 1017, 348, 17, PAPER, 900);
  const threshold = event.rule === 'max' ? 'LIMIT' : 'TARGET';
  const label = `${value} ${event.unit} · ${threshold} ${event.target}`;
  text(ctx, label, 1017, 373, 15, attained ? GOLD : PAPER, 900);
  const approach = hazardApproach(race);
  text(ctx, approach ? `! ${race.track.hazard.name} · ${Math.round(approach.distance)} m` : event.corner, 1017, 395, 14, PAPER, 800);
  if (approach) {
    const danger = approach.seconds < 2 ? '#ff9876' : GOLD;
    text(ctx, `${approach.seconds.toFixed(1)} s · HIT −${approach.speedLoss} km/h · OPEN ${approach.openSide}`, 1017, 418, 14, danger, 900);
  } else {
    text(ctx, 'LAST HAZARD PASSED', 1017, 418, 14, GOLD, 900);
  }
}

function drawTachometer(ctx, race) {
  const x = 1142;
  const y = 564;
  const speed = Math.round(race.player.speed);
  ctx.save();
  ctx.globalAlpha = .84;
  ctx.fillStyle = '#19343bf5';
  ctx.beginPath();
  ctx.arc(x, y, 91, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eddbad';
  ctx.lineWidth = 2;
  ctx.stroke();
  const start = Math.PI * .83;
  const span = Math.PI * 1.34;
  for (let tick = 0; tick <= 24; tick += 1) {
    const a = start + span * tick / 24;
    const outer = 79;
    const inner = tick % 4 === 0 ? 65 : 72;
    ctx.strokeStyle = tick / 24 <= speed / race.playerCar.topSpeed ? GOLD : '#5f7b79';
    ctx.lineWidth = tick % 4 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
    ctx.stroke();
  }
  text(ctx, String(speed), x, y - 4, 60, PAPER, 900, 'center');
  text(ctx, 'km/h', x, y + 32, 20, MUTED, 800, 'center');
  const charge = Math.round(race.player.driftCharge);
  const state = race.player.handlingState;
  const tyre = getTyreCompound(race.tyreId);
  const tyreState = race.player.tyreState;
  const wear = Math.round(tyreState.wear * 100);
  plate(ctx, 1025, 623, 234, 73, INK, 10);
  const flow = race.player.flowActive ? 'X BOOST' : 'X FLOW';
  text(ctx, `${flow} ${Math.round(race.player.flowCharge)}% · ${state} ${charge}%`, 1142, 641, 15, race.player.flowActive ? GOLD : PAPER, 900, 'center');
  ctx.fillStyle = '#476463';
  ctx.fillRect(1042, 651, 200, 6);
  ctx.fillStyle = race.player.flowActive ? '#ffbf52' : '#5cd2c0';
  ctx.fillRect(1042, 651, Math.round(race.player.flowCharge), 6);
  ctx.fillStyle = '#8278bd';
  ctx.fillRect(1142, 651, charge, 6);
  text(ctx, `${tyre.shortName} · WEAR ${wear}% · ${Math.round(tyreState.temperature)}°C`, 1142, 673, 14, PAPER, 800, 'center');
  ctx.fillStyle = '#52635a';
  ctx.fillRect(1042, 682, 200, 6);
  ctx.fillStyle = wear > 60 ? '#eb7152' : wear > 32 ? '#f0be58' : '#76c5a0';
  ctx.fillRect(1042, 682, wear * 2, 6);
  ctx.restore();
}

export function drawRaceRail(ctx, race) {
  drawLeadBadge(ctx, race);
  if (race.ghost) drawGhostTiming(ctx, race);
  else drawStandingTower(ctx, race);
  ctx.save();
  ctx.translate(0, 126);
  drawCornerCall(ctx, race);
  ctx.restore();
  ctx.save();
  ctx.translate(-980, 250);
  drawEventPanel(ctx, race);
  ctx.restore();
  drawTachometer(ctx, race);
}

export function drawRaceScope(ctx, race) {
  ctx.fillStyle = '#14292ec7';
  ctx.fillRect(0, 770, 1280, 30);
  text(ctx, countBanner(), 640, 785, 20, PAPER, 900, 'center');
  const surface = laneSurface(race.track, race.player.lane);
  const tyre = getTyreCompound(race.tyreId);
  const tyreState = race.player.tyreState;
  const tyrePerf = tyreFactors(race.track, tyre, tyreState, surface.kind);
  const conditions = weatherFactors(race.track, race.weather, race.player.progress / race.trackMeters, race.player.lane, surface.kind, tyre);
  const grip = Math.round(surface.grip * tyrePerf.grip * conditions.grip * 100);
  const brake = Math.round(surface.brake * tyrePerf.brake * conditions.brake * 100);
  plate(ctx, 1025, 697, 234, 23, INK);
  text(ctx, `${surface.label} · ${grip}% GRIP / ${brake}% BRAKE`, 1142, 709, 14, PAPER, 800, 'center');
}

export function drawCausalStrip(ctx, race) {
  ctx.fillStyle = '#14292ebe';
  ctx.fillRect(0, 730, 1280, 40);
  const story = raceStory(race);
  const info = [
    { x: 22, width: 414, label: 'WHAT', value: story.what },
    { x: 443, width: 395, label: 'WHY', value: story.why },
    { x: 850, width: 400, label: 'NEXT', value: story.next },
  ];
  for (const block of info) {
    const labelWidth = textWidth(ctx, block.label, 14, 900);
    text(ctx, block.label, block.x, 750, 14, GOLD, 900);
    fitSingleLine(ctx, block.value, block.x + labelWidth + 9, 750, block.width - labelWidth - 9, 17, PAPER);
  }
}

export function raceStory(race) {
  const passer = race.rivals
    .filter(driver => driver.trafficIntent?.startsWith('PASS'))
    .sort((a, b) => Math.abs(a.progress - race.player.progress) - Math.abs(b.progress - race.player.progress))[0];
  const fraction = race.player.progress / race.trackMeters;
  const nextCorner = race.track.corners.reduce((best, corner) => {
    const distance = ((corner.at - fraction) % 1 + 1) % 1;
    const bestDistance = ((best.at - fraction) % 1 + 1) % 1;
    return distance < bestDistance ? corner : best;
  });
  const approach = Math.max(0, Math.ceil(race.trackMeters * race.laps - race.player.progress));
  return {
    what: passer ? `${passer.name.toUpperCase()} · PASSES ${passer.trafficIntent.slice(5)}` : race.lastEvent.title,
    why: `${nextCorner.name.toUpperCase()} · ${race.lastEvent.detail}`,
    next: `100 BOARD → PASS ON EXIT · FINISH ${approach} m`,
  };
}

function fitSingleLine(ctx, value, x, y, width, size, color) {
  let current = size;
  while (current > 14 && textWidth(ctx, value, current, 800) > width) current -= 1;
  ctx.font = `800 ${current}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y, width);
}

function textWidth(ctx, value, size, weight) {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  return ctx.measureText(value).width;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return 'NO TIME';
  const minutes = Math.floor(seconds / 60);
  const rest = (seconds % 60).toFixed(2).padStart(5, '0');
  return `${minutes}:${rest}`;
}

export function fitText(ctx, value, x, y, maxWidth, size, color) {
  let currentSize = size;
  ctx.font = `800 ${currentSize}px Arial, Helvetica, sans-serif`;
  let lines = wrapWords(ctx, value, maxWidth);
  while (lines.length > 2 && currentSize > 17) {
    currentSize -= 1;
    ctx.font = `800 ${currentSize}px Arial, Helvetica, sans-serif`;
    lines = wrapWords(ctx, value, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  lines.forEach((line, index) => ctx.fillText(line, x, y + (index - (lines.length - 1) / 2) * (currentSize + 2)));
}

function wrapWords(ctx, value, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of value.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}
