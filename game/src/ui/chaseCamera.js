import { carOnCircuit, pointAt } from '../tracks/geometry.js';

const CHASE_HORIZON = 300;
const CHASE_NEAR = 800;
const CHASE_CENTER = 640;
const CHASE_ROAD_HALF_WIDTH = 455;
const CHASE_SAMPLE_METERS = 24;
const CHASE_LOOK_AHEAD = 720;

export function beginChaseCamera(ctx, race, geometry) {
  const player = carOnCircuit(geometry, race.player, race.trackMeters);
  const speedKick = Math.max(0, Math.min(1, (race.player.speed - 170) / 80)) * .1;
  const scrapeAge = race.elapsed - race.fx.playerSparkAt;
  const shake = scrapeAge >= 0 && scrapeAge < .2 ? (1 - scrapeAge / .2) * 3 : 0;
  const shakeX = Math.sin(race.elapsed * 91) * shake;
  const shakeY = Math.cos(race.elapsed * 113) * shake;

  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1280, 715); ctx.clip();
  ctx.translate(521 + shakeX, 411 + shakeY);
  const zoom = 1.50 - speedKick;
  ctx.scale(zoom, zoom);
  ctx.translate(-player.x, -player.y);
  return player;
}

export function endChaseCamera(ctx) {
  ctx.restore();
}

export function buildChaseProjection(race, geometry, origin = race.player, lensDepth = 280) {
  const currentAngle = pointAt(geometry, origin.progress / race.trackMeters).angle;
  const segments = [];
  let lateralOffset = 0;
  let previousRelativeAngle = 0;

  for (let distance = 0; distance <= CHASE_LOOK_AHEAD; distance += CHASE_SAMPLE_METERS) {
    const angle = pointAt(geometry, (origin.progress + distance) / race.trackMeters).angle;
    const relativeAngle = wrapAngle(angle - currentAngle);
    if (distance > 0) {
      const averageAngle = (relativeAngle + previousRelativeAngle) / 2;
      lateralOffset += Math.sin(averageAngle) * CHASE_SAMPLE_METERS;
    }
    const perspective = Math.pow(1 + distance / lensDepth, -2);
    const halfWidth = 9 + CHASE_ROAD_HALF_WIDTH * perspective;
    const laneOffset = origin.lane / 29 * halfWidth * .76;
    const curveOffset = lateralOffset * perspective * 1.45;
    segments.push({
      distance,
      perspective,
      center: CHASE_CENTER + curveOffset - laneOffset,
      y: CHASE_HORIZON + (CHASE_NEAR - CHASE_HORIZON) * perspective,
      halfWidth,
    });
    previousRelativeAngle = relativeAngle;
  }

  return { segments, lookAhead: CHASE_LOOK_AHEAD, progress: origin.progress, trackMeters: race.trackMeters, lensDepth };
}

export function projectionAtDistance(projection, distance) {
  const last = projection.segments.length - 1;
  const clamped = Math.max(0, Math.min(projection.lookAhead, distance));
  const index = Math.min(last - 1, Math.floor(clamped / CHASE_SAMPLE_METERS));
  const amount = (clamped - index * CHASE_SAMPLE_METERS) / CHASE_SAMPLE_METERS;
  const near = projection.segments[index];
  const far = projection.segments[index + 1];
  return {
    distance: clamped,
    perspective: interpolate(near.perspective, far.perspective, amount),
    center: interpolate(near.center, far.center, amount),
    y: interpolate(near.y, far.y, amount),
    halfWidth: interpolate(near.halfWidth, far.halfWidth, amount),
  };
}

function interpolate(from, to, amount) {
  return from + (to - from) * amount;
}

function wrapAngle(angle) {
  return ((angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
}
