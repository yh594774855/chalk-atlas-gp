export function measureCleanLapMedal(race) {
  return race.player.scrapeCount === 0 ? race.player.cleanBoards : 0;
}
