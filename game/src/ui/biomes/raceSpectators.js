import { pointAt } from '../../tracks/geometry.js';

const SHIRTS = ['#e87553', '#f3b646', '#e8e5c9', '#498da0', '#7c7493'];

function placeSpectator(ctx, x, y, shirt, skin) {
  ctx.fillStyle = '#405b554a';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 2, 3.5, 1.6, .25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shirt;
  ctx.fillRect(x - 2.6, y - 4.8, 5.2, 5);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y - 6, 2, 0, Math.PI * 2);
  ctx.fill();
}

export function buildSpectatorStand(ctx, geometry, fraction, side, rng) {
  const point = pointAt(geometry, fraction, side * 139);
  if (geometry.miniSamples.some(p => Math.hypot(p.x - point.x, p.y - point.y) < 114)) return;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle + (side < 0 ? Math.PI : 0));
  ctx.fillStyle = '#52685866';
  ctx.fillRect(-49, -12, 111, 38);
  ctx.fillStyle = '#496169';
  ctx.fillRect(-57, -21, 112, 39);
  for (let row = 0; row < 3; row += 1) {
    const y = row * 10 - 14;
    ctx.fillStyle = row % 2 ? '#e7d1a2' : '#c6b389';
    ctx.fillRect(-53, y, 104, 7);
    for (let seat = 0; seat < 11; seat += 1) {
      if (rng() < .22) continue;
      placeSpectator(ctx, -47 + seat * 9 + rng() * 2, y + 3, SHIRTS[Math.floor(rng() * 5)], rng() < .5 ? '#b8805d' : '#edc195');
    }
  }
  for (const x of [-53, 48]) {
    ctx.fillStyle = '#e7d6b2';
    ctx.fillRect(x, -39, 2, 22);
    ctx.fillStyle = '#ee674b';
    ctx.beginPath();
    ctx.moveTo(x + 1, -39);
    ctx.lineTo(x + 17, -36);
    ctx.lineTo(x + 2, -31);
    ctx.fill();
  }
  ctx.restore();
}
