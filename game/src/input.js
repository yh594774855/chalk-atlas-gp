import { hitSelect } from './screens/select.js';
import { TRACKS } from './data/tracks.js';
import { CUPS } from './data/cups.js';
import { chooseChampionship, hitChampionships } from './screens/championships.js';
import { hitEventRecords } from './screens/eventRecords.js';
import { cycleRaceSetup } from './data/raceSetups.js';
import { prepareCarForSetup } from './physics/vehicleSetup.js';
import { cycleTyreCompound } from './data/tyreCompounds.js';
import { createTyreCondition } from './physics/tyreWear.js';

const pressed = new Set();

export function installInput(canvas, app, startRace, restartRace, saveProgress) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (pressed.has(key)) return;
    pressed.add(key);
    if (key === 'enter') {
      if (app.screen === 'title') app.screen = 'select';
      else if (app.screen === 'select') startRace();
      else if (app.screen === 'pause') app.screen = 'race';
      else if (app.screen === 'records') app.screen = 'select';
      else if (app.screen === 'rivalRecords') app.screen = 'records';
      else if (app.screen === 'championships') { chooseChampionship(app); startRace(); }
      else if (app.screen === 'eventRecords') app.screen = 'records';
      else if (app.screen === 'results') {
        if (app.mode === 'GRAND PRIX' && app.cupRun && app.cupRun.round < app.cupRun.tracks.length) {
          app.track = TRACKS.find((track) => track.id === app.cupRun.tracks[app.cupRun.round]);
          startRace();
        } else if (app.mode === 'GRAND PRIX' && app.cupRun) app.screen = 'select';
        else {
          const index = TRACKS.findIndex((track) => track.id === app.track.id);
          app.track = TRACKS[(index + 1) % TRACKS.length];
          startRace();
        }
      }
    }
    if (key === 'escape') {
      if (app.screen === 'race') app.screen = 'pause';
      else if (app.screen === 'pause') app.screen = 'race';
      else if (app.screen === 'select') app.screen = 'title';
      else if (app.screen === 'rivalRecords') app.screen = 'records';
      else if (app.screen === 'records' || app.screen === 'championships' || app.screen === 'eventRecords') app.screen = 'select';
    }
    if (key === 'v') {
      if (app.screen === 'records') app.screen = 'rivalRecords';
      else if (app.screen === 'rivalRecords') app.screen = 'records';
    }
    if (app.screen === 'championships' && ['arrowleft', 'arrowright'].includes(key)) {
      app.bookTab = ((app.bookTab ?? 0) + (key === 'arrowleft' ? -1 : 1) + CUPS.length) % CUPS.length;
    }
    if (key === 'r' && ['race', 'results', 'pause'].includes(app.screen)) restartRace();
    if (key === 'c' && app.screen === 'results' && !app.race.ghost) {
      app.race.showClassification = !app.race.showClassification;
    }
    if (key === 'r' && app.screen === 'select') app.screen = 'records';
    if (key === 'm') app.muted = app.audio.toggleMute();
    if (app.screen === 'select' && ['q', 'e'].includes(key)) {
      const direction = key === 'e' ? 1 : -1;
      app.setupId = cycleRaceSetup(app.setupId, direction);
      syncSelectedLoadout(app);
      saveProgress();
    }
    if (app.screen === 'select' && key === 't') {
      app.tyreId = cycleTyreCompound(app.tyreId);
      syncSelectedLoadout(app);
      saveProgress();
    }
    if (app.screen === 'select' && key === 'g') app.garagePage = (app.garagePage + 1) % 2;
  });
  window.addEventListener('keyup', (event) => pressed.delete(event.key.toLowerCase()));
  canvas.addEventListener('blur', () => pressed.clear());
  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * (canvas.width / bounds.width);
    const y = (event.clientY - bounds.top) * (canvas.height / bounds.height);
    if (app.screen === 'title') { app.screen = 'select'; return; }
    if (app.screen === 'select') {
      const setupBeforeClick = app.setupId;
      const tyreBeforeClick = app.tyreId;
      if (hitSelect(app, x, y) === 'start') startRace();
      else if (setupBeforeClick !== app.setupId || tyreBeforeClick !== app.tyreId) {
        syncSelectedLoadout(app);
        saveProgress();
      }
      return;
    }
    if (app.screen === 'pause') { app.screen = 'race'; return; }
    if (app.screen === 'eventRecords') { hitEventRecords(app, x, y); return; }
    if (app.screen === 'championships') { hitChampionships(app, x, y, startRace); return; }
    if (app.screen === 'records') {
      if (x >= 830 && x <= 1236 && y >= 105 && y <= 140) app.screen = 'rivalRecords';
      else if (x >= 830 && x <= 1236 && y >= 735 && y <= 783) {
        app.bookTab = Math.max(0, CUPS.findIndex(cup => cup.id === app.track.cup));
        app.screen = 'championships';
      } else if (x >= 431 && x <= 796 && y >= 735 && y <= 783) app.screen = 'eventRecords';
      else if (x >= 32 && x <= 397 && y >= 735 && y <= 783) app.screen = 'select';
      return;
    }
    if (app.screen === 'rivalRecords') { app.screen = 'records'; return; }
    if (app.screen === 'results') {
      if (!app.race.ghost && y >= 752 && x >= 25 && x < 330) {
        app.race.showClassification = !app.race.showClassification;
        return;
      }
      if (y > 710) {
        if (app.mode === 'GRAND PRIX' && app.cupRun && app.cupRun.round < app.cupRun.tracks.length) {
          app.track = TRACKS.find((track) => track.id === app.cupRun.tracks[app.cupRun.round]);
          startRace();
        } else if (app.mode === 'GRAND PRIX' && app.cupRun) app.screen = 'select';
        else {
          const index = TRACKS.findIndex((track) => track.id === app.track.id);
          app.track = TRACKS[(index + 1) % TRACKS.length];
          startRace();
        }
      } else app.screen = 'select';
    }
  });
}

function syncSelectedLoadout(app) {
  app.race.setupId = app.setupId;
  app.race.playerCar = prepareCarForSetup(app.car, app.setupId);
  app.race.tyreId = app.tyreId;
  app.race.player.tyreId = app.tyreId;
  app.race.player.tyreState = createTyreCondition();
}

export function readInput() {
  return {
    left: pressed.has('arrowleft') || pressed.has('a'),
    right: pressed.has('arrowright') || pressed.has('d'),
    throttle: pressed.has('arrowup') || pressed.has('w'),
    brake: pressed.has('arrowdown') || pressed.has('s'),
    drift: pressed.has(' '),
    boost: pressed.has('x'),
  };
}
