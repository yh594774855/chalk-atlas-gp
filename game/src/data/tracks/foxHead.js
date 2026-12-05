import { createTrackRecord } from '../trackRecord.js';

export const FOX_HEAD = createTrackRecord({
  id: 'fox', name: 'FOX HEAD', cup: 'paperbark', record: '0:20.11',
  points: [[.13,.71],[.09,.55],[.16,.40],[.13,.23],[.23,.31],[.37,.36],[.50,.29],[.67,.31],[.83,.22],[.79,.42],[.89,.55],[.82,.70],[.64,.77],[.48,.70],[.34,.79],[.20,.78]],
  corners: [
    { name: 'LEFT EAR', at: .20, speed: 99, board: .165, kind: 'hairpin', apexGrip: .87, apexLane: -17, apexLabel: 'RED CLAY' },
    { name: 'FOX NOSE', at: .48, speed: 124, board: .45, kind: 'chicane', apexGrip: 1.08, apexLane: 10, apexLabel: 'NOSE BERM' },
    { name: 'RIGHT EAR', at: .78, speed: 102, board: .745, kind: 'hairpin', apexGrip: .9, apexLane: 16, apexLabel: 'FERN EDGE' },
  ],
  features: ['red clay', 'fern verge', 'foxfire marker'],
  hazard: { name: 'FERN-FALLEN BRANCH', kind: 'branch', at: .765, lane: -17, width: 5.5, speedLoss: 12, wetPenalty: 6, recovery: .34, shove: 3.1, ejectSide: 1 },
  precisionCorners: [
    { name: 'SNOUT TIP', at: .0670, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'COPPER BROW', at: .1250, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'WHISKER DIP', at: .2460, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'FERN GULLY', at: .3170, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'BURROW BANK', at: .3710, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'TWIN BIRCHES', at: .4330, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'BRUSH HOOK', at: .5630, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'VIXEN CREEK', at: .6210, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'RED HOLLOW', at: .6700, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'TAIL DIP', at: .8710, lane: 6, tolerance: 8, minimumSpeed: 120 },
  ],
  weatherExposure: [.35, .82, .64],
});
