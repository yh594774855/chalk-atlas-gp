import { SWIFTFIN } from './cars/swiftfin.js';
import { PLUMDROP } from './cars/plumdrop.js';
import { LONGLEAF } from './cars/longleaf.js';
import { PARCEL_VAN } from './cars/parcelVan.js';
import { TRILL } from './cars/trill.js';
import { MARBLE } from './cars/marble.js';
import { COPPER_KITE } from './cars/copperKite.js';
import { TALL_STORY } from './cars/tallStory.js';

export const CARS = [SWIFTFIN, PLUMDROP, LONGLEAF, PARCEL_VAN, TRILL, MARBLE, COPPER_KITE, TALL_STORY];

export function getCar(id) {
  return CARS.find((car) => car.id === id) ?? CARS[0];
}
