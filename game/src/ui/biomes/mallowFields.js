export function drawMallowFields(ctx, colors) {
  ctx.fillStyle = colors.land;
  ctx.fillRect(0, 118, 980, 545);
  ctx.save();
  ctx.globalAlpha = .24;
  ctx.strokeStyle = '#758d63';
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row += 1) {
    const y = 145 + row * 70;
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= 1000; x += 38) {
      const sway = Math.sin(x * .014 + row * 1.8) * 12;
      ctx.lineTo(x, y + sway);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = .88;
  const petals = ['#d681aa', '#718ece', '#f4d56e', '#f1a274'];
  for (let flower = 0; flower < 34; flower += 1) {
    const x = 24 + (flower * 167) % 936;
    const y = 135 + (flower * 113) % 514;
    ctx.fillStyle = petals[flower % petals.length];
    for (let petal = 0; petal < 4; petal += 1) {
      const angle = petal * Math.PI / 2;
      ctx.beginPath(); ctx.arc(x + Math.cos(angle) * 4, y + Math.sin(angle) * 4, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff3bf'; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
