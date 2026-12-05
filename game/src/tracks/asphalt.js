import { pointAt } from './geometry.js';

export function traceCircuit(geometry, lateral = 0) {
  const path = new Path2D();
  geometry.samples.forEach((point, index) => {
    const x = point.x - Math.sin(point.angle) * lateral;
    const y = point.y + Math.cos(point.angle) * lateral;
    if (index === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  });
  path.closePath();
  return path;
}

function stripe(ctx, path, width, color, dash = []) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.setLineDash(dash);
  ctx.stroke(path);
}

export function paintRaceSurface(ctx, track, geometry, rng) {
  const ribbon = traceCircuit(geometry);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  stripe(ctx, ribbon, 190, '#625d50');
  stripe(ctx, ribbon, 186, '#f5db99');
  stripe(ctx, ribbon, 173, '#fcf0cc');
  stripe(ctx, ribbon, 173, '#ed6449', [20, 20]);
  stripe(ctx, ribbon, 154, '#36494d');
  stripe(ctx, ribbon, 150, track.cup === 'bluehour' ? '#536877' : '#657076');
  stripe(ctx, ribbon, 145, track.cup === 'bluehour' ? '#53616c' : '#61696c');
  stripe(ctx, ribbon, 138, track.cup === 'bluehour' ? '#576570' : '#636b6e');
  for (const offset of [-71, 71]) {
    stripe(ctx, traceCircuit(geometry, offset), 2.3, '#ffeac8');
  }
  for (let i = 0; i < 6100; i += 1) {
    const p = pointAt(geometry, rng(), (rng() - .5) * 137);
    ctx.fillStyle = i % 4 === 0 ? '#ffffff1e' : '#27353826';
    ctx.fillRect(p.x, p.y, 1 + rng() * 1.8, .8 + rng());
  }
  for (const corner of track.corners) {
    const lane = corner.apexLane || 0;
    for (let run = 0; run < 7; run += 1) {
      const entry = corner.at - .045 - rng() * .014;
      const runLength = .054 + rng() * .021;
      const offset = (rng() - .5) * 20;
      for (const wheel of [-11, 11]) {
        const line = new Path2D();
        for (let n = 0; n <= 32; n += 1) {
          const t = n / 32;
          const p = pointAt(geometry, entry + t * runLength, lane * 1.6 * Math.sin(t * Math.PI) + offset + wheel);
          if (!n) line.moveTo(p.x, p.y);
          else line.lineTo(p.x, p.y);
        }
        stripe(ctx, line, 2 + rng() * 1.9, '#25323332');
      }
    }
  }
  ctx.restore();
}

export function paintTimingLine(ctx, geometry) {
  const p = pointAt(geometry, 0);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const tile = 9.5;
  ctx.fillStyle = '#fff9df';
  ctx.fillRect(-12, -76, 24, 152);
  ctx.fillStyle = '#1a3039';
  for (let col = 0; col < 2; col += 1) {
    for (let row = col; row < 16; row += 2) {
      ctx.fillRect(-tile + tile * col, -76 + tile * row, tile, tile);
    }
  }
  ctx.strokeStyle = '#17364a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(120, -75); ctx.lineTo(120, -91); ctx.stroke();
  ctx.fillStyle = '#17364a';
  ctx.fillRect(46, -118, 148, 27);
  ctx.strokeStyle = '#fff4d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, -118, 148, 27);
  ctx.fillStyle = '#ffe39b';
  ctx.font = '900 17px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START / FINISH', 120, -104.5);
  ctx.restore();
}

export function paintProjectedRoad(ctx, colors, projection) {
  const segments = projection.segments;
  ctx.save();
  paintRibbon(ctx, segments, 10, colors.edge);
  paintRibbon(ctx, segments, 8, '#fff2dc');
  const kerbs = new Path2D();
  const dashes = new Path2D();
  for (let index = 1; index < segments.length; index += 1) {
    const near = segments[index - 1];
    const far = segments[index];
    appendMarking(kerbs, near, far, projection.progress, 24, 'kerb');
    appendMarking(dashes, near, far, projection.progress, 36, 'center');
  }
  ctx.fillStyle = '#dd563e';
  ctx.fill(kerbs);
  const far = segments.at(-1);
  const asphalt = ctx.createLinearGradient(0, far.y, 0, segments[0].y);
  asphalt.addColorStop(0, shadeRoad(colors.road, far.perspective));
  asphalt.addColorStop(1, colors.road);
  paintRibbon(ctx, segments, -9, asphalt);
  ctx.fillStyle = colors.stripe;
  ctx.globalAlpha = .76;
  ctx.fill(dashes);
  ctx.restore();
}

function edgeX(point, side, border) {
  return point.center + side * (point.halfWidth + border * point.perspective);
}

function paintRibbon(ctx, segments, border, color) {
  ctx.beginPath();
  ctx.moveTo(edgeX(segments[0], -1, border), segments[0].y);
  for (const point of segments) ctx.lineTo(edgeX(point, -1, border), point.y);
  for (let i = segments.length - 1; i >= 0; i -= 1) {
    const point = segments[i];
    ctx.lineTo(edgeX(point, 1, border), point.y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function appendMarking(path, near, far, progress, length, kind) {
  const start = progress + near.distance;
  const span = far.distance - near.distance;
  const block = Math.floor(start / length);
  const split = Math.min(1, ((block + 1) * length - start) / span);
  const from = block % 2 === 0 ? 0 : split;
  const to = block % 2 === 0 ? split : 1;
  if (from >= to) return;
  const left = kind === 'kerb' ? edgeX(near, -1, 8) : near.center - 2 * near.perspective;
  const right = kind === 'kerb' ? edgeX(near, 1, 8) : near.center + 2 * near.perspective;
  const farLeft = kind === 'kerb' ? edgeX(far, -1, 8) : far.center - 2 * far.perspective;
  const farRight = kind === 'kerb' ? edgeX(far, 1, 8) : far.center + 2 * far.perspective;
  const dy = far.y - near.y;
  path.moveTo(left + (farLeft - left) * from, near.y + dy * from);
  path.lineTo(right + (farRight - right) * from, near.y + dy * from);
  path.lineTo(right + (farRight - right) * to, near.y + dy * to);
  path.lineTo(left + (farLeft - left) * to, near.y + dy * to);
  path.closePath();
}

function shadeRoad(color, perspective) {
  const shade = color.slice(1).match(/../g).map((value) => parseInt(value, 16));
  const strength = .48 + perspective * .52;
  const horizon = [25, 39, 47];
  const rgb = shade.map((channel, index) => Math.round(horizon[index] + (channel - horizon[index]) * strength));
  return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
}
