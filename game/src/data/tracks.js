import { TEAPOT_RING } from './tracks/teapotRing.js';
import { SEAHORSE_BAY } from './tracks/seahorseBay.js';
import { ANCHOR_DOCKS } from './tracks/anchorDocks.js';
import { FOX_HEAD } from './tracks/foxHead.js';
import { BOOT_HILL } from './tracks/bootHill.js';
import { KEYHOLE_CITY } from './tracks/keyholeCity.js';
import { COMET_RIDGE } from './tracks/cometRidge.js';
import { GUITAR_CANYON } from './tracks/guitarCanyon.js';
import { WINDMILL_WAY } from './tracks/windmillWay.js';
import { MALLOW_MOTH } from './tracks/mallowMoth.js';
import { LANTERN_LOOP } from './tracks/lanternLoop.js';
import { PAPER_KITE_PARK } from './tracks/paperKitePark.js';

export const TRACKS = [
  TEAPOT_RING, SEAHORSE_BAY, ANCHOR_DOCKS,
  FOX_HEAD, BOOT_HILL, KEYHOLE_CITY,
  COMET_RIDGE, GUITAR_CANYON, WINDMILL_WAY,
  MALLOW_MOTH, LANTERN_LOOP, PAPER_KITE_PARK,
];

export function getTrack(id) {
  return TRACKS.find((track) => track.id === id) ?? TRACKS[0];
}
