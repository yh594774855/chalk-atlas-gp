import { CLEAR_SKIES } from './weather/clearSkies.js';
import { CHALK_BREEZE } from './weather/chalkBreeze.js';
import { BLUEGLASS_MIST } from './weather/blueglassMist.js';
import { MALLOW_SHOWER } from './weather/mallowShower.js';
import { CUPS } from './cups.js';

export const WEATHER_PROFILES = [CLEAR_SKIES, CHALK_BREEZE, BLUEGLASS_MIST, MALLOW_SHOWER];

export function getWeatherProfile(id) {
  return WEATHER_PROFILES.find((profile) => profile.id === id) ?? CLEAR_SKIES;
}

export function weatherForTrack(track) {
  const cup = CUPS.find((item) => item.id === track.cup);
  return getWeatherProfile(cup?.weatherId);
}
