const DRY_GRIP_LOSS = .12;
const DRY_BRAKE_LOSS = .19;
const PAINT_GRIP_LOSS = .075;
const PAINT_BRAKE_LOSS = .11;

const STILL_AIR = Object.freeze({ grip: 1, brake: 1, topSpeed: 1, lanePush: 0, water: 0 });

export function weatherFactors(track, weather, fraction, lane, surfaceKind, compound) {
  if (weather.id === 'clear') return STILL_AIR;
  const location = pointAt(buildTrackGeometry(track), fraction);
  const sector = Math.floor(location.fraction * track.weatherExposure.length);
  const exposure = track.weatherExposure[sector];
  const edgeWater = 1 + Math.abs(lane) / 29 * .24;
  const exposedWater = Math.min(1, weather.wetness * (.28 + exposure * .72) * edgeWater);
  const wetPaint = surfaceKind === 'paint' ? weather.wetness : 0;
  const drainage = Math.max(.55, 1 + (compound.wetGrip - 1) * 4);
  const grip = Math.max(.78, 1 - (exposedWater * DRY_GRIP_LOSS + wetPaint * PAINT_GRIP_LOSS) / drainage);
  const brake = Math.max(.7, 1 - (exposedWater * DRY_BRAKE_LOSS + wetPaint * PAINT_BRAKE_LOSS) / drainage);
  const runoffLoad = surfaceKind === 'runoff' ? 1.18 : surfaceKind === 'kerb' ? .92 : 1;
  const relativeWind = weather.windAngle - location.angle;
  const alongTrack = weather.windSpeed * Math.cos(relativeWind);
  const acrossTrack = weather.windSpeed * Math.sin(relativeWind);
  return {
    grip,
    brake,
    topSpeed: 1 + alongTrack * exposure * .003,
    lanePush: acrossTrack * exposure * .55 * runoffLoad,
    water: exposedWater,
  };
}
import { buildTrackGeometry, pointAt } from '../tracks/geometry.js';

