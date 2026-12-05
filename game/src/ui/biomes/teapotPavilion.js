import { pointAt } from '../../tracks/geometry.js';
import { drawParasol } from './circuitGardens.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function channel(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function potHandle(ctx) {
  ctx.beginPath();
  ctx.moveTo(-40, -62);
  ctx.bezierCurveTo(-99, -103, -105, -27, -49, -29);
  channel(ctx, '#8c533d', 14);
  channel(ctx, '#ebac79', 10);
  channel(ctx, '#fff0c7', 6);
}

function potSpout(ctx) {
  ctx.beginPath();
  ctx.moveTo(39, -56);
  ctx.bezierCurveTo(58, -52, 60, -69, 82, -83);
  ctx.lineTo(97, -77);
  ctx.bezierCurveTo(79, -68, 81, -29, 46, -23);
  ctx.closePath();
  ctx.fillStyle = '#e8a776';
  ctx.fill();
  channel(ctx, '#8c533d', 1.8);
  ctx.beginPath();
  ctx.moveTo(48, -48);
  ctx.quadraticCurveTo(67, -44, 84, -77);
  channel(ctx, '#ffedc6', 7);
  ellipse(ctx, 88, -79, 10, 3, '#a35f45');
}

export function teaDome(ctx) {
  potHandle(ctx);
  potSpout(ctx);
  const glaze = ctx.createLinearGradient(-55, -76, 48, -17);
  glaze.addColorStop(0, '#fffae8');
  glaze.addColorStop(.42, '#ffebbd');
  glaze.addColorStop(.75, '#e1a47a');
  glaze.addColorStop(1, '#b77560');
  ctx.beginPath();
  ctx.moveTo(-41, -68);
  ctx.bezierCurveTo(-77, -17, -38, -5, 0, -5);
  ctx.bezierCurveTo(51, -5, 76, -34, 40, -70);
  ctx.closePath();
  ctx.fillStyle = glaze;
  ctx.fill();
  channel(ctx, '#a26949', 2);
  ctx.beginPath();
  ctx.moveTo(-53, -38);
  ctx.bezierCurveTo(-26, -25, 31, -23, 55, -40);
  channel(ctx, '#dd5c45', 9);
  ctx.beginPath();
  ctx.moveTo(-50, -30);
  ctx.bezierCurveTo(-19, -16, 33, -19, 52, -32);
  channel(ctx, '#fff1ce', 3);
  for (let petal = 0; petal < 5; petal += 1) {
    const a = petal * Math.PI * .4;
    ellipse(ctx, -24 + Math.cos(a) * 5, -48 + Math.sin(a) * 4, 3.5, 3.2, '#3b9690');
  }
  ellipse(ctx, -24, -48, 2.7, 2.5, '#f3ad48');
  ellipse(ctx, 0, -67, 44, 12, '#9e583f');
  ellipse(ctx, -1, -71, 45, 11, '#dd6a4b');
  ellipse(ctx, -2, -75, 34, 9, '#ee9267');
  ellipse(ctx, -2, -78, 10, 5, '#8c5139');
  ellipse(ctx, -2, -82, 8, 7, '#e1a742');
  ellipse(ctx, -4, -85, 4.5, 2.5, '#ffe3a0');
}

export function drawTeapotPavilion(ctx, geometry) {
  const p = pointAt(geometry, .024667, -231);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.08, 1.08);
  ellipse(ctx, -2, 22, 105, 49, '#a8ba7b');
  ellipse(ctx, -3, 19, 100, 46, '#c79166');
  ellipse(ctx, -4, 15, 101, 46, '#f4d59b');
  ellipse(ctx, 6, 13, 72, 32, '#a78c6390');
  ctx.fillStyle = '#b47453';
  ctx.beginPath();
  ctx.roundRect(-46, -22, 91, 49, 8);
  ctx.fill();
  ctx.fillStyle = '#f1c58f';
  ctx.fillRect(-45, -21, 69, 46);
  for (let bay = 0; bay < 5; bay += 1) {
    const x = -41 + bay * 17;
    ctx.fillStyle = bay === 1 ? '#33878a' : '#385856';
    ctx.fillRect(x, -3, 12, 19);
    ctx.fillStyle = '#9fd2bd';
    ctx.fillRect(x + 2, -2, 8, 4);
  }
  ctx.fillStyle = '#8d6448';
  ctx.fillRect(-49, 16, 96, 5);
  ctx.fillStyle = '#fff1ca';
  ctx.fillRect(-52, -11, 103, 11);
  for (let bay = 0; bay < 6; bay += 1) {
    ctx.fillStyle = '#d85b43';
    ctx.fillRect(-52 + bay * 18, -11, 9, 11);
  }
  teaDome(ctx);
  drawParasol(ctx, -64, 19, 16, '#df654d');
  drawParasol(ctx, 66, 11, 14, '#378a88');
  ctx.restore();
}
