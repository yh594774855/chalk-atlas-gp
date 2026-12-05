import { SUNWASH_SLICK } from './tyres/sunwashSlick.js';
import { ATLAS_TOUR } from './tyres/atlasTour.js';
import { CHALK_RALLY } from './tyres/chalkRally.js';
import { RAIN_BLOOM } from './tyres/rainBloom.js';

export const TYRE_COMPOUNDS = [SUNWASH_SLICK, ATLAS_TOUR, CHALK_RALLY, RAIN_BLOOM];
export const DEFAULT_TYRE = ATLAS_TOUR;

export function getTyreCompound(id) {
  return TYRE_COMPOUNDS.find((tyre) => tyre.id === id) ?? DEFAULT_TYRE;
}

export function cycleTyreCompound(id, direction = 1) {
  const current = TYRE_COMPOUNDS.findIndex((tyre) => tyre.id === id);
  const next = (current + direction + TYRE_COMPOUNDS.length) % TYRE_COMPOUNDS.length;
  return TYRE_COMPOUNDS[next].id;
}
