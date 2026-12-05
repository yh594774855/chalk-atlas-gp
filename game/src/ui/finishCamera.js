import { CUPS } from '../data/cups.js';
import { getCar } from '../data/cars.js';
import { finishPositionAt } from '../race/photoFinish.js';
import { buildTrackGeometry } from '../tracks/geometry.js';
import { paintProjectedRoad } from '../tracks/asphalt.js';
import { buildChaseProjection, projectionAtDistance } from './chaseCamera.js';
import { drawChaseBackdrop } from './trackLandmarks.js';
import { drawChaseCar } from './chaseCars.js';
import { drawChaseFurniture } from './road.js';
import { drawWeatherLayer } from './weatherLayer.js';
import { text } from './primitives.js';

export function drawFinishCamera(ctx, race, order, pair) {
  const line = race.trackMeters * race.laps;
  const timestamp = pair?.timestamp ?? order.find(driver => driver.finishTime !== null)?.finishTime;
  const entries = order.map(driver => ({
    driver,
    frame: timestamp == null ? null : finishPositionAt(driver, timestamp),
  })).filter(entry => entry.frame);
  const origin = { progress: line - 43, lane: -5 };
  const geometry = buildTrackGeometry(race.track, true);
  const projection = buildChaseProjection(race, geometry, origin, 120);
  const cup = CUPS.find(item => item.id === race.track.cup);
  drawChaseBackdrop(ctx, race.track, projection, timestamp ?? race.elapsed);
  paintProjectedRoad(ctx, cup.colors, projection);
  drawChaseFurniture(ctx, race, projection);
  entries.sort((a, b) => b.frame.progress - a.frame.progress);
  for (const { driver, frame } of entries) {
    const distance = frame.progress - origin.progress;
    if (distance < 0 || distance > projection.lookAhead) continue;
    const p = projectionAtDistance(projection, distance);
    const x = p.center + frame.lane / 29 * p.halfWidth * .76;
    const width = 362 * p.perspective;
    const height = width * .54;
    drawChaseCar(ctx, { x, y: p.y + height * .05 }, getCar(driver.carId), { width, length: height });
  }
  drawWeatherLayer(ctx, race.weather, timestamp ?? race.elapsed);
  if (timestamp != null) {
    ctx.fillStyle = '#142b35da';
    ctx.fillRect(24, 292, 258, 55);
    text(ctx, 'FINISH CAMERA', 39, 307, 16, '#ffcb61', 900);
    text(ctx, timestamp.toFixed(3) + ' s', 39, 330, 26, '#fff4d9', 900);
  }
}
