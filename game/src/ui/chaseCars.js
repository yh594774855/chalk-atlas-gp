import { roundRect, text } from './primitives.js';

const chaseSprites = new WeakMap();

export function drawChaseCar(ctx, point, car, options = {}) {
  const scale = options.scale ?? 1;
  const width = (options.width ?? 104 * scale) * (options.widthScale ?? 1);
  const length = options.length ?? 154 * scale;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle ?? 0);
  if (options.ghost) ctx.globalAlpha = .52;
  ctx.drawImage(chaseCarSprite(car), -width / 2, -length / 2, width, length);
  if (options.drifting) drawRearSmoke(ctx, width / 2, length / 2);
  if (options.boost || options.launch) drawChaseFlames(ctx, width / 2, length / 2);
  if (options.integrity !== undefined && options.integrity < 97) drawChaseDamage(ctx, width / 2, length / 2, options.integrity);
  ctx.restore();
  if (options.label) drawChaseLabel(ctx, point.x, point.y, length, options.label, options.player);
}

function drawRearSmoke(ctx, half, rear) {
  ctx.save();
  for (const side of [-1, 1]) {
    for (let index = 0; index < 3; index += 1) {
      const x = side * (half * .91 + index * 7);
      const y = rear * (.84 + index * .09);
      ctx.globalAlpha = .68 - index * .13;
      ctx.fillStyle = index === 1 ? '#d9e2df' : '#fff7e7';
      ctx.beginPath();
      ctx.ellipse(x, y, 13 + index * 3, 10 + index * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function chaseCarSprite(car) {
  const cached = chaseSprites.get(car);
  if (cached) return cached;
  const sprite = document.createElement('canvas');
  sprite.width = 320;
  sprite.height = 220;
  const paint = sprite.getContext('2d');
  paint.translate(160, 110);
  const half = 138;
  const rear = 88;
  drawRearCoachwork(paint, car);
  chaseSprites.set(car, sprite);
  return sprite;
}

const rearProfiles = {
  wedge:    { roof: -66, width: 65, shoulder: 131, wing: 142, stripe: '#ffe6a2' },
  bubble:   { roof: -83, width: 48, shoulder: 116, wing: 0, stripe: '#f8dbbd' },
  longnose: { roof: -60, width: 72, shoulder: 137, wing: 152, stripe: '#264659' },
  van:      { roof: -101, width: 103, shoulder: 119, wing: 0, stripe: '#fbd774' },
  three:    { roof: -67, width: 38, shoulder: 105, wing: 116, stripe: '#e6f2f2' },
  capsule:  { roof: -73, width: 55, shoulder: 125, wing: 0, stripe: '#f9e49f' },
  kite:     { roof: -71, width: 61, shoulder: 129, wing: 135, stripe: '#fce9bb' },
  cabover:  { roof: -92, width: 93, shoulder: 122, wing: 0, stripe: '#243e4e' },
};

function bodyPanel(ctx, path, fill, edge = null, thickness = 2) {
  const outline = new Path2D(path);
  ctx.fillStyle = fill;
  ctx.fill(outline);
  if (edge) {
    ctx.lineWidth = thickness;
    ctx.strokeStyle = edge;
    ctx.stroke(outline);
  }
}

function drawRearCoachwork(ctx, car) {
  const profile = rearProfiles[car.silhouette];
  const { roof, width, shoulder, wing, stripe } = profile;
  const box = car.silhouette === 'van' || car.silhouette === 'cabover';
  const base = box ? 6 : -12;
  const arch = shoulder + 5;
  ctx.fillStyle = '#13202c69';
  ctx.beginPath();
  ctx.ellipse(0, 83, 151, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    roundRect(ctx, shoulder - 30, 36, 30, 50, 9, '#182029', '#111824', 3);
    for (let y = 52; y < 81; y += 7) {
      bodyPanel(ctx, `M${shoulder-27} ${y} l20 4 v2 l-20 -3Z`, '#44505a');
    }
    bodyPanel(ctx, 'M92 -18 l20 -10 11 2 -3 9 -26 7Z', car.color, '#27343a');
    ctx.restore();
  }
  const paint = ctx.createLinearGradient(0, roof, 0, 66);
  paint.addColorStop(0, '#ffdfb4');
  paint.addColorStop(.12, car.color);
  paint.addColorStop(.64, car.color);
  paint.addColorStop(1, '#452937');
  bodyPanel(ctx, `M${-arch} 57 Q${-arch-6} 24 ${-shoulder+3} 4 L${-width-30} ${base-8}
    Q${-width-6} ${roof+1} ${-width+8} ${roof}
    Q0 ${roof-9} ${width-8} ${roof} Q${width+5} ${roof+1} ${width+30} ${base-8}
    L${shoulder-3} 4 Q${arch+6} 24 ${arch} 57 L${shoulder-10} 71
    Q0 80 ${-shoulder+10} 71Z`, paint, '#392c36', 4);
  const glass = ctx.createLinearGradient(0, roof, 0, base);
  glass.addColorStop(0, '#233f52');
  glass.addColorStop(.45, '#658495');
  glass.addColorStop(.53, '#b0aa9c');
  glass.addColorStop(1, '#223746');
  bodyPanel(ctx, `M${-width+6} ${roof+9} Q0 ${roof+3} ${width-6} ${roof+9}
    L${width+19} ${base-5} Q0 ${base+1} ${-width-19} ${base-5}Z`, glass, '#27343c', 3);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    bodyPanel(ctx, `M16 ${base-4} l27 ${roof-base+19} h5 l-27 ${base-roof-19}Z`, '#273a45');
    bodyPanel(ctx, `M${width+11} ${roof+13} l22 ${base-roof-21} 24 10 -29 2Z`, '#fff5cd70');
    bodyPanel(ctx, `M${shoulder-24} 5 l20 1 6 15 -31 2Z`, '#fff1c66b');
    ctx.restore();
  }
  bodyPanel(ctx, 'M-108 4 Q0 -2 108 4 L128 27 Q0 37 -128 27Z', car.color);
  bodyPanel(ctx, 'M-61 -6 l16 -2 -7 35 -21 0Z', stripe);
  bodyPanel(ctx, 'M-36 -7 l4 0 -5 35 -5 0Z', stripe);
  bodyPanel(ctx, 'M-130 30 Q0 39 130 30 L123 54 Q0 66 -123 54Z', '#302732', '#30252e', 2);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.shadowColor = '#ff443b';
    ctx.shadowBlur = 13;
    bodyPanel(ctx, 'M57 39 L125 34 l-4 12 -63 5Z', '#fc493d');
    ctx.shadowBlur = 0;
    bodyPanel(ctx, 'M60 40 L122 35 l-1 4 -61 6Z', '#fff1ba');
    roundRect(ctx, 73, 63, 26, 11, 5, '#bac1b6', '#292f35');
    roundRect(ctx, 77, 66, 18, 5, 2, '#181f27');
    ctx.restore();
  }
  bodyPanel(ctx, 'M-110 59 Q0 68 110 59 L100 72 Q0 85 -100 72Z', '#253039');
  for (let x = -60; x <= 60; x += 20) bodyPanel(ctx, `M${x} 65 l6 2 -1 12 -7 -3Z`, '#18242d');
  if (wing) {
    for (const side of [-1, 1]) bodyPanel(ctx, `M${side*77} 13 l${side*4} -19 h7 l-2 19Z`, '#262e36');
    bodyPanel(ctx, `M${-wing} -10 Q0 -3 ${wing} -10 l-3 9 Q0 8 ${-wing+3} -1Z`, '#24323d', '#1f2930');
    bodyPanel(ctx, `M${-wing+1} -10 Q0 -5 ${wing-1} -10 v3 Q0 0 ${-wing+1} -7Z`, stripe);
  }
  roundRect(ctx, -25, 33, 50, 26, 4, '#fff0c8', '#192c36', 2);
  text(ctx, car.raceNumber, 0, 46, 26, '#192c36', 900, 'center');
}


function drawChaseFlames(ctx, half, rear) {
  ctx.fillStyle = '#f16746';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * half * .32, rear * .88);
    ctx.lineTo(side * half * .62, rear + 33);
    ctx.lineTo(side * half * .08, rear * .91);
    ctx.closePath();
    ctx.fill();
  }
}

function drawChaseDamage(ctx, half, rear, integrity) {
  const damage = Math.min(1, (97 - integrity) / 59);
  ctx.save();
  ctx.globalAlpha = .4 + damage * .5;
  ctx.strokeStyle = '#ffe4b6';
  ctx.lineWidth = Math.max(2, half * .025);
  ctx.beginPath();
  ctx.moveTo(-half * .55, rear * .1); ctx.lineTo(-half * .35, rear * .22); ctx.lineTo(-half * .5, rear * .32);
  ctx.moveTo(half * .45, rear * .35); ctx.lineTo(half * .25, rear * .48);
  ctx.stroke();
  ctx.restore();
}

function drawChaseLabel(ctx, x, y, length, label, player) {
  const width = Math.max(player ? 70 : 88, label.length * 12 + 24);
  const top = y - length * .38 - 22;
  roundRect(ctx, x - width / 2, top, width, 27, 5, '#183843', '#fff0bc', 1.5);
  text(ctx, label, x, top + 14, 16, '#fff1c5', 900, 'center');
}
