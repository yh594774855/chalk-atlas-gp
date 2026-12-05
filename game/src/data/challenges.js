import { TRACKS } from './tracks.js';

const themes = [
  { unit: 'board', title: 'CLEAN BOARD', metricLabel: 'CLEAN BOARDS' },
  { unit: 'drift', title: 'CHALK DRIFT', metricLabel: 'DRIFT CHARGE' },
  { unit: 'draft', title: 'SLIPSTREAM RUN', metricLabel: 'DRAFT SECONDS' },
  { unit: 'clean', title: 'WALL-FREE LAP', metricLabel: 'WALL-FREE BOARDS' },
  { unit: 'record', title: 'ATLAS RECORD', metricLabel: 'TRACK RECORD' },
];

export const CHALLENGES = Array.from({ length: 40 }, (_, index) => {
  const theme = themes[index % themes.length];
  const track = TRACKS[index % TRACKS.length];
  const target = theme.unit === 'record' ? 1 : 2 + Math.floor(index / 10);
  return {
    id: `lic-${String(index + 1).padStart(2, '0')}`,
    title: `${track.name} · ${theme.title}`,
    tier: ['BRONZE', 'SILVER', 'GOLD', 'ATLAS'][Math.floor(index / 10)],
    target, unit: theme.unit, metricLabel: theme.metricLabel,
    trackId: track.id, trackName: track.name,
  };
});
