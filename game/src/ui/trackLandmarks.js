import { pointAt } from '../tracks/geometry.js';
import { CUPS } from '../data/cups.js';
import { projectionAtDistance } from './chaseCamera.js';
import { roundRect, text } from './primitives.js';
import { teaDome } from './biomes/teapotPavilion.js';
import { drawSunsetHarbour, drawCoastalPalm } from './biomes/citrusCoast.js';

export function drawShorelineLandmarks(ctx, geometry, track) {
  if (track.cup !== 'sunwash') return;
  for (const corner of track.corners) drawShorelineMarker(ctx, pointAt(geometry, corner.at, 75));
}

function drawShorelineMarker(ctx, point) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle);
  ctx.fillStyle = '#f7d787';
  ctx.beginPath(); ctx.ellipse(0, 0, 31, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4ebbb2'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let row = -1; row <= 1; row += 1) {
    ctx.beginPath();
    ctx.moveTo(-21, row * 7);
    ctx.quadraticCurveTo(-12, row * 7 - 5, -3, row * 7);
    ctx.quadraticCurveTo(6, row * 7 + 5, 15, row * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#e65343';
  ctx.beginPath(); ctx.arc(23, -12, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawChaseBackdrop(ctx, track, projection, elapsed) {
  const cup = CUPS.find((item) => item.id === track.cup) ?? CUPS[0];
  if (!panoramas.has(track)) {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 800;
    paintPanorama(canvas.getContext('2d'), track, cup);
    panoramas.set(track, canvas);
  }
  ctx.drawImage(panoramas.get(track), 0, 0);
  drawProjectedTrees(ctx, track, projection, cup);
  drawProjectedGrandstands(ctx, projection, cup);
  drawSponsorFlags(ctx, track, projection, cup);
  const distance = courseDistance(1160, projection);
  if (track.id === 'teapot' && distance < projection.lookAhead) {
    const p = projectionAtDistance(projection, distance);
    ctx.save();
    ctx.translate(p.center + p.halfWidth + 480 * p.perspective, p.y);
    ctx.scale(p.perspective * 3.3, p.perspective * 3.3);
    drawPavilionPlinth(ctx, 0, -40);
    ctx.scale(1.08, 1.08);
    ctx.translate(0, -27);
    teaDome(ctx);
    ctx.restore();
  }
}

const panoramas = new WeakMap();
const grandstandSprites = new WeakMap();

function courseDistance(meter, projection) {
  const length = projection.trackMeters;
  return ((meter - projection.progress) % length + length) % length;
}

function paintPanorama(ctx, track, cup) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1280, 800);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#bd5362');
  sky.addColorStop(.48, '#f28b5c');
  sky.addColorStop(1, '#f7d28b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 420);
  ctx.fillStyle = cup.colors.land;
  ctx.fillRect(0, 330, 1280, 470);
  drawGroundTexture(ctx, track, cup);
  drawSunset(ctx, 0);
  drawRidge(ctx, 305, 43, '#7d5365', .8);
  drawRidge(ctx, 324, 26, '#755d58', 1.5);
  drawRidge(ctx, 345, 17, cup.colors.edge, 2.1);
  drawFarTreeLine(ctx, cup.colors.edge);
  if (cup.id === 'sunwash') drawSunsetHarbour(ctx);
  ctx.restore();
}

const groundTextures = new WeakMap();

function groundTexture(track, cup) {
  if (groundTextures.has(track)) return groundTextures.get(track);
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 470;
  const ctx = canvas.getContext('2d');
  for (let index = 0; index < 820; index += 1) {
    const x = (index * 617 + index * index * 17) % 1280;
    const y = (index * 283 + index * index * 9) % 470;
    const size = 2 + index % 5;
    ctx.globalAlpha = .12 + index % 4 * .04;
    ctx.fillStyle = index % 3 ? cup.palette[index % cup.palette.length] : '#fff2c5';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 2.5, size, (index % 7) * .12, 0, Math.PI * 2);
    ctx.fill();
    if (index % 2 === 0) {
      ctx.strokeStyle = cup.colors.edge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x + (index % 5) - 2, y - 3 - index % 4);
      ctx.stroke();
    }
  }
  groundTextures.set(track, canvas);
  return canvas;
}

function drawGroundTexture(ctx, track, cup) {
  ctx.save();
  ctx.globalAlpha = .64;
  ctx.drawImage(groundTexture(track, cup), 0, 330);
  ctx.restore();
}

function drawSunset(ctx, elapsed) {
  ctx.save();
  const glow = ctx.createRadialGradient(990, 226, 6, 990, 226, 112);
  glow.addColorStop(0, '#fff8c9');
  glow.addColorStop(.32, '#ffe69d');
  glow.addColorStop(1, '#ffe69d00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(990, 226, 112, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff1b6';
  ctx.beginPath();
  ctx.arc(990, 226, 37 + Math.sin(elapsed * .2) * .8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRidge(ctx, base, height, color, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, base + height);
  for (let x = 0; x <= 1280; x += 24) {
    const crest = base - Math.abs(Math.sin(x * .009 + phase)) * height;
    const dip = Math.sin(x * .022 + phase * 3) * height * .2;
    ctx.lineTo(x, crest + dip);
  }
  ctx.lineTo(1280, 420);
  ctx.lineTo(0, 365);
  ctx.closePath();
  ctx.fill();
}

function drawFarTreeLine(ctx, color) {
  ctx.fillStyle = color;
  for (let index = 0; index < 65; index += 1) {
    const x = index * 21 - 8;
    const height = 9 + (index * 17) % 13;
    ctx.beginPath();
    ctx.moveTo(x - 6, 362);
    ctx.lineTo(x, 362 - height);
    ctx.lineTo(x + 7, 362);
    ctx.closePath();
    ctx.fill();
  }
}

function drawProjectedTrees(ctx, track, projection, cup) {
  for (let index = 0; index < 20; index += 1) {
    const distance = courseDistance(10 + index * 60, projection);
    if (distance > 600) continue;
    const point = projectionAtDistance(projection, distance);
    const side = index % 2 ? -1 : 1;
    const x = point.center + side * (point.halfWidth + (175 + index % 3 * 92) * point.perspective);
    if (x < -120 || x > 1400) continue;
    if (cup.id === 'sunwash') {
      drawCoastalPalm(ctx, x, point.y, point.perspective * (1.25 + index % 3 * .25), side);
      continue;
    }
    drawChaseTree(ctx, x, point.y + 3 * point.perspective, point.perspective, cup, index, track.id.length);
    if (index % 3 === 1) drawRoadsideFence(ctx, x, point.y, point.perspective, side, cup.colors.stripe);
  }
}

function drawChaseTree(ctx, x, baseline, scale, cup, index, trackOffset) {
  const size = (24 + (index * 7 + trackOffset * 3) % 12) * scale;
  if (size < 3) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, .55 + scale * .6);
  ctx.fillStyle = '#344c46';
  ctx.fillRect(x - size * .12, baseline - size * .48, size * .24, size * .52);
  ctx.fillStyle = cup.palette[index % cup.palette.length];
  ctx.beginPath();
  ctx.moveTo(x, baseline - size * 1.65);
  ctx.lineTo(x - size * .63, baseline - size * .44);
  ctx.lineTo(x + size * .63, baseline - size * .44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = cup.colors.edge;
  ctx.beginPath();
  ctx.ellipse(x - size * .22, baseline - size * 1.04, size * .16, size * .3, -.18, 0, Math.PI * 2);
  ctx.ellipse(x + size * .2, baseline - size * .79, size * .13, size * .24, .18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoadsideFence(ctx, x, baseline, scale, side, color) {
  const postHeight = 16 * scale;
  ctx.save();
  ctx.globalAlpha = Math.min(.86, .3 + scale * .7);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, 2 * scale);
  ctx.beginPath();
  ctx.moveTo(x, baseline - postHeight);
  ctx.lineTo(x + side * 37 * scale, baseline - postHeight * .78);
  ctx.moveTo(x, baseline - postHeight * .47);
  ctx.lineTo(x + side * 37 * scale, baseline - postHeight * .24);
  ctx.moveTo(x + side * 16 * scale, baseline - postHeight * .87);
  ctx.lineTo(x + side * 16 * scale, baseline - postHeight * .39);
  ctx.stroke();
  ctx.restore();
}


function drawPavilionPlinth(ctx, x, y) {
  ctx.fillStyle = '#6c7655';
  ctx.beginPath();
  ctx.ellipse(x, y + 48, 137, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e6c88c';
  ctx.beginPath();
  ctx.ellipse(x, y + 42, 130, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8e5d49';
  ctx.beginPath();
  ctx.moveTo(x - 95, y + 8);
  ctx.lineTo(x + 93, y + 8);
  ctx.lineTo(x + 114, y + 39);
  ctx.lineTo(x - 114, y + 39);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0d5a0';
  ctx.fillRect(x - 87, y + 12, 174, 25);
  ctx.fillStyle = '#377f7b';
  for (let bay = 0; bay < 5; bay += 1) {
    ctx.fillRect(x - 76 + bay * 32, y + 16, 19, 19);
    ctx.fillStyle = '#fff0be';
    ctx.fillRect(x - 74 + bay * 32, y + 18, 15, 4);
    ctx.fillStyle = '#377f7b';
  }
  ctx.fillStyle = '#a85b45';
  ctx.fillRect(x - 119, y + 3, 238, 8);
  ctx.fillStyle = '#fff0be';
  for (let tile = 0; tile < 12; tile += 1) {
    if (tile % 2) continue;
    ctx.fillRect(x - 115 + tile * 19, y + 3, 19, 8);
  }
}

function roadsidePoint(projection, distance, side) {
  const point = projectionAtDistance(projection, distance);
  return {
    x: point.center + side * (point.halfWidth + 54 * point.perspective),
    y: point.y,
    perspective: point.perspective,
  };
}

function drawProjectedGrandstands(ctx, projection, cup) {
  for (const [meter, side] of [[1040, -1], [265, 1], [510,-1]]) {
    const distance = courseDistance(meter, projection);
    if (distance > 550) continue;
    const point = roadsidePoint(projection, distance, side);
    point.x += side * 310 * point.perspective;
    drawGrandstand(ctx, point, cup);
  }
}

function drawGrandstand(ctx, point, cup) {
  const scale = point.perspective * 2.6;
  const width = 180 * scale;
  const height = 116 * scale;
  if (point.x < -width || point.x > 1280 + width) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, .65 + scale * .35);
  ctx.drawImage(grandstandSprite(cup), point.x - width / 2, point.y - height, width, height);
  ctx.restore();
}

function grandstandSprite(cup) {
  const cached = grandstandSprites.get(cup);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 116;
  const ctx = canvas.getContext('2d');
  const x = 90;
  const base = 116;
  const left = x - 79;
  const top = base - 92;
  ctx.fillStyle = '#263c43';
  ctx.fillRect(left, top, 158, 92);
  ctx.fillStyle = '#efe0b4';
  ctx.beginPath();
  ctx.moveTo(left - 8, top);
  ctx.lineTo(x, top - 24);
  ctx.lineTo(left + 166, top);
  ctx.closePath();
  ctx.fill();
  for (let row = 0; row < 3; row += 1) {
    ctx.fillStyle = cup.palette[row % cup.palette.length];
    ctx.fillRect(left + 7, top + 19 + row * 19, 144, 12);
    for (let seat = 0; seat < 8; seat += 1) {
      ctx.fillStyle = seat % 2 ? '#f8e7bd' : '#d87553';
      ctx.beginPath();
      ctx.arc(left + 14 + seat * 17, top + 14 + row * 19, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#263c43';
  ctx.fillRect(left, base - 9, 158, 9);
  grandstandSprites.set(cup, canvas);
  return canvas;
}

function drawSponsorFlags(ctx, track, projection, cup) {
  for (const [index, meter] of [1080, 755, 315].entries()) {
    const distance = courseDistance(meter, projection);
    if (distance > 260) continue;
    const side = index % 2 ? 1 : -1;
    const point = roadsidePoint(projection, distance, side);
    const scale = Math.max(.5, point.perspective);
    const x = point.x;
    const y = point.y;
    const width = 194 * scale;
    const height = 36 * scale;
    if (x < -width || x > 1280 + width) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, .72 + scale * .3);
    ctx.fillStyle = '#273d45';
    ctx.fillRect(x, y - height, 3 * scale, height + 17 * scale);
    roundRect(ctx, x - width / 2, y - height, width, height, 4 * scale, cup.palette[index % cup.palette.length], '#fff0c8', 2 * scale);
    text(ctx, index === 0 ? cup.name : track.name, x, y - height / 2, Math.max(14, 18 * scale), '#24323c', 900, 'center');
    ctx.restore();
  }
}
