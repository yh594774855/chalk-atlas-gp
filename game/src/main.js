import { createClock, advanceClock } from './core/clock.js';
import { CARS, getCar } from './data/cars.js';
import { TRACKS, getTrack } from './data/tracks.js';
import { createRace } from './race/state.js';
import { updateRace } from './race/director.js';
import { updateEffects } from './fx.js';
import { renderGame } from './screens/index.js';
import { installInput, readInput } from './input.js';
import { seedFromQuery } from './random.js';
import { createEngineAudio } from './audio.js';
import { raceOrder } from './race/finishOrder.js';
import { CHALLENGES } from './data/challenges.js';
import { closestRivalDuel, recordRivalResults, updatePersonalRecord } from './scoring/records.js';
import { completeLicenceChallenge, updateLicenceRecords } from './scoring/licence.js';
import { awardCupPoints, cupComplete } from './scoring/cupPoints.js';
import { loadChampionshipBook, prepareCupGrid, storeCupRound } from './scoring/championshipBook.js';
import { STEP_SECONDS } from './config.js';
import { runStartLights, startSignals } from './race/startLights.js';
import { recordTrackEvent, scoreTrackEvent } from './scoring/trackEvents.js';
import { getRaceSetup } from './data/raceSetups.js';
import { getTyreCompound } from './data/tyreCompounds.js';
import { photoFinishPair } from './race/photoFinish.js';
import { raceStory } from './ui/hud.js';
import { mergeApexRecords } from './race/apexStamps.js';
import { raceStoryMoments } from './race/raceChronicle.js';

const canvas = document.querySelector('#race-view');
const ctx = canvas.getContext('2d', { alpha: false });
const query = new URLSearchParams(location.search);
const seed = seedFromQuery(location.search);
const stored = loadProgress();
const championships = loadChampionshipBook(stored.championships);
const resumed = !query.has('track') && !query.has('car') && championships.active[championships.lastCup];
const firstTrack = getTrack(query.get('track') ?? (resumed && resumed.tracks[resumed.round]));
const firstCar = getCar(query.get('car') ?? (resumed && resumed.carId));
const firstSetup = getRaceSetup(stored.setupId).id;
const firstTyre = getTyreCompound(stored.tyreId).id;
const app = {
  seed, track: firstTrack, car: firstCar, setupId: firstSetup, tyreId: firstTyre,
  garagePage: Math.floor(CARS.indexOf(firstCar) / 4),
  mode: resumed ? 'GRAND PRIX' : 'QUICK RACE', screen: 'title',
  race: createRace({ seed, trackId: firstTrack.id, carId: firstCar.id, setupId: firstSetup, tyreId: firstTyre, mode: 'QUICK RACE' }),
  startTimer: 0, medalProgress: stored.medalProgress, records: stored.records, ghosts: stored.ghosts, sectorRecords: stored.sectorRecords,
  championships, events: stored.events ?? {}, apexRecords: stored.apexRecords ?? {}, rivalRecords: stored.rivalRecords ?? {},
  licenceRecords: stored.licenceRecords ?? {},
  cupRun: null, cupComplete: false, lastRecordImproved: false,
  clock: createClock(), audio: createEngineAudio(), muted: false,
};

function startRace(replay = false) {
  const cupRound = app.mode === 'GRAND PRIX' ? prepareCupGrid(app, replay) : null;
  if (cupRound === null) app.cupRun = null;
  app.cupComplete = false;
  app.lastRecordImproved = false;
  const recordSeconds = app.records[app.track.id];
  app.race = createRace({
    seed: app.seed, trackId: app.track.id, carId: app.car.id, mode: app.mode,
    setupId: app.setupId, tyreId: app.tyreId,
    recordSeconds, ghostSamples: app.ghosts[app.track.id], sectorRecords: app.sectorRecords,
  });
  app.race.cupRound = cupRound;
  app.startTimer = 0;
  app.race.startTimer = 0;
  app.screen = 'grid';
  if (cupRound !== null) saveProgress();
  app.audio.start();
}

function restartRace() {
  startRace(true);
}

installInput(canvas, app, startRace, restartRace, saveProgress);

if (query.has('shot')) {
  const { stageScreenshot } = await import('./shots.js');
  stageScreenshot(app, query.get('shot'));
}

if (query.get('debug') === '1') {
  window.__debug = {
    get screen() { return app.screen; },
    get trackId() { return app.track.id; },
    get carId() { return app.car.id; },
    get garagePage() { return app.garagePage; },
    get gridCarCount() { return app.race.rivals.length + 1; },
    get startLights() { return startSignals(app.race.startTimer); },
    get chaseCameraBack() { return app.race.cameraBack ?? 0; },
    get showClassification() { return Boolean(app.race.showClassification); },
    get storyCaption() { return raceStory(app.race); },
    get progress() { return app.race.player.progress; },
    get speed() { return app.race.player.speed; },
    get position() { return app.race.player.lane; },
    get lap() { return Math.floor(app.race.player.progress / app.race.trackMeters) + 1; },
    get finished() { return app.race.finished; },
    get rank() { return raceOrder(app.race).findIndex((driver) => driver.isPlayer) + 1; },
    get standings() { return raceOrder(app.race).map((driver) => ({ name: driver.name, meters: Math.round(driver.progress), speed: Math.round(driver.speed) })); },
    get rivalPasses() { return app.race.rivals.reduce((total, driver) => total + driver.passCount, 0); },
    get rivalIntents() { return app.race.rivals.map((driver) => ({ name: driver.name, intent: driver.trafficIntent })); },
    get setupId() { return app.setupId; },
    get tyreId() { return app.tyreId; },
    get raceSetupId() { return app.race.setupId; },
    get raceTyreId() { return app.race.tyreId; },
    get tyreReadout() { return { wear: app.race.player.tyreState.wear, temperature: app.race.player.tyreState.temperature }; },
    get weather() { return { id: app.race.weather.id, wetness: app.race.weather.wetness, wind: app.race.weather.windSpeed }; },
    get tunedCar() { return { accel: app.race.playerCar.accel, topSpeed: app.race.playerCar.topSpeed, grip: app.race.playerCar.grip, brake: app.race.playerCar.brake, drift: app.race.playerCar.drift }; },
    get classification() { return raceOrder(app.race).map(driver => ({ name: driver.name, time: driver.finishTime, laps: driver.lapTimes })); },
    get finishMoment() {
      const pair = photoFinishPair(app.race, raceOrder(app.race));
      return pair && {
        winner: pair.winner.driver.name,
        challenger: pair.challenger.driver.name,
        atLine: pair.winner.metersToLine,
        behindLine: pair.challenger.metersToLine,
        timestamp: pair.timestamp,
        margin: pair.margin,
      };
    },
    get raceReadout() {
      return {
        elapsed: app.race.elapsed, finishTime: app.race.player.finishTime,
        startTimer: app.race.startTimer,
        cleanBoards: app.race.player.cleanBoards,
        lateBoards: app.race.player.lateBoards, scrapes: app.race.player.scrapeCount,
        skidScore: app.race.player.skidScore,
        flowEarned: app.race.player.flowEarned, flowCleanBoards: app.race.player.flowCleanBoards,
        launchResult: app.race.launchResult, launchRevs: app.race.launchRevs,
        launchMultiplier: app.race.launchMultiplier,
        lastEvent: app.race.lastEvent,
        sectorTimes: app.race.player.sectorTimes.length, bestSectors: app.race.player.bestSectorTimes,
      };
    },
    get apexReadout() { return app.race.apexBook; },
    get apexRecords() { return app.apexRecords; },
    get raceMoments() { return raceStoryMoments(app.race.chronicle); },
    get rivalRecords() { return app.rivalRecords; },
    get rivalDuel() { return app.race.rivalDuel ?? null; },
    get cleanBoards() { return app.race.player.cleanBoards; },
    get draftSeconds() { return app.race.player.draftSeconds; },
    get cupRound() { return app.cupRun?.round ?? 0; },
    get course() {
      return {
        id: app.race.track.id,
        meters: app.race.trackMeters,
        boards: app.race.track.corners.map(corner => [corner.board, corner.speed]),
      };
    },
    get event() { return app.race.trackEvent; },
    get eventResult() { return app.race.eventResult; },
    openEventRecords() { app.screen = 'eventRecords'; },
    get mode() { return app.mode; },
    get ghostActive() { return Boolean(app.race.ghost); },
    get ghostPersonalRecord() { return Boolean(app.race.ghost?.isPersonalRecord); },
    get ghostLane() { return app.race.ghost?.lane ?? 0; },
    get ghostIndex() { return app.race.ghost?.index ?? 0; },
    get ghostSampleCount() { return app.race.ghost?.samples?.length ?? 0; },
    get fps() { return app.clock.fps; },
    get medals() { return app.medalProgress; },
    get challengeUnit() { return CHALLENGES[app.medalProgress]?.unit ?? null; },
    get challengeTarget() { return CHALLENGES[app.medalProgress]?.target ?? null; },
    get challengeTrack() { return CHALLENGES[app.medalProgress]?.trackId ?? null; },
    get licenceRecords() { return app.licenceRecords; },
    get handlingState() { return app.race.player.handlingState; },
    get vehicleCondition() {
      return { ...app.race.player.vehicleCondition, contacts: app.race.player.contactCount };
    },
    get rivalVehicleConditions() {
      return app.race.rivals.map(driver => ({ name: driver.name, ...driver.vehicleCondition, contacts: driver.contactCount }));
    },
    get flowReadout() {
      const player = app.race.player;
      return { charge: player.flowCharge, active: player.flowActive, uses: player.flowUses, distance: player.flowDistance, earned: player.flowEarned };
    },
    get rivalFlowReadout() {
      return app.race.rivals.map(driver => ({ name: driver.name, charge: driver.flowCharge, active: driver.flowActive, uses: driver.flowUses }));
    },
    setFlowCharge(value) { app.race.player.flowCharge = Math.max(0, Math.min(100, value)); },
    setSpeed(value) { app.race.player.speed = value; },
    setProgress(value) { app.race.player.progress = value; },
    setLane(value) { app.race.player.lane = value; },
    setRival(index, values) {
      const rival = app.race.rivals[index];
      if (rival) Object.assign(rival, values);
    },
    stepRace(input) {
      updateRace(app.race, input, STEP_SECONDS);
      updateEffects(app.race, STEP_SECONDS);
      if (app.race.finished) completeRace();
    },
  };
}

const fixedUpdate = (dt) => {
  if (app.staticShot) return;
  if (app.screen === 'grid') {
    if (runStartLights(app.race, dt, readInput())) app.screen = 'race';
  } else if (app.screen === 'race') {
    updateRace(app.race, readInput(), dt);
    updateEffects(app.race, dt);
    app.audio.setSpeed(app.race.player.speed);
    if (app.race.finished) completeRace();
  }
};

function completeRace() {
  if (app.screen === 'results') return;
  app.screen = 'results';
  app.apexRecords = mergeApexRecords(app.apexRecords, app.race);
  app.rivalRecords = recordRivalResults(app.rivalRecords, app.race);
  app.race.rivalDuel = closestRivalDuel(app.race, app.rivalRecords);
  const record = updatePersonalRecord(app.records, app.track.id, app.race.player.lapTimes);
  app.records = record.records;
  app.lastRecordImproved = record.improved;
  if (record.improved) {
    const bestLap = Math.min(...app.race.player.lapTimes);
    const ghost = app.race.ghostCandidates.find((candidate) => Math.abs(candidate.lapTime - bestLap) < .01);
    if (ghost) app.ghosts = { ...app.ghosts, [app.track.id]: ghost.samples };
  }
  const savedSectors = app.sectorRecords[app.track.id] ?? [];
  const bestSectors = app.race.player.bestSectorTimes;
  const updatedSectors = [...savedSectors];
  bestSectors.forEach((sectorTime, index) => {
    if (Number.isFinite(sectorTime) && (!Number.isFinite(savedSectors[index]) || sectorTime < savedSectors[index])) {
      updatedSectors[index] = sectorTime;
    }
  });
  app.sectorRecords = { ...app.sectorRecords, [app.track.id]: updatedSectors };
  const challenge = CHALLENGES[app.medalProgress];
  app.licenceRecords = updateLicenceRecords(app.licenceRecords, challenge, app.race, record.improved);
  if (completeLicenceChallenge(challenge, app.race, record.improved)) app.medalProgress = Math.min(40, app.medalProgress + 1);
  app.race.eventResult = scoreTrackEvent(app.race, record.improved);
  app.events = recordTrackEvent(app.events, app.race.eventResult);
  if (app.mode === 'GRAND PRIX' && app.cupRun) {
    app.cupRun = awardCupPoints(app.cupRun, app.race);
    app.cupComplete = cupComplete(app.cupRun);
    storeCupRound(app.championships, app.cupRun);
  }
  saveProgress();
}

function frame(time) {
  advanceClock(app.clock, time, fixedUpdate);
  renderGame(ctx, app);
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}

function loadProgress() {
  try {
    const value = JSON.parse(localStorage.getItem('chalk-atlas-save') ?? '{}');
    return {
      records: value.records ?? {}, ghosts: value.ghosts ?? {}, sectorRecords: value.sectorRecords ?? {},
      medalProgress: Math.max(0, Math.min(40, Math.floor(Number(value.medalProgress)) || 0)),
      setupId: getRaceSetup(value.setupId).id,
      tyreId: getTyreCompound(value.tyreId).id,
      championships: value.championships,
      events: value.events ?? {},
      apexRecords: value.apexRecords ?? {},
      rivalRecords: value.rivalRecords ?? {},
      licenceRecords: value.licenceRecords ?? {},
    };
  } catch {
    return { records: {}, ghosts: {}, sectorRecords: {}, medalProgress: 0, setupId: getRaceSetup().id, tyreId: getTyreCompound().id, championships: null, events: {} };
  }
}

function saveProgress() {
  localStorage.setItem('chalk-atlas-save', JSON.stringify({
    records: app.records, ghosts: app.ghosts, sectorRecords: app.sectorRecords, medalProgress: app.medalProgress,
    championships: app.championships, events: app.events, apexRecords: app.apexRecords, rivalRecords: app.rivalRecords,
    licenceRecords: app.licenceRecords,
    setupId: app.setupId, tyreId: app.tyreId,
  }));
}

requestAnimationFrame(frame);
