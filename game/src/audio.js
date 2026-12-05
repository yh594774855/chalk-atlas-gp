export function createEngineAudio() {
  let context = null;
  let oscillator = null;
  let gain = null;
  let muted = false;

  function start() {
    if (!context) {
      context = new AudioContext();
      oscillator = context.createOscillator();
      gain = context.createGain();
      oscillator.type = 'sawtooth';
      oscillator.frequency.value = 76;
      gain.gain.value = .018;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
    }
    if (context.state === 'suspended') context.resume();
  }

  return {
    start,
    setSpeed(speed) {
      if (!context || !oscillator || !gain) return;
      oscillator.frequency.setTargetAtTime(62 + speed * .72, context.currentTime, .06);
      gain.gain.setTargetAtTime(muted ? 0 : .014 + speed / 22000, context.currentTime, .08);
    },
    toggleMute() {
      muted = !muted;
      if (context && gain) gain.gain.setTargetAtTime(muted ? 0 : .02, context.currentTime, .03);
      return muted;
    },
  };
}
