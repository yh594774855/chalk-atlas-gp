import { CUPS } from '../data/cups.js';
import { getCar } from '../data/cars.js';
import { getTrack } from '../data/tracks.js';
import { cupOrder } from '../scoring/cupPoints.js';
import { roundRect, text } from '../ui/primitives.js';
import { trackEventFor } from '../data/trackEvents.js';

const INK = '#203d42';
const PAPER = '#fcf4dc';
const GOLD = '#ffd16a';

function standing(position) {
  return ['1st', '2nd', '3rd'][position - 1] ?? `${position}th`;
}

function drawCupTabs(ctx, selected, book) {
  CUPS.forEach((cup, index) => {
    const x = 34 + index * 304;
    const active = selected.id === cup.id;
    const trophy = book.trophies[cup.id];
    const run = book.active[cup.id];
    ctx.fillStyle = active ? INK : '#dde7cf';
    ctx.fillRect(x, 123, 292, 85);
    ctx.fillStyle = cup.palette[0];
    ctx.fillRect(x, 123, 7, 85);
    text(ctx, cup.name, x + 19, 150, 22, active ? PAPER : INK, 900);
    const summary = run ? `Round ${run.round + 1} of ${run.tracks.length}` :
      trophy ? `Best finish · ${standing(trophy.best.position)}` : cup.biome;
    text(ctx, summary, x + 19, 183, 18, active ? '#a6d3bd' : '#436c61', 800);
  });
}

function drawCupRoute(ctx, cup, run) {
  text(ctx, 'CUP ROUTE', 42, 261, 21, '#48766a', 900);
  const ids = run?.tracks ?? cup.tracks;
  ids.forEach((id, index) => {
    const track = getTrack(id);
    const result = run?.results[index];
    const y = 306 + index * 95;
    const current = index === (run?.round ?? 0);
    ctx.fillStyle = current ? '#f3ca72' : '#e1e9d4';
    ctx.fillRect(36, y - 23, 556, 79);
    text(ctx, `${index + 1}`, 59, y + 8, 35, current ? '#9d552f' : '#668879', 900);
    text(ctx, track.name, 111, y - 1, 26, INK, 900);
    const event = trackEventFor(track.id);
    const badge = result ? `${result.eventTier ?? 'MISSED'} · +${result.eventPoints ?? 0} pts` : event.description;
    text(ctx, `${event.name} · ${badge}`, 111, y + 31, 16, '#4b6a60', 800);
  });
}

function drawChampionshipStandings(ctx, run) {
  text(ctx, 'CHAMPIONSHIP STANDINGS', 646, 261, 21, '#48766a', 900);
  const order = cupOrder(run);
  order.forEach((driver, index) => {
    const y = 295 + index * 34;
    ctx.fillStyle = driver.name === 'YOU' ? '#fad683' : index % 2 ? '#e3ead8' : '#f0eedc';
    ctx.fillRect(642, y - 13, 588, 31);
    text(ctx, String(driver.position), 660, y + 2, 20, INK, 900);
    text(ctx, driver.name, 717, y + 2, 19, INK, 800);
    text(ctx, `${driver.points} pts`, 1210, y + 2, 20, INK, 900, 'right');
  });
}

function drawCupTrophy(ctx, cup, trophy) {
  text(ctx, trophy ? 'CHAMPIONSHIP RECORD' : 'CUP CIRCUITS', 646, 261, 21, '#48766a', 900);
  if (!trophy) {
    cup.tracks.forEach((id, index) => {
      const track = getTrack(id);
      const x = 650 + index * 195;
      const p = new Path2D();
      track.points.forEach(([u, v], i) => {
        if (!i) p.moveTo(x + u * 164, 320 + v * 115);
        else p.lineTo(x + u * 164, 320 + v * 115);
      });
      p.closePath();
      ctx.strokeStyle = cup.palette[1]; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(p);
      text(ctx, track.name, x + 82, 470, 17, INK, 900, 'center');
    });
    return;
  }
  const best = trophy.best;
  text(ctx, standing(best.position).toUpperCase(), 647, 345, 73, '#bd5439', 900);
  text(ctx, `${best.points} points · ${getCar(best.carId).name}`, 650, 414, 28, INK, 900);
  text(ctx, `${trophy.completed} completed · best in season ${best.season}`, 651, 465, 20, '#476d60', 800);
  text(ctx, `Round finishes   ${best.finishes.map(standing).join('   /   ')}`, 651, 509, 21, INK, 800);
}

export function drawChampionships(ctx, app) {
  const cup = CUPS[app.bookTab ?? 0];
  const run = app.championships.active[cup.id];
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 97);
  text(ctx, 'CUP CHAMPIONSHIPS', 35, 47, 42, PAPER, 900);
  const wins = Object.values(app.championships.trophies).filter(t => t.best.position === 1).length;
  text(ctx, `${wins}/${CUPS.length} CUPS WON`, 1236, 51, 26, GOLD, 900, 'right');
  drawCupTabs(ctx, cup, app.championships);
  drawCupRoute(ctx, cup, run);
  if (run?.round) drawChampionshipStandings(ctx, run);
  else drawCupTrophy(ctx, cup, app.championships.trophies[cup.id]);
  text(ctx, cup.biome.toUpperCase(), 40, 611, 24, INK, 900);
  text(ctx, cup.surface, 40, 645, 20, '#527968', 800);
  roundRect(ctx, 36, 704, 270, 62, 6, '#dce6cd');
  text(ctx, 'CIRCUIT SELECT', 171, 735, 21, INK, 900, 'center');
  roundRect(ctx, 782, 704, 450, 62, 6, GOLD);
  text(ctx, run ? `RESUME ROUND ${run.round + 1}` : 'ENTER CUP', 1007, 735, 24, INK, 900, 'center');
}

export function chooseChampionship(app) {
  const cup = CUPS[app.bookTab ?? 0];
  const run = app.championships.active[cup.id];
  app.mode = 'GRAND PRIX';
  app.track = getTrack(run ? run.tracks[run.round] : cup.tracks[0]);
  if (run?.carId) app.car = getCar(run.carId);
}

export function hitChampionships(app, x, y, startRace) {
  if (y >= 123 && y <= 208 && x >= 34) {
    const column = Math.floor((x - 34) / 304);
    if (column < CUPS.length && (x - 34) % 304 <= 292) app.bookTab = column;
  }
  if (y < 704 || y > 766) return;
  if (x >= 36 && x <= 306) app.screen = 'select';
  if (x >= 782 && x <= 1232) {
    chooseChampionship(app);
    startRace();
  }
}
