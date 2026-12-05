import { createTrackRecord } from '../trackRecord.js';

export const GUITAR_CANYON = createTrackRecord({
  id: 'guitar', name: 'GUITAR CANYON', cup: 'bluehour', record: '0:28.30',
  points: [[.09,.48],[.22,.44],[.33,.48],[.39,.34],[.42,.19],[.50,.12],[.58,.20],[.59,.40],[.72,.44],[.87,.37],[.95,.46],[.91,.60],[.77,.56],[.66,.62],[.60,.75],[.49,.84],[.36,.81],[.29,.69],[.17,.65],[.08,.57]],
  corners: [
    { name: 'NECK CHUTE', at: .20, speed: 95, board: .17, kind: 'chicane', apexGrip: .82, apexLane: 17, apexLabel: 'COPPER SAND' },
    { name: 'FRETBOARD', at: .48, speed: 148, board: .455, kind: 'sweeper', apexGrip: 1.14, apexLane: -10, apexLabel: 'CANYON BANK' },
    { name: 'SOUNDBOX', at: .78, speed: 110, board: .75, kind: 'hairpin', apexGrip: .94, apexLane: 18, apexLabel: 'ECHO GRIT' },
  ],
  features: ['copper sand', 'echo ledge', 'string bridge'],
  hazard: { name: 'COPPER SAND DRIFT', kind: 'sand', at: .756, lane: -18, width: 5, speedLoss: 12, wetPenalty: 3, recovery: .36, shove: 3.2, ejectSide: 1 },
  precisionCorners: [
    { name: 'TUNER FORK', at: .0540, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'STRING NUT', at: .1010, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'FIRST FRET', at: .2470, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'UPPER BOUT', at: .3010, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'PICKGUARD', at: .3470, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'BRIDGE SADDLE', at: .4050, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'ROSIN SWEEP', at: .5510, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'CAPO RIDGE', at: .5970, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LOWER BOUT', at: .6580, lane: -9, tolerance: 7, minimumSpeed: 132 },
  ],
  weatherExposure: [.42, .88, .66],
});
