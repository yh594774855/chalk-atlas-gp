import { createTrackRecord } from '../trackRecord.js';

export const BOOT_HILL = createTrackRecord({
  id: 'boot', name: 'BOOT HILL', cup: 'paperbark', record: '0:25.63',
  points: [[.17,.23],[.44,.20],[.61,.28],[.70,.42],[.86,.48],[.80,.62],[.63,.62],[.58,.77],[.42,.81],[.34,.70],[.16,.70],[.08,.58],[.18,.48],[.12,.37]],
  corners: [
    { name: 'HEEL DROP', at: .18, speed: 106, board: .145, kind: 'hairpin', apexGrip: .89, apexLane: 16, apexLabel: 'CHALK LIP' },
    { name: 'LACE CHICANE', at: .43, speed: 94, board: .392, kind: 'chicane', apexGrip: .84, apexLane: -15, apexLabel: 'LOOSE LACES' },
    { name: 'TOE SWEEP', at: .73, speed: 151, board: .703, kind: 'sweeper', apexGrip: 1.1, apexLane: 6, apexLabel: 'TOE BANK' },
  ],
  features: ['chalk cut', 'bootlace bridge', 'hill daisies'],
  hazard: { name: 'CHALK-SLIP SEAM', kind: 'seam', at: .705, lane: 16, width: 4, speedLoss: 10, wetPenalty: 4, recovery: .26, shove: 2.5, ejectSide: -1 },
  precisionCorners: [
    { name: 'BOOTSTRAP', at: .2290, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'UPPER CUFF', at: .2900, lane: 12, tolerance: 6, minimumSpeed: 140 },
    { name: 'HOBNAIL HOOK', at: .3620, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'TONGUE RISE', at: .4940, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'ANKLE CUT', at: .5810, lane: 9, tolerance: 7, minimumSpeed: 132 },
    { name: 'EYELET PASS', at: .6370, lane: -9, tolerance: 7, minimumSpeed: 132 },
    { name: 'HEEL LUG', at: .7900, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'SOLE RETURN', at: .8620, lane: -14, tolerance: 6, minimumSpeed: 148 },
    { name: 'LEATHER FOLD', at: .9230, lane: 12, tolerance: 6, minimumSpeed: 140 },
  ],
  weatherExposure: [.72, .94, .52],
});
