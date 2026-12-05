import { createTrackRecord } from '../trackRecord.js';

export const SEAHORSE_BAY = createTrackRecord({
  id: 'seahorse', name: 'SEAHORSE BAY', cup: 'sunwash', record: '0:22.07',
  points: [[.16,.60],[.11,.47],[.18,.35],[.34,.31],[.49,.39],[.59,.53],[.74,.56],[.88,.45],[.91,.30],[.84,.22],[.74,.25],[.69,.35],[.73,.42],[.81,.41],[.85,.34],[.91,.27],[.96,.30],[.94,.48],[.82,.65],[.65,.72],[.45,.68],[.28,.74],[.17,.69]],
  corners: [
    { name: 'TAIL CURL', at: .21, speed: 101, board: .178, kind: 'hairpin', apexGrip: .9, apexLane: 16, apexLabel: 'TIDE GRASS' },
    { name: 'SHELL BANK', at: .49, speed: 144, board: .458, kind: 'sweeper', apexGrip: 1.15, apexLane: -8, apexLabel: 'SHELL CAMBER' },
    { name: 'BAY NOSE', at: .78, speed: 112, board: .748, kind: 'hairpin', apexGrip: .84, apexLane: -17, apexLabel: 'SALT WASH' },
  ],
  features: ['salt grass', 'shell bank', 'harbour flags'],
  hazard: { name: 'SHELL GRIT', kind: 'shells', at: .715, lane: -18, width: 5, speedLoss: 9, wetPenalty: 3, recovery: .2, shove: 2.4, ejectSide: 1 },
  precisionCorners: [
    { name: 'BRINE HOOK', at: .0390, lane: 14, tolerance: 6, minimumSpeed: 148 },
    { name: 'KELP SHOULDER', at: .0850, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'FOAM CREST', at: .1320, lane: 6, tolerance: 8, minimumSpeed: 120 },
    { name: 'REEF NOTCH', at: .3000, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'INNER SHOAL', at: .3460, lane: -12, tolerance: 6, minimumSpeed: 140 },
    { name: 'CORAL ELBOW', at: .3930, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'BLUEGILL TURN', at: .4390, lane: -6, tolerance: 8, minimumSpeed: 120 },
    { name: 'TIDAL CROOK', at: .5700, lane: -9, tolerance: 7, minimumSpeed: 132 },
    { name: 'FERRY SWING', at: .6410, lane: 6, tolerance: 8, minimumSpeed: 120 },
  ],
  weatherExposure: [.64, .46, .88],
});
