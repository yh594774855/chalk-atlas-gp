import { createTrackRecord } from '../trackRecord.js';

export const WINDMILL_WAY = createTrackRecord({
  id: 'windmill', name: 'WINDMILL WAY', cup: 'bluehour', record: '0:21.78',
  points: [[.14,.51],[.18,.35],[.32,.29],[.42,.39],[.48,.50],[.57,.37],[.68,.30],[.81,.36],[.86,.51],[.81,.66],[.68,.71],[.57,.63],[.48,.51],[.38,.65],[.25,.71],[.14,.64]],
  corners: [
    { name: 'NORTH SAIL', at: .12, speed: 104, board: .09, kind: 'hairpin', apexGrip: .9, apexLane: 15, apexLabel: 'WINDWARD TILE' },
    { name: 'MILL CROSS', at: .43, speed: 93, board: .4, kind: 'chicane', apexGrip: .82, apexLane: -16, apexLabel: 'MILL GRIT' },
    { name: 'SOUTH SAIL', at: .73, speed: 107, board: .70, kind: 'hairpin', apexGrip: 1.03, apexLane: 14, apexLabel: 'LEE BANK' },
  ],
  features: ['wind-swept grass', 'mill shadow', 'linen flags'],
  hazard: { name: 'MILL-SHADE CROSSWIND', kind: 'wind', at: .715, lane: 19, width: 5, speedLoss: 9, wetPenalty: 4, recovery: .24, shove: 4.2, ejectSide: -1 },
  precisionCorners: [
    { name: 'GRAIN CHUTE', at: .0580, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'WINDSHAFT', at: .1960, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'CROWN WHEEL', at: .2460, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'GRIST TURN', at: .3080, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'MILLSTONE', at: .3710, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'FLOUR SIEVE', at: .5000, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'SACK HOIST', at: .5580, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'TAILPOLE', at: .6290, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'FLOUR YARD', at: .8080, lane: 6, tolerance: 8, minimumSpeed: 120 },
  ],
  weatherExposure: [.55, .98, .72],
});
