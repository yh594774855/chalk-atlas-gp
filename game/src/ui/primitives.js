import { COLORS, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawCupScenery } from './biomes/index.js';

export function roundRect(ctx, x, y, width, height, radius, fill, stroke = null, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function text(ctx, value, x, y, size = 20, color = COLORS.ink, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawPaper(ctx, shade = '#f4e8bd') {
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.save();
  ctx.globalAlpha = .18;
  ctx.strokeStyle = '#c5af6c';
  ctx.lineWidth = 1;
  for (let y = 30; y < VIEW_HEIGHT; y += 48) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 35) {
      const wave = Math.sin(x * .011 + y * .021) * 5 + Math.cos(x * .018 - y * .008) * 3;
      if (x === 0) ctx.moveTo(x, y + wave); else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLandscape(ctx, track) {
  drawCupScenery(ctx, track);
}
