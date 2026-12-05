import { CARS, getCar } from '../data/cars.js';
import { RIVALS } from '../data/rivals.js';
import { getTrack } from '../data/tracks.js';
import { createEventBus } from '../core/events.js';
import { makeRandom } from '../random.js';
import { RACE_LAPS, TRACK_METERS } from '../config.js';
import { recordTimeSeconds } from '../scoring/records.js';
import { createGhostReplay } from './ghostReplay.js';
import { seatDriverOnGrid } from './startLights.js';
import { trackEventFor } from '../data/trackEvents.js';
import { DEFAULT_RACE_SETUP } from '../data/raceSetups.js';
import { prepareCarForSetup } from '../physics/vehicleSetup.js';
import { DEFAULT_TYRE, getTyreCompound } from '../data/tyreCompounds.js';
import { createTyreCondition } from '../physics/tyreWear.js';
import { createWeatherState } from './weather.js';
import { createVehicleCondition } from '../physics/drive.js';
import { createApexBook } from './apexStamps.js';
import { createRaceChronicle } from './raceChronicle.js';

function createDriver(name, carId, progress, speed, isPlayer = false, tyreId = DEFAULT_TYRE.id) {
  return {
    name, carId, progress, speed, lane: 0, isPlayer, tyreId, tyreState: createTyreCondition(), drift: false, driftSide: 1,
    surfaceKind: 'asphalt', surfaceNoticeAt: -10,
    handlingState: 'GRIP', recoveryTimer: 0,
    driftCharge: 0, driftBoost: 0, flowCharge: 0, flowActive: false, flowCooldown: 0,
    flowUses: 0, flowDistance: 0, flowEarned: 0, flowDuration: 0, flowDraftSeconds: 0,
    flowCleanBoards: 0, flowDriftExits: 0, flowSource: 'none', scrapeTimer: 0, cleanBoards: 0,
    lateBoards: 0, skidScore: 0, draftMeters: 0, draftSeconds: 0, scrapeCount: 0,
    hazardLapIndex: -1, hazardHits: 0, hazardClears: 0,
    vehicleCondition: createVehicleCondition(), contactCount: 0,
    passCount: 0, passManeuver: null, trafficIntent: 'GRID LANE',
    finishApproach: [],
    lapIndex: 0, lapStart: 0, lapTimes: [], understeerTime: 0, understeerLimit: 0, finishTime: null,
    armedBoards: new Set(),
    ghostCapture: [[0, 0]],
    sectorStartElapsed: 0, sectorTimes: [], bestSectorTimes: [Infinity, Infinity, Infinity], lastSector: null,
  };
}

export function createRace(options = {}) {
  const track = getTrack(options.trackId);
  const setupId = options.setupId ?? DEFAULT_RACE_SETUP.id;
  const tyreId = getTyreCompound(options.tyreId).id;
  const playerCar = prepareCarForSetup(getCar(options.carId ?? CARS[0].id), setupId);
  const rng = makeRandom(options.seed ?? 1);
  const player = createDriver('YOU', playerCar.id, 0, 0, true, tyreId);
  seatDriverOnGrid(player, 0);
  const opponents = options.mode === 'TIME TRIAL' ? [] : RIVALS;
  const rivals = opponents.map((rival, index) => {
    const driver = createDriver(rival.name, rival.car, 0, 0, false, rival.tyre ?? DEFAULT_TYRE.id);
    seatDriverOnGrid(driver, index + 1);
    return driver;
  });
  const recordSeconds = Number(options.recordSeconds) || recordTimeSeconds(track.record);
  return {
    track, weather: createWeatherState(track, options.seed ?? 1), trackEvent: trackEventFor(track.id), eventResult: null,
    trackMeters: TRACK_METERS, laps: RACE_LAPS, player, playerCar, rivals, setupId, tyreId, contactPairs: new Set(),
    sectorRecords: options.sectorRecords ?? {},
    ghost: options.mode === 'TIME TRIAL' ? createGhostReplay(options.ghostSamples, recordSeconds, TRACK_METERS) : null,
    ghostCandidates: [], apexBook: createApexBook(), chronicle: createRaceChronicle(),
    startTimer: 0, launchRevs: .12, launchJudged: false, launchResult: 'WAITING', launchMultiplier: 1, launchEffectTime: 0,
    elapsed: 0, startTime: 0, lapStart: 0, boardResults: new Set(), allRivalsDoneAt: null,
    lastEvent: { title: 'GRID · Hold ↑ for launch', detail: `${track.name} · ${track.corners[0].name} first board` },
    lastEventTime: 0, finished: false, winnerGap: null, mode: options.mode ?? 'QUICK RACE',
    bus: createEventBus(), rng, fx: { playerSparkAt: -10, playerSparkSide: 1, playerSparkLabel: 'SCRAPE −14 km/h', rivalSparkAt: -10, rivalSparkSide: 1, rivalSparkDriver: null, rivalSparkLabel: 'SCRAPE −12 km/h', skidMarks: [], smoke: [] },
  };
}

export function restoreRaceShot(race) {
  race.player.progress = 2 * race.trackMeters + .782 * race.trackMeters;
  race.player.speed = 140;
  race.player.lane = -7;
  race.player.drift = true;
  race.player.handlingState = 'DRIFT';
  race.player.driftCharge = 72;
  race.player.driftSide = -1;
  const offsets = [26, 85, -20, -40, -72, -95, -120];
  race.rivals.forEach((driver, index) => {
    driver.progress = race.player.progress + offsets[index];
    driver.speed = 222 - index * 1.5;
    driver.lane = [-26, -3, 18, -24, 20, -18, 11][index];
    driver.tyreState.wear = .12 + index * .015;
    driver.tyreState.temperature = 86 + index * 2;
  });
  race.player.tyreState.wear = .18;
  race.player.tyreState.temperature = 94;
  race.elapsed = 47.3;
  race.lastEvent = { title: 'EARLY BRAKE · CLEAN EXIT +0.15 s', detail: '+0.15 s exit · Rosa Vane draft +6%' };
  race.lastEventTime = race.elapsed;
  race.player.cleanBoards = 5;
  race.fx.rivalSparkAt = race.elapsed;
  race.fx.rivalSparkSide = 1;
  race.fx.rivalSparkDriver = RIVALS[1].name;
}
