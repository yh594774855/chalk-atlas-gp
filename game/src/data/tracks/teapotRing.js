import { createTrackRecord } from '../trackRecord.js';

export const TEAPOT_RING = createTrackRecord({
  id: 'teapot', name: 'TEAPOT RING', cup: 'sunwash', record: '0:22.21',
  points: [
    [.69,.70],[.735,.63],[.76,.555],[.80,.51],[.865,.47],[.92,.405],
    [.957,.327],[.97,.267],[.937,.252],[.903,.291],[.868,.337],[.82,.352],
    [.765,.349],[.727,.32],[.691,.287],[.652,.27],[.613,.254],[.582,.219],
    [.554,.203],[.55,.15],[.53,.115],[.495,.115],[.477,.148],[.476,.202],
    [.452,.219],[.428,.251],[.39,.264],[.35,.286],[.31,.34],[.27,.43],
    [.23,.48],[.16,.49],[.09,.47],[.04,.56],[.055,.67],[.13,.72],
    [.20,.695],[.26,.62],[.32,.71],[.40,.77],[.51,.79],[.61,.765],
  ],
  corners: [
    { name: 'SPOUT CHICANE', at: .066667, speed: 92, board: .031667, kind: 'chicane', apexGrip: .82, apexLane: 18, apexLabel: 'SPILLWAY' },
    { name: 'LID SWEEP', at: .396667, speed: 146, board: .366667, kind: 'sweeper', apexGrip: 1.12, apexLane: -8, apexLabel: 'BOWL CAMBER' },
    { name: 'HANDLE HAIRPIN', at: .826667, speed: 108, board: .791667, kind: 'hairpin', apexGrip: .96, apexLane: -17, apexLabel: 'TILE HANDLE' },
  ],
  precisionCorners: [
    { name: 'POURING LIP', at: .1180, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'GLAZE RETURN', at: .1660, lane: -16, tolerance: 5, minimumSpeed: 156 },
    { name: 'KNOB ELBOW', at: .2360, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'CROWN DIP', at: .2890, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'PORCELAIN ARC', at: .3360, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'TEA LEAF RISE', at: .4500, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'SUGAR BOWL', at: .4990, lane: -9, tolerance: 7, minimumSpeed: 132 },
    { name: 'RIM APPROACH', at: .5490, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'SAUCER HOOK', at: .5950, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'SPOON RETURN', at: .6410, lane: -6, tolerance: 8, minimumSpeed: 120 },
  ],
  features: ['spout wall', 'apricot verge', 'chequered tea stand'],
  hazard: { name: 'APRICOT CRATE SPILL', kind: 'crates', at: .206667, lane: 25, width: 3, speedLoss: 9, wetPenalty: 4, recovery: .2, shove: 1.8, ejectSide: -1 },
  weatherExposure: [.92, .55, .38],
});
