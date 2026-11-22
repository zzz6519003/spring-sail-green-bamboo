let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  audio();
}

type Cue = "tap" | "met" | "over" | "win";

export function playCue(kind: Cue, muted: boolean) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = kind === "win" ? "triangle" : "sine";
  const freq = kind === "tap" ? 494 : kind === "met" ? 698 : kind === "over" ? 180 : 523;
  osc.frequency.setValueAtTime(freq, now);
  if (kind === "win") {
    osc.frequency.exponentialRampToValueAtTime(784, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(1046, now + 0.36);
  }
  const peak = kind === "win" ? 0.07 : kind === "over" ? 0.03 : 0.04;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === "win" ? 0.5 : 0.11));
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.62);
}
