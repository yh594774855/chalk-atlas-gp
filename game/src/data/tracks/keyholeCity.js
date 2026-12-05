import { createTrackRecord } from '../trackRecord.js';

export const KEYHOLE_CITY = createTrackRecord({
  id: 'keyhole', name: 'KEYHOLE CITY', cup: 'paperbark', record: '0:19.54',
  points: [[.11,.28],[.28,.18],[.52,.19],[.68,.30],[.68,.42],[.54,.49],[.43,.45],[.34,.51],[.39,.60],[.55,.61],[.69,.54],[.83,.57],[.91,.69],[.81,.79],[.63,.75],[.48,.70],[.30,.76],[.14,.65],[.09,.48]],
  corners: [
    { name: 'KEY SLOT', at: .27, speed: 90, board: .238, kind: 'hairpin', apexGrip: .83, apexLane: -18, apexLabel: 'COBBLE' },
    { name: 'BRASS WARD', at: .54, speed: 114, board: .515, kind: 'chicane', apexGrip: 1.05, apexLane: 11, apexLabel: 'BRASS CAMBER' },
    { name: 'LOCK SWEEP', at: .82, speed: 144, board: .795, kind: 'sweeper', apexGrip: .99, apexLane: -8, apexLabel: 'SQUARE PAVING' },
  ],
  features: ['cobble', 'brass lamps', 'clockmaker square'],
  hazard: { name: 'COBBLESTONE PATCH', kind: 'cobble', at: .798, lane: -16, width: 4.5, speedLoss: 11, wetPenalty: 8, recovery: .28, shove: 2.7, ejectSide: 1 },
  precisionCorners: [
    { name: 'TUMBLER LANE', at: .1100, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'CUTTER BEND', at: .1810, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'LATCH ROAD', at: .3170, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'PIN BARREL', at: .3730, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'CLOCK ARCH', at: .4220, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LAMPPOST TURN', at: .4780, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LOCKSMITH ROW', at: .6320, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'STAMP WINDOW', at: .6850, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'GUILD GATE', at: .9030, lane: 6, tolerance: 8, minimumSpeed: 120 },
  ],
  weatherExposure: [.28, .62, .9],
});
