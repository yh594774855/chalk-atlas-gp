import { createTrackRecord } from '../trackRecord.js';

export const ANCHOR_DOCKS = createTrackRecord({
  id: 'anchor', name: 'ANCHOR DOCKS', cup: 'sunwash', record: '0:16.85',
  points: [[.12,.27],[.33,.20],[.48,.25],[.55,.37],[.71,.34],[.82,.20],[.91,.23],[.95,.38],[.84,.47],[.68,.46],[.59,.54],[.70,.64],[.85,.61],[.92,.70],[.86,.81],[.70,.78],[.59,.66],[.48,.63],[.40,.77],[.22,.79],[.10,.69],[.16,.58],[.31,.56],[.35,.44],[.22,.43],[.13,.51],[.06,.42]],
  corners: [
    { name: 'CAPSTAN TURN', at: .18, speed: 105, board: .145, kind: 'hairpin', apexGrip: .86, apexLane: -12, apexLabel: 'SALT SPRAY' },
    { name: 'PIER GATE', at: .43, speed: 118, board: .405, kind: 'chicane', apexGrip: 1.04, apexLane: 14, apexLabel: 'PLANK CAMBER' },
    { name: 'ANCHOR DROP', at: .73, speed: 96, board: .698, kind: 'hairpin', apexGrip: .82, apexLane: -17, apexLabel: 'ANCHOR GRIT' },
  ],
  features: ['dock planks', 'rope buoys', 'foghorn tower'],
  hazard: { name: 'LOOSE MOORING ROPE', kind: 'rope', at: .713, lane: 18, width: 4.5, speedLoss: 15, wetPenalty: 7, recovery: .4, shove: 3.8, ejectSide: -1 },
  precisionCorners: [
    { name: 'BOLLARD BEND', at: .0420, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'MOORING EYE', at: .1080, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'DRYDOCK ENTRY', at: .2580, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'ROPEWALK', at: .3060, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'NORTH FLUKE', at: .3700, lane: -16, tolerance: 5, minimumSpeed: 156 },
    { name: 'QUAY RETURN', at: .4810, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'STOCK BEND', at: .5600, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'SOUTH FLUKE', at: .6340, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'CHAIN LOCKER', at: .6820, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LIGHTSHIP ARC', at: .7800, lane: 9, tolerance: 7, minimumSpeed: 132 },
  ],
  weatherExposure: [.92, .58, .37],
});
