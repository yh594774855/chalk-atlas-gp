from pathlib import Path
import json
import subprocess
import time

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def launch_page(playwright, query='?debug=1'):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=1)
    errors = []
    external = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
    page.on('request', lambda request: external.append(request.url) if '127.0.0.1:8137' not in request.url else None)
    page.goto(f'http://127.0.0.1:8137/{query}', wait_until='networkidle')
    return browser, page, errors, external


def wait_for_race(page):
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    page.wait_for_function("window.__debug.screen === 'grid'", timeout=3000)
    page.wait_for_function("window.__debug.raceReadout.startTimer >= 2.28", timeout=3000)
    page.keyboard.down('w')
    page.wait_for_function("window.__debug.screen === 'race'", timeout=8000)
    page.keyboard.up('w')


def measure_fps(page):
    return page.evaluate('''() => new Promise(resolve => {
      let frames = 0;
      const start = performance.now();
      function tick(now) {
        frames += 1;
        if (now - start >= 10000) resolve(Math.round(frames * 1000 / (now - start)));
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })''')


def simulate_race(page, brake_at_boards):
    return page.evaluate('''brakeAtBoards => {
      const {meters, boards: targets} = window.__debug.course;
      let frames = 0;
      while (!window.__debug.finished && frames < 6000) {
        const fraction = (window.__debug.progress % meters) / meters;
        const speed = window.__debug.speed;
        const nextCorner = targets.reduce((best, target) => {
          const distance = ((target[0] - fraction + 1) % 1) * meters;
          const bestDistance = ((best[0] - fraction + 1) % 1) * meters;
          return distance < bestDistance ? target : best;
        });
        const distance = ((nextCorner[0] - fraction + 1) % 1) * meters;
        const brake = brakeAtBoards && distance < 115 && speed > nextCorner[1] + 16;
        const nearCorner = brakeAtBoards && distance > 0 && distance < 100;
        const countersteer = frames % 4 < 2;
        window.__debug.stepRace({
          throttle: !brake, brake,
          left: nearCorner && countersteer,
          right: nearCorner && !countersteer,
          drift: nearCorner,
          boost: brakeAtBoards,
        });
        frames += 1;
      }
      return { rank: window.__debug.rank, finished: window.__debug.finished, frames, standings: window.__debug.standings, rivalPasses: window.__debug.rivalPasses, rivalFlow: window.__debug.rivalFlowReadout, raceReadout: window.__debug.raceReadout };
    }''', brake_at_boards)


def play_cup_season(playwright):
    browser, page, errors, external = launch_page(playwright)

    def finish(track_id):
        page.wait_for_function("window.__debug.screen === 'race'", timeout=8000)
        assert page.evaluate('window.__debug.course.id') == track_id
        result = simulate_race(page, True)
        assert result['finished'] and page.evaluate('window.__debug.screen') == 'results'
        return page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save'))")

    page.keyboard.press('Enter')
    page.keyboard.press('e')
    setup_id = page.evaluate('window.__debug.setupId')
    page.keyboard.press('r')
    page.mouse.click(1040, 760)
    assert page.evaluate('window.__debug.screen') == 'championships'
    page.mouse.click(1000, 737)
    assert page.evaluate('window.__debug.raceSetupId') == setup_id, 'Grand Prix did not apply the selected setup'
    first_save = finish('teapot')
    first = first_save['championships']['active']['sunwash']
    assert first['setupId'] == setup_id and first_save['setupId'] == setup_id, 'cup round did not save the chosen setup'
    assert first['round'] == 1 and sum(first['points'].values()) == 58 + first['results'][0]['eventPoints']
    assert first['results'][0]['eventTier'] in ('SILVER', 'GOLD')
    assert first_save['events']['teapot-kettle-sprint']['attempts'] == 1
    page.keyboard.press('r')
    replay_save = finish('teapot')
    replay = replay_save['championships']['active']['sunwash']
    assert replay['round'] == 1 and len(replay['results']) == 1 and sum(replay['points'].values()) == 58 + replay['results'][0]['eventPoints']
    assert replay_save['events']['teapot-kettle-sprint']['attempts'] == 2
    page.reload(wait_until='networkidle')
    assert page.evaluate('window.__debug.mode') == 'GRAND PRIX'
    assert page.evaluate('window.__debug.setupId') == setup_id, 'cup setup was lost after reloading the saved round'
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    second = finish('seahorse')['championships']['active']['sunwash']
    assert second['round'] == 2 and sum(second['points'].values()) == 116 + sum(result['eventPoints'] for result in second['results'])
    page.mouse.click(1040, 757)
    end = finish('anchor')['championships']
    assert 'sunwash' not in end['active'] and end['trophies']['sunwash']['completed'] == 1
    page.keyboard.press('r')
    repeated_final = finish('anchor')['championships']['trophies']['sunwash']
    assert repeated_final['completed'] == 1 and len(repeated_final['latest']['finishes']) == 3
    assert repeated_final['best']['points'] == repeated_final['latest']['points']
    page.keyboard.press('Enter')
    assert page.evaluate('window.__debug.screen') == 'select'
    page.keyboard.press('r')
    page.mouse.click(1040, 760)
    assert page.evaluate('window.__debug.screen') == 'championships'
    page.evaluate('window.__debug.openEventRecords()')
    assert page.evaluate('window.__debug.screen') == 'eventRecords'
    page.wait_for_timeout(100)
    page.screenshot(path='/tmp/chalk-event-records-review.jpg', type='jpeg', quality=82)
    page.wait_for_timeout(100)
    print(f"championship: three circuits, reload, first/final round replay · {repeated_final['latest']['points']} pts", flush=True)
    browser.close()
    return errors, external


def measure_class_handling(playwright, car_id):
    browser, page, errors, external = launch_page(playwright, f'?debug=1&car={car_id}')
    page.wait_for_function('window.__debug !== undefined', timeout=5000)
    sample = page.evaluate('''() => {
      for (let frame = 0; frame < 60; frame += 1) window.__debug.stepRace({ throttle: true });
      const speed = window.__debug.speed;
      const laneBefore = window.__debug.position;
      for (let frame = 0; frame < 6; frame += 1) window.__debug.stepRace({ right: true });
      const laneChange = window.__debug.position - laneBefore;
      for (let frame = 0; frame < 36 && window.__debug.speed < 85; frame += 1) {
        window.__debug.stepRace({ throttle: true });
      }
      const driftStates = [];
      for (let frame = 0; frame < 4; frame += 1) {
        window.__debug.stepRace({ right: true, drift: true });
        driftStates.push(window.__debug.handlingState);
      }
      window.__debug.stepRace({});
      const recovery = window.__debug.handlingState;
      for (let frame = 0; frame < 30; frame += 1) window.__debug.stepRace({});
      return { speed, laneChange, driftStates, recovery, settled: window.__debug.handlingState };
    }''')
    browser.close()
    return sample, errors, external


def measure_flow_boost(playwright):
    browser, page, errors, external = launch_page(playwright)
    sample = page.evaluate('''() => {
      const topSpeed = window.__debug.tunedCar.topSpeed;
      const meters = window.__debug.course.meters;
      window.__debug.setFlowCharge(68);
      window.__debug.setProgress(meters * .5);
      window.__debug.setSpeed(topSpeed + 2);
      window.__debug.stepRace({ throttle: true, boost: true });
      const activated = window.__debug.flowReadout;
      for (let frame = 0; frame < 20; frame += 1) window.__debug.stepRace({ throttle: true, boost: true });
      const speedDuringBoost = window.__debug.speed;
      for (let frame = 0; frame < 140; frame += 1) window.__debug.stepRace({ throttle: true });
      return {
        topSpeed, speedDuringBoost, activated,
        settled: window.__debug.flowReadout,
      };
    }''')
    browser.close()

    input_browser, input_page, input_errors, input_external = launch_page(playwright)
    wait_for_race(input_page)
    input_page.evaluate('window.__debug.setFlowCharge(45)')
    input_page.keyboard.down('w')
    input_page.keyboard.down('x')
    input_page.wait_for_timeout(100)
    input_page.keyboard.up('x')
    input_page.keyboard.up('w')
    sample['keyboard'] = input_page.evaluate('window.__debug.flowReadout')
    input_browser.close()
    return sample, errors + input_errors, external + input_external


def measure_start_launch(playwright):
    browser, page, errors, external = launch_page(playwright)
    result = page.evaluate('''async () => {
      const { judgeLaunchRevs } = await import('./src/race/startLights.js');
      const { createRace } = await import('./src/race/state.js');
      const { updateRace } = await import('./src/race/director.js');
      const { STEP_SECONDS } = await import('./src/config.js');
      const releaseTicks = Math.round(2.8 / STEP_SECONDS);
      const driveTicks = Math.round(0.65 / STEP_SECONDS);
      function simulateLaunch(style) {
        const race = createRace({ seed: 17, trackId: 'moth', carId: 'swiftfin' });
        let countdownTicks = 0;
        for (let tick = 0; tick < releaseTicks; tick += 1) {
          const throttle = style === 'wheelspin' || (style === 'clean' && tick >= releaseTicks - 32);
          const input = { throttle };
          countdownTicks += 1;
          if (runLights(race, STEP_SECONDS, input)) break;
        }
        const launch = { revs: race.launchRevs, result: race.launchResult, multiplier: race.launchMultiplier };
        const gridProgress = race.player.progress;
        for (let tick = 0; tick < driveTicks; tick += 1) {
          updateRace(race, { throttle: true }, STEP_SECONDS);
        }
        return {
          ...launch,
          speed: race.player.speed,
          distance: race.player.progress - gridProgress,
          ticks: countdownTicks + driveTicks,
        };
      }
      const { runStartLights: runLights } = await import('./src/race/startLights.js');
      return {
        underRev: simulateLaunch('under'),
        clean: simulateLaunch('clean'),
        wheelspin: simulateLaunch('wheelspin'),
        samples: [.1, .6, .8, .99].map(judgeLaunchRevs),
      };
    }''')

    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    page.wait_for_function("window.__debug.screen === 'grid'", timeout=3000)
    page.wait_for_function("window.__debug.raceReadout.startTimer >= 2.28", timeout=3000)
    idle_revs = page.evaluate('window.__debug.raceReadout.launchRevs')
    page.keyboard.down('w')
    page.wait_for_function('window.__debug.raceReadout.launchRevs >= 0.50', timeout=1000)
    keyboard_revs = page.evaluate('window.__debug.raceReadout.launchRevs')
    page.wait_for_function("window.__debug.screen === 'race'", timeout=8000)
    page.keyboard.up('w')
    result['gridKeyboard'] = {
        'idleRevs': idle_revs,
        'throttleRevs': keyboard_revs,
        'launchResult': page.evaluate('window.__debug.raceReadout.launchResult'),
    }
    browser.close()
    return result, errors, external


def measure_car_contact(playwright):
    browser, page, errors, external = launch_page(playwright)
    wait_for_race(page)
    sample = page.evaluate('''async () => {
      const { vehicleConditionFactors } = await import('./src/physics/drive.js');
      window.__debug.setProgress(120);
      window.__debug.setSpeed(140);
      window.__debug.setLane(0);
      window.__debug.setRival(0, { progress: 128, speed: 72, lane: 1 });
      window.__debug.stepRace({});
      const impact = {
        player: window.__debug.vehicleCondition,
        rival: window.__debug.rivalVehicleConditions[0],
        factors: vehicleConditionFactors({ vehicleCondition: window.__debug.vehicleCondition }),
        event: window.__debug.raceReadout.lastEvent,
      };
      window.__debug.setRival(0, {
        progress: window.__debug.progress + 7,
        lane: window.__debug.position + 14,
      });
      window.__debug.stepRace({});
      impact.safeLaneContacts = window.__debug.vehicleCondition.contacts;
      return impact;
    }''')
    browser.close()
    return sample, errors, external


def main():
    server = subprocess.Popen(['node', 'serve.ts', '--port', '8137'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    try:
        time.sleep(.6)
        with sync_playwright() as playwright:
            browser, page, errors, external = launch_page(playwright)
            page.evaluate("localStorage.setItem('chalk-atlas-save', JSON.stringify({ records: { teapot: 60 }, medalProgress: 0 }))")
            page.reload(wait_until='networkidle')
            assert page.evaluate('window.__debug.screen') == 'title'
            car_catalogue = page.evaluate('''async () => {
              const { CARS } = await import('./src/data/cars.js');
              return {
                count: CARS.length,
                silhouetteCount: new Set(CARS.map(car => car.silhouette)).size,
                numberedCars: CARS.filter(car => /^\\d{2}$/.test(car.raceNumber ?? '')).length,
                raceNumberCount: new Set(CARS.map(car => car.raceNumber)).size,
              };
            }''')
            assert car_catalogue['count'] == 8 and car_catalogue['silhouetteCount'] == 8, 'car silhouettes are missing or duplicated'
            assert car_catalogue['numberedCars'] == 8 and car_catalogue['raceNumberCount'] == 8, 'car race numbers are missing or duplicated'
            print('car catalogue: eight unique silhouettes and race numbers', flush=True)
            scope_catalogue = page.evaluate('''async () => {
              const [{ TRACKS }, { CARS }, { CUPS }, { RIVALS }, { MODES }, { CHALLENGES }, { TRACK_EVENTS }, { TYRE_COMPOUNDS }, { countBanner }] = await Promise.all([
                import('./src/data/tracks.js'), import('./src/data/cars.js'), import('./src/data/cups.js'), import('./src/data/rivals.js'),
                import('./src/data/modes.js'), import('./src/data/challenges.js'), import('./src/data/trackEvents.js'),
                import('./src/data/tyreCompounds.js'), import('./src/data/rosterCounts.js'),
              ]);
              const corners = TRACKS.flatMap(track => [...track.corners, ...track.precisionCorners]);
              const precisionCorners = TRACKS.flatMap(track => track.precisionCorners);
              return { trackCount: TRACKS.length, namedCornerCount: corners.filter(corner => corner.name.trim()).length,
                distinctCornerCount: new Set(corners.map(corner => corner.name)).size,
                precisionCornerCount: precisionCorners.length,
                completePrecisionData: precisionCorners.every(corner => corner.at >= 0 && corner.at < 1 && Math.abs(corner.lane) <= 29 && corner.tolerance > 0 && corner.minimumSpeed > 0),
                carCount: CARS.length, cupCount: CUPS.length,
                rivalCount: RIVALS.length, modeCount: MODES.length, medalCount: CHALLENGES.length,
                eventCount: TRACK_EVENTS.length, tyreCount: TYRE_COMPOUNDS.length, banner: countBanner() };
            }''')
            assert scope_catalogue['namedCornerCount'] == 147 and scope_catalogue['distinctCornerCount'] == 147, 'named-corner count is not the distinct authored data total'
            assert scope_catalogue['precisionCornerCount'] == 111 and scope_catalogue['completePrecisionData'], 'precision corners lack a valid gate position, line, or speed target'
            labels = {'trackCount': 'TRACKS', 'namedCornerCount': 'NAMED CORNERS', 'carCount': 'CARS', 'cupCount': 'CUPS',
                      'rivalCount': 'RIVALS', 'modeCount': 'MODES', 'medalCount': 'MEDALS', 'eventCount': 'EVENTS', 'tyreCount': 'TYRES'}
            assert set(scope_catalogue['banner'].split(' · ')) == {f'{scope_catalogue[key]} {label}' for key, label in labels.items()}, 'count strip differs from the data catalogues'
            print('scope strip: twelve tracks · 147 distinct named corners · all roster counts derive from data', flush=True)
            apex_audit = page.evaluate('''async () => {
              const [{ TRACKS, getTrack }, { createApexBook, nextPrecisionCorner, gradeApex, recordApexCrossings, mergeApexRecords }, { createRace }, { updateRace }, { STEP_SECONDS }, { buildChaseProjection }, { buildTrackGeometry, pointAt }, { apexGuidePosition }] = await Promise.all([
                import('./src/data/tracks.js'), import('./src/race/apexStamps.js'),
                import('./src/race/state.js'), import('./src/race/director.js'), import('./src/config.js'),
                import('./src/ui/chaseCamera.js'), import('./src/tracks/geometry.js'), import('./src/ui/apexGuide.js'),
              ]);
              const track = getTrack('teapot');
              const gate = track.precisionCorners[2];
              const mark = gate.at * 3600;
              const perfect = gradeApex(gate, gate.lane, gate.minimumSpeed);
              const wide = gradeApex(gate, gate.lane + gate.tolerance + 1, gate.minimumSpeed + 20);
              const slow = gradeApex(gate, gate.lane, gate.minimumSpeed - 8);
              const race = {
                track, trackMeters: 3600, laps: 3, elapsed: 12,
                player: { progress: mark + .5, lane: gate.lane, speed: gate.minimumSpeed + 10, flowCharge: 0, flowEarned: 0, flowSource: 'none' },
                apexBook: createApexBook(), lastEvent: { title: '', detail: '' }, lastEventTime: 0,
              };
              recordApexCrossings(race, mark - .5, gate.lane, race.player.speed);
              const afterHit = { attempts: race.apexBook.attempts, hits: race.apexBook.hits, latest: race.apexBook.latest, flow: race.player.flowCharge, source: race.player.flowSource, event: race.lastEvent };
              recordApexCrossings(race, mark + .5, gate.lane, race.player.speed);
              const merged = mergeApexRecords({ teapot: { [gate.name]: 60 }, boot: { 'OLD LINE': 75 } }, race);
              const nextAfterLast = nextPrecisionCorner(track, (2 + track.precisionCorners.at(-1).at) * 3600 + 1, 3600);
              const wrap = {
                track, trackMeters: 3600, laps: 3, elapsed: 2,
                player: { progress: mark + 3600 + .5, lane: gate.lane, speed: gate.minimumSpeed + 10, flowCharge: 0, flowEarned: 0, flowSource: 'none' },
                apexBook: createApexBook(), lastEvent: { title: '', detail: '' }, lastEventTime: 0,
              };
              recordApexCrossings(wrap, mark + 3600 - .5, gate.lane, wrap.player.speed);
              const live = createRace({ trackId: 'teapot', mode: 'TIME TRIAL', seed: 17 });
              const liveGate = live.track.precisionCorners[0];
              const liveMark = liveGate.at * live.trackMeters;
              live.player.progress = liveMark - .4;
              live.player.speed = Math.max(180, liveGate.minimumSpeed + 20);
              live.player.lane = liveGate.lane;
              updateRace(live, {}, STEP_SECONDS);
              const guideRace = createRace({ trackId: 'teapot', seed: 17 });
              const guideProjection = buildChaseProjection(guideRace, buildTrackGeometry(guideRace.track, true), guideRace.player);
              const guide = apexGuidePosition(guideRace, guideProjection);
              const wrapFraction = value => ((value % 1) + 1) % 1;
              const circularGap = (left, right) => Math.min(wrapFraction(left - right), wrapFraction(right - left));
              const headingChange = (geometry, at) => {
                const before = pointAt(geometry, at - .005).angle;
                const after = pointAt(geometry, at + .005).angle;
                return Math.atan2(Math.sin(after - before), Math.cos(after - before)) * 180 / Math.PI;
              };
              const curvatureGateCount = TRACKS.reduce((total, circuit) => total + circuit.precisionCorners.length, 0);
              const curvatureBacked = TRACKS.every(circuit => {
                const geometry = buildTrackGeometry(circuit);
                return circuit.precisionCorners.every((corner, index) => {
                  const turn = headingChange(geometry, corner.at);
                  const previousTurn = Math.abs(headingChange(geometry, corner.at - .001));
                  const nextTurn = Math.abs(headingChange(geometry, corner.at + .001));
                  const clearOfNamedCorners = circuit.corners.every(named => circularGap(corner.at, named.at) >= .045);
                  const clearOfAdjacentGates = index === 0 || circularGap(corner.at, circuit.precisionCorners[index - 1].at) >= .045;
                  return corner.at >= .02 && Math.abs(turn) >= 5 && Math.sign(turn) === Math.sign(corner.lane)
                    && Math.abs(turn) + .1 >= previousTurn && Math.abs(turn) + .1 >= nextTurn
                    && clearOfNamedCorners && clearOfAdjacentGates;
                });
              });
              return {
                grades: [perfect.hit && perfect.merit === 100, wide.verdict === 'WIDE RIGHT', slow.verdict === 'BELOW PACE'],
                crossing: afterHit.attempts === 1 && afterHit.hits === 1 && afterHit.latest.name === gate.name && afterHit.latest.flowReward > 0,
                rewardAndBanner: afterHit.flow > 0 && afterHit.source === 'apex stamp' && afterHit.event.title.includes('APEX STAMP'),
                noDuplicate: race.apexBook.attempts === 1,
                mergedBest: merged.teapot[gate.name] === 100 && merged.boot['OLD LINE'] === 75,
                wrapsToFirst: nextAfterLast.corner.name === track.precisionCorners[0].name,
                nextLap: wrap.apexBook.attempts === 1 && wrap.apexBook.latest.lap === 2,
                liveCrossing: live.apexBook.attempts === 1 && live.apexBook.hits === 1,
                liveReadout: live.apexBook.latest.name === liveGate.name,
                guideOnRoad: guide && guide.name === guideRace.track.precisionCorners[0].name && Math.abs(guide.x - guide.center) < guide.halfWidth * .76,
                curvatureGateCount, curvatureBacked,
              };
            }''')
            assert all(apex_audit['grades']), 'lane or speed thresholds produced the wrong apex grade'
            assert apex_audit['crossing'] and apex_audit['rewardAndBanner'] and apex_audit['noDuplicate'], 'apex gate crossing, flow reward, causal banner, or duplicate guard failed'
            assert apex_audit['mergedBest'] and apex_audit['wrapsToFirst'] and apex_audit['nextLap'], 'apex best records or lap wrapping did not persist accurately'
            assert apex_audit['liveCrossing'] and apex_audit['liveReadout'] and apex_audit['guideOnRoad'], 'the race director or projected apex guide missed the active gate'
            assert apex_audit['curvatureGateCount'] == 111 and apex_audit['curvatureBacked'], 'a counted apex stamp is not a separated, correctly oriented spline turn'
            print('apex stamps: 111 curvature-backed gates · lane/speed grades · flow reward · lap crossing · personal bests pass', flush=True)
            chronicle_audit = page.evaluate('''async () => {
              const { createRaceChronicle, recordRaceMoment, raceStoryMoments } = await import('./src/race/raceChronicle.js');
              const { createRace } = await import('./src/race/state.js');
              const race = createRace({ trackId: 'teapot', seed: 17 });
              race.chronicle = createRaceChronicle();
              function setEvent(time, title, detail) {
                race.elapsed = time;
                race.lastEventTime = time;
                race.lastEvent = { title, detail };
                return recordRaceMoment(race);
              }
              const first = setEvent(12, 'EARLY BRAKE · SPOUT CHICANE', '+10 km/h exit burst');
              const duplicate = recordRaceMoment(race);
              setEvent(19, 'APEX STAMP · LID SWEEP', '92 LINE PTS · +0.6 FLOW');
              setEvent(27, 'APRICOT CRATE SPILL · CLEAR', 'LEFT LANE HELD');
              setEvent(42, '1ST · PHOTO FINISH', '0.10 s at the flag');
              const moments = raceStoryMoments(race.chronicle);
              for (let index = 0; index < 40; index += 1) {
                setEvent(50 + index, `SECTOR ${index} BEST −0.01 s`, 'personal pace improved');
              }
              return {
                first, duplicate, captured: race.chronicle.entries.length,
                selectedKinds: moments.map(moment => moment.kind),
                selectedInTimeOrder: moments.every((moment, index) => index === 0 || moment.time >= moments[index - 1].time),
                bounded: race.chronicle.entries.length === 36,
                latest: race.chronicle.entries.at(-1).title,
              };
            }''')
            assert chronicle_audit['first'] and not chronicle_audit['duplicate'], 'race chronicle recorded a duplicate turning point'
            assert 'finish' not in chronicle_audit['selectedKinds'] and 'braking' in chronicle_audit['selectedKinds'] and chronicle_audit['selectedInTimeOrder'], 'race story did not prioritize driving decisions over the finish event'
            assert chronicle_audit['bounded'] and chronicle_audit['latest'] == 'SECTOR 39 BEST −0.01 s', 'race chronicle did not retain a bounded, recent event trail'
            print('race chronicle: deduplicated braking/apex/hazard/finish moments · bounded event tape · ordered turning points pass', flush=True)
            rivalry_audit = page.evaluate('''async () => {
              const { recordRivalResults, closestRivalDuel, rankedRivalRecords } = await import('./src/scoring/records.js');
              const first = {
                track: { id: 'teapot' }, elapsed: 65,
                player: { finishTime: 60 },
                rivals: [{ name: 'Rosa Vane', finishTime: 60.1 }, { name: 'Tavi Flint', finishTime: 59.6 }],
              };
              const firstLedger = recordRivalResults({}, first);
              const duel = closestRivalDuel(first, firstLedger);
              const next = {
                track: { id: 'anchor' }, elapsed: 66,
                player: { finishTime: 60 },
                rivals: [{ name: 'Rosa Vane', finishTime: 59.5 }, { name: 'Tavi Flint', finishTime: 60.8 }],
              };
              const secondLedger = recordRivalResults(firstLedger, next);
              const dnf = {
                track: { id: 'moth' }, elapsed: 80,
                player: { finishTime: null },
                rivals: [{ name: 'Tavi Flint', finishTime: 70 }],
              };
              const dnfLedger = recordRivalResults(secondLedger, dnf);
              const threatOrder = rankedRivalRecords(dnfLedger, [
                { name: 'Rosa Vane', car: 'longleaf', style: 'late braker' },
                { name: 'Tavi Flint', car: 'longleaf', style: 'late braker' },
              ]);
              return {
                closest: duel.name, duelWon: duel.outcome === 'DUEL WON' && duel.photo,
                rosa: secondLedger['Rosa Vane'],
                tavi: dnfLedger['Tavi Flint'],
                dnfSummary: closestRivalDuel(dnf, dnfLedger).outcome,
                nemesisFirst: threatOrder[0].name === 'Tavi Flint',
              };
            }''')
            rosa_record = rivalry_audit['rosa']
            tavi_record = rivalry_audit['tavi']
            assert rivalry_audit['closest'] == 'Rosa Vane' and rivalry_audit['duelWon'], 'the closest rival or photo-finish duel was misclassified'
            assert rosa_record['races'] == 2 and rosa_record['playerWins'] == 1 and rosa_record['rivalWins'] == 1 and rosa_record['photoFinishes'] == 1 and rosa_record['streak'] == -1, 'rival results, photo finishes, or streak reversal were not recorded'
            assert tavi_record['races'] == 3 and tavi_record['rivalWins'] == 2 and tavi_record['playerWins'] == 1 and rivalry_audit['dnfSummary'] == 'PLAYER DNF', 'DNF standings or career totals are inaccurate'
            assert rivalry_audit['nemesisFirst'], 'the rivalry ledger did not rank the strongest player nemesis first'
            print('rivalry ledger: career and circuit records · photo finishes · streak reversals · DNF handling · nemesis ranking pass', flush=True)
            track_emblems = page.evaluate('''async () => {
              const [{ TRACKS }, { drawTrackEmblem }] = await Promise.all([
                import('./src/data/tracks.js'), import('./src/ui/trackArtwork.js'),
              ]);
              const canvas = document.createElement('canvas');
              canvas.width = 100; canvas.height = 100;
              const ctx = canvas.getContext('2d');
              return TRACKS.map(track => {
                ctx.clearRect(0, 0, 100, 100);
                drawTrackEmblem(ctx, track, 50, 50, 100);
                const pixels = ctx.getImageData(0, 0, 100, 100).data;
                let hash = 2166136261;
                for (let index = 0; index < pixels.length; index += 1) hash = Math.imul(hash ^ pixels[index], 16777619);
                return { id: track.id, hash: hash >>> 0 };
              });
            }''')
            assert len(track_emblems) == 12 and len({emblem['hash'] for emblem in track_emblems}) == 12, 'track emblems do not render as twelve distinct silhouettes'
            print(f"track identity: twelve custom vector emblems · {', '.join(emblem['id'] for emblem in track_emblems)}", flush=True)
            flow_catalogue = page.evaluate('''async () => {
              const [{ RIVALS }, { CAR_CLASSES }] = await Promise.all([
                import('./src/data/rivals.js'), import('./src/data/carClasses.js'),
              ]);
              return {
                rivalStyles: RIVALS.map(rival => rival.flow),
                classSpeeds: CAR_CLASSES.map(profile => profile.flowSpeed),
                classAcceleration: CAR_CLASSES.map(profile => profile.flowAcceleration),
              };
            }''')
            assert len(flow_catalogue['rivalStyles']) == 7 and all(style['minimumCharge'] >= 32 and style['speedBonus'] >= 15 for style in flow_catalogue['rivalStyles']), 'rival flow profiles lack usable thresholds or speed benefits'
            assert len(set(flow_catalogue['classSpeeds'])) == 4 and len(set(flow_catalogue['classAcceleration'])) == 4, 'the four classes do not deploy distinct flow boosts'
            print('racecraft flow: seven rival boost profiles · four class-specific launch responses', flush=True)
            setup_catalogue = page.evaluate('''async () => {
              const [{ RACE_SETUPS, cycleRaceSetup }, { CARS, getCar }, { prepareCarForSetup }, { createRace }, { createCupRun, restoreCupRun }] = await Promise.all([
                import('./src/data/raceSetups.js'), import('./src/data/cars.js'), import('./src/physics/vehicleSetup.js'), import('./src/race/state.js'), import('./src/scoring/cupPoints.js'),
              ]);
              const base = getCar('swiftfin');
              const samples = RACE_SETUPS.map(setup => {
                const tuned = prepareCarForSetup(base, setup.id);
                const race = createRace({ setupId: setup.id, trackId: 'teapot', carId: base.id, mode: 'QUICK RACE' });
                return {
                  id: setup.id, name: setup.name, focus: setup.focus, description: setup.description,
                  accel: tuned.accel, topSpeed: tuned.topSpeed, grip: tuned.grip, brake: tuned.brake, drift: tuned.drift,
                  raceSetup: race.setupId, raceTopSpeed: race.playerCar.topSpeed,
                };
              });
              const legacy = restoreCupRun({ ...createCupRun('sunwash', 'teapot', base.id), setupId: undefined, tyreId: undefined });
              const unknown = restoreCupRun({ ...createCupRun('sunwash', 'teapot', base.id), setupId: 'missing-setup', tyreId: 'missing-tyre' });
              const uniqueStats = Object.fromEntries(['accel', 'topSpeed', 'grip', 'brake', 'drift'].map(key => [key, new Set(samples.map(setup => setup[key])).size]));
              return {
                samples, unique: new Set(samples.map(setup => setup.id)).size,
                cycle: cycleRaceSetup(RACE_SETUPS[0].id), uniqueStats,
                legacySetup: legacy.setupId, unknownSetup: unknown.setupId,
                legacyTyre: legacy.tyreId, unknownTyre: unknown.tyreId,
              };
            }''')
            assert len(setup_catalogue['samples']) == 4 and setup_catalogue['unique'] == 4, 'four unique race setups are not catalogued'
            assert setup_catalogue['cycle'] == setup_catalogue['samples'][1]['id'], 'setup selector does not cycle to the next setup'
            assert all(setup['raceSetup'] == setup['id'] and setup['raceTopSpeed'] == setup['topSpeed'] for setup in setup_catalogue['samples']), 'race setup stats are not applied by the race state'
            assert all(setup['description'] and setup['focus'] for setup in setup_catalogue['samples']), 'race setup choice lacks its handling explanation'
            assert all(count >= 3 for count in setup_catalogue['uniqueStats'].values()), 'race setups do not materially differentiate car handling'
            assert setup_catalogue['legacySetup'] == 'touring' and setup_catalogue['unknownSetup'] == 'touring', 'legacy or invalid cup setup was not safely restored'
            assert setup_catalogue['legacyTyre'] == 'tour' and setup_catalogue['unknownTyre'] == 'tour', 'legacy or invalid cup tyre was not safely restored'
            page.keyboard.press('Enter')
            default_setup = page.evaluate('window.__debug.setupId')
            page.keyboard.press('e')
            keyboard_setup = page.evaluate('({ chosen: window.__debug.setupId, applied: window.__debug.raceSetupId, car: window.__debug.tunedCar })')
            assert keyboard_setup['chosen'] != default_setup and keyboard_setup['applied'] == keyboard_setup['chosen'], 'E did not apply a different race setup'
            page.mouse.click(612, 81)
            click_setup = page.evaluate('window.__debug.setupId')
            assert click_setup != keyboard_setup['chosen'] and page.evaluate('window.__debug.raceSetupId') == click_setup, 'setup button did not apply the next setup'
            page.keyboard.press('t')
            keyboard_tyre = page.evaluate('({ chosen: window.__debug.tyreId, applied: window.__debug.raceTyreId })')
            assert keyboard_tyre['chosen'] != 'tour' and keyboard_tyre['applied'] == keyboard_tyre['chosen'], 'T did not apply a different tyre compound'
            page.mouse.click(728, 81)
            click_tyre = page.evaluate('window.__debug.tyreId')
            assert click_tyre != keyboard_tyre['chosen'] and page.evaluate('window.__debug.raceTyreId') == click_tyre, 'tyre selector did not cycle to the next compound'
            page.reload(wait_until='networkidle')
            assert page.evaluate('window.__debug.setupId') == click_setup, 'selected race setup did not persist across reload'
            assert page.evaluate('window.__debug.tyreId') == click_tyre, 'selected tyre compound did not persist across reload'
            page.keyboard.press('Enter')
            page.keyboard.press('q')
            page.keyboard.press('q')
            page.keyboard.press('t')
            assert page.evaluate('window.__debug.setupId') == default_setup, 'Q did not cycle back to the original setup'
            assert page.evaluate('window.__debug.tyreId') == 'slick', 'T did not cycle through the selected tyre compounds'

            page.mouse.click(1090, 81)
            assert page.evaluate('window.__debug.trackId') == 'comet', 'cup tabs did not switch the circuit roster'
            page.mouse.click(1090, 250)
            assert page.evaluate('window.__debug.trackId') == 'guitar', 'the circuit carousel did not advance to its second track'
            page.mouse.click(1090, 250)
            assert page.evaluate('window.__debug.trackId') == 'windmill', 'the cup circuit cards did not select their third track'
            page.keyboard.press('g')
            assert page.evaluate('window.__debug.garagePage') == 1, 'G did not open the second four-car garage'
            page.mouse.click(40, 469)
            assert page.evaluate('window.__debug.carId') == 'trill', 'the second garage did not select its first car'
            page.mouse.click(1074, 398)
            assert page.evaluate('window.__debug.garagePage') == 0, 'the garage tab did not return to the first four cars'
            page.mouse.click(40, 469)
            assert page.evaluate('window.__debug.carId') == 'swiftfin', 'the first garage did not select its first car'
            page.mouse.click(850, 81)
            page.mouse.click(20, 725)
            assert page.evaluate('window.__debug.screen') == 'select', 'blank space should leave the chosen grid in selection'
            page.keyboard.press('Escape')
            print(f"race setup, tyres, and roster: four setups · four compounds · cup tabs · two large cards cycle three tracks per cup · two four-car garages · {default_setup} / {click_setup} / {click_tyre}", flush=True)
            tyre_catalogue = page.evaluate('''async () => {
              const [{ TYRE_COMPOUNDS, cycleTyreCompound }, { getTrack }, { laneSurface }, { compoundGrip, tyreFactors, updateTyreWear, createTyreCondition }, { createRace }, { createCupRun, restoreCupRun }] = await Promise.all([
                import('./src/data/tyreCompounds.js'), import('./src/data/tracks.js'), import('./src/physics/surfaceResponse.js'),
                import('./src/physics/tyreWear.js'), import('./src/race/state.js'), import('./src/scoring/cupPoints.js'),
              ]);
              const dryTrack = getTrack('teapot');
              const wetTrack = getTrack('moth');
              const looseTrack = getTrack('fox');
              const dry = laneSurface(dryTrack, 0);
              const wet = laneSurface(wetTrack, 17);
              const loose = laneSurface(looseTrack, 29);
              const slick = TYRE_COMPOUNDS.find(tyre => tyre.id === 'slick');
              const rain = TYRE_COMPOUNDS.find(tyre => tyre.id === 'rain');
              const rally = TYRE_COMPOUNDS.find(tyre => tyre.id === 'rally');
              const pristine = tyreFactors(dryTrack, slick, { wear: 0, temperature: slick.optimalTemp }, dry.kind);
              const worn = tyreFactors(dryTrack, slick, { wear: .5, temperature: slick.optimalTemp }, dry.kind);
              const condition = createTyreCondition();
              updateTyreWear(condition, TYRE_COMPOUNDS[1], { speed: 180, steering: .7, braking: true, drifting: true, surfaceKind: 'asphalt' }, 1);
              const selectedRace = createRace({ trackId: 'teapot', tyreId: 'slick' });
              const cup = createCupRun('sunwash', 'teapot', 'swiftfin', 1, 'touring', 'slick');
              return {
                count: TYRE_COMPOUNDS.length, unique: new Set(TYRE_COMPOUNDS.map(tyre => tyre.id)).size,
                complete: TYRE_COMPOUNDS.every(tyre => tyre.dryGrip > 0 && tyre.wetGrip > 0 && tyre.looseGrip > 0 && tyre.brake > 0 && tyre.wearRate > 0),
                cycleNext: cycleTyreCompound('tour'), cyclePrevious: cycleTyreCompound('tour', -1),
                dryUsesDry: compoundGrip(looseTrack, rally, dry.kind) === rally.dryGrip,
                runoffUsesLoose: compoundGrip(dryTrack, rally, loose.kind) === rally.looseGrip,
                wetPaintUsesWet: wet.kind === 'paint' && compoundGrip(wetTrack, rain, wet.kind) === rain.wetGrip,
                dryPaintUsesDry: compoundGrip(dryTrack, rain, 'paint') === rain.dryGrip,
                wearLowersGripAndBraking: worn.grip < pristine.grip && worn.brake < pristine.brake && worn.topSpeed < pristine.topSpeed,
                conditionChanges: condition.wear > 0 && condition.temperature !== 74,
                raceTyre: selectedRace.tyreId, driverTyre: selectedRace.player.tyreId,
                rivalTyres: selectedRace.rivals.every(driver => driver.tyreId && driver.tyreState),
                restoredCupTyre: restoreCupRun(cup).tyreId,
              };
            }''')
            assert tyre_catalogue['count'] == 4 and tyre_catalogue['unique'] == 4 and tyre_catalogue['complete'], 'tyre compounds lack distinct complete profiles'
            assert tyre_catalogue['cycleNext'] == 'rally' and tyre_catalogue['cyclePrevious'] == 'slick', 'tyre selector does not cycle both directions'
            assert tyre_catalogue['dryUsesDry'] and tyre_catalogue['runoffUsesLoose'] and tyre_catalogue['wetPaintUsesWet'] and tyre_catalogue['dryPaintUsesDry'], 'compound grip does not follow the actual surface'
            assert tyre_catalogue['wearLowersGripAndBraking'] and tyre_catalogue['conditionChanges'], 'tyre temperature or wear has no handling effect'
            assert tyre_catalogue['raceTyre'] == 'slick' and tyre_catalogue['driverTyre'] == 'slick' and tyre_catalogue['rivalTyres'], 'race grid did not assign player and rival compounds'
            assert tyre_catalogue['restoredCupTyre'] == 'slick', 'cup replay did not retain its selected tyre compound'
            print('tyre physics: dry, wet paint and loose verge compounds · heat, wear, grid assignment and cup persistence pass', flush=True)
            weather_catalogue = page.evaluate('''async () => {
              const [{ WEATHER_PROFILES, weatherForTrack }, { CUPS }, { TRACKS, getTrack }, { laneSurface }, { createWeatherState, updateWeatherState, weatherSummary }, { weatherFactors }, { createRace }, { updateRace }, { STEP_SECONDS }] = await Promise.all([
                import('./src/data/weather.js'), import('./src/data/cups.js'), import('./src/data/tracks.js'),
                import('./src/physics/surfaceResponse.js'), import('./src/race/weather.js'),
                import('./src/physics/weatherResponse.js'), import('./src/race/state.js'), import('./src/race/director.js'), import('./src/config.js'),
              ]);
              const byCup = CUPS.map(cup => ({ id: cup.id, weatherId: cup.weatherId, name: weatherForTrack(getTrack(cup.tracks[0])).name }));
              const clearTrack = getTrack('teapot');
              const wetTrack = getTrack('moth');
              const ridgeTrack = getTrack('windmill');
              const clear = createWeatherState(clearTrack, 17);
              const sameSeed = createWeatherState(clearTrack, 17);
              const otherSeed = createWeatherState(clearTrack, 18);
              const mist = createWeatherState(ridgeTrack, 17);
              const shower = createWeatherState(wetTrack, 17);
              const drySurface = laneSurface(clearTrack, 0);
              const wetPaint = laneSurface(wetTrack, 17);
              const dryFactors = weatherFactors(clearTrack, clear, .2, 0, drySurface.kind, { wetGrip: .98 });
              const wetFactors = weatherFactors(wetTrack, shower, 0, 17, wetPaint.kind, { wetGrip: 1.08 });
              const exposureFactors = [0, 1, 2].map(sector => weatherFactors(wetTrack, shower, (sector + .1) / 3, 0, 'asphalt', { wetGrip: 1.08 }).grip);
              const beforeMist = mist.wetness;
              const beforeShower = shower.wetness;
              updateWeatherState(mist, 60);
              updateWeatherState(shower, 60);
              const wetRace = createRace({ seed: 17, trackId: 'moth', mode: 'TIME TRIAL' });
              updateRace(wetRace, { throttle: true }, STEP_SECONDS);
              return {
                profileCount: WEATHER_PROFILES.length, uniqueProfiles: new Set(WEATHER_PROFILES.map(profile => profile.id)).size,
                cupCoverage: byCup.length === CUPS.length && new Set(byCup.map(cup => cup.weatherId)).size === CUPS.length,
                trackCoverage: TRACKS.every(track => track.weatherExposure.length === 3 && track.weatherExposure.every(value => value >= 0 && value <= 1)),
                wetSeedDeterministic: clear.seedPhase === sameSeed.seedPhase && clear.seedPhase !== otherSeed.seedPhase,
                dryNeutral: dryFactors.grip === 1 && dryFactors.brake === 1 && dryFactors.topSpeed === 1,
                wetSurfaceSlows: wetPaint.kind === 'paint' && wetFactors.grip < 1 && wetFactors.brake < 1,
                sectorExposureChangesGrip: new Set(exposureFactors).size > 1,
                mistDries: mist.wetness < beforeMist, showerBuilds: shower.wetness > beforeShower,
                windCreatesDifferentSpeeds: weatherFactors(ridgeTrack, mist, .2, 0, 'asphalt', { wetGrip: 1.02 }).topSpeed !== 1,
                summary: weatherSummary(shower),
                liveRace: wetRace.weather.id === 'mallow-shower' && wetRace.weather.elapsed > 0 && wetRace.player.tyreState.temperature > 0,
              };
            }''')
            assert weather_catalogue['profileCount'] == 4 and weather_catalogue['uniqueProfiles'] == 4 and weather_catalogue['cupCoverage'], 'cup forecasts are missing or repeated'
            assert weather_catalogue['trackCoverage'] and weather_catalogue['wetSeedDeterministic'], 'weather is not track-profiled and seed-stable'
            assert weather_catalogue['dryNeutral'] and weather_catalogue['wetSurfaceSlows'] and weather_catalogue['sectorExposureChangesGrip'], 'weather does not change the exposed wet surface response'
            assert weather_catalogue['mistDries'] and weather_catalogue['showerBuilds'] and weather_catalogue['windCreatesDifferentSpeeds'], 'weather does not evolve through its forecast'
            assert weather_catalogue['liveRace'], 'a live race did not update weather and tyre conditions'
            print(f"race weather: four cup forecasts · 36 sector exposures · {weather_catalogue['summary']} · wet braking, grip and gust response pass", flush=True)
            hazard_catalogue = page.evaluate('''async () => {
              const [{ TRACKS, getTrack }, { createRace }, { resolveTrackHazard, hazardDistance, hazardApproach }, { updateRace }, { STEP_SECONDS }] = await Promise.all([
                import('./src/data/tracks.js'), import('./src/race/state.js'), import('./src/race/hazards.js'),
                import('./src/race/director.js'), import('./src/config.js'),
              ]);
              function crossHazard(trackId, lane, wetness = 0) {
                const race = createRace({ seed: 17, trackId });
                const hazard = race.track.hazard;
                const crossing = hazard.at * race.trackMeters;
                race.weather.wetness = wetness;
                race.player.progress = crossing + .2;
                race.player.lane = lane;
                race.player.speed = 180;
                const result = resolveTrackHazard(race, race.player, crossing - .2);
                const repeat = resolveTrackHazard(race, race.player, crossing - .2);
                return { race, result, repeat, crossing };
              }
              const teapot = getTrack('teapot');
              const hit = crossHazard('teapot', teapot.hazard.lane);
              const clear = crossHazard('teapot', 0);
              const dryMallow = crossHazard('moth', getTrack('moth').hazard.lane, 0);
              const wetMallow = crossHazard('moth', getTrack('moth').hazard.lane, .4);
              const threatRace = createRace({ seed: 17, trackId: 'teapot' });
              threatRace.player.speed = 180;
              threatRace.player.lane = 0;
              const dryThreat = hazardApproach(threatRace);
              threatRace.weather.wetness = .4;
              const wetThreat = hazardApproach(threatRace);
              const finishThreat = createRace({ seed: 17, trackId: 'teapot' });
              finishThreat.player.progress = finishThreat.trackMeters * 2.8;
              finishThreat.player.speed = 180;
              const rivalRace = createRace({ seed: 17, trackId: 'teapot' });
              const rival = rivalRace.rivals[0];
              const rivalCrossing = rivalRace.track.hazard.at * rivalRace.trackMeters;
              rival.progress = rivalCrossing + .2;
              rival.lane = rivalRace.track.hazard.lane;
              rival.speed = 200;
              const rivalHit = resolveTrackHazard(rivalRace, rival, rivalCrossing - .2);
              const live = createRace({ seed: 17, trackId: 'teapot' });
              const liveCrossing = live.track.hazard.at * live.trackMeters;
              live.player.progress = liveCrossing - .2;
              live.player.lane = live.track.hazard.lane;
              live.player.speed = 180;
              updateRace(live, { throttle: false }, STEP_SECONDS);
              return {
                trackCoverage: TRACKS.every(track => track.hazard && track.hazard.name && track.hazard.at > 0 && track.hazard.at < 1 && track.hazard.width > 0),
                uniqueNames: new Set(TRACKS.map(track => track.hazard.name)).size,
                uniqueArtwork: new Set(TRACKS.map(track => track.hazard.kind)).size,
                laneHit: hit.result.hit && hit.race.player.hazardHits === 1 && hit.race.player.speed < 180,
                repeatedOnce: hit.repeat === null,
                cleanAvoidance: clear.result.hit === false && clear.race.player.hazardClears === 1 && clear.race.player.speed === 180,
                wetRisk: wetMallow.result.speedLoss > dryMallow.result.speedLoss,
                rivalRisk: rivalHit.hit && rival.hazardHits === 1 && rival.speed < 200,
                liveIntegration: live.player.hazardHits === 1 && live.lastEvent.title.includes('HIT'),
                warningDistance: Math.abs(hazardDistance(teapot, 0, 3600) - teapot.hazard.at * 3600) < .01,
                riskTimer: Math.abs(dryThreat.seconds - dryThreat.distance / 50) < .001,
                riskPrice: dryThreat.speedLoss === teapot.hazard.speedLoss && wetThreat.speedLoss === teapot.hazard.speedLoss + Math.round(.4 * teapot.hazard.wetPenalty),
                escapeLane: dryThreat.openSide === 'LEFT',
                hidesAfterFinish: hazardApproach(finishThreat) === null,
              };
            }''')
            assert hazard_catalogue['trackCoverage'] and hazard_catalogue['uniqueNames'] == 12 and hazard_catalogue['uniqueArtwork'] == 12, 'each circuit needs its own named, illustrated course hazard'
            assert hazard_catalogue['laneHit'] and hazard_catalogue['repeatedOnce'] and hazard_catalogue['cleanAvoidance'], 'course hazard lane choice or per-lap contact resolution failed'
            assert hazard_catalogue['wetRisk'] and hazard_catalogue['rivalRisk'] and hazard_catalogue['liveIntegration'], 'weather and rival drivers do not respond to course hazards'
            assert hazard_catalogue['warningDistance'], 'the track hazard marker does not match its race distance'
            assert hazard_catalogue['riskTimer'] and hazard_catalogue['riskPrice'] and hazard_catalogue['escapeLane'] and hazard_catalogue['hidesAfterFinish'], 'hazard timer, wet impact price, finish culling, or open-lane advice is incorrect'
            print('course hazards: 12 named obstructions · live hit timer and wet impact price · lane avoidance and rival contact pass', flush=True)
            event_catalogue = page.evaluate('''async () => {
              const [{ TRACK_EVENTS }, { TRACKS }, { scoreTrackEvent }] = await Promise.all([
                import('./src/data/trackEvents.js'), import('./src/data/tracks.js'), import('./src/scoring/trackEvents.js'),
              ]);
              const samples = TRACK_EVENTS.map(event => {
                const player = { cleanBoards: 99, skidScore: 999, draftSeconds: 99, lateBoards: 0, scrapeCount: 0, finishTime: 1 };
                player[event.metric] = event.goldTarget;
                const result = scoreTrackEvent({ track: { id: event.trackId }, player }, false);
                return {
                  ...event, grade: result.tier, points: result.points,
                  cornerFound: TRACKS.find(track => track.id === event.trackId).corners.some(corner => corner.name === event.corner),
                };
              });
              return {
                events: samples,
                unique: new Set(samples.map(event => event.name)).size,
                coverage: new Set(samples.map(event => event.trackId)).size === TRACKS.length,
              };
            }''')
            assert len(event_catalogue['events']) == 12 and event_catalogue['unique'] == 12 and event_catalogue['coverage']
            assert all(event['grade'] == 'GOLD' and event['points'] >= 4 for event in event_catalogue['events']), 'event targets do not award their gold bonus'
            assert all(event['cornerFound'] for event in event_catalogue['events']), 'a track weekend names a corner absent from its track'
            print('track weekends: 12 named events, full track coverage, and gold-point tests pass', flush=True)
            licence_audit = page.evaluate('''async () => {
              const { CHALLENGES } = await import('./src/data/challenges.js');
              const { completeLicenceChallenge, updateLicenceRecords } = await import('./src/scoring/licence.js');
              const board = CHALLENGES[0];
              const record = CHALLENGES.find(challenge => challenge.unit === 'record');
              const matchingRace = { track: { id: board.trackId }, player: { cleanBoards: 9 } };
              const firstRecord = updateLicenceRecords({}, board, matchingRace, false);
              const weakerRetry = updateLicenceRecords(firstRecord, board, { track: { id: board.trackId }, player: { cleanBoards: 1 } }, false);
              const wrongTrackRecord = updateLicenceRecords(firstRecord, board, { track: { id: 'wrong' }, player: { cleanBoards: 20 } }, true);
              return {
                count: CHALLENGES.length,
                trackCount: new Set(CHALLENGES.map(challenge => challenge.trackId)).size,
                titleCount: new Set(CHALLENGES.map(challenge => challenge.title)).size,
                skillCounts: Object.fromEntries(['board', 'drift', 'draft', 'clean', 'record'].map(unit => [unit, CHALLENGES.filter(challenge => challenge.unit === unit).length])),
                tierCounts: Object.fromEntries(['BRONZE', 'SILVER', 'GOLD', 'ATLAS'].map(tier => [tier, CHALLENGES.filter(challenge => challenge.tier === tier).length])),
                recordTargets: CHALLENGES.filter(challenge => challenge.unit === 'record').map(challenge => challenge.target),
                boardTrack: board.trackId,
                boardCompletes: completeLicenceChallenge(board, matchingRace, false),
                wrongTrackBlocked: !completeLicenceChallenge(board, { track: { id: 'wrong' } }, false),
                recordCompletes: completeLicenceChallenge(record, { track: { id: record.trackId } }, true),
                firstRecord: firstRecord[board.id], weakerRetry: weakerRetry[board.id],
                wrongTrackRecordUnchanged: wrongTrackRecord === firstRecord,
              };
            }''')
            assert licence_audit['count'] == 40 and licence_audit['trackCount'] == 12, 'licence trials do not cover all 12 circuits'
            assert licence_audit['titleCount'] == 40, 'licence medals do not have 40 distinct names'
            assert all(count == 8 for count in licence_audit['skillCounts'].values()), 'licence skill groups are not evenly represented'
            assert all(count == 10 for count in licence_audit['tierCounts'].values()), 'licence tiers are not evenly represented'
            assert all(target == 1 for target in licence_audit['recordTargets']), 'a record trial has an impossible target'
            assert licence_audit['boardTrack'] == 'teapot' and licence_audit['boardCompletes'], 'matching-circuit licence trial failed'
            assert licence_audit['wrongTrackBlocked'] and licence_audit['recordCompletes'], 'circuit locking or record trial logic failed'
            first_record = licence_audit['firstRecord']
            weaker_retry = licence_audit['weakerRetry']
            assert first_record['attempts'] == 1 and first_record['best'] == 9 and first_record['last'] == 9, 'licence logbook did not record the first attempt'
            assert first_record['earned'] and first_record['grade'] == 'ATLAS', 'licence logbook did not grade a strong result'
            assert weaker_retry['attempts'] == 2 and weaker_retry['best'] == 9 and weaker_retry['last'] == 1, 'a retry did not retain its best score and latest result'
            assert weaker_retry['earned'] and weaker_retry['grade'] == 'ATLAS', 'a weaker retry revoked a medal or its best grade'
            assert licence_audit['wrongTrackRecordUnchanged'], 'a wrong-track run changed the licence logbook'
            surface_audit = page.evaluate('''async () => {
              const [{ laneSurface }, { getTrack, TRACKS }, { cornerSpeedLoss }, { getCar }, { cornerGripAtLane }, { chooseRacingLine }] = await Promise.all([
                import('./src/physics/surfaceResponse.js'),
                import('./src/data/tracks.js'),
                import('./src/physics/brakeBoardSlingshot.js'),
                import('./src/data/cars.js'),
                import('./src/tracks/geometry.js'),
                import('./src/ai/lineChoice.js'),
              ]);
              const corners = TRACKS.flatMap(track => track.corners);
              const loose = { name: 'TEST LOOSE', at: .2, board: .18, speed: 100, apexGrip: .8, apexLane: -18 };
              const banked = { ...loose, name: 'TEST BANK', apexGrip: 1.15 };
              const looseDrag = cornerSpeedLoss({ ...getTrack('boot'), corners: [loose] }, .2, 190, false, getCar('swiftfin'), 0).drag;
              const bankedDrag = cornerSpeedLoss({ ...getTrack('boot'), corners: [banked] }, .2, 190, false, getCar('swiftfin'), 0).drag;
              const outsideRival = { line: 'outside' };
              const lineDriver = { gridLane: 0, lane: 0, progress: 0 };
              const leftLine = chooseRacingLine(outsideRival, lineDriver, { rivals: [] }, { corner: { kind: 'hairpin', apexLane: -18 } });
              const rightLine = chooseRacingLine(outsideRival, lineDriver, { rivals: [] }, { corner: { kind: 'hairpin', apexLane: 18 } });
              return {
                dry: [laneSurface(getTrack('teapot'), 0), laneSurface(getTrack('teapot'), 16), laneSurface(getTrack('teapot'), 24), laneSurface(getTrack('teapot'), 29)],
                wet: laneSurface(getTrack('moth'), 17),
                sand: laneSurface(getTrack('fox'), 29),
                cornerCount: corners.length,
                cornerDataComplete: corners.every(corner => corner.apexGrip > .7 && corner.apexGrip < 1.3 && corner.apexLane >= -20 && corner.apexLane <= 20 && corner.apexLabel),
                uniqueTrackProfiles: TRACKS.every(track => new Set(track.corners.map(corner => corner.apexGrip)).size >= 2),
                looseDrag,
                bankedDrag,
                preferredGrip: cornerGripAtLane(loose, loose.apexLane),
                outsideGrip: cornerGripAtLane(loose, 29),
                leftLine,
                rightLine,
              };
            }''')
            dry_labels = [surface['label'] for surface in surface_audit['dry']]
            assert dry_labels == ['ASPHALT', 'PAINT LINE', 'KERB', 'GRAVEL VERGE'], f'lane surfaces were misclassified: {dry_labels}'
            assert surface_audit['dry'][0]['grip'] > surface_audit['dry'][1]['grip'] > surface_audit['dry'][2]['grip'] > surface_audit['dry'][3]['grip'], 'dry lane grip did not fall across paint, kerb, and runoff'
            assert surface_audit['wet']['label'] == 'WET PAINT' and surface_audit['wet']['grip'] < .6 and surface_audit['wet']['brake'] < .4, 'wet painted line is not slippery'
            assert surface_audit['sand']['label'] == 'CHALK SAND' and surface_audit['sand']['rollLoss'] > surface_audit['dry'][3]['rollLoss'], 'chalk runoff lacks its loose-surface drag'
            assert surface_audit['cornerCount'] == 36 and surface_audit['cornerDataComplete'], 'track apex grip profiles are incomplete'
            assert surface_audit['uniqueTrackProfiles'], 'a track does not vary apex grip between its corners'
            assert surface_audit['looseDrag'] > surface_audit['bankedDrag'], 'loose and banked apexes do not change corner speed loss'
            assert surface_audit['preferredGrip'] < surface_audit['outsideGrip'], 'apex lane positioning does not change corner grip'
            assert abs(surface_audit['rightLine'] - surface_audit['leftLine']) >= 8, 'rival line choice ignores each corner apex lane'
            print('lane surfaces: asphalt, paint, kerb, gravel, wet paint, and chalk runoff pass', flush=True)
            print('track apexes: 36 grip profiles reward the ideal line and alter corner speed loss', flush=True)
            rival_audit = page.evaluate('''async () => {
              const [{ RIVALS }, { getCar }, { getTrack }, { applyRivalCornerBraking }] = await Promise.all([
                import('./src/data/rivals.js'),
                import('./src/data/cars.js'),
                import('./src/data/tracks.js'),
                import('./src/ai/cornerBraking.js'),
              ]);
              const track = getTrack('teapot');
              const car = getCar('swiftfin');
              const corner = track.corners[0];
              const heavyStopper = { speed: 235, lane: 0 };
              const lateBraker = { speed: 235, lane: 0 };
              applyRivalCornerBraking(track, heavyStopper, car, RIVALS.find(rival => rival.style === 'heavy stopper'), corner, 120, .2);
              applyRivalCornerBraking(track, lateBraker, car, RIVALS.find(rival => rival.style === 'late braker'), corner, 120, .2);
              return {
                count: RIVALS.length,
                distinctBrakePoints: new Set(RIVALS.map(rival => rival.brakePoint)).size,
                distinctCornerBiases: new Set(RIVALS.map(rival => rival.cornerSpeedBias)).size,
                completeProfiles: RIVALS.every(rival => rival.brakePoint > 0 && rival.brakeFactor > 0 && rival.accelFactor > 0 && rival.aggression > 0),
                heavySpeed: heavyStopper.speed,
                lateSpeed: lateBraker.speed,
              };
            }''')
            assert rival_audit['count'] == 7 and rival_audit['distinctBrakePoints'] == 7, 'rival brake points are missing or duplicated'
            assert rival_audit['distinctCornerBiases'] == 7 and rival_audit['completeProfiles'], 'rival corner pace or car response data is incomplete'
            assert rival_audit['heavySpeed'] < rival_audit['lateSpeed'], 'the heavy stopper and late braker do not brake at different points'
            print(f"rival braking: seven unique brake points · heavy {rival_audit['heavySpeed']:.1f} vs late {rival_audit['lateSpeed']:.1f} km/h", flush=True)
            traffic_audit = page.evaluate('''async () => {
              const { inspectTrafficChoices } = await import('./src/ai/trafficRacing.js');
              return inspectTrafficChoices();
            }''')
            assert traffic_audit['passIntent'] in ('PASS INSIDE', 'PASS OUTSIDE'), 'rival did not select an open passing lane'
            assert traffic_audit['completedPasses'] == 1 and traffic_audit['clearLane'] == 0, 'rival did not clear and count its pass'
            assert traffic_audit['holdIntent'] == 'HOLD AHEAD' and traffic_audit['queueLane'] == 0, 'rival did not queue behind a blocked pair of lanes'
            assert abs(traffic_audit['queueSpeedLimit'] - 112.8) < .01, 'queued rival did not respect its closing-speed limit'
            print(f"traffic choices: {traffic_audit['passIntent']} · {traffic_audit['completedPasses']} completed pass · {traffic_audit['holdIntent']} at {traffic_audit['queueSpeedLimit']} km/h", flush=True)
            shot_browser, shot_page, shot_errors, shot_external = launch_page(playwright, '?debug=1&shot=race&seed=17')
            shot_page.wait_for_function('window.__debug !== undefined', timeout=5000)
            shot_rank = shot_page.evaluate('window.__debug.rank')
            shot_readout = shot_page.evaluate('window.__debug.raceReadout')
            shot_intents = shot_page.evaluate('window.__debug.rivalIntents')
            shot_story = shot_page.evaluate('window.__debug.storyCaption')
            standings = shot_page.evaluate('window.__debug.standings')
            trailing_gap = standings[shot_rank - 1]['meters'] - standings[shot_rank]['meters']
            camera_back = shot_page.evaluate('window.__debug.chaseCameraBack')
            assert shot_rank == 3, f'cover shot does not show the player in third, got {shot_rank}/8'
            assert camera_back == 20 and 0 < trailing_gap <= camera_back, 'the third rival is not staged within the rear-camera view'
            assert any(driver['intent'].startswith('PASS') for driver in shot_intents), 'the visible field has no passing rival'
            assert shot_rank - 1 + int(trailing_gap <= camera_back) >= 3, 'fewer than three rivals are visible in the chase view'
            assert shot_readout['cleanBoards'] >= 6 and shot_readout['lateBoards'] == 0, 'cover shot did not stage a clean brake-board exit'
            assert 'EARLY BRAKE' in shot_readout['lastEvent']['title'], 'cover shot does not show the early-brake reward'
            assert '+10 km/h exit burst' in shot_readout['lastEvent']['detail'], 'clean brake-board reward has no visible exit-speed burst'
            assert 'JUNIPER VALE · PASSES OUTSIDE' == shot_story['what'], 'the story line does not name the passing rival and maneuver'
            assert 'HANDLE HAIRPIN' in shot_story['why'] and '+10 km/h exit burst' in shot_story['why'], 'the story line does not connect the pass to its corner reward'
            assert '100 BOARD → PASS ON EXIT' in shot_story['next'], 'the story line has no next-corner action'
            print(f"cover staging: P{shot_rank}/8 · 2 leaders + close chaser in 20 m camera · {shot_readout['cleanBoards']} clean boards", flush=True)
            shot_browser.close()
            weather_browser, weather_page, weather_errors, weather_external = launch_page(playwright, '?debug=1&shot=start&seed=17')
            assert weather_page.evaluate('window.__debug.screen') == 'grid'
            weather_start = weather_page.evaluate('window.__debug.weather')
            start_grid = weather_page.evaluate('({ count: window.__debug.gridCarCount, lights: window.__debug.startLights })')
            assert weather_start['id'] == 'mallow-shower' and weather_start['wetness'] >= .3, 'the starting-grid shot does not show its rain forecast'
            assert start_grid['count'] == 8 and start_grid['lights']['lit'] == 5 and not start_grid['lights']['released'], 'the chase-view grid does not stage eight cars beneath five red lights'
            print(f"chase start grid: {start_grid['count']} cars · five red lights · {weather_start['id']} · {weather_start['wetness']:.0%} water", flush=True)
            weather_browser.close()
            finish_browser, finish_page, finish_errors, finish_external = launch_page(playwright, '?debug=1&shot=finish&seed=17')
            timing = finish_page.evaluate('window.__debug.classification')
            launch_readout = finish_page.evaluate('window.__debug.raceReadout')
            finish_duel = finish_page.evaluate('window.__debug.rivalDuel')
            assert finish_duel and finish_duel['name'] and finish_duel['playerWins'] >= 1, 'staged photo finish omitted the closest-rival career summary'
            assert len(timing) == 8 and all(driver['time'] > 0 for driver in timing)
            assert all(abs(sum(driver['laps']) - driver['time']) < .00001 for driver in timing), 'lap times do not add up to finish times'
            photo = timing[1]['time'] - timing[0]['time']
            assert launch_readout['launchResult'] == 'CLEAN LAUNCH' and launch_readout['launchMultiplier'] == 1.3, 'finish replay bypassed the fixed-step clean start'
            assert timing[0]['name'] == 'YOU' and 0 < photo <= .2, 'finish replay did not produce a measured photo finish'
            assert launch_readout['cleanBoards'] >= 8 and launch_readout['lateBoards'] == 0, 'the finish grade is not based on a clean brake-board run'
            assert launch_readout['scrapes'] == 0 and launch_readout['lastEvent']['title'].startswith('1ST'), 'the A-grade finish has a scrape or is not first'
            assert not finish_page.evaluate('window.__debug.showClassification'), 'the finish camera should be the default results view'
            finish_page.keyboard.press('c')
            assert finish_page.evaluate('window.__debug.showClassification'), 'C did not open the full result classification'
            finish_page.keyboard.press('c')
            assert not finish_page.evaluate('window.__debug.showClassification'), 'C did not return to the finish camera'
            finish_moment = finish_page.evaluate('window.__debug.finishMoment')
            assert finish_moment['winner'] == timing[0]['name'] and finish_moment['challenger'] == timing[1]['name'], 'photo replay does not show the actual first and second drivers'
            assert finish_moment['atLine'] == 0 and finish_moment['behindLine'] > 0 and finish_moment['margin'] == photo, 'the finish camera did not capture the lead car on the stripe'
            assert finish_moment['timestamp'] == timing[0]['time'], 'the finish photograph has a different timestamp from the classification'
            field_spread = timing[-1]['time'] - timing[1]['time']
            assert field_spread < 2, 'seeded rival field spread exceeds two seconds'
            assert finish_page.evaluate('window.__debug.cupRound') == 1
            print(f'photo finish: {photo:.3f}s · seven rivals within {field_spread:.2f}s · lap sums and first cup round pass')
            finish_browser.close()
            page.keyboard.press('Enter')
            page.keyboard.press('r')
            assert page.evaluate('window.__debug.screen') == 'records', 'R did not open records and licence'
            page.keyboard.press('Enter')
            page.mouse.click(320, 81)
            assert page.evaluate('window.__debug.mode') == 'TIME TRIAL', 'time trial mode did not select'
            page.keyboard.press('Enter')
            page.wait_for_function("window.__debug.screen === 'race'", timeout=8000)
            assert page.evaluate('window.__debug.ghostActive'), 'time trial did not spawn a best-lap ghost'
            assert len(page.evaluate('window.__debug.classification')) == 1, 'time trial contains traffic'
            assert not page.evaluate('window.__debug.ghostPersonalRecord'), 'a new save unexpectedly contained a personal ghost'
            assert page.evaluate('window.__debug.challengeUnit') == 'board', 'licence progression skipped the brake-board trial'
            assert page.evaluate('window.__debug.challengeTrack') == 'teapot', 'licence trial does not show its required track'
            record_result = simulate_race(page, True)
            assert record_result['finished'], 'time-trial record run did not complete'
            apex_book = page.evaluate('window.__debug.apexReadout')
            assert apex_book['attempts'] == 30 and apex_book['hits'] > 0, 'Teapot Time Trial did not score all ten gates on all three laps'
            assert page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save')).apexRecords.teapot") == apex_book['best']
            stored_ghost = page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save')).ghosts.teapot")
            assert len(stored_ghost) > 100, f'best-lap replay stored only {len(stored_ghost)} samples'
            stored_sectors = page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save')).sectorRecords.teapot")
            assert len(stored_sectors) == 3 and all(value > 0 for value in stored_sectors), 'personal sector records were not saved'
            assert page.evaluate('window.__debug.medals') == 1, 'matching-track brake-board trial did not advance licence progress'
            stored_licence = page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save')).licenceRecords['lic-01']")
            clean_board_count = page.evaluate('window.__debug.raceReadout.cleanBoards')
            assert stored_licence['attempts'] == 1 and stored_licence['best'] == clean_board_count, 'licence attempt or best score was not saved'
            assert stored_licence['last'] == stored_licence['best'] and stored_licence['earned'] and stored_licence['grade'] in ('BRONZE', 'SILVER', 'GOLD', 'ATLAS'), 'licence result, medal, or grade was incomplete'
            page.reload(wait_until='networkidle')
            page.wait_for_function("window.__debug && window.__debug.screen === 'title'", timeout=8000)
            assert page.evaluate('window.__debug.apexRecords.teapot') == apex_book['best'], 'earned apex scores changed across reload'
            assert page.evaluate("window.__debug.licenceRecords['lic-01']") == stored_licence, 'licence attempts and best grade changed across reload'
            page.keyboard.press('Enter')
            page.wait_for_function("window.__debug.screen === 'select'", timeout=3000)
            page.mouse.click(320, 81)
            page.wait_for_function("window.__debug.mode === 'TIME TRIAL'", timeout=3000)
            page.keyboard.press('Enter')
            page.wait_for_function("window.__debug.screen === 'race'", timeout=8000)
            assert page.evaluate('window.__debug.ghostPersonalRecord'), 'saved best lap did not load as a personal ghost'
            assert page.evaluate('window.__debug.ghostSampleCount') == len(stored_ghost), 'loaded ghost tape changed length'
            print(f"mode, records, and recorded ghost: pass · {len(stored_ghost)} frames", flush=True)
            mode_errors, mode_external = errors, external
            browser.close()

            browser, page, errors, external = launch_page(playwright)
            wait_for_race(page)
            page.keyboard.down('w')
            page.wait_for_timeout(500)
            page.keyboard.up('w')
            speed = page.evaluate('window.__debug.speed')
            assert speed > 10, f'throttle failed, speed={speed}'
            x_before = page.evaluate('window.__debug.position')
            page.keyboard.down('d')
            page.wait_for_timeout(200)
            page.keyboard.up('d')
            x_after = page.evaluate('window.__debug.position')
            assert x_after > x_before, f'steering failed, lane {x_before} -> {x_after}'
            fps = measure_fps(page)
            print(f'input and frame rate sample: {fps} fps', flush=True)
            browser.close()

            scout, scout_errors, scout_external = measure_class_handling(playwright, 'swiftfin')
            utility, utility_errors, utility_external = measure_class_handling(playwright, 'parcel')
            trike, trike_errors, trike_external = measure_class_handling(playwright, 'trill')
            assert scout['speed'] > utility['speed'] + 20, 'Scout and Utility acceleration did not diverge'
            assert trike['laneChange'] > utility['laneChange'] + 3, 'Trike steering did not differ from Utility handling'
            assert scout['driftStates'][0] == 'SLIDE' and 'DRIFT' in scout['driftStates'], 'drift did not build through slide into drift'
            assert scout['recovery'] == 'RECOVER' and scout['settled'] == 'GRIP', 'drift recovery did not return to grip'
            print(f"class handling: Scout {scout['speed']:.1f} km/h · Utility {utility['speed']:.1f} km/h · Trike turn {trike['laneChange']:.1f} m vs Utility {utility['laneChange']:.1f} m", flush=True)

            flow, flow_errors, flow_external = measure_flow_boost(playwright)
            assert flow['activated']['active'] and flow['activated']['uses'] == 1, 'the X command did not start a charged flow boost'
            assert flow['activated']['charge'] < 68 and flow['speedDuringBoost'] > flow['topSpeed'] + 10, 'boost charge or class-specific top-speed gain was not applied'
            assert not flow['settled']['active'] and flow['settled']['distance'] > 0, 'flow boost did not drain and record boosted distance'
            assert flow['keyboard']['active'] and flow['keyboard']['uses'] == 1, 'the X keyboard input did not activate a charged race boost'
            print(f"racecraft flow: X deployment to {flow['speedDuringBoost']:.1f} km/h · {flow['activated']['charge']:.0f}% charge", flush=True)

            start_launch, start_errors, start_external = measure_start_launch(playwright)
            assert start_launch['clean']['result'] == 'CLEAN LAUNCH' and start_launch['clean']['multiplier'] == 1.3, 'the 72–88% rev window did not give the clean-launch bonus'
            assert start_launch['underRev']['result'] == 'UNDER-REV START' and start_launch['underRev']['multiplier'] == .72, 'the low-rev start did not register its reduced launch power'
            assert start_launch['wheelspin']['result'] == 'WHEELSPIN' and start_launch['wheelspin']['multiplier'] == .62, 'holding throttle through the countdown did not register wheelspin'
            assert start_launch['samples'][2]['label'] == 'CLEAN LAUNCH' and start_launch['samples'][3]['label'] == 'WHEELSPIN', 'launch quality bands do not include clean revs and wheelspin'
            assert start_launch['clean']['ticks'] == start_launch['underRev']['ticks'], 'clean and under-rev launches did not use equal fixed ticks'
            assert start_launch['clean']['speed'] > start_launch['underRev']['speed'] + 12, 'launch rev timing did not change the opening speed'
            assert start_launch['wheelspin']['speed'] < start_launch['clean']['speed'], 'wheelspin out-accelerated a clean launch'
            assert start_launch['gridKeyboard']['throttleRevs'] > start_launch['gridKeyboard']['idleRevs'] + .35, 'W did not build revs on the start grid'
            assert start_launch['gridKeyboard']['launchResult'] == 'CLEAN LAUNCH', 'keyboard throttle did not hold the clean launch window through release'
            print(f"start timing: {start_launch['clean']['revs']:.0%} clean launch · {start_launch['clean']['speed']:.1f} vs {start_launch['underRev']['speed']:.1f} km/h under-rev · {start_launch['wheelspin']['speed']:.1f} km/h wheelspin", flush=True)

            contact, contact_errors, contact_external = measure_car_contact(playwright)
            assert contact['player']['contacts'] == 1 and contact['player']['integrity'] < 100, 'overlapping cars did not damage the player chassis'
            assert contact['rival']['contacts'] == 1 and contact['rival']['integrity'] < 100, 'the rival contact did not carry reciprocal body damage'
            assert contact['factors']['topSpeed'] < 1 and contact['factors']['steering'] < 1, 'contact damage did not alter the vehicle response'
            assert contact['safeLaneContacts'] == 1, 'cars in separate lanes still collided'
            assert 'CAR CONTACT' in contact['event']['title'], 'the contact effect did not explain its speed loss'
            print(f"wheel-to-wheel contact: {contact['player']['integrity']:.0f}% chassis · {contact['event']['title']} · clear lane avoids impact", flush=True)

            win_browser, win_page, win_errors, win_external = launch_page(playwright)
            wait_for_race(win_page)
            win_result = simulate_race(win_page, True)
            assert win_result['finished'], 'brake-board win-path race did not finish in 100 simulated seconds'
            win_rank = win_result['rank']
            print(f"brake-board win-path candidate: {win_rank}/8 · {win_result['standings'][:4]} · {win_result['raceReadout']}", flush=True)
            assert win_rank == 1, f'brake-board win path placed {win_rank}/8'
            assert 60 <= win_result['raceReadout']['finishTime'] <= 90, f"brake-board race time was {win_result['raceReadout']['finishTime']:.2f}s, outside the 60–90s target"
            assert win_result['raceReadout']['sectorTimes'] == 9, 'three sectors were not timed across all three laps'
            assert all(value > 0 for value in win_result['raceReadout']['bestSectors']), 'best sector splits were not recorded'
            assert win_result['raceReadout']['flowCleanBoards'] == win_result['raceReadout']['cleanBoards'] and win_result['raceReadout']['flowEarned'] > 0, 'clean brake boards did not generate racecraft flow'
            assert win_result['rivalPasses'] > 0, 'rival field never completed a traffic pass'
            assert any(rival['uses'] > 0 for rival in win_result['rivalFlow']), 'the rival profiles never deploy earned racecraft flow'
            saved_rivalries = win_page.evaluate("JSON.parse(localStorage.getItem('chalk-atlas-save')).rivalRecords")
            assert len(saved_rivalries) == 7 and sum(record['races'] for record in saved_rivalries.values()) == 7, 'the completed race did not persist all seven head-to-head results'
            assert win_page.evaluate("window.__debug.rivalDuel && window.__debug.rivalDuel.name") is not None, 'the finish card has no closest-rival duel'
            win_page.reload(wait_until='networkidle')
            assert win_page.evaluate('Object.keys(window.__debug.rivalRecords).length') == 7, 'rival records did not survive a browser reload'
            win_page.keyboard.press('Enter')
            win_page.keyboard.press('r')
            assert win_page.evaluate('window.__debug.screen') == 'records', 'R did not open the circuit and rival records'
            win_page.keyboard.press('v')
            assert win_page.evaluate('window.__debug.screen') == 'rivalRecords', 'V did not open the head-to-head ledger'
            win_page.keyboard.press('Escape')
            assert win_page.evaluate('window.__debug.screen') == 'records', 'Escape did not return to circuit records'
            print(f"brake-board win path: {win_rank}/8 · {win_result['standings'][:3]}", flush=True)
            win_browser.close()

            loss_browser, loss_page, loss_errors, loss_external = launch_page(playwright, '?debug=1&car=parcel')
            wait_for_race(loss_page)
            loss_result = simulate_race(loss_page, False)
            assert loss_result['finished'], 'no-brake throttle race did not finish in 100 simulated seconds'
            loss_rank = loss_result['rank']
            print(f"no-brake throttle path: {loss_rank}/8 · {loss_result['standings'][:3]} · {loss_result['raceReadout']}", flush=True)
            loss_browser.close()
            cup_errors, cup_external = play_cup_season(playwright)

        all_errors = mode_errors + errors + shot_errors + weather_errors + finish_errors + scout_errors + utility_errors + trike_errors + flow_errors + start_errors + contact_errors + win_errors + loss_errors + cup_errors
        all_external = mode_external + external + shot_external + weather_external + finish_external + scout_external + utility_external + trike_external + flow_external + start_external + contact_external + win_external + loss_external + cup_external
        result = {'input': 'pass', 'win_path': f'1st of 8', 'loss_path': f'{loss_rank}th of 8', 'fps': fps, 'console_errors': all_errors, 'external_requests': all_external}
        print(json.dumps(result, indent=2))
        assert fps >= 55, f'performance {fps} fps is below 55'
        assert 6 <= loss_rank <= 8, f'no-brake Utility loss path placed {loss_rank}/8 instead of 6th–8th'
        assert not all_errors, 'browser console or page errors found'
        assert not all_external, 'a non-local request was made'
    finally:
        server.terminate()
        server.wait(timeout=5)


if __name__ == '__main__':
    main()
