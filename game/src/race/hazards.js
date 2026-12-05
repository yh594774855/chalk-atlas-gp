import { applyVehicleImpact } from '../physics/drive.js';

export function hazardDistance(track, progress, trackMeters) {
  if (!track.hazard) return Infinity;
  const fraction = ((progress % trackMeters) + trackMeters) % trackMeters / trackMeters;
  return ((track.hazard.at - fraction + 1) % 1) * trackMeters;
}

export function hazardApproach(race) {
  const hazard = race.track.hazard;
  if (!hazard) return null;
  const distance = hazardDistance(race.track, race.player.progress, race.trackMeters);
  const finishDistance = race.laps * race.trackMeters - race.player.progress;
  if (distance > finishDistance) return null;
  const speedLoss = hazard.speedLoss + Math.round(race.weather.wetness * hazard.wetPenalty);
  return {
    distance,
    seconds: distance / Math.max(1, race.player.speed / 3.6),
    speedLoss,
    openSide: hazard.lane > race.player.lane ? 'LEFT' : 'RIGHT',
  };
}

export function resolveTrackHazard(race, driver, previousProgress) {
  const hazard = race.track.hazard;
  if (!hazard) return null;
  const lap = Math.floor(previousProgress / race.trackMeters);
  const crossing = lap * race.trackMeters + hazard.at * race.trackMeters;
  if (previousProgress > crossing || driver.progress < crossing || driver.hazardLapIndex === lap) return null;
  driver.hazardLapIndex = lap;

  const laneClearance = Math.abs(driver.lane - hazard.lane);
  if (laneClearance > hazard.width) {
    driver.hazardClears += 1;
    if (driver.isPlayer) {
      race.lastEvent = {
        title: `${hazard.name} · CLEAR`,
        detail: `Open lane held · ${driver.hazardClears} clean course reads`,
      };
      race.lastEventTime = race.elapsed;
    }
    return { hit: false, name: hazard.name };
  }

  const wetLoss = Math.round(race.weather.wetness * hazard.wetPenalty);
  const speedLoss = hazard.speedLoss + wetLoss;
  driver.speed = Math.max(45, driver.speed - speedLoss);
  const ejectSide = Math.sign(driver.lane - hazard.lane) || hazard.ejectSide;
  driver.lane = Math.max(-29, Math.min(29, driver.lane + ejectSide * hazard.shove));
  driver.understeerTime = Math.max(driver.understeerTime, hazard.recovery);
  driver.understeerLimit = Math.min(driver.understeerLimit || Infinity, driver.speed - 8);
  driver.hazardHits += 1;
  applyVehicleImpact(driver, speedLoss * .16, ejectSide);
  if (driver.isPlayer) {
    race.lastEvent = {
      title: `${hazard.name} · HIT −${speedLoss} km/h`,
      detail: `${hazard.name} unsettled the car · open lane ${hazard.lane < 0 ? 'RIGHT' : 'LEFT'} next lap`,
    };
    race.lastEventTime = race.elapsed;
  }
  return { hit: true, name: hazard.name, speedLoss };
}
