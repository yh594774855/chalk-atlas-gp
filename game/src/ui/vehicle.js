import { roundRect, text } from './primitives.js';
import { paintCoachwork } from './coachwork.js';

const sprites = new WeakMap();

function carSprite(car) {
  if (sprites.has(car)) return sprites.get(car);
  const sprite = document.createElement('canvas');
  sprite.width = 208;
  sprite.height = 128;
  const paint = sprite.getContext('2d');
  paint.translate(104, 64);
  paint.scale(2, 2);
  paintCoachwork(paint, car);
  sprites.set(car, sprite);
  return sprite;
}

export function drawCar(ctx, point, car, options = {}) {
  const scale = options.scale ?? 1;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle);
  ctx.scale(scale, scale * (options.widthScale ?? 1));
  if (options.boost || options.launch) drawFlowFlames(ctx);
  if (options.wheelspin) drawWheelspinCloud(ctx);
  if (options.ghost) ctx.globalAlpha = .54;
  ctx.drawImage(carSprite(car), -52, -32, 104, 64);
  if (options.integrity !== undefined && options.integrity < 97) drawChassisScuffs(ctx, options.integrity);
  ctx.restore();
  if (options.label) {
    const labelSize = options.traffic ? 18 : options.player ? 13 : 15;
    const width = options.player ? 44 : Math.max(60, options.label.length * (options.traffic ? 11 : 9) + 18);
    const height = options.player ? 18 : 23;
    const y = point.y - 36 * scale - height - (options.labelLift ?? 0);
    const color = options.player ? '#ffe8a0' : options.traffic ? '#fff0a8' : '#c6fff1';
    roundRect(ctx, point.x - width / 2, y, width, height, 3, '#233f46');
    ctx.fillStyle = '#233f46';
    ctx.beginPath();
    ctx.moveTo(point.x - 4, y + height);
    ctx.lineTo(point.x + 4, y + height);
    ctx.lineTo(point.x, y + height + 4);
    ctx.fill();
    text(ctx, options.label, point.x, y + height / 2, labelSize, color, 900, 'center');
  }
}

function drawWheelspinCloud(ctx) {
  ctx.save();
  ctx.fillStyle = '#e7e4d8';
  ctx.globalAlpha = .72;
  for (let puff = 0; puff < 4; puff += 1) {
    const x = -42 - puff * 13;
    const y = puff % 2 ? -20 : 20;
    ctx.beginPath();
    ctx.arc(x, y, 8 + puff * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawChassisScuffs(ctx, integrity) {
  const damage = Math.min(1, (97 - integrity) / 59);
  ctx.save();
  ctx.strokeStyle = '#f6d9ad';
  ctx.lineWidth = 2;
  ctx.globalAlpha = .3 + damage * .6;
  ctx.beginPath();
  ctx.moveTo(7, -12); ctx.lineTo(15, -8); ctx.lineTo(20, -11);
  ctx.moveTo(12, 13); ctx.lineTo(18, 9); ctx.lineTo(24, 12);
  if (damage > .45) { ctx.moveTo(29, -7); ctx.lineTo(35, -3); }
  ctx.stroke();
  ctx.restore();
}

function drawFlowFlames(ctx) {
  ctx.save();
  ctx.globalAlpha = .94;
  ctx.fillStyle = '#ee6546';
  ctx.beginPath();
  ctx.moveTo(-48, -14); ctx.lineTo(-78, -10); ctx.lineTo(-59, -3); ctx.closePath(); ctx.fill();
  ctx.moveTo(-48, 14); ctx.lineTo(-78, 10); ctx.lineTo(-59, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd267';
  ctx.beginPath();
  ctx.moveTo(-49, -11); ctx.lineTo(-68, -9); ctx.lineTo(-56, -5); ctx.closePath(); ctx.fill();
  ctx.moveTo(-49, 11); ctx.lineTo(-68, 9); ctx.lineTo(-56, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawTeapotEmblem(ctx, x, y) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#17364a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x + 23, y + 43, 19, -.95, .95); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 37, y + 28);
  ctx.quadraticCurveTo(x + 50, y + 18, x + 68, y + 24);
  ctx.quadraticCurveTo(x + 81, y + 31, x + 80, y + 50);
  ctx.quadraticCurveTo(x + 79, y + 68, x + 59, y + 70);
  ctx.lineTo(x + 39, y + 65);
  ctx.quadraticCurveTo(x + 28, y + 57, x + 37, y + 28);
  ctx.closePath(); ctx.fillStyle = '#f6be45'; ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 72, y + 31); ctx.lineTo(x + 91, y + 18); ctx.lineTo(x + 103, y + 21); ctx.lineTo(x + 85, y + 40);
  ctx.closePath(); ctx.fillStyle = '#e65343'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + 43, y + 18, 34, 7, 3); ctx.fillStyle = '#fff0b8'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 60, y + 12, 6, 0, Math.PI * 2); ctx.fillStyle = '#e65343'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawGantry(ctx, x, y, width, lit = 5) {
  ctx.save();
  ctx.fillStyle = '#224b61'; ctx.fillRect(x, y, width, 23);
  ctx.fillStyle = '#17364a'; ctx.fillRect(x + 15, y + 21, 18, 64); ctx.fillRect(x + width - 33, y + 21, 18, 64);
  text(ctx, 'CHALK ATLAS · START', x + width / 2, y + 12, 16, '#fff5d5', 800, 'center');
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath(); ctx.arc(x + width / 2 - 90 + index * 45, y + 58, 14, 0, Math.PI * 2);
    ctx.fillStyle = index < lit ? '#f3443d' : '#6a3336'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff4bf'; ctx.stroke();
  }
  ctx.restore();
}
