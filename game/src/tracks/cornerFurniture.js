import { pointAt } from './geometry.js';

function signFace(ctx, x, y, w, h, value, color, background) {
  ctx.fillStyle = '#39484a55';
  ctx.fillRect(x + 3, y + 4, w, h);
  ctx.fillStyle = '#263b40';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = background;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.font = 'italic 900 14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x + w * .5, y + h * .5 + .5);
}

export function placeBrakeBoards(ctx, geometry, track, meters) {
  for (const corner of track.corners) {
    for (const distance of [150, 100, 50]) {
      const p = pointAt(geometry, corner.at - distance / meters, 99);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = '#866c50';
      ctx.fillRect(-13, -1, 3, 12);
      ctx.fillRect(10, -1, 3, 12);
      signFace(ctx, -18, -14, 36, 19, String(distance), '#253e45', '#fcf4d8');
      ctx.restore();
    }
    for (let post = 0; post < 4; post += 1) {
      const p = pointAt(geometry, corner.at + post * .0065, -90);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = '#233b40';
      ctx.fillRect(-9, -2, 18, 7);
      ctx.fillStyle = '#ffcc5c';
      ctx.beginPath();
      ctx.moveTo(-6, -1);
      ctx.lineTo(0, -1);
      ctx.lineTo(5, 1.5);
      ctx.lineTo(0, 4);
      ctx.lineTo(-6, 4);
      ctx.lineTo(-1, 1.5);
      ctx.fill();
      ctx.restore();
    }
  }
  if (track.hazard) placeHazardMarker(ctx, geometry, track.hazard);
}

function placeHazardMarker(ctx, geometry, hazard) {
  const point = pointAt(geometry, hazard.at, hazard.lane * 2.25);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle);
  drawHazardObject(ctx, hazard.kind);
  ctx.restore();
}

function drawHazardObject(ctx, kind) {
  ctx.fillStyle = '#31484a55';
  ctx.beginPath(); ctx.ellipse(0, 5, 23, 12, 0, 0, Math.PI * 2); ctx.fill();
  if (kind === 'crates') drawCrateSpill(ctx);
  else if (kind === 'shells') drawShellScatter(ctx);
  else if (kind === 'rope') drawMooringRope(ctx);
  else if (kind === 'branch') drawFallenBranch(ctx);
  else if (kind === 'seam') drawChalkSeam(ctx);
  else if (kind === 'cobble') drawLooseCobble(ctx);
  else if (kind === 'shale') drawShaleScatter(ctx);
  else if (kind === 'sand') drawCopperSand(ctx);
  else if (kind === 'wind') drawWindMarker(ctx);
  else if (kind === 'puddle') drawPetalPuddle(ctx);
  else if (kind === 'drips') drawDripline(ctx);
  else if (kind === 'string') drawKiteString(ctx);
}

function drawCrateSpill(ctx) {
  ctx.fillStyle = '#a85e3b'; ctx.fillRect(-23, -8, 15, 15); ctx.fillRect(9, -10, 14, 17);
  ctx.strokeStyle = '#f4c46d'; ctx.lineWidth = 2;
  ctx.strokeRect(-21, -6, 11, 11); ctx.strokeRect(11, -8, 10, 11);
  ctx.fillStyle = '#d98745';
  for (const [x, y] of [[-5, -9], [1, -5], [-2, 2], [5, 5]]) {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawShellScatter(ctx) {
  for (const [x, y, size] of [[-17, -4, 7], [-6, 6, 5], [5, -7, 7], [16, 3, 5]]) {
    ctx.fillStyle = '#f3e2bd'; ctx.beginPath(); ctx.arc(x, y, size, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d49373'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, size - 2, Math.PI, Math.PI * 2); ctx.stroke();
  }
}

function drawMooringRope(ctx) {
  ctx.strokeStyle = '#b18b4c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-23, 5); ctx.bezierCurveTo(-12, -14, 0, 13, 10, -5); ctx.bezierCurveTo(15, -15, 22, -9, 21, 1); ctx.stroke();
  ctx.strokeStyle = '#e5c578'; ctx.lineWidth = 1.5; ctx.stroke();
}

function drawFallenBranch(ctx) {
  ctx.strokeStyle = '#754f37'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-23, 8); ctx.lineTo(23, -7); ctx.stroke();
  ctx.lineWidth = 4;
  for (const [x, y, dx, dy] of [[-11, 4, -8, -8], [2, -1, 5, 9], [12, -4, 9, -8]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  }
  ctx.fillStyle = '#73935a'; ctx.beginPath(); ctx.ellipse(-19, -4, 5, 2, -.6, 0, Math.PI * 2); ctx.fill();
}

function drawChalkSeam(ctx) {
  ctx.strokeStyle = '#f5dfaa'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(-7, -2); ctx.lineTo(5, -10); ctx.lineTo(20, -1); ctx.stroke();
  ctx.strokeStyle = '#8c7b5a'; ctx.lineWidth = 2; ctx.stroke();
}

function drawLooseCobble(ctx) {
  for (const [x, y, width] of [[-16, -3, 11], [-3, -8, 12], [11, -2, 11], [-7, 6, 10], [9, 7, 9]]) {
    ctx.fillStyle = '#827d71'; ctx.beginPath(); ctx.ellipse(x, y, width / 2, 5, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d3c7a3'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 3, y - 2); ctx.lineTo(x + 3, y - 3); ctx.stroke();
  }
}

function drawShaleScatter(ctx) {
  for (const [x, y, size] of [[-17, 4, 7], [-5, -5, 9], [8, 5, 8], [18, -5, 6]]) {
    ctx.fillStyle = '#607e91'; ctx.beginPath(); ctx.moveTo(x - size, y + 4); ctx.lineTo(x - 2, y - size); ctx.lineTo(x + size, y + 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b6d3cc'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function drawCopperSand(ctx) {
  ctx.strokeStyle = '#c78243'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const offset of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(-21, offset); ctx.quadraticCurveTo(-4, offset - 6, 6, offset); ctx.quadraticCurveTo(16, offset + 7, 22, offset + 1); ctx.stroke();
  }
  ctx.fillStyle = '#f0c16c'; ctx.fillRect(-16, -12, 3, 3); ctx.fillRect(12, 11, 3, 3);
}

function drawWindMarker(ctx) {
  ctx.strokeStyle = '#e8f2cd'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const offset of [-7, 0, 7]) {
    ctx.beginPath(); ctx.moveTo(-22, offset); ctx.bezierCurveTo(-5, offset - 5, 4, offset + 5, 22, offset - 2); ctx.stroke();
  }
  ctx.fillStyle = '#e76a4a'; ctx.beginPath(); ctx.moveTo(17, -8); ctx.lineTo(27, -2); ctx.lineTo(17, 4); ctx.closePath(); ctx.fill();
}

function drawPetalPuddle(ctx) {
  ctx.fillStyle = '#579eae'; ctx.beginPath(); ctx.ellipse(0, 1, 24, 12, -.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d5f1de'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(-4, -2, 13, 4, -.1, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
  for (const [x, y, angle] of [[-15, -10, -.4], [11, -10, .6], [18, 9, -.2]]) {
    ctx.fillStyle = '#e987a9'; ctx.beginPath(); ctx.ellipse(x, y, 5, 2.5, angle, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDripline(ctx) {
  ctx.strokeStyle = '#8abcc0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 3, 23, 9, 0, 0, Math.PI * 2); ctx.stroke();
  for (const [x, y] of [[-15, 0], [-5, -4], [7, 1], [16, -3]]) {
    ctx.fillStyle = '#58b1cc'; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.quadraticCurveTo(x + 6, y, x, y + 4); ctx.quadraticCurveTo(x - 6, y, x, y - 8); ctx.fill();
  }
}

function drawKiteString(ctx) {
  ctx.strokeStyle = '#df5368'; ctx.lineWidth = 3.5; ctx.setLineDash([5, 3]);
  ctx.beginPath(); ctx.moveTo(-22, 10); ctx.bezierCurveTo(-9, -17, 8, 19, 22, -10); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#4e8793'; ctx.beginPath(); ctx.moveTo(-17, 8); ctx.lineTo(-25, 1); ctx.lineTo(-22, 13); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c765'; ctx.beginPath(); ctx.moveTo(18, -7); ctx.lineTo(25, -15); ctx.lineTo(22, -3); ctx.closePath(); ctx.fill();
}
