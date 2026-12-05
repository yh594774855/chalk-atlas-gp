import { createTrackRecord } from '../trackRecord.js';

export const MALLOW_MOTH = createTrackRecord({
  id: 'moth', name: 'MALLOW MOTH', cup: 'wildflower', record: '0:17.39',
  points: [[.10,.56],[.16,.39],[.29,.30],[.40,.41],[.49,.49],[.57,.39],[.71,.29],[.82,.38],[.88,.55],[.79,.69],[.65,.72],[.53,.61],[.43,.70],[.28,.77],[.16,.68]],
  corners: [
    { name: 'WING TIP', at: .19, speed: 106, board: .15, kind: 'hairpin', apexGrip: .95, apexLane: -12, apexLabel: 'PETAL DUST' },
    { name: 'LANTERN MOUTH', at: .49, speed: 126, board: .465, kind: 'chicane', apexGrip: .82, apexLane: 10, apexLabel: 'WET LINE' },
    { name: 'POLLEN SWEEP', at: .77, speed: 148, board: .745, kind: 'sweeper', apexGrip: 1.1, apexLane: -17, apexLabel: 'POLLEN BANK' },
  ],
  features: ['mallow petals', 'painted wet lines', 'moonmilk pond'],
  hazard: { name: 'PETAL-WASH PUDDLE', kind: 'puddle', at: .738, lane: -17, width: 5.5, speedLoss: 11, wetPenalty: 10, recovery: .38, shove: 3, ejectSide: 1 },
  precisionCorners: [
    { name: 'SILK THREAD', at: .0620, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'LARVAL LOOP', at: .1380, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'FRONTWING ARC', at: .2760, lane: -9, tolerance: 7, minimumSpeed: 132 },
    { name: 'SILVER SCALE', at: .3240, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'MEADOW NOTCH', at: .4000, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'EYESPOT', at: .5380, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'VELVET HOLLOW', at: .6000, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'DUSTED VEIN', at: .6760, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'HINDWING TIP', at: .7240, lane: -9, tolerance: 7, minimumSpeed: 132 },
  ],
  weatherExposure: [.83, .48, .96],
});
