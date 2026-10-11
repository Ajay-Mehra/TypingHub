/**
 * Optional key clicks for the lesson runner: one shared AudioContext, created
 * on the first sound after the learner turned sound on (default off). The old
 * level page created a new AudioContext on every key press.
 */
const STORAGE_KEY = 'th-course-key-sound';

let ctx: AudioContext | null = null;

const getContext = (): AudioContext | null => {
  if (ctx) return ctx;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    ctx = Ctor ? new Ctor() : null;
  } catch {
    ctx = null;
  }
  return ctx;
};

export function readSoundPref(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function writeSoundPref(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
}

/** A short click; a lower, softer tone for a wrong key. */
export function playKey(wrong = false) {
  const ac = getContext();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain);
    gain.connect(ac.destination);
    const t = ac.currentTime;
    osc.type = wrong ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(wrong ? 150 : 880, t);
    if (!wrong) osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
    gain.gain.setValueAtTime(wrong ? 0.1 : 0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (wrong ? 0.08 : 0.04));
    osc.start(t);
    osc.stop(t + (wrong ? 0.08 : 0.04));
  } catch {
    /* audio unavailable */
  }
}
