export function drawPaperbarkDowns(ctx, colors) {
  ctx.fillStyle = colors.land;
  ctx.fillRect(0, 118, 980, 545);
  ctx.save();
  ctx.globalAlpha = .22;
  ctx.strokeStyle = '#87664f';
  ctx.lineWidth = 3;
  for (let ridge = 0; ridge < 7; ridge += 1) {
    const y = 152 + ridge * 81;
    ctx.beginPath();
    ctx.moveTo(-20, y + 20);
    ctx.bezierCurveTo(220, y - 26, 570, y + 43, 1000, y - 12);
    ctx.stroke();
  }
  ctx.globalAlpha = .8;
  for (let index = 0; index < 15; index += 1) {
    const x = 29 + (index * 191) % 927;
    const y = 154 + (index * 127) % 480;
    ctx.fillStyle = index % 3 ? '#966e4d' : '#b77e4d';
    ctx.fillRect(x - 3, y - 11, 6, 22);
    ctx.beginPath(); ctx.ellipse(x, y - 17, 13, 8, -.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
