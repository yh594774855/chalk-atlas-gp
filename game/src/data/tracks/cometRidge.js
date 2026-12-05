import { createTrackRecord } from '../trackRecord.js';

export const COMET_RIDGE = createTrackRecord({
  id: 'comet', name: 'COMET RIDGE', cup: 'bluehour', record: '0:14.29',
  points: [[.08,.67],[.19,.56],[.14,.39],[.29,.25],[.45,.30],[.51,.17],[.64,.22],[.74,.37],[.91,.27],[.84,.45],[.96,.59],[.80,.63],[.69,.79],[.56,.66],[.41,.77],[.27,.67],[.15,.78]],
  corners: [
    { name: 'TAIL BEND', at: .18, speed: 112, board: .148, kind: 'hairpin', apexGrip: .94, apexLane: -8, apexLabel: 'BLUE SHALE' },
    { name: 'METEOR CUT', at: .46, speed: 101, board: .423, kind: 'chicane', apexGrip: .82, apexLane: 18, apexLabel: 'METEOR DUST' },
    { name: 'RIDGE LAUNCH', at: .76, speed: 158, board: .733, kind: 'sweeper', apexGrip: 1.16, apexLane: -16, apexLabel: 'RIDGE BANK' },
  ],
  features: ['blue shale', 'star grass', 'meteor cairn'],
  hazard: { name: 'SHALE SCATTER', kind: 'shale', at: .733, lane: 17, width: 5, speedLoss: 14, wetPenalty: 5, recovery: .38, shove: 3.5, ejectSide: -1 },
  precisionCorners: [
    { name: 'PERIHELION', at: .0590, lane: -16, tolerance: 5, minimumSpeed: 156 },
    { name: 'ION TRAIL', at: .1140, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'MAGNETIC ARC', at: .2400, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'STARBOARD CREST', at: .2900, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'NIGHT WATCH', at: .3570, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'CRATER RIM', at: .4080, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'EJECTA FAN', at: .5300, lane: -16, tolerance: 5, minimumSpeed: 156 },
    { name: 'PARALLAX S', at: .5890, lane: 18, tolerance: 5, minimumSpeed: 164 },
    { name: 'APHELION ARC', at: .6470, lane: -9, tolerance: 7, minimumSpeed: 132 },
  ],
  weatherExposure: [.94, .72, .35],
});
