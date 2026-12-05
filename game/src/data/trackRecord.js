export function createTrackRecord({ id, name, cup, record, points, corners, precisionCorners = [], features, hazard = null, weatherExposure = [.5, .5, .5] }) {
  const sectors = corners.slice(0, 3).map((corner, index) => ({
    index, name: `S${index + 1} · ${corner.name}`,
  }));
  const apexes = precisionCorners.slice().sort((a, b) => a.at - b.at);
  return { id, name, cup, record, points, corners, precisionCorners: apexes, sectors, features, hazard, weatherExposure };
}
