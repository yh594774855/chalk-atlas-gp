export function raceOrder(race) {
  const drivers = [race.player, ...race.rivals];
  if (race.finished || drivers.every((driver) => driver.finishTime !== null)) {
    return drivers.sort((a, b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity) || b.progress - a.progress);
  }
  return drivers.sort((a, b) => b.progress - a.progress);
}

export function getGaps(race) {
  const order = raceOrder(race);
  const allFinished = order.every((driver) => driver.finishTime !== null);
  return order.map((driver, index) => {
    const ahead = index === 0 ? null : order[index - 1];
    const meters = ahead
      ? allFinished
        ? Math.max(0, (driver.finishTime - ahead.finishTime) * Math.max(45, driver.speed / 3.6))
        : Math.max(0, ahead.progress - driver.progress)
      : 0;
    const speed = Math.max(45, driver.speed / 3.6);
    const seconds = ahead && allFinished
      ? Math.max(0, driver.finishTime - ahead.finishTime)
      : meters / speed;
    return { driver, position: index + 1, meters, seconds };
  });
}
