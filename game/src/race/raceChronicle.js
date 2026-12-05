const MAX_RACE_MOMENTS = 36;

export function createRaceChronicle() {
  return { entries: [], lastSignature: '' };
}

export function recordRaceMoment(race) {
  const chronicle = race.chronicle;
  const event = race.lastEvent;
  if (!chronicle || !event?.title || event.title.startsWith('GRID ·')) return false;

  const time = Number.isFinite(race.lastEventTime) ? race.lastEventTime : race.elapsed;
  const signature = `${time}|${event.title}|${event.detail}`;
  if (signature === chronicle.lastSignature) return false;

  chronicle.lastSignature = signature;
  chronicle.entries.push({
    lap: Math.max(1, Math.min(race.laps, Math.floor(Math.max(0, race.player.progress) / race.trackMeters) + 1)),
    time,
    title: event.title,
    detail: event.detail,
    kind: momentKind(event.title),
    impact: momentImpact(event.title),
  });
  if (chronicle.entries.length > MAX_RACE_MOMENTS) chronicle.entries.shift();
  return true;
}

export function raceStoryMoments(chronicle, limit = 3) {
  if (!chronicle?.entries?.length || limit <= 0) return [];
  const ranked = chronicle.entries
    .filter(moment => moment.kind !== 'system' && moment.kind !== 'finish')
    .slice()
    .sort((left, right) => right.impact - left.impact || right.time - left.time);
  const selected = [];
  const usedKinds = new Set();

  for (const moment of ranked) {
    if (usedKinds.has(moment.kind)) continue;
    selected.push(moment);
    usedKinds.add(moment.kind);
    if (selected.length === limit) break;
  }

  return selected.sort((left, right) => left.time - right.time);
}

function momentKind(title) {
  if (title.includes('EARLY BRAKE') || title.includes('LATE BOARD')) return 'braking';
  if (title.includes('APEX STAMP') || title.includes('APEX MISS')) return 'apex';
  if (title.includes('HAZARD') || title.endsWith('· CLEAR')) return 'hazard';
  if (title.includes('PASS') || title.includes('CONTACT') || title.includes('SCRAPE')) return 'traffic';
  if (title.includes('FLOW BOOST') || title.includes('SLIPSTREAM')) return 'flow';
  if (title.includes('SECTOR') || title.includes('BEST −')) return 'pace';
  if (title.includes('LAP ') || title.includes('CHEQUERED') || title.includes('PHOTO FINISH')) return 'finish';
  return 'system';
}

function momentImpact(title) {
  if (title.includes('PHOTO FINISH') || title.includes('CHEQUERED')) return 8;
  if (title.includes('EARLY BRAKE')) return 7;
  if (title.includes('APEX STAMP') || title.endsWith('· CLEAR')) return 6;
  if (title.includes('PASS') || title.includes('BEST −')) return 5;
  if (title.includes('FLOW BOOST') || title.includes('LATE BOARD')) return 4;
  if (title.includes('CONTACT') || title.includes('APEX MISS') || title.includes('HAZARD')) return 3;
  return 1;
}
