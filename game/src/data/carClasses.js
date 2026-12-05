import { SCOUT_CLASS } from './classes/scout.js';
import { GT_CLASS } from './classes/gt.js';
import { UTILITY_CLASS } from './classes/utility.js';
import { TRIKE_CLASS } from './classes/trike.js';

export const CAR_CLASSES = [SCOUT_CLASS, GT_CLASS, UTILITY_CLASS, TRIKE_CLASS];

export function getCarClass(id) {
  return CAR_CLASSES.find((profile) => profile.id === id) ?? SCOUT_CLASS;
}
