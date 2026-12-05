import { createTrackRecord } from '../trackRecord.js';

export const LANTERN_LOOP = createTrackRecord({
  id: 'lantern', name: 'LANTERN LOOP', cup: 'wildflower', record: '0:23.56',
  points: [[.11,.26],[.31,.19],[.51,.23],[.70,.18],[.88,.27],[.90,.44],[.75,.51],[.88,.63],[.83,.78],[.64,.81],[.48,.72],[.32,.82],[.15,.73],[.08,.58],[.20,.48],[.08,.42]],
  corners: [
    { name: 'WICK TURN', at: .18, speed: 102, board: .145, kind: 'hairpin', apexGrip: .91, apexLane: 14, apexLabel: 'WET PAINT' },
    { name: 'GLASS GATE', at: .46, speed: 96, board: .425, kind: 'chicane', apexGrip: .82, apexLane: -15, apexLabel: 'GLASS DUST' },
    { name: 'PAPER SHADE', at: .78, speed: 115, board: .75, kind: 'hairpin', apexGrip: 1.04, apexLane: 17, apexLabel: 'PAPER BANK' },
  ],
  features: ['wet paint', 'lantern reeds', 'glasshouse arch'],
  hazard: { name: 'GLASSHOUSE DRIPLINE', kind: 'drips', at: .75, lane: 17, width: 5, speedLoss: 10, wetPenalty: 9, recovery: .32, shove: 2.8, ejectSide: -1 },
  precisionCorners: [
    { name: 'WICKKEEPER CUT', at: .0670, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'BRASS HINGE', at: .1250, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'OIL CUP', at: .2540, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'BURNER COLLAR', at: .3130, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'CARRY BOW', at: .3750, lane: -18, tolerance: 5, minimumSpeed: 164 },
    { name: 'COPPER REFLECTOR', at: .5090, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LAMPLIGHT RISE', at: .5670, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'CHIMNEY FOOT', at: .6250, lane: -9, tolerance: 7, minimumSpeed: 132 },
    { name: 'TIN CAP', at: .6830, lane: 9, tolerance: 7, minimumSpeed: 132 },
  ],
  weatherExposure: [.35, .7, .98],
});
