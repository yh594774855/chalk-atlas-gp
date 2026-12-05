import { pointAt } from '../tracks/geometry.js';
import { CUPS } from '../data/cups.js';
import { roundRect, text } from './primitives.js';
import { projectionAtDistance } from './chaseCamera.js';

export function drawRoad(ctx, geometry, track, boards = true) {
  const cup = CUPS.find((item) => item.id === track.cup) ?? CUPS[0];
  const colors = cup.colors;
  const samples = geometry.samples;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(samples[0].x, samples[0].y);
  for (let index = 1; index < samples.length; index += 1) ctx.lineTo(samples[index].x, samples[index].y);
  ctx.closePath();
  ctx.strokeStyle = colors.edge; ctx.lineWidth = 98; ctx.stroke();
  ctx.strokeStyle = colors.stripe; ctx.lineWidth = 89; ctx.stroke();
  ctx.strokeStyle = colors.curb; ctx.lineWidth = 82; ctx.setLineDash([31, 30]); ctx.stroke();
  ctx.strokeStyle = colors.stripe; ctx.lineWidth = 82; ctx.lineDashOffset = 31; ctx.stroke();
  ctx.setLineDash([]); ctx.lineDashOffset = 0;
  ctx.strokeStyle = colors.road; ctx.lineWidth = 69; ctx.stroke();
  drawPaintLine(ctx, samples, -17, colors.paint);
  drawPaintLine(ctx, samples, 17, colors.paint);
  ctx.globalAlpha = .35;
  ctx.strokeStyle = colors.paint; ctx.lineWidth = 3; ctx.setLineDash([15, 18]); ctx.stroke();
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  ctx.restore();
  drawStartLine(ctx, geometry, 0);
  if (boards) drawBrakeBoards(ctx, geometry, track);
}

function drawPaintLine(ctx, samples, lateral, color) {
  ctx.beginPath();
  for (let index = 0; index < samples.length; index += 1) {
    const point = samples[index];
    const x = point.x - Math.sin(point.angle) * lateral;
    const y = point.y + Math.cos(point.angle) * lateral;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.setLineDash([12, 15]);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawStartLine(ctx, geometry, fraction) {
  const point = pointAt(geometry, fraction);
  ctx.save();
  ctx.translate(point.x, point.y); ctx.rotate(point.angle + Math.PI / 2);
  const cell = 12;
  for (let row = 0; row < 6; row += 1) for (let column = 0; column < 6; column += 1) {
    ctx.fillStyle = (row + column) % 2 === 0 ? '#fffdf3' : '#17364a';
    ctx.fillRect(-36 + column * cell, -4 + row * cell, cell, cell);
  }
  ctx.restore();
  ctx.save();
  ctx.translate(point.x, point.y); ctx.rotate(point.angle);
  ctx.fillStyle = '#e64d45'; ctx.fillRect(-5, -15, 10, 31);
  ctx.fillStyle = '#f6be45'; ctx.fillRect(-5, -49, 10, 35);
  ctx.restore();
}

function drawBrakeBoards(ctx, geometry, track) {
  for (const corner of track.corners) {
    for (const marker of [{ offset: -.055, value: '150' }, { offset: -.034, value: '100' }, { offset: -.014, value: '50' }]) {
      const at = (corner.board + marker.offset + 1) % 1;
      const point = pointAt(geometry, at, 64);
      ctx.save(); ctx.translate(point.x, point.y); ctx.rotate(point.angle);
      roundRect(ctx, -26, -13, 52, 27, 5, '#fff8df', '#17364a', 2);
      text(ctx, marker.value, 0, 1, 18, '#17364a', 800, 'center');
      ctx.restore();
    }
  }
}

export function drawMiniTrack(ctx, geometry, race, box) {
  const { x, y, width, height } = box;
  ctx.save();
  const pad = 8;
  const bounds = geometry.bounds;
  const scale = Math.min((width - 2 * pad) / (bounds.maxX - bounds.minX), (height - 2 * pad) / (bounds.maxY - bounds.minY));
  const offsetX = x + (width - (bounds.maxX - bounds.minX) * scale) / 2 - bounds.minX * scale;
  const offsetY = y + (height - (bounds.maxY - bounds.minY) * scale) / 2 - bounds.minY * scale;
  ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ecdfbd';
  ctx.beginPath();
  geometry.miniSamples.forEach((point, index) => {
    const px = offsetX + point.x * scale; const py = offsetY + point.y * scale;
    if (index === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = '#20323e'; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
  for (const driver of [...race.rivals, race.player]) {
    const point = pointAt(geometry, (driver.progress % race.trackMeters) / race.trackMeters);
    ctx.fillStyle = driver.isPlayer ? '#ee5940' : '#ffd05a';
    ctx.strokeStyle = '#273c42';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(offsetX + point.x * scale, offsetY + point.y * scale, driver.isPlayer ? 4.9 : 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  drawMiniHazard(ctx, race.track, geometry, offsetX, offsetY, scale);
  const finish = pointAt(geometry, 0);
  drawMiniFinish(ctx, offsetX + finish.x * scale, offsetY + finish.y * scale);
  ctx.restore();
}

function drawMiniHazard(ctx, track, geometry, offsetX, offsetY, scale) {
  if (!track.hazard) return;
  const point = pointAt(geometry, track.hazard.at, track.hazard.lane * 2.25);
  const x = offsetX + point.x * scale;
  const y = offsetY + point.y * scale;
  ctx.fillStyle = '#cf563c';
  ctx.strokeStyle = '#fff5d5';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 7);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x - 6, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  text(ctx, '!', x, y + .5, 8, '#fff5d5', 900, 'center');
}

function drawMiniFinish(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#233a43';
  ctx.fillRect(-2, -18, 2.6, 20);
  const cell = 4;
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      ctx.fillStyle = (row + column) % 2 ? '#fffdf1' : '#17364a';
      ctx.fillRect(column * cell, -18 + row * cell, cell, cell);
    }
  }
  ctx.restore();
}

export function drawChaseFurniture(ctx, race, projection) {
  drawProjectedBrakeBoards(ctx, race, projection);
  drawProjectedFinishGate(ctx, race, projection);
}

function drawProjectedBrakeBoards(ctx, race, projection) {
  const fraction = (projection.progress / race.trackMeters) % 1;
  for (const corner of race.track.corners) {
    for (const board of [150, 100, 50]) {
      const boardFraction = (corner.at - board / race.trackMeters + 1) % 1;
      const distance = (boardFraction - fraction + 1) % 1 * race.trackMeters;
      if (distance > projection.lookAhead) continue;
      const point = projectionAtDistance(projection, distance);
      drawBrakeBoard(ctx, point, board, corner.speed);
    }
  }
}

function drawBrakeBoard(ctx, point, distance, targetSpeed) {
  const scale = point.perspective;
  const x = point.center - point.halfWidth * 1.07;
  const width = 36 * scale + 12;
  const height = 20 * scale + 8;
  ctx.save();
  ctx.globalAlpha = Math.min(1, .52 + scale * .6);
  ctx.fillStyle = '#283e41';
  ctx.fillRect(x - 2 * scale, point.y - height, 3 * scale, height + 8 * scale);
  ctx.fillRect(x + width - scale, point.y - height, 3 * scale, height + 8 * scale);
  roundRect(ctx, x - width / 2, point.y - height * 2, width, height, 3 * scale + 1, '#fff4d4', '#213b42', Math.max(1, 2 * scale));
  text(ctx, String(distance), x, point.y - height * 1.5, Math.max(14, 21 * scale), '#213b42', 900, 'center');
  if (scale > .75) text(ctx, `${targetSpeed} km/h`, x, point.y - height * 2.9, 14, '#f9ebcd', 900, 'center');
  ctx.restore();
}

function drawProjectedFinishGate(ctx, race, projection) {
  const nextLine = (Math.floor(projection.progress / race.trackMeters) + 1) * race.trackMeters;
  const distance = nextLine - projection.progress;
  if (distance > projection.lookAhead) return;
  const point = projectionAtDistance(projection, distance);
  drawProjectedTimingStripe(ctx, point);
  drawProjectedGantry(ctx, point);
}

function drawProjectedTimingStripe(ctx, point) {
  const tiles = 18;
  const half = point.halfWidth * .88;
  const tileWidth = half * 2 / tiles;
  const height = Math.max(4, 16 * point.perspective);
  ctx.save();
  for (let index = 0; index < tiles; index += 1) {
    ctx.fillStyle = index % 2 ? '#fff7df' : '#263b42';
    ctx.fillRect(point.center - half + index * tileWidth, point.y - height / 2, tileWidth + .4, height);
  }
  ctx.restore();
}

function drawProjectedGantry(ctx, point) {
  const scale = point.perspective;
  const left = point.center - point.halfWidth * .95;
  const right = point.center + point.halfWidth * .95;
  const base = point.y - 16 * scale;
  const top = base - 152 * scale - 22;
  const beamHeight = Math.max(30, 52 * scale);
  ctx.save();
  ctx.globalAlpha = Math.min(1, .66 + scale * .45);
  ctx.fillStyle = '#213c45';
  ctx.fillRect(left, top, right - left, beamHeight);
  ctx.fillRect(left + 6 * scale, top + beamHeight - 2, 11 * scale + 2, base - top - beamHeight + 2);
  ctx.fillRect(right - 17 * scale, top + beamHeight - 2, 11 * scale + 2, base - top - beamHeight + 2);
  drawGantryChecks(ctx, left, right, top, scale);
  text(ctx, 'START / FINISH', point.center, top + beamHeight * .68, Math.max(19, 31 * scale), '#fff1c5', 900, 'center');
  ctx.restore();
}

function drawGantryChecks(ctx, left, right, top, scale) {
  const tile = Math.max(3, 7 * scale);
  for (let index = 0; left + index * tile < right; index += 1) {
    ctx.fillStyle = index % 2 ? '#fff7df' : '#df6149';
    ctx.fillRect(left + index * tile, top, tile, 4 * scale + 2);
  }
}
