export function drawSunsetHarbour(ctx) {
  ctx.save();
  ctx.fillStyle = '#547d7b';
  ctx.beginPath();
  ctx.moveTo(0, 365);
  ctx.lineTo(0, 342);
  ctx.lineTo(60, 333);
  ctx.lineTo(112, 349);
  ctx.lineTo(152, 337);
  ctx.lineTo(228, 365);
  ctx.lineTo(327, 345);
  ctx.lineTo(411, 364);
  ctx.lineTo(492, 339);
  ctx.lineTo(595, 365);
  ctx.lineTo(713, 346);
  ctx.lineTo(810, 363);
  ctx.lineTo(910, 343);
  ctx.lineTo(1002, 367);
  ctx.lineTo(1120, 345);
  ctx.lineTo(1280, 364);
  ctx.lineTo(1280, 411);
  ctx.lineTo(0, 411);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#98bb9d';
  ctx.globalAlpha = .86;
  ctx.fillRect(0, 365, 1280, 16);
  ctx.fillStyle = '#e9cc81';
  ctx.globalAlpha = .72;
  ctx.fillRect(0, 380, 1280, 7);
  ctx.globalAlpha = 1;
  for (let index = 0; index < 16; index += 1) {
    const x = 44 + index * 81;
    const height = 11 + (index * 13) % 19;
    ctx.fillStyle = index % 3 ? '#2d554b' : '#6c7655';
    ctx.beginPath();
    ctx.moveTo(x, 365);
    ctx.lineTo(x - 11, 365 - height);
    ctx.lineTo(x + 11, 365 - height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

const palmSprites = new Map();

export function drawCoastalPalm(ctx, x, y, scale, lean = 1) {
  const size = Math.max(.25, Math.min(1.6, scale));
  const sprite = coastalPalmSprite(Math.sign(lean) || 1);
  ctx.save();
  ctx.globalAlpha = Math.min(1, .6 + size * .35);
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.drawImage(sprite, -60, -150, 120, 160);
  ctx.restore();
}

function coastalPalmSprite(lean) {
  const cached = palmSprites.get(lean);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.translate(60, 150);
  ctx.strokeStyle = '#744f3d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-lean * 9, -47, lean * 7, -103);
  ctx.stroke();
  ctx.translate(lean * 7, -103);
  for (let frond = 0; frond < 7; frond += 1) {
    const angle = Math.PI * .18 + frond * Math.PI * 2 / 7;
    const endX = Math.cos(angle) * 34;
    const endY = Math.sin(angle) * 19 + 5;
    ctx.strokeStyle = frond % 2 ? '#41734f' : '#5c9659';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(endX * .55, endY - 10, endX, endY);
    ctx.stroke();
    for (let leaf = 1; leaf <= 4; leaf += 1) {
      const at = leaf / 5;
      const lx = endX * at;
      const ly = endY * at;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - Math.sin(angle) * 7, ly + Math.cos(angle) * 10);
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.sin(angle) * 7, ly - Math.cos(angle) * 10);
      ctx.stroke();
    }
  }
  palmSprites.set(lean, canvas);
  return canvas;
}

export function drawCitrusCoast(ctx, colors) {
  ctx.fillStyle = colors.land;
  ctx.fillRect(0, 118, 980, 545);
  ctx.save();
  ctx.globalAlpha = .2;
  ctx.strokeStyle = '#518f55';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 176 + row * 106;
    ctx.beginPath();
    for (let x = -25; x <= 1000; x += 42) {
      const wave = Math.sin(x * .012 + row) * 9;
      if (x < 0) ctx.moveTo(x, y + wave); else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = .82;
  for (let index = 0; index < 16; index += 1) {
    const x = 36 + (index * 173) % 920;
    const y = 144 + (index * 109) % 492;
    ctx.fillStyle = index % 2 ? '#f6be45' : '#f0e28d';
    ctx.beginPath(); ctx.arc(x, y, 5 + index % 3 * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a9a5b';
    ctx.beginPath(); ctx.arc(x + 6, y - 5, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
