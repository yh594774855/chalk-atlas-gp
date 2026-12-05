import { getCar } from '../data/cars.js';
import { buildTrackGeometry } from '../tracks/geometry.js';
import { drawChaseCar } from '../ui/chaseCars.js';
import { drawWeatherLayer } from '../ui/weatherLayer.js';
import { drawChaseEffects } from '../ui/feedback.js';
import { CUPS } from '../data/cups.js';
import { buildChaseProjection, projectionAtDistance } from '../ui/chaseCamera.js';
import { drawCausalStrip, drawRaceHeader, drawRaceRail, drawRaceScope } from '../ui/hud.js';
import { drawChaseBackdrop } from '../ui/trackLandmarks.js';
import { drawChaseFurniture } from '../ui/road.js';
import { paintProjectedRoad } from '../tracks/asphalt.js';
import { drawApexGuide } from '../ui/apexGuide.js';

export function drawChaseScene(ctx, app) {
  const race = app.race;
  const geometry = buildTrackGeometry(race.track, true);
  const cameraBack = race.cameraBack ?? 0;
  const origin = cameraBack
    ? { progress: race.player.progress - cameraBack, lane: race.player.lane }
    : race.player;
  const projection = buildChaseProjection(race, geometry, origin);
  const cup = CUPS.find((item) => item.id === race.track.cup) ?? CUPS[0];
  drawChaseBackdrop(ctx, race.track, projection, race.elapsed);
  paintProjectedRoad(ctx, cup.colors, projection);
  drawApexGuide(ctx, race, projection);
  drawChaseFurniture(ctx, race, projection);
  const sparks = drawChaseTraffic(ctx, app, race, projection);
  const heroProjection = projectionAtDistance(projection, cameraBack);
  const heroWidth = 320 * heroProjection.perspective;
  const heroLength = 168 * heroProjection.perspective;
  const heroPoint = {
    x: heroProjection.center + race.player.lane / 29 * heroProjection.halfWidth * .76,
    y: heroProjection.y - 122 * heroProjection.perspective - heroLength * .37,
  };
  drawChaseEffects(ctx, race, sparks, heroPoint, heroWidth, heroLength);
  drawChaseCar(ctx, { ...heroPoint, angle: 0 }, app.car, {
    width: heroWidth, length: heroLength, player: true, boost: race.player.flowActive,
    drifting: race.player.drift,
    launch: race.launchResult === 'CLEAN LAUNCH' && race.launchEffectTime > 0,
    wheelspin: race.launchResult === 'WHEELSPIN' && race.launchEffectTime > 0,
    integrity: race.player.vehicleCondition.integrity,
  });
  drawChaseEventBanner(ctx, race);
  drawWeatherLayer(ctx, race.weather, race.elapsed);
  return { race, geometry };
}

export function drawRace(ctx, app) {
  const { race, geometry } = drawChaseScene(ctx, app);
  drawRaceHeader(ctx, race, geometry);
  drawRaceRail(ctx, race);
  drawRaceScope(ctx, race);
  drawCausalStrip(ctx, race);
}

function drawChaseTraffic(ctx, app, race, projection) {
  const positioned = [];
  const cameraBack = race.cameraBack ?? 0;
  const visible = race.rivals.filter(driver => {
    const distance = driver.progress - race.player.progress + cameraBack;
    return distance >= 0 && distance <= projection.lookAhead;
  });
  visible.sort((a, b) => b.progress - a.progress);
  for (const driver of visible) {
    const distance = driver.progress - race.player.progress + cameraBack;
    const projected = projectionAtDistance(projection, distance);
    const x = projected.center + driver.lane / 29 * projected.halfWidth * .76;
    const width = 15 + 225 * projected.perspective;
    const length = width * .55;
    const y = projected.y - 122 * projected.perspective - length * .37;
    const point = { x, y, angle: 0 };
    const firstName = driver.name.split(' ')[0].toUpperCase();
    const message = driver.trafficIntent?.startsWith('PASS') ? `${firstName} · PASS` : firstName;
    drawChaseCar(ctx, point, getCar(driver.carId), {
      width, length,
      label: message,
      boost: driver.flowActive, integrity: driver.vehicleCondition.integrity,
    });
    positioned.push({ name: driver.name, x, y, distance });
  }
  drawChaseGhost(ctx, app, race, projection);
  return race.fx.rivalSparkDriver
    ? positioned.filter((driver) => driver.name === race.fx.rivalSparkDriver && race.elapsed - race.fx.rivalSparkAt < .55)
      .map((driver) => ({ x: driver.x, y: driver.y, label: race.fx.rivalSparkLabel ?? 'SCRAPE −12 km/h' }))
    : [];
}

function drawChaseGhost(ctx, app, race, projection) {
  if (!race.ghost) return;
  const playerFraction = race.player.progress % race.trackMeters;
  const distance = (race.ghost.progress - playerFraction + race.trackMeters) % race.trackMeters;
  if (distance > projection.lookAhead) return;
  const point = projectionAtDistance(projection, distance);
  const lane = race.ghost.lane / 29 * point.halfWidth * .76;
  drawChaseCar(ctx, { x: point.center + lane, y: point.y - 24 * point.perspective, angle: 0 }, app.car, {
    width: 42 + point.perspective * 70, length: 52 + point.perspective * 53,
    label: race.ghost.isPersonalRecord ? 'BEST GHOST' : 'ATLAS PACE', ghost: true,
  });
}

function drawChaseEventBanner(ctx, race) {
  const age = race.elapsed - race.lastEventTime;
  if (age > 2.8 || race.elapsed < .2) return;
  const event = race.lastEvent.title;
  let title;
  let rule;
  if (event.includes('EARLY BRAKE')) {
    title = 'BRAKED EARLY';
    rule = 'Brake at the board. Gain 10 km/h on exit. Pass on the straight.';
  } else if (event.includes('LATE BRAKE')) {
    title = 'BRAKED LATE';
    rule = race.lastEvent.detail;
  } else if (event.includes('SCRAPE') || event.includes('CONTACT')) {
    title = event.includes('SCRAPE') ? 'WALL SCRAPE' : 'CAR CONTACT';
    rule = race.lastEvent.detail;
  } else if (event.includes('FLOW BOOST')) {
    title = 'FLOW BOOST';
    rule = race.lastEvent.detail;
  } else if (event.includes('APEX STAMP')) {
    title = 'APEX HIT';
    rule = race.lastEvent.detail;
  } else if (event.includes('APEX MISS')) {
    title = 'APEX MISSED';
    rule = race.lastEvent.detail;
  } else {
    return;
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.font = 'italic 900 76px Arial, Helvetica, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#462f3c';
  ctx.strokeText(title, 633, 88, 710);
  ctx.fillStyle = '#fff2d6';
  ctx.fillText(title, 633, 84, 710);
  ctx.font = '700 20px Arial, Helvetica, sans-serif';
  const w = Math.min(720, ctx.measureText(rule).width + 30);
  ctx.fillStyle = '#192d36d4';
  ctx.fillRect(633 - w / 2, 101, w, 34);
  ctx.fillStyle = '#ffdd8b';
  ctx.fillText(rule, 633, 124, w - 18);
  ctx.restore();
}
