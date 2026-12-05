import { traceCircuit } from '../../tracks/asphalt.js';
import { pointAt } from '../../tracks/geometry.js';

export const WORLD_EDGE = { x: -640, y: -400, width: 4100, height: 2850 };

const WATER = ['#138f97', '#22a5aa', '#3ab6b1', '#72d1bd', '#a0dfca'];

function paintTide(ctx, shape, width, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.fill(shape);
  ctx.stroke(shape);
}

export function buildIslandShore(ctx, geometry, rng) {
  const edge = WORLD_EDGE;
  ctx.fillStyle = WATER[0];
  ctx.fillRect(edge.x, edge.y, edge.width, edge.height);
  const shape = traceCircuit(geometry);
  ctx.save();
  ctx.lineJoin = 'round';
  paintTide(ctx, shape, 820, WATER[1]);
  paintTide(ctx, shape, 610, WATER[2]);
  paintTide(ctx, shape, 470, WATER[3]);
  paintTide(ctx, shape, 414, WATER[4]);
  for (let row = 0; row < 100; row += 1) {
    for (let col = 0; col < 75; col += 1) {
      if (rng() < .54) continue;
      const x = edge.x + col * 59 + rng() * 30;
      const y = edge.y + row * 29 + rng() * 16;
      const length = 4 + rng() * 18;
      ctx.strokeStyle = rng() < .24 ? '#f5fff3a8' : '#bbf2dd66';
      ctx.lineWidth = 1 + rng();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + length * .5, y + 2.5, x + length, y - 1);
      ctx.stroke();
    }
  }
  paintTide(ctx, shape, 387, '#fff5ce');
  paintTide(ctx, shape, 371, '#e9c07e');
  paintTide(ctx, shape, 346, '#f9d99c');
  paintTide(ctx, shape, 277, '#dfa665');
  paintTide(ctx, shape, 254, '#b2be73');
  paintTide(ctx, shape, 239, '#bcd486');
  ctx.restore();
  return shape;
}

export function drawSailingDinghy(ctx, x, y, angle, scale, sail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#137e8d70';
  ctx.beginPath();
  ctx.ellipse(5, 6, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef9e4';
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.quadraticCurveTo(3, -15, -24, -7);
  ctx.lineTo(-25, 6);
  ctx.quadraticCurveTo(0, 16, 30, 0);
  ctx.fill();
  ctx.strokeStyle = '#33626a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#be824e';
  ctx.beginPath();
  ctx.ellipse(-3, 0, 16, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(6, -19);
  ctx.lineTo(-20, 3);
  ctx.quadraticCurveTo(-3, 7, 6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6d4';
  ctx.beginPath();
  ctx.moveTo(7, -19);
  ctx.lineTo(11, 2);
  ctx.lineTo(25, -1);
  ctx.fill();
  ctx.restore();
}

export function moorRegattaBoats(ctx, geometry, island, rng) {
  const sails = ['#f05b43', '#fff6c7', '#e8b542', '#2e6579'];
  const placements = [];
  ctx.lineWidth = 490;
  for (let attempt = 0; attempt < 85; attempt += 1) {
    const f = attempt / 85;
    const side = attempt % 2 ? 1 : -1;
    const p = pointAt(geometry, f, side * (250 + rng() * 280));
    if (ctx.isPointInPath(island, p.x + 640, p.y + 400) ||
        ctx.isPointInStroke(island, p.x + 640, p.y + 400)) continue;
    if (placements.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 105)) continue;
    placements.push(p);
    drawSailingDinghy(ctx, p.x, p.y, p.angle + .3, .68 + rng() * .54, sails[attempt % sails.length]);
  }
}
