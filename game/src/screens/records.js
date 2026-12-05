import { CUPS } from '../data/cups.js';
import { TRACKS } from '../data/tracks.js';
import { CHALLENGES } from '../data/challenges.js';
import { drawPaper, roundRect, text } from '../ui/primitives.js';
import { formatRecordSeconds, rankedRivalRecords } from '../scoring/records.js';
import { fitText, formatTime } from '../ui/hud.js';
import { RIVALS } from '../data/rivals.js';
import { getCar } from '../data/cars.js';

export function drawRecordsScreen(ctx, app) {
  if (app.screen === 'rivalRecords') return drawRivalRecords(ctx, app);
  drawPaper(ctx, '#f0e2b4');
  roundRect(ctx, 22, 19, 1236, 75, 17, '#fff5d8', '#17364a', 3);
  text(ctx, 'ATLAS RECORDS · LICENCE MEDALS', 46, 57, 36, '#17364a', 900);
  text(ctx, `${app.medalProgress}/40 EARNED`, 1230, 57, 26, '#2d7d51', 900, 'right');
  text(ctx, 'BEST LAP BY CIRCUIT', 40, 125, 22, '#17364a', 900);
  text(ctx, 'V · RIVALRY LEDGER', 1230, 125, 18, '#17364a', 900, 'right');

  TRACKS.forEach((track, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 32 + column * 376;
    const y = 148 + row * 85;
    const cup = CUPS.find((item) => item.id === track.cup);
    const best = app.records[track.id];
    roundRect(ctx, x, y, 360, 73, 10, '#fff9e7', '#87936e', 2);
    ctx.fillStyle = cup.palette[0]; ctx.beginPath(); ctx.arc(x + 23, y + 23, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cup.palette[1]; ctx.beginPath(); ctx.arc(x + 42, y + 23, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, track.name, x + 60, y + 22, 18, '#17364a', 900);
    text(ctx, best ? formatRecordSeconds(best) : track.record, x + 346, y + 22, 20, best ? '#2d7d51' : '#536b55', 900, 'right');
    const apexBook = app.apexRecords?.[track.id] ?? {};
    const stamped = Object.keys(apexBook).length;
    const bestApex = Math.max(0, ...Object.values(apexBook));
    const stampSummary = stamped ? `${stamped}/${track.precisionCorners.length} STAMPED · BEST ${bestApex} PTS` : `${track.precisionCorners.length} APEX STAMPS AVAILABLE`;
    text(ctx, stampSummary, x + 15, y + 45, 14, '#416353', 900);
    fitText(ctx, track.corners.map((corner) => corner.name).join(' · '), x + 15, y + 63, 330, 14, '#7a593d');
  });

  CHALLENGES.forEach((challenge, index) => {
    const column = index % 5;
    const row = Math.floor(index / 5);
    const x = 830 + column * 82;
    const y = 149 + row * 64;
    const attempt = app.licenceRecords?.[challenge.id];
    const earned = index < app.medalProgress || attempt?.earned;
    roundRect(ctx, x, y, 76, 61, 8, earned ? '#f6d479' : '#fff9e7', earned ? '#9b6c2d' : '#9aa17b', 2);
    text(ctx, String(index + 1).padStart(2, '0'), x + 38, y + 15, 16, earned ? '#8c482f' : '#71806a', 900, 'center');
    text(ctx, challenge.unit.toUpperCase(), x + 38, y + 37, 16, '#17364a', 900, 'center');
    text(ctx, attempt?.grade ?? 'UNTRIED', x + 38, y + 53, 14, earned ? '#694c27' : '#617568', 900, 'center');
  });

  const current = CHALLENGES[app.medalProgress];
  roundRect(ctx, 830, 660, 406, 68, 11, '#dfecc9', '#597651', 2);
  if (current) {
    const attempt = app.licenceRecords?.[current.id];
    text(ctx, `NEXT · ${current.title}`, 1033, 676, 16, '#17364a', 900, 'center');
    text(ctx, `TARGET ${current.target} ${current.metricLabel}`, 1033, 698, 15, '#315d51', 900, 'center');
    text(ctx, `ATTEMPTS ${attempt?.attempts ?? 0} · BEST ${attempt?.best ?? 0} · ${attempt?.grade ?? 'UNTRIED'}`, 1033, 719, 14, '#315d51', 900, 'center');
  } else {
    text(ctx, 'ATLAS LICENCE · ALL TRIALS COMPLETE', 1033, 694, 16, '#17364a', 900, 'center');
    text(ctx, '40/40 MEDALS EARNED', 1033, 716, 14, '#315d51', 900, 'center');
  }
  roundRect(ctx, 32, 735, 365, 48, 6, '#dbe6c8');
  text(ctx, 'CIRCUIT SELECT', 215, 759, 18, '#17364a', 900, 'center');
  roundRect(ctx, 431, 735, 365, 48, 6, '#dbe6c8');
  text(ctx, 'TRACK EVENTS · 12', 614, 759, 18, '#17364a', 900, 'center');
  roundRect(ctx, 830, 735, 406, 48, 6, '#f6be45');
  text(ctx, 'CUP CHAMPIONSHIPS', 1033, 759, 18, '#17364a', 900, 'center');
}

function drawRivalRecords(ctx, app) {
  drawPaper(ctx, '#f0e2b4');
  roundRect(ctx, 22, 19, 1236, 75, 17, '#fff5d8', '#17364a', 3);
  text(ctx, 'RIVALRY LEDGER · HEAD-TO-HEAD RECORDS', 46, 57, 34, '#17364a', 900);
  const entries = rankedRivalRecords(app.rivalRecords, RIVALS);
  const duels = entries.reduce((sum, entry) => sum + (entry.record.races ?? 0), 0);
  text(ctx, `${duels} FIELD DUELS · CLOSEST RIVAL FIRST`, 1230, 57, 18, '#2d7d51', 900, 'right');
  text(ctx, 'YOU WIN A DUEL WHEN YOUR FINISH TIME BEATS THE RIVAL · PHOTO FINISH ≤0.25 s', 40, 121, 18, '#315d51', 800);

  entries.forEach((entry, index) => drawRivalRecordRow(ctx, entry, index));
  roundRect(ctx, 32, 724, 1216, 58, 10, '#dbe6c8', '#597651', 2);
  text(ctx, 'ENTER / ESC · BACK TO TRACK RECORDS', 640, 753, 20, '#17364a', 900, 'center');
}

function drawRivalRecordRow(ctx, entry, index) {
  const record = entry.record;
  const car = getCar(entry.car);
  const y = 143 + index * 80;
  roundRect(ctx, 32, y, 1216, 68, 10, index === 0 && record.races ? '#f6e2ad' : '#fff9e7', '#87936e', 2);
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.arc(58, y + 25, 11, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, String(index + 1).padStart(2, '0'), 85, y + 27, 18, '#71806a', 900);
  text(ctx, entry.name.toUpperCase(), 111, y + 25, 22, '#17364a', 900);
  text(ctx, `${entry.style.toUpperCase()} · ${car.name.toUpperCase()}`, 111, y + 49, 16, '#49685b', 800);
  text(ctx, `${record.playerWins ?? 0} YOU · ${record.rivalWins ?? 0} RIVAL · ${record.draws ?? 0} TIED`, 457, y + 25, 19, '#17364a', 900);
  text(ctx, `${record.photoFinishes ?? 0} PHOTO FINISHES · STREAK ${formatStreak(record.streak ?? 0)}`, 457, y + 49, 16, '#49685b', 800);
  const lastTrack = TRACKS.find(track => track.id === record.lastTrack);
  const recent = lastTrack ? `${lastTrack.name} · ${record.lastResult} ${formatRivalGap(record.lastGap)}` : 'NO DUELS RECORDED';
  text(ctx, recent, 1222, y + 25, 17, '#315d51', 900, 'right');
  const best = record.bestWinMargin ? `BEST WIN ${formatTime(record.bestWinMargin)}` : 'BEST WIN —';
  const defeat = record.worstDefeatMargin ? ` · LARGEST LOSS ${formatTime(record.worstDefeatMargin)}` : '';
  fitText(ctx, `${best}${defeat}`, 784, y + 49, 438, 15, '#8b573c');
}

function formatStreak(value) {
  if (!value) return 'EVEN';
  return value > 0 ? `${value} YOU` : `${Math.abs(value)} RIVAL`;
}

function formatRivalGap(gap) {
  if (!Number.isFinite(gap)) return 'DNF';
  if (gap === 0) return '0.00 s';
  return `${gap > 0 ? '+' : '−'}${Math.abs(gap).toFixed(2)} s`;
}
