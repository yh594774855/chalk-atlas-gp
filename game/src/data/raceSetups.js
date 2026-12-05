import { TOURING_SETUP } from './setups/touring.js';
import { SHORT_GEAR_SETUP } from './setups/shortGear.js';
import { LONG_GEAR_SETUP } from './setups/longGear.js';
import { APEX_CONTROL_SETUP } from './setups/apexControl.js';

export const RACE_SETUPS = [TOURING_SETUP, SHORT_GEAR_SETUP, LONG_GEAR_SETUP, APEX_CONTROL_SETUP];
export const DEFAULT_RACE_SETUP = TOURING_SETUP;

export function getRaceSetup(id) {
  return RACE_SETUPS.find((setup) => setup.id === id) ?? DEFAULT_RACE_SETUP;
}

export function cycleRaceSetup(id, direction = 1) {
  const current = RACE_SETUPS.findIndex((setup) => setup.id === id);
  const next = (current + direction + RACE_SETUPS.length) % RACE_SETUPS.length;
  return RACE_SETUPS[next].id;
}
