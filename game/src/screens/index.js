import { drawTitle } from './title.js';
import { drawSelect } from './select.js';
import { drawGrid } from './grid.js';
import { drawRace } from './race.js';
import { drawResults } from './results.js';
import { drawRecordsScreen } from './records.js';
import { drawChampionships } from './championships.js';
import { drawEventRecords } from './eventRecords.js';
import { roundRect, text } from '../ui/primitives.js';

export function renderGame(ctx, app) {
  if (app.screen === 'select') return drawSelect(ctx, app);
  if (app.screen === 'records' || app.screen === 'rivalRecords') return drawRecordsScreen(ctx, app);
  if (app.screen === 'championships') return drawChampionships(ctx, app);
  if (app.screen === 'eventRecords') return drawEventRecords(ctx, app);
  if (app.screen === 'grid') return drawGrid(ctx, app);
  if (app.screen === 'race') return drawRace(ctx, app);
  if (app.screen === 'results') return drawResults(ctx, app);
  if (app.screen === 'pause') {
    drawRace(ctx, app);
    roundRect(ctx, 430, 290, 420, 210, 22, '#fff5d9', '#17364a', 4);
    text(ctx, 'RACE PAUSED', 640, 346, 42, '#17364a', 900, 'center');
    text(ctx, 'ENTER · RESUME     R · RESTART     M · MUTE', 640, 416, 21, '#45624e', 800, 'center');
    return;
  }
  drawTitle(ctx, app);
}
