import { weatherForTrack } from '../data/weather.js';

const FULL_TURN = Math.PI * 2;

function seededPhase(trackId, seed) {
  let hash = Number(seed) >>> 0;
  for (const character of trackId) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  return hash / 0xffffffff * FULL_TURN;
}

export function createWeatherState(track, seed = 1) {
  const profile = weatherForTrack(track);
  const weather = {
    ...profile,
    seedPhase: seededPhase(track.id, seed),
    elapsed: 0,
    wetness: profile.startingWater,
    gust: 0,
    windSpeed: 0,
  };
  updateWeatherState(weather, 0);
  return weather;
}

export function updateWeatherState(weather, dt) {
  weather.elapsed += dt;
  const rainfall = weather.rainRate * weather.precipitation;
  const drying = weather.evaporation * (1 - weather.precipitation);
  weather.wetness = Math.max(0, Math.min(weather.waterCeiling, weather.wetness + (rainfall - drying) * dt));

  const gustPhase = weather.seedPhase + weather.elapsed / weather.gustPeriod * FULL_TURN;
  weather.gust = Math.sin(gustPhase);
  weather.windSpeed = weather.windMetersPerSecond + weather.gust * weather.gustMetersPerSecond;
}

export function weatherSummary(weather) {
  const wind = Math.round(weather.windSpeed * 3.6);
  const water = Math.round(weather.wetness * 100);
  if (weather.id === 'clear') return `SUNNY · ${weather.ambientTemperature}°C`;
  return `${weather.shortName} · ${water}% WET · WIND ${wind} km/h`;
}
