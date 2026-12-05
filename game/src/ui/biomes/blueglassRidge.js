export function drawBlueglassRidge(ctx, colors) {
  ctx.fillStyle = colors.land;
  ctx.fillRect(0, 118, 980, 545);
  ctx.save();
  ctx.globalAlpha = .32;
  ctx.strokeStyle = '#3d8595';
  ctx.lineWidth = 2;
  for (let pool = 0; pool < 10; pool += 1) {
    const x = 67 + (pool * 137) % 885;
    const y = 155 + (pool * 89) % 484;
    ctx.beginPath(); ctx.ellipse(x, y, 29 + pool % 4 * 8, 12 + pool % 3 * 4, -.18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, 17 + pool % 3 * 4, 6 + pool % 2 * 3, -.18, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = .68;
  for (let rock = 0; rock < 14; rock += 1) {
    const x = 28 + (rock * 211) % 940;
    const y = 145 + (rock * 103) % 500;
    ctx.fillStyle = rock % 2 ? '#5b8d94' : '#6c9fa2';
    ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.lineTo(x - 8, y - 7); ctx.lineTo(x + 2, y - 14); ctx.lineTo(x + 14, y - 2); ctx.lineTo(x + 11, y + 10); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
