import { createTrackRecord } from '../trackRecord.js';

export const PAPER_KITE_PARK = createTrackRecord({
  id: 'paperkite', name: 'PAPER KITE PARK', cup: 'wildflower', record: '0:15.06',
  points: [[.12,.69],[.20,.51],[.12,.34],[.28,.37],[.41,.50],[.50,.30],[.62,.16],[.68,.36],[.83,.28],[.76,.47],[.94,.55],[.76,.61],[.72,.80],[.57,.68],[.42,.84],[.32,.66],[.20,.77]],
  corners: [
    { name: 'STRING CROSS', at: .16, speed: 91, board: .13, kind: 'chicane', apexGrip: .8, apexLane: 17, apexLabel: 'WET CHALK' },
    { name: 'DIAMOND TURN', at: .46, speed: 104, board: .42, kind: 'hairpin', apexGrip: .94, apexLane: -12, apexLabel: 'WET PAPER' },
    { name: 'TAIL WIND', at: .78, speed: 156, board: .75, kind: 'sweeper', apexGrip: 1.12, apexLane: 8, apexLabel: 'TAILWIND BANK' },
  ],
  features: ['wet chalk', 'tail ribbons', 'wind sock meadow'],
  hazard: { name: 'KITE-STRING SWEEP', kind: 'string', at: .73, lane: -16, width: 4.5, speedLoss: 13, wetPenalty: 6, recovery: .34, shove: 3.4, ejectSide: 1 },
  precisionCorners: [
    { name: 'BRIDLE KNOT', at: .0590, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'BAMBOO SPAR', at: .1140, lane: 18, tolerance: 5, minimumSpeed: 164 },
    { name: 'REELED SILK', at: .2360, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'KNOT TAIL', at: .2900, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'CROSS SPINE', at: .3570, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'KEEL NOTCH', at: .4120, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'RIBBON FALLS', at: .5260, lane: -16, tolerance: 5, minimumSpeed: 156 },
    { name: 'WINDER HOOK', at: .5890, lane: 18, tolerance: 5, minimumSpeed: 164 },
    { name: 'SWALLOWTAIL', at: .6520, lane: -12, tolerance: 6, minimumSpeed: 140 },
  ],
  weatherExposure: [.64, .92, .42],
});
