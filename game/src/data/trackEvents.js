const definitions = [
  ['teapot-kettle-sprint', 'teapot', 'KETTLE SPRINT', 'SPOUT CHICANE', 'cleanBoards', 5, 8, 'CLEAN BOARDS', 'min'],
  ['seahorse-breaker-train', 'seahorse', 'BREAKER TRAIN', 'TAIL CURL', 'draftSeconds', 2.5, 5, 'DRAFT SECONDS', 'min'],
  ['anchor-tide-drift', 'anchor', 'TIDE-LINE DRIFT', 'ANCHOR DROP', 'skidScore', 160, 360, 'DRIFT POINTS', 'min'],
  ['fox-ear-clean-line', 'fox', 'TWO-EAR CLEAN LINE', 'LEFT EAR', 'cleanBoards', 6, 9, 'CLEAN BOARDS', 'clean'],
  ['boot-chalk-cup', 'boot', 'CHALK DUST CUP', 'HEEL DROP', 'lateBoards', 3, 0, 'LATE BOARDS', 'max'],
  ['keyhole-market-minute', 'keyhole', 'MARKET MINUTE', 'KEY SLOT', 'finishTime', 72, 68, 'RACE SECONDS', 'max'],
  ['comet-ridge-line', 'comet', 'RIDGE-LINE DRIFT', 'RIDGE LAUNCH', 'skidScore', 180, 390, 'DRIFT POINTS', 'min'],
  ['guitar-canyon-draft', 'guitar', 'CANYON TOW', 'NECK CHUTE', 'draftSeconds', 3, 6, 'DRAFT SECONDS', 'min'],
  ['windmill-clean-lap', 'windmill', 'WINDMILL WALL-FREE', 'MILL CROSS', 'scrapeCount', 0, 0, 'WALL SCRAPES', 'max'],
  ['mallow-petal-pace', 'moth', 'PETAL PACE', 'POLLEN SWEEP', 'finishTime', 75, 70, 'RACE SECONDS', 'max'],
  ['lantern-slipstream', 'lantern', 'LANTERN TRAIN', 'WICK TURN', 'draftSeconds', 2, 5, 'DRAFT SECONDS', 'min'],
  ['paperkite-apex-arc', 'paperkite', 'PAPER KITE APEX', 'STRING CROSS', 'skidScore', 150, 340, 'DRIFT POINTS', 'min'],
];

export const TRACK_EVENTS = definitions.map(([
  id, trackId, name, corner, metric, target, goldTarget, unit, rule,
], index) => ({
  id, trackId, name, corner, metric, target, goldTarget, unit, rule,
  cupPoints: 2 + (index % 3),
  description: {
    cleanBoards: `Bank ${target} clean brake boards`,
    draftSeconds: `Hold the tow for ${target} seconds`,
    skidScore: `Score ${target} chalk-drift points`,
    lateBoards: `Record no more than ${target} late boards`,
    finishTime: `Finish the three laps within ${target} seconds`,
    scrapeCount: 'Keep the wall untouched for all three laps',
  }[metric],
}));

export function trackEventFor(trackId) {
  return TRACK_EVENTS.find(event => event.trackId === trackId) ?? TRACK_EVENTS[0];
}
