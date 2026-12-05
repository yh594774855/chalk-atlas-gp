const WIDTH = 1280;
const TOP = 86;
const HEIGHT = 615;

function drawRain(ctx, weather, elapsed) {
  const angle = Math.cos(weather.windAngle) * weather.windSpeed;
  ctx.strokeStyle = '#dcf2ee';
  ctx.lineWidth = 1.7;
  ctx.globalAlpha = .29 + weather.precipitation * .36;
  ctx.beginPath();
  for (let i = 0; i < 69; i += 1) {
    const x = (i * 97 + weather.seedPhase * 90 + elapsed * angle * 6 + WIDTH) % WIDTH;
    const y = TOP + (i * 61 + elapsed * (213 + i % 9 * 3)) % HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x + angle * 2, y + 14 + i % 7);
  }
  ctx.stroke();
}

function drawDust(ctx, weather, elapsed) {
  ctx.strokeStyle = '#fae1a3';
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = .36 + weather.gust * .1;
  ctx.beginPath();
  for (let i = 0; i < 27; i += 1) {
    const x = (i * 137 + elapsed * 52 + weather.seedPhase * 17) % WIDTH;
    const y = TOP + (i * 79 + Math.sin(i + elapsed) * 10 + HEIGHT) % HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5 + i % 5, y + 2);
  }
  ctx.stroke();
}

function drawMist(ctx, weather, elapsed) {
  ctx.fillStyle = '#e7efdf';
  ctx.globalAlpha = weather.wetness * .58;
  for (let i = 0; i < 7; i += 1) {
    const x = (i * 217 + elapsed * (8 + i % 2) + weather.seedPhase * 10) % (WIDTH + 160) - 80;
    const y = TOP + 73 + i % 3 * 174;
    ctx.beginPath();
    ctx.ellipse(x, y, 96 + i * 8, 9 + i, -.07, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWeatherLayer(ctx, weather, elapsed) {
  if (weather.particle === 'none') return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TOP, WIDTH, HEIGHT);
  ctx.clip();
  ctx.fillStyle = weather.particle === 'dust' ? '#d2a561' : '#becee0';
  ctx.globalAlpha = weather.haze;
  ctx.fillRect(0, TOP, WIDTH, HEIGHT);
  if (weather.particle === 'dust') drawDust(ctx, weather, elapsed);
  if (weather.particle === 'mist') drawMist(ctx, weather, elapsed);
  if (weather.particle === 'rain') drawRain(ctx, weather, elapsed);
  ctx.restore();
}
