import { getCar } from '../data/cars.js';
import { RIVALS } from '../data/rivals.js';
import { TRACKS } from '../data/tracks.js';
import { cupOrder, RACE_POINTS } from '../scoring/cupPoints.js';
import { recordTimeSeconds } from '../scoring/records.js';
import { getGaps } from '../race/finishOrder.js';
import { drawCar } from '../ui/vehicle.js';
import { roundRect, text } from '../ui/primitives.js';
import { fitText, formatTime } from '../ui/hud.js';
import { finishDescription, photoFinishPair, PHOTO_WINDOW } from '../race/photoFinish.js';
import { drawFinishCamera } from '../ui/finishCamera.js';
import { drawTimeTrialResults } from './timeTrialResults.js';
import { getRaceSetup } from '../data/raceSetups.js';
import { getTyreCompound } from '../data/tyreCompounds.js';
import { frontBumperOffset } from '../ui/coachwork.js';
import { raceStoryMoments } from '../race/raceChronicle.js';

export function drawResults(ctx, app) {
  const race = app.race;
  if (race.ghost) return drawTimeTrialResults(ctx, app);
  const gaps = getGaps(race);
  const position = gaps.find((entry) => entry.driver.isPlayer)?.position ?? 8;
  if (!race.showClassification) {
    const order = gaps.map(entry => entry.driver);
    const pair = photoFinishPair(race, order);
    drawFinishCamera(ctx, race, order, pair);
    drawFinishHeadline(ctx, race, gaps, position);
    drawFinishSummary(ctx, race, pair, position, app);
    drawPointsStrip(ctx, app, gaps, app.cupRun ? cupOrder(app.cupRun) : []);
    return;
  }
  ctx.fillStyle = '#e7e7d4';
  ctx.fillRect(0, 0, 1280, 800);
  drawFinishHeadline(ctx, race, gaps, position);
  drawFinishMoment(ctx, race, gaps);

  const standings = app.cupRun ? cupOrder(app.cupRun) : [];
  drawClassificationPanel(ctx, gaps, app.cupRun, 0);
  drawClassificationPanel(ctx, gaps, app.cupRun, 4);
  drawLapPaceChart(ctx, race, gaps, app);
  drawRaceReadout(ctx, race);
  drawPointsStrip(ctx, app, gaps, standings);
}

function drawFinishHeadline(ctx, race, gaps, position) {
  const playerTime = race.player.finishTime;
  const winGap = position === 1
    ? gaps[1]?.seconds ?? 0
    : gaps.find(entry => entry.position === position)?.seconds ?? 0;
  const title = position === 1 ? `P1 · WON BY ${winGap.toFixed(2)} s` : finishDescription(race, position);
  roundRect(ctx, 20, 16, 1240, 128, 12, '#142b35e8', '#fff0c4', 2);
  text(ctx, title, 640, 67, 58, position === 1 ? '#ffcf68' : '#fff1d0', 1000, 'center');
  if (!race.showClassification) text(ctx, `${race.track.name.toUpperCase()} · ${race.mode} · ${formatTime(playerTime ?? race.elapsed)} TOTAL`, 640, 111, 20, '#d7e6d4', 800, 'center');
}

function raceGrade(race, position) {
  if (position === 1 && race.player.cleanBoards >= 8 && race.player.lateBoards === 0
    && race.player.scrapeCount === 0 && race.player.contactCount === 0) return 'A';
  if (race.player.cleanBoards >= 6 && race.player.lateBoards <= 1 && race.player.scrapeCount <= 1) return 'B';
  if (race.player.cleanBoards >= 3) return 'C';
  return 'D';
}

function drawFinishSummary(ctx, race, pair, position, app) {
  roundRect(ctx, 935, 157, 322, 165, 8, '#18333ddc', '#f1dca9', 2);
  text(ctx, 'GRADE ' + raceGrade(race, position), 1096, 199, 52, '#ffce67', 1000, 'center');
  text(ctx, race.player.cleanBoards + ' CLEAN BOARDS', 1096, 252, 26, '#fff1d0', 900, 'center');
  text(ctx, race.player.lateBoards + ' LATE  ·  ' + race.player.scrapeCount + ' SCRAPES', 1096, 291, 20, '#d9e7d0', 800, 'center');
  const duel = race.rivalDuel;
  if (duel) {
    const gap = duel.gap === null ? 'DNF' : `${duel.gap > 0 ? '+' : '−'}${Math.abs(duel.gap).toFixed(2)} s`;
    fitText(ctx, `VS ${duel.name.toUpperCase()} · ${duel.outcome} ${gap} · ${duel.playerWins}-${duel.rivalWins}`, 947, 314, 298, 14, '#ffd77f');
  }
  ctx.fillStyle = '#142b35e8';
  ctx.fillRect(20, 601, 1240, 100);
  const finish = pair && pair.margin <= PHOTO_WINDOW ? 'PHOTO FINISH' : 'CHEQUERED FLAG';
  text(ctx, finish, 42, 624, 30, '#ffce67', 900);
  const caption = pair
    ? pair.winner.driver.name.toUpperCase() + ' CROSSES ' + pair.separation.toFixed(2) + ' m AHEAD OF ' + pair.challenger.driver.name.toUpperCase()
    : 'FINISH ORDER BY TIMING LINE';
  text(ctx, caption, 42, 658, 18, '#fff2cb', 800);
  const moment = raceStoryMoments(race.chronicle, 1)[0];
  fitText(ctx, moment ? `TURNING POINT · LAP ${moment.lap} · ${moment.title}` : 'RACE CHRONICLE · NO TURNING POINTS RECORDED', 42, 689, 1010, 15, '#ffd77f');
  if (race.player.lapTimes.length) {
    const best = Math.min(...race.player.lapTimes);
    const record = best < recordTimeSeconds(race.track.record) ? 'ATLAS RECORD BEATEN' : app.lastRecordImproved ? 'PERSONAL BEST' : 'BEST LAP';
    text(ctx, record, 1239, 624, 19, '#ffce67', 900, 'right');
    text(ctx, formatTime(best), 1239, 658, 27, '#fff2cb', 900, 'right');
  }
}

function drawClassificationPanel(ctx, entries, cupRun, offset) {
  const x = offset ? 654 : 26;
  const winnerTime = entries[0]?.driver.finishTime;
  roundRect(ctx, x, 157, 600, 345, 8, '#fff9e8e8', '#17364a', 3);
  text(ctx, `CLASSIFICATION   ${offset + 1}–${offset + 4}`, x + 20, 185, 26, '#17364a', 900);
  text(ctx, 'POS', x + 18, 220, 17, '#66805b', 900);
  text(ctx, 'DRIVER · MACHINE', x + 74, 220, 16, '#66805b', 900);
  text(ctx, 'TIME', x + 344, 220, 17, '#66805b', 900, 'right');
  text(ctx, 'GAP', x + 414, 220, 17, '#66805b', 900, 'right');
  text(ctx, 'BEST', x + 507, 220, 17, '#66805b', 900, 'right');
  text(ctx, 'PTS', x + 583, 220, 17, '#66805b', 900, 'right');
  entries.slice(offset, offset + 4).forEach((entry, index) => drawFinishRow(ctx, entry, cupRun, winnerTime, x, index));
}

function drawFinishRow(ctx, entry, cupRun, winnerTime, x, index) {
  const y = 266 + index * 64;
  ctx.fillStyle = entry.driver.isPlayer ? '#f7dda0' : index % 2 ? '#eaf0d8' : '#f4f1df';
  ctx.fillRect(x + 12, y - 25, 576, 55);
  const car = getCar(entry.driver.carId);
  text(ctx, `${entry.position}`, x + 32, y, 20, '#17364a', 900, 'center');
  ctx.fillStyle = car.color; ctx.beginPath(); ctx.arc(x + 60, y, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, entry.driver.name.toUpperCase(), x + 78, y - 8, 21, '#17364a', 900);
  const tyre = getTyreCompound(entry.driver.tyreId);
  text(ctx, `${car.name} · ${tyre.shortName}`, x + 78, y + 15, 16, '#49685b', 800);
  text(ctx, entry.driver.finishTime === null ? 'DNF' : formatTime(entry.driver.finishTime), x + 344, y, 18, '#17364a', 800, 'right');
  const gapText = entry.position === 1 ? 'WIN'
    : entry.driver.finishTime !== null && winnerTime !== null
      ? `+${(entry.driver.finishTime - winnerTime).toFixed(2)}s`
      : `+${entry.seconds.toFixed(2)}s`;
  text(ctx, gapText, x + 414, y, 18, '#b6553d', 800, 'right');
  const bestLap = entry.driver.lapTimes.length ? formatTime(Math.min(...entry.driver.lapTimes)) : 'NO LAP';
  text(ctx, bestLap, x + 507, y, 18, '#17364a', 800, 'right');
  const points = cupRun?.points[entry.driver.name] ?? RACE_POINTS[entry.position - 1];
  text(ctx, `${points}`, x + 583, y, 19, '#315d51', 900, 'right');
}

function drawRecordResult(ctx, race, app) {
  if (!race.player.lapTimes.length) {
    text(ctx, `NO LAP COMPLETED · ATLAS RECORD ${race.track.record}`, 48, 700, 16, '#a34e3b', 900);
    return;
  }
  const best = Math.min(...race.player.lapTimes);
  const atlas = recordTimeSeconds(race.track.record);
  const label = best < atlas ? 'NEW LAP RECORD' : app.lastRecordImproved ? 'NEW PERSONAL BEST' : 'PERSONAL BEST';
  text(ctx, `${label} · ${race.track.record} → ${formatTime(best)}`, 48, 700, 16, '#2d7d51', 900);
}

function drawLapPaceChart(ctx, race, gaps, app) {
  roundRect(ctx, 26, 514, 600, 192, 15, '#fff9e8', '#17364a', 3);
  text(ctx, 'LAP PACE · THREE DRIVERS', 48, 539, 22, '#17364a', 900);
  const chartColors = ['#e65343', '#2d8fa0', '#8284c2'];
  const chartDrivers = gaps.slice(0, 3).map((entry) => entry.driver);
  const chartValues = chartDrivers.flatMap((driver) => driver.lapTimes.slice(0, 3));
  if (chartValues.length === 0) {
    text(ctx, 'NO LAP SPLITS RECORDED', 326, 611, 20, '#a34e3b', 900, 'center');
    drawRecordResult(ctx, race, app);
    return;
  }
  const fastest = Math.min(...chartValues);
  const slowest = Math.max(...chartValues);
  const lapX = [87, 282, 478];
  ctx.strokeStyle = '#ccd7bc'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(68, 568); ctx.lineTo(532, 568); ctx.moveTo(68, 630); ctx.lineTo(532, 630); ctx.stroke();
  chartDrivers.forEach((driver, series) => drawLapSeries(ctx, driver, chartColors[series], fastest, slowest, lapX));
  for (let lap = 0; lap < 3; lap += 1) text(ctx, `L${lap + 1}`, lapX[lap], 645, 16, '#536b55', 800, 'center');
  chartDrivers.forEach((driver, index) => {
    const x = 50 + index * 175;
    ctx.fillStyle = chartColors[index]; ctx.fillRect(x, 667, 17, 6);
    text(ctx, driver.isPlayer ? 'YOU' : driver.name.toUpperCase(), x + 24, 670, 16, '#17364a', 800);
  });
  text(ctx, `${fastest.toFixed(1)}–${slowest.toFixed(1)} s`, 601, 539, 19, '#536b55', 800, 'right');
  drawRecordResult(ctx, race, app);
}

function drawLapSeries(ctx, driver, color, fastest, slowest, lapX) {
  const markers = [];
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath();
  for (let lap = 0; lap < 3; lap += 1) {
    if (lap >= driver.lapTimes.length) continue;
    const time = driver.lapTimes[lap];
    const x = lapX[lap];
    const y = 624 - ((time - fastest) / Math.max(.1, slowest - fastest)) * 49;
    if (lap === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    markers.push({ x, y });
  }
  ctx.stroke();
  for (const marker of markers) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRaceReadout(ctx, race) {
  roundRect(ctx, 654, 514, 600, 192, 15, '#dfecc9', '#597651', 3);
  text(ctx, 'RACE READOUT', 677, 540, 22, '#17364a', 900);
  text(ctx, `${race.player.cleanBoards} CLEAN BOARDS · ${race.player.lateBoards} LATE · ${race.player.skidScore} DRIFT POINTS`, 677, 572, 18, '#315d51', 800);
  const setup = getRaceSetup(race.setupId);
  const tyre = getTyreCompound(race.tyreId);
  const wear = Math.round(race.player.tyreState.wear * 100);
  fitText(ctx, `WEATHER ${race.weather.shortName} · WATER ${Math.round(race.weather.wetness * 100)}% · ${setup.name} · ${tyre.shortName} · WEAR ${wear}% · SLIPSTREAM +6% · SCRAPE −14 km/h · ${RIVALS.length} RIVALS`, 677, 603, 550, 16, '#315d51');
  text(ctx, `FLOW ${race.player.flowUses} BOOSTS · ${Math.round(race.player.flowDistance)} m · ${Math.round(race.player.flowEarned)} EARNED · FRAME ${Math.round(race.player.vehicleCondition.integrity)}% · ${race.player.contactCount} CONTACTS`, 677, 625, 16, '#315d51', 800);
  const bestSectors = race.player.bestSectorTimes
    .map((time, index) => Number.isFinite(time) ? `S${index + 1} ${time.toFixed(2)} s` : null)
    .filter(Boolean);
  text(ctx, bestSectors.length ? `BEST SECTORS · ${bestSectors.join(' · ')}` : 'NO SECTORS RECORDED', 677, 642, 16, '#a34e3b', 800);
  const event = race.eventResult;
  fitText(ctx, event
    ? `EVENT · ${event.name} · ${event.tier ?? 'MISSED'} · ${event.points} CUP PTS`
    : race.track.corners.map((corner) => corner.name).join(' · '), 677, 674, 550, 15, '#17364a');
}

function drawPointsStrip(ctx, app, gaps, standings) {
  roundRect(ctx, 26, 714, 1226, 74, 12, '#fff7dd', '#17364a', 2);
  text(ctx, app.cupRun ? `CUP STANDINGS ${app.cupRun.round}/3` : 'RACE POINTS', 48, 735, 19, '#17364a', 900);
  const rows = standings.length ? standings : gaps.map((entry, index) => ({ name: entry.driver.name, points: RACE_POINTS[index] }));
  rows.slice(0, 4).forEach((entry, index) => text(ctx, `${index + 1} ${entry.name} ${entry.points} pts`, 250 + index * 226, 735, 17, index === 0 ? '#cf573e' : '#315d51', 800));
  const nextTrackId = app.cupRun && app.cupRun.round < app.cupRun.tracks.length
    ? app.cupRun.tracks[app.cupRun.round]
    : TRACKS[(TRACKS.findIndex((track) => track.id === app.race.track.id) + 1) % TRACKS.length].id;
  const nextTrack = TRACKS.find((track) => track.id === nextTrackId);
  const finishedCup = app.cupRun && app.cupRun.round >= app.cupRun.tracks.length;
  const nextLabel = finishedCup ? 'CUP COMPLETE · CHOOSE NEXT CUP AT CIRCUIT SELECT'
    : `NEXT · ${nextTrack.name} · ENTER NEXT TRACK`;
  text(ctx, 'C · ' + (app.race.showClassification ? 'FINISH CAMERA' : 'CLASSIFICATION'), 48, 775, 18, '#315d51', 900);
  text(ctx, `${nextLabel} · R RESTART`, 1198, 775, 17, '#17364a', 900, 'right');
}

function drawFinishMoment(ctx, race, gaps) {
  ctx.save(); ctx.translate(640, 119);
  ctx.beginPath(); ctx.rect(-575, -32, 1150, 64); ctx.clip();
  ctx.fillStyle = '#dcebc2'; ctx.fillRect(-575, -32, 1150, 64);
  ctx.fillStyle = '#50785a'; ctx.fillRect(-575, 19, 1150, 13);
  ctx.fillStyle = '#445f68'; ctx.fillRect(-575, -24, 1150, 46);
  ctx.fillStyle = '#eadbb8'; ctx.fillRect(-575, -27, 1150, 3);
  ctx.fillRect(-575, 22, 1150, 3);
  for (let row = 0; row < 6; row += 1) {
    ctx.fillStyle = '#17364a'; ctx.fillRect(-4, -24 + row * 8, 8, 8);
    ctx.fillStyle = '#fffdf1'; ctx.fillRect(4, -24 + row * 8, 8, 8);
    if (row % 2 === 0) {
      ctx.fillStyle = '#fffdf1'; ctx.fillRect(-4, -24 + row * 8, 8, 8);
      ctx.fillStyle = '#17364a'; ctx.fillRect(4, -24 + row * 8, 8, 8);
    }
  }
  const pair = photoFinishPair(race, gaps.map((entry) => entry.driver));
  if (pair) {
    const scale = .75;
    const pixelsPerMeter = Math.min(16, 280 / Math.max(1, pair.separation));
    for (const participant of [pair.challenger, pair.winner]) {
      const car = getCar(participant.driver.carId);
      const x = -participant.metersToLine * pixelsPerMeter - frontBumperOffset(car) * scale;
      const y = participant.frame.lane * .55;
      drawCar(ctx, { x, y, angle: 0 }, car, { scale });
    }
    text(ctx, `${pair.winner.driver.name.toUpperCase()} AT THE LINE`, -556, 0, 24, '#fff2ca', 900);
    text(ctx, `${pair.separation.toFixed(2)} m TO ${pair.challenger.driver.name.toUpperCase()}`, 552, 0, 22, '#fff2ca', 900, 'right');
  } else {
    const leader = gaps[0].driver;
    const car = getCar(leader.carId);
    drawCar(ctx, { x: -frontBumperOffset(car) * .85, y: leader.lane * .4, angle: 0 }, car, { scale: .85 });
    text(ctx, `${leader.name.toUpperCase()} AT THE LINE`, -556, 0, 24, '#fff2ca', 900);
  }
  ctx.restore();
}
