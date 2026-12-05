import { TRACK_EVENTS } from '../data/trackEvents.js';
import { getTrack } from '../data/tracks.js';
import { roundRect, text } from '../ui/primitives.js';
import { fitText } from '../ui/hud.js';

const DARK = '#203c43';
const CREAM = '#fff4d9';

function eventGrade(ctx, event, record) {
  if (!record) {
    text(ctx, 'NO ATTEMPTS · 0 GOLD / 0 MEDALS', 26, 121, 15, '#526e63', 800);
    return;
  }
  const top = record.gold ? 'GOLD' : record.silver ? 'SILVER' : 'NO MEDAL';
  const color = record.gold ? '#ba6d38' : record.silver ? '#4f8570' : '#64766a';
  text(ctx, `${top} · ${record.gold} GOLD / ${record.silver} MEDALS`, 26, 113, 15, color, 900);
  text(ctx, `${record.attempts} ATTEMPTS · BEST ${record.best} ${event.unit}`, 26, 132, 14, DARK, 800);
}

function drawWeekendCard(ctx, app, event, index) {
  const column = index % 3;
  const row = Math.floor(index / 3);
  const x = 28 + column * 410;
  const y = 111 + row * 150;
  const track = getTrack(event.trackId);
  const record = app.events[event.id];
  roundRect(ctx, x, y, 394, 139, 7, record?.gold ? '#f8e6b1' : '#fff9e9', '#6d8670', 2);
  ctx.fillStyle = '#395964';
  ctx.fillRect(x, y, 7, 139);
  text(ctx, `${String(index + 1).padStart(2, '0')} · ${track.name}`, x + 26, y + 20, 15, '#668071', 800);
  text(ctx, event.name, x + 26, y + 45, 19, DARK, 900);
  text(ctx, event.corner, x + 26, y + 69, 15, '#5c766a', 900);
  const threshold = event.rule === 'max'
    ? `SILVER ≤${event.target} · GOLD ≤${event.goldTarget} ${event.unit}`
    : `SILVER ${event.target} · GOLD ${event.goldTarget} ${event.unit}`;
  fitText(ctx, threshold, x + 26, y + 91, 351, 14, '#80623d');
  ctx.save();
  ctx.translate(x, y);
  eventGrade(ctx, event, record);
  ctx.restore();
}

export function drawEventRecords(ctx, app) {
  ctx.fillStyle = '#f1e5c5';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, 1280, 91);
  text(ctx, 'CIRCUIT WEEKENDS', 32, 48, 42, CREAM, 900);
  const medals = Object.values(app.events).reduce((sum, record) => sum + (record?.gold ?? 0), 0);
  text(ctx, `${medals} GOLD MEDALS · ${TRACK_EVENTS.length} TRACK EVENTS`, 1245, 48, 21, '#ffd06e', 900, 'right');
  TRACK_EVENTS.forEach((event, index) => drawWeekendCard(ctx, app, event, index));
  roundRect(ctx, 31, 714, 339, 48, 5, '#dbe5cf');
  text(ctx, 'ATLAS RECORDS', 200, 738, 19, DARK, 900, 'center');
  roundRect(ctx, 471, 714, 339, 48, 5, '#dbe5cf');
  text(ctx, 'CIRCUIT SELECT', 640, 738, 19, DARK, 900, 'center');
  roundRect(ctx, 910, 714, 339, 48, 5, '#f3c961');
  text(ctx, 'CUP CHAMPIONSHIPS', 1079, 738, 19, DARK, 900, 'center');
  text(ctx, 'BEST EVENT RESULT COUNTS · EACH CIRCUIT KEEPS ITS OWN SEASON HISTORY', 640, 784, 16, '#446b5d', 800, 'center');
}

export function hitEventRecords(app, x, y) {
  if (y < 714 || y > 762) return;
  if (x >= 31 && x <= 370) app.screen = 'records';
  else if (x >= 471 && x <= 810) app.screen = 'select';
  else if (x >= 910 && x <= 1249) {
    app.bookTab = 0;
    app.screen = 'championships';
  }
}
