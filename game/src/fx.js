import { carOnCircuit, buildTrackGeometry } from './tracks/geometry.js';

export function updateEffects(race, dt) {
  const fx = race.fx;
  fx.smoke = fx.smoke.map((puff) => ({ ...puff, x: puff.x + puff.vx * dt, y: puff.y + puff.vy * dt, life: puff.life - dt })).filter((puff) => puff.life > 0);
  if (race.player.drift && race.rng() < dt * 24) {
    const geometry = buildTrackGeometry(race.track, true);
    const point = carOnCircuit(geometry, race.player, race.trackMeters);
    const behind = point.angle + Math.PI;
    fx.smoke.push({
      x: point.x + Math.cos(behind) * 26, y: point.y + Math.sin(behind) * 26,
      vx: Math.cos(behind) * 16 + (race.rng() - .5) * 12,
      vy: Math.sin(behind) * 16 + (race.rng() - .5) * 12,
      life: .8, size: 9 + race.player.driftCharge / 12,
    });
  }
  fx.smoke = fx.smoke.slice(-70);
}
