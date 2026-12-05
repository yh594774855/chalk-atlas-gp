import { MAP } from '../config.js';

const geometryCache = new WeakMap();
const racingGeometryCache = new WeakMap();
export const CIRCUIT_SCALE = 2.85;
export const LANE_SCALE = 2.25;

function curvePoint(p0, p1, p2, p3, amount) {
  const t2 = amount * amount;
  const t3 = t2 * amount;
  return {
    x: .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * amount + (2*p0[0] - 5*p1[0] + 4*p2[0] - p3[0]) * t2 + (-p0[0] + 3*p1[0] - 3*p2[0] + p3[0]) * t3),
    y: .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * amount + (2*p0[1] - 5*p1[1] + 4*p2[1] - p3[1]) * t2 + (-p0[1] + 3*p1[1] - 3*p2[1] + p3[1]) * t3),
  };
}

export function buildTrackGeometry(track, racing = false) {
  const cache = racing ? racingGeometryCache : geometryCache;
  const cached = cache.get(track);
  if (cached) return cached;
  const samples = [];
  const scale = racing ? CIRCUIT_SCALE : 1;
  const count = track.points.length;
  const pointsPerArc = 14;
  for (let arc = 0; arc < count; arc += 1) {
    const p0 = track.points[(arc - 1 + count) % count];
    const p1 = track.points[arc];
    const p2 = track.points[(arc + 1) % count];
    const p3 = track.points[(arc + 2) % count];
    for (let part = 0; part < pointsPerArc; part += 1) {
      const t = part / pointsPerArc;
      const point = curvePoint(p0, p1, p2, p3, t);
      samples.push({
        x: (MAP.x + point.x * MAP.width) * scale,
        y: (MAP.y + point.y * MAP.height) * scale,
        t: (arc + t) / count,
      });
    }
  }
  let length = 0;
  for (let index = 0; index < samples.length; index += 1) {
    const current = samples[index];
    const next = samples[(index + 1) % samples.length];
    current.next = next;
    current.dx = next.x - current.x;
    current.dy = next.y - current.y;
    current.segmentLength = Math.hypot(current.dx, current.dy);
    current.angle = Math.atan2(current.dy, current.dx);
    length += current.segmentLength;
    current.distance = length;
  }
  const miniSamples = samples.filter((_, index) => index % 4 === 0);
  const bounds = {
    minX: Math.min(...samples.map(p => p.x)), maxX: Math.max(...samples.map(p => p.x)),
    minY: Math.min(...samples.map(p => p.y)), maxY: Math.max(...samples.map(p => p.y)),
  };
  const geometry = { samples, miniSamples, length, racing, bounds };
  cache.set(track, geometry);
  return geometry;
}

export function pointAt(geometry, fraction, lateral = 0) {
  const wrapped = ((fraction % 1) + 1) % 1;
  const sampleIndex = Math.floor(wrapped * geometry.samples.length);
  const amount = wrapped * geometry.samples.length - sampleIndex;
  const current = geometry.samples[sampleIndex];
  const next = geometry.samples[(sampleIndex + 1) % geometry.samples.length];
  const x = current.x + current.dx * amount;
  const y = current.y + current.dy * amount;
  const angle = current.angle;
  return { x: x - Math.sin(angle) * lateral, y: y + Math.cos(angle) * lateral, angle, fraction: wrapped };
}

export function carOnCircuit(geometry, driver, meters) {
  return pointAt(geometry, driver.progress / meters, driver.lane * LANE_SCALE);
}

export function distanceToCorner(fraction, cornerFraction) {
  const forward = (cornerFraction - fraction + 1) % 1;
  return forward > .5 ? forward - 1 : forward;
}

export function activeCorner(track, fraction) {
  let nearest = null;
  let gap = Infinity;
  for (const corner of track.corners) {
    const ahead = distanceToCorner(fraction, corner.at);
    const board = distanceToCorner(fraction, corner.board);
    if (ahead >= -.035 && ahead <= .055 && Math.abs(board) < gap) {
      nearest = { ...corner, ahead, boardDistance: board };
      gap = Math.abs(board);
    }
  }
  return nearest;
}

export function cornerGripAtLane(corner, lane) {
  if (!corner) return 1;
  const peakGrip = corner.apexGrip ?? 1;
  const preferredLane = corner.apexLane ?? 0;
  const alignment = Math.max(0, 1 - Math.abs(lane - preferredLane) / 24);
  return 1 + (peakGrip - 1) * alignment;
}
