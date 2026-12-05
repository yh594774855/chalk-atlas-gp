import { carOnCircuit } from '../tracks/geometry.js';
import { roundRect, text } from './primitives.js';

export function drawEffects(ctx, race, geometry) {
  const playerPoint = carOnCircuit(geometry, race.player, race.trackMeters);
  for (const puff of race.fx.smoke) {
    ctx.fillStyle = '#fffdf1'; ctx.globalAlpha = Math.max(0, Math.min(.64, puff.life));
    ctx.beginPath(); ctx.arc(puff.x, puff.y, puff.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (race.player.drift) {
    ctx.save(); ctx.translate(playerPoint.x, playerPoint.y); ctx.rotate(playerPoint.angle);
    ctx.strokeStyle = '#263941'; ctx.lineWidth = 6; ctx.globalAlpha = .75;
    ctx.beginPath(); ctx.moveTo(-45, -28); ctx.quadraticCurveTo(-72, -54, -105, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-45, 28); ctx.quadraticCurveTo(-70, 54, -103, 35); ctx.stroke();
    for (let index = 0; index < 7; index += 1) {
      const puffX = -43 - (index % 3) * 18 - Math.floor(index / 3) * 9;
      const puffY = (index % 2 ? -1 : 1) * (20 + (index % 4) * 6);
      ctx.fillStyle = index % 2 ? '#fffdf1' : '#c7d1c4';
      ctx.globalAlpha = .82 - index * .08;
      ctx.beginPath(); ctx.arc(puffX, puffY, 8 + index * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (race.elapsed - race.fx.playerSparkAt < .55) drawSparkBurst(ctx, playerPoint, race.fx.playerSparkSide, race.fx.playerSparkLabel ?? 'SCRAPE −14 km/h', 160);
  if (race.elapsed - race.fx.rivalSparkAt < .55 && race.fx.rivalSparkDriver) {
    const scraping = race.rivals.find((driver) => driver.name === race.fx.rivalSparkDriver);
    if (scraping) {
      const scrapePoint = carOnCircuit(geometry, scraping, race.trackMeters);
      drawSparkBurst(ctx, scrapePoint, race.fx.rivalSparkSide, race.fx.rivalSparkLabel ?? 'SCRAPE −12 km/h', 160);
    }
  }
  return playerPoint;
}

export function drawSpeedLines(ctx, race, geometry) {
  if (race.player.speed < 200) return;
  const point = carOnCircuit(geometry, race.player, race.trackMeters);
  const strength = Math.min(1, (race.player.speed - 200) / 70);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle);
  ctx.strokeStyle = '#fff6cd';
  ctx.lineCap = 'round';
  for (let index = 0; index < 9; index += 1) {
    const phase = race.elapsed * (1.2 + index * .11) + index * 1.7;
    const side = index % 2 ? 1 : -1;
    const lateral = side * (52 + (index % 4) * 12) + Math.sin(phase) * 11;
    const length = 24 + (index % 3) * 12;
    ctx.globalAlpha = strength * (.35 + (index % 3) * .1);
    ctx.lineWidth = index % 3 === 0 ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(-104 - length, lateral);
    ctx.lineTo(-104, lateral);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkBurst(ctx, point, side, label, labelOffset) {
  ctx.save(); ctx.translate(point.x, point.y); ctx.rotate(point.angle);
  for (let index = 0; index < 9; index += 1) {
    const angle = -.8 + index * .22;
    ctx.strokeStyle = index % 2 ? '#ffd34f' : '#f15c34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, side * 12); ctx.lineTo(-20 - Math.cos(angle) * 17, side * 12 + Math.sin(angle) * 24); ctx.stroke();
  }
  ctx.restore();
  const labelX = point.x > 720 ? point.x - labelOffset : point.x + labelOffset;
  roundRect(ctx, labelX - 99, point.y - 39, 198, 30, 6, '#fff1ce', '#b34a33', 2);
  text(ctx, label, labelX, point.y - 24, 16, '#b34a33', 900, 'center');
}

export function drawChaseEffects(ctx, race, sparks = [], heroPoint = { x: 640, y: 610 }, heroWidth = 320, heroLength = 168) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1280, 800);
  ctx.clip();
  if (race.player.drift) drawChaseSkids(ctx, race.elapsed, heroPoint, heroWidth, heroLength);
  if (race.player.drift || race.player.flowActive || race.launchEffectTime > 0) drawChaseSmoke(ctx, race, heroPoint, heroWidth, heroLength);
  if (race.player.speed >= 200) drawChaseSpeedLines(ctx, race);
  if (race.elapsed - race.fx.playerSparkAt < .55) {
    drawChaseSpark(ctx, heroPoint.x - heroWidth * .06, heroPoint.y + heroLength * .08, race.fx.playerSparkLabel ?? 'SCRAPE −14 km/h');
  }
  for (const item of sparks) drawChaseSpark(ctx, item.x, item.y, item.label);
  ctx.restore();
}

function drawChaseSkids(ctx, elapsed, heroPoint, heroWidth, heroLength) {
  const shift = Math.sin(elapsed * 4) * 7;
  ctx.save();
  ctx.strokeStyle = '#263339';
  ctx.globalAlpha = .72;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(heroPoint.x + side * heroWidth * .17, heroPoint.y + heroLength * .22);
    ctx.bezierCurveTo(
      heroPoint.x + side * heroWidth * .25,
      heroPoint.y + heroLength * .32,
      heroPoint.x + side * heroWidth * .34 + shift,
      heroPoint.y + heroLength * .4,
      heroPoint.x + side * heroWidth * .42 + shift,
      heroPoint.y + heroLength * .51,
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawChaseSmoke(ctx, race, heroPoint, heroWidth, heroLength) {
  const strength = race.player.flowActive ? .92 : race.launchEffectTime > 0 ? .76 : .62;
  const motion = (race.elapsed * 61) % 18;
  ctx.save();
  for (let index = 0; index < 8; index += 1) {
    const side = index % 2 ? -1 : 1;
    const x = heroPoint.x + side * (heroWidth * .45 + Math.floor(index / 2) * heroWidth * .0375);
    const y = heroPoint.y + heroLength * .45 + Math.floor(index / 2) * 5 + motion;
    ctx.globalAlpha = strength * (1 - index * .075);
    ctx.fillStyle = index % 3 ? '#fff5dd' : '#e9c7a7';
    ctx.beginPath();
    ctx.arc(x, y, 11 + index * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawChaseSpeedLines(ctx, race) {
  const strength = Math.min(.8, (race.player.speed - 180) / 110);
  ctx.save();
  ctx.strokeStyle = '#fff1cc';
  ctx.lineCap = 'round';
  for (let index = 0; index < 10; index += 1) {
    const side = index % 2 ? 1 : -1;
    const x = 62 + Math.floor(index / 2) * 23;
    const y = 374 + (index * 37 + race.elapsed * 109) % 264;
    ctx.globalAlpha = strength * (.36 + (index % 3) * .13);
    ctx.lineWidth = index % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(side < 0 ? x + 21 : 895 - x, y);
    ctx.lineTo(side < 0 ? x : 916 - x, y + 28 + index % 4 * 9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChaseSpark(ctx, x, y, label) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let index = 0; index < 9; index += 1) {
    const angle = -.95 + index * .24;
    ctx.strokeStyle = index % 2 ? '#ffd15a' : '#f2573e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * (21 + index % 3 * 6), y + Math.sin(angle) * (23 + index % 2 * 8));
    ctx.stroke();
  }
  const labelX = x < 640 ? Math.max(96, x - 165) : Math.min(1184, x + 165);
  roundRect(ctx, labelX - 84, y - 12, 168, 25, 4, '#fff1ce', '#b34a33', 2);
  text(ctx, label, labelX, y, 15, '#9b3926', 900, 'center');
  ctx.restore();
}
