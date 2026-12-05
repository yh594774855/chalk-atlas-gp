export function shouldRivalMistake(rival, random, dt) {
  return random() < rival.mistake * (.8 + rival.aggression * .2) * dt;
}
