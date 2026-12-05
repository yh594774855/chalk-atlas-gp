import { pointAt } from '../../tracks/geometry.js';

function oval(ctx, x, y, rx, ry, color, tilt = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCitrusTree(ctx, x, y, scale, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  oval(ctx, 12, 11, 23, 12, '#3c604a42', .18);
  ctx.fillStyle = '#826846';
  ctx.fillRect(-2, -9, 5, 19);
  oval(ctx, 0, -8, 20, 17, '#427a55');
  oval(ctx, -7, -15, 14, 12, '#67975e');
  oval(ctx, 7, -14, 13, 12, '#76a462');
  oval(ctx, -2, -21, 12, 7, '#91ba6a');
  for (let fruit = 0; fruit < 5; fruit += 1) {
    const a = fruit * 2.4 + phase;
    const fx = Math.cos(a) * (7 + fruit);
    const fy = -11 + Math.sin(a) * 9;
    oval(ctx, fx, fy + .8, 2.7, 2.9, '#b9652d');
    oval(ctx, fx - .5, fy, 2.2, 2.3, '#ffc657');
  }
  ctx.restore();
}

export function drawCoastalPalm(ctx, x, y, scale, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  oval(ctx, 17, 14, 24, 9, '#42665244', .44);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#916b45';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(-1, -8, -7, -19);
  ctx.stroke();
  ctx.translate(-7, -19);
  for (let leaf = 0; leaf < 8; leaf += 1) {
    ctx.save();
    ctx.rotate(phase + leaf * .8);
    ctx.scale(1, .82);
    ctx.fillStyle = ['#387c66', '#498d64', '#69a163', '#85b06b'][leaf % 4];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -11, 26, -7);
    ctx.lineTo(35, -1);
    ctx.lineTo(23, -3);
    ctx.lineTo(25, 0);
    ctx.lineTo(14, -2);
    ctx.lineTo(18, 1);
    ctx.lineTo(7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawParasol(ctx, x, y, radius, color) {
  oval(ctx, x + radius * .55, y + radius * .5, radius, radius * .6, '#5d684946');
  ctx.fillStyle = '#856c4d';
  ctx.fillRect(x - 1, y, 3, radius * .8);
  for (let panel = 0; panel < 8; panel += 1) {
    const a = panel * Math.PI / 4;
    ctx.fillStyle = panel % 2 ? '#fff0c6' : color;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius * .8);
    ctx.lineTo(x + Math.cos(a + Math.PI / 4) * radius, y + Math.sin(a + Math.PI / 4) * radius * .8);
    ctx.fill();
  }
  oval(ctx, x, y - 4, 1.8, 1.6, '#fff7d5');
}

export function plantTrackside(ctx, track, geometry, rng) {
  const coastal = track.cup === 'sunwash';
  for (let slot = 0; slot < 185; slot += 1) {
    const side = slot % 2 === 0 ? 1 : -1;
    const distance = 119 + rng() * (coastal ? 46 : 98);
    const spot = pointAt(geometry, slot / 185, side * distance);
    if (geometry.miniSamples.some(p => Math.hypot(p.x - spot.x, p.y - spot.y) < 108)) continue;
    const size = .65 + rng() * .6;
    if (coastal && slot % 8 < 3) drawCoastalPalm(ctx, spot.x, spot.y, size, rng() * 6);
    else if (slot % 7 === 2) drawParasol(ctx, spot.x, spot.y, 12 * size, slot % 2 ? '#e6654f' : '#4d99a6');
    else drawCitrusTree(ctx, spot.x, spot.y, size, rng() * 3);
  }
}
