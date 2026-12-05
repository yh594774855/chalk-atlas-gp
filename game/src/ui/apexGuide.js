import { nextPrecisionCorner } from '../race/apexStamps.js';
import { projectionAtDistance } from './chaseCamera.js';

export function apexGuidePosition(race, projection) {
  const gate = nextPrecisionCorner(race.track, race.player.progress, race.trackMeters);
  if (!gate || race.player.progress + gate.distance >= race.laps * race.trackMeters) return null;
  const distance = race.player.progress + gate.distance - projection.progress;
  if (distance > Math.min(480, projection.lookAhead)) return null;
  const road = projectionAtDistance(projection, distance);
  return {
    name: gate.corner.name,
    lane: gate.corner.lane,
    distance: gate.distance,
    center: road.center,
    x: road.center + gate.corner.lane / 29 * road.halfWidth * .76,
    y: road.y,
    halfWidth: road.halfWidth,
    perspective: road.perspective,
    radius: gate.corner.tolerance / 29 * road.halfWidth * .76,
  };
}

export function drawApexGuide(ctx, race, projection) {
  const target = apexGuidePosition(race, projection);
  if (!target) return;
  const width = target.radius;
  const height = 4 + target.perspective * 5;
  ctx.save();
  ctx.globalAlpha = .88;
  ctx.fillStyle = '#ffd267';
  ctx.strokeStyle = '#1c3037';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(target.x, target.y - height);
  ctx.lineTo(target.x + width, target.y);
  ctx.lineTo(target.x, target.y + height);
  ctx.lineTo(target.x - width, target.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
