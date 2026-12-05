import { CARS } from './cars.js';
import { CUPS } from './cups.js';
import { TRACKS } from './tracks.js';
import { RIVALS } from './rivals.js';
import { MODES } from './modes.js';
import { CHALLENGES } from './challenges.js';
import { TRACK_EVENTS } from './trackEvents.js';
import { TYRE_COMPOUNDS } from './tyreCompounds.js';

const namedCorners = TRACKS.reduce((total, track) => total + track.corners.filter(corner => corner.name.trim()).length + track.precisionCorners.length, 0);

export function countBanner() {
  return `${TRACKS.length} TRACKS · ${namedCorners} NAMED CORNERS · ${CUPS.length} CUPS · ${CARS.length} CARS · ${RIVALS.length} RIVALS · ${MODES.length} MODES · ${CHALLENGES.length} MEDALS · ${TRACK_EVENTS.length} EVENTS · ${TYRE_COMPOUNDS.length} TYRES`;
}
