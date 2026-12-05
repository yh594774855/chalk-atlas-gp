import { STEP_SECONDS } from '../config.js';

export function createClock() {
  return { last: 0, accumulator: 0, step: STEP_SECONDS, frames: 0, fps: 60, sampleStart: 0, sampleFrames: 0 };
}

export function advanceClock(clock, time, update) {
  const seconds = time / 1000;
  if (!clock.last) clock.last = seconds;
  const elapsed = Math.min(.08, Math.max(0, seconds - clock.last));
  clock.last = seconds;
  clock.accumulator += elapsed;
  let count = 0;
  while (clock.accumulator >= clock.step && count < 5) {
    update(clock.step);
    clock.accumulator -= clock.step;
    count += 1;
  }
  clock.frames += 1;
  clock.sampleFrames += 1;
  if (!clock.sampleStart) clock.sampleStart = seconds;
  if (seconds - clock.sampleStart >= .5) {
    clock.fps = Math.round(clock.sampleFrames / (seconds - clock.sampleStart));
    clock.sampleStart = seconds;
    clock.sampleFrames = 0;
  }
}
