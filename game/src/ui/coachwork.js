const INK = '#203b49';
const GLASS = '#244958';
const PEARL = '#ffefd1';

const FITTINGS = {
  wedge: { length: 36, nose: 13, width: 17, tail: -32, glass: 2, spoiler: true },
  longnose: { length: 43, nose: 16, width: 15, tail: -30, glass: -3, spoiler: true },
  bubble: { length: 31, nose: 22, width: 18, tail: -31, glass: 2, spoiler: false },
  capsule: { length: 39, nose: 12, width: 14, tail: -34, glass: -1, spoiler: false },
  kite: { length: 36, nose: 9, width: 14, tail: -32, glass: -1, spoiler: true },
  three: { length: 37, nose: 8, width: 16, tail: -28, glass: 0, spoiler: true },
  van: { length: 32, nose: 25, width: 18, tail: -34, glass: 13, spoiler: false },
  cabover: { length: 34, nose: 28, width: 18, tail: -36, glass: 15, spoiler: false },
};

export function frontBumperOffset(car) {
  return FITTINGS[car.silhouette].length;
}

function bodyContour(shape, spec) {
  const body = new Path2D();
  const { length, width, nose, tail } = spec;
  if (shape === 'bubble' || shape === 'capsule') {
    body.moveTo(length, 0);
    body.bezierCurveTo(length, -width * 1.1, 11, -width, -6, -width);
    body.bezierCurveTo(tail, -width, tail - 2, -8, tail, 0);
    body.bezierCurveTo(tail - 2, 8, tail, width, -6, width);
    body.bezierCurveTo(15, width, length, width, length, 0);
  } else if (shape === 'van' || shape === 'cabover') {
    body.roundRect(tail, -width, length - tail, width * 2, shape === 'van' ? 7 : 3);
  } else {
    const hip = shape === 'kite' ? width + 6 : width;
    body.moveTo(length, -nose * .42);
    body.quadraticCurveTo(length - 2, -width + 1, 22, -width);
    body.lineTo(11, -width);
    body.lineTo(7, -width + 2);
    body.lineTo(-12, -hip);
    body.lineTo(tail + 3, -hip + 1.5);
    body.lineTo(tail, -hip + 6);
    body.lineTo(tail, hip - 6);
    body.lineTo(tail + 3, hip - 1.5);
    body.lineTo(-12, hip);
    body.lineTo(7, width - 2);
    body.lineTo(11, width);
    body.lineTo(22, width);
    body.quadraticCurveTo(length - 2, width - 1, length, nose * .42);
  }
  body.closePath();
  return body;
}

function drawWindscreen(ctx, spec, utility) {
  const x = spec.glass;
  const half = spec.width * .71;
  ctx.fillStyle = GLASS;
  ctx.beginPath();
  ctx.moveTo(x + 4, -half);
  ctx.lineTo(x + 12, -half + 3);
  ctx.quadraticCurveTo(x + 15, 0, x + 12, half - 3);
  ctx.lineTo(x + 4, half);
  ctx.quadraticCurveTo(x + 6, 0, x + 4, -half);
  ctx.fill();
  ctx.strokeStyle = '#8dcbc8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 5, -half + 1);
  ctx.lineTo(x + 11, -half + 3.6);
  ctx.lineTo(x + 12, -2);
  ctx.stroke();
  if (utility) return;
  ctx.fillStyle = '#335869';
  ctx.beginPath();
  ctx.moveTo(x - 12, -half + 2);
  ctx.lineTo(x - 8, -half + .8);
  ctx.lineTo(x - 8, half - .8);
  ctx.lineTo(x - 12, half - 2);
  ctx.quadraticCurveTo(x - 16, 0, x - 12, -half + 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(x - 9, side * (half + 1));
    ctx.lineTo(x + 5, side * (half + 1));
    ctx.lineTo(x + 2, side * (half - 1.5));
    ctx.lineTo(x - 6, side * (half - 1.7));
    ctx.fill();
  }
}

function drawTyres(ctx, shape, spec) {
  const axles = shape === 'cabover' ? [-25, -11, 17] : [-20, 18];
  ctx.fillStyle = '#162b32';
  for (const axle of axles) {
    for (const side of [-1, 1]) {
      const lateral = shape === 'three' && axle > 0 ? 0 : side * (spec.width - 1);
      ctx.beginPath();
      ctx.roundRect(axle - 6, lateral - 3.6, 13, 7.2, 2);
      ctx.fill();
    }
  }
}

function stampNumber(ctx, car, spec) {
  const x = spec.glass - 2;
  ctx.fillStyle = PEARL;
  ctx.beginPath();
  ctx.ellipse(x, 0, 8.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#243e49';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 900 14px Arial, sans-serif';
  ctx.fillText(car.raceNumber, x - .4, .6);
}

export function paintCoachwork(ctx, car) {
  const shape = car.silhouette;
  const spec = FITTINGS[shape];
  const body = bodyContour(shape, spec);
  const utility = shape === 'van' || shape === 'cabover';
  ctx.save();
  ctx.translate(3, 3.6);
  ctx.fillStyle = '#203a414f';
  ctx.fill(body);
  ctx.restore();
  drawTyres(ctx, shape, spec);
  ctx.fillStyle = car.color;
  ctx.fill(body);
  ctx.strokeStyle = '#243b40';
  ctx.lineWidth = 1.55;
  ctx.stroke(body);
  ctx.save();
  ctx.clip(body);
  const shading = ctx.createLinearGradient(-3, -spec.width, 4, spec.width);
  shading.addColorStop(0, '#fff2bf7a');
  shading.addColorStop(.26, '#fff2bf00');
  shading.addColorStop(.78, '#1b283400');
  shading.addColorStop(1, '#1b28345c');
  ctx.fillStyle = shading;
  ctx.fill(body);
  ctx.fillStyle = PEARL;
  ctx.fillRect(spec.tail, -5.8, spec.length - spec.tail, 3.8);
  ctx.fillRect(spec.tail, -.5, spec.length - spec.tail, 1.8);
  if (utility) {
    ctx.fillStyle = '#e5dcbf';
    ctx.fillRect(spec.tail + 3, -spec.width + 2.5, 34, spec.width * 2 - 5);
    ctx.strokeStyle = '#b4ac91';
    ctx.lineWidth = 1;
    for (let rib = 0; rib < 4; rib += 1) {
      const y = -12 + rib * 8;
      ctx.beginPath();
      ctx.moveTo(spec.tail + 6, y);
      ctx.lineTo(-4, y);
      ctx.stroke();
    }
  }
  drawWindscreen(ctx, spec, utility);
  stampNumber(ctx, car, spec);
  ctx.restore();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath();
    ctx.roundRect(spec.length - 7.5, side * (spec.width - 6) - 2.1, 5, 4.2, 1.2);
    ctx.fill();
    ctx.fillStyle = '#b32f2d';
    ctx.fillRect(spec.tail + .8, side * (spec.width - 5) - 2, 3.6, 4);
    ctx.fillStyle = '#203942';
    ctx.fillRect(5, side * (spec.width + .8) - 1.5, 4.5, 3);
  }
  if (spec.spoiler) {
    ctx.fillStyle = '#293f49';
    ctx.fillRect(spec.tail + 4, -12, 2, 24);
    ctx.fillRect(spec.tail - 2, -spec.width - .7, 4.5, spec.width * 2 + 1.4);
    ctx.fillStyle = '#e8cda8';
    ctx.fillRect(spec.tail - 1, -spec.width + .5, 1, spec.width * 2 - 1);
  }
}
