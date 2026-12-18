import { Howl, Howler } from 'howler';

/** Every sound is synthesised here at start-up, so the game ships no third-party audio. */
const SR = 22050;
type Gen = (t: number, i: number) => number;
function wav(seconds: number, gen: Gen): string {
  const n = Math.floor(seconds * SR);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, gen(i / SR, i))) * 32767, true);
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return 'data:audio/wav;base64,' + btoa(bin);
}
const saw = (f: number, t: number) => 2 * ((f * t) % 1) - 1;
const sq = (f: number, t: number) => ((f * t) % 1 < 0.5 ? 1 : -1);
const sine = (f: number, t: number) => Math.sin(2 * Math.PI * f * t);
let seed = 1;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const env = (t: number, len: number, a = 0.005) => Math.min(1, t / a) * Math.max(0, 1 - t / len);
const notes = (seq: number[], step: number, vol = 0.3): [number, Gen] =>
  [seq.length * step, (t) => { const i = Math.min(seq.length - 1, Math.floor(t / step)); return sq(seq[i], t) * vol * env(t - i * step, step * 1.4); }];

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
/** Four-bar synth loop: drums, octave bass, arpeggio, lead. */
function song(bpm: number, roots: number[], lead: number[]): string {
  const beat = 60 / bpm, step = beat / 4, bar = beat * 4;
  return wav(bar * roots.length, (t) => {
    const b = Math.floor(t / bar), root = roots[b], s = Math.floor(t / step), ts = t - s * step, tb = t % beat;
    const kick = tb < 0.14 ? sine(110 - tb * 500, tb) * (1 - tb / 0.14) * 0.55 : 0;
    const snare = Math.floor(t / beat) % 2 === 1 && tb < 0.12 ? noise() * (1 - tb / 0.12) * 0.22 : 0;
    const hat = s % 2 === 1 && ts < 0.03 ? noise() * 0.09 : 0;
    const bass = saw(midi(root - 24 + (s % 4 === 2 ? 12 : 0)), t) * 0.16 * env(ts, step * 1.1);
    const arp = sq(midi(root + [0, 7, 12, 16][s % 4]), t) * 0.055 * env(ts, step);
    const e = Math.floor(t / (step * 2)), note = lead[e % lead.length], te = t - e * step * 2;
    const mel = note ? (sine(midi(note), t) + sq(midi(note), t) * 0.3) * 0.11 * env(te, step * 2.6, 0.02) : 0;
    return kick + snare + hat + bass + arp + mel;
  });
}

type Name = 'engine' | 'skid' | 'click' | 'count' | 'go' | 'crash' | 'coin' | 'boost' | 'brake' | 'win' | 'lose' | 'near' | 'menu' | 'race';

class AudioSystem {
  private bank: Partial<Record<Name, Howl>> = {};
  private vol = { master: 0.8, music: 0.5, sfx: 0.8 };
  private track: 'menu' | 'race' | null = null;
  private engineOn = false;
  private last: Partial<Record<Name, number>> = {};

  private make(name: Name): Howl {
    const defs: Record<Name, () => [string, boolean]> = {
      // integer frequencies over exactly one second loop without clicks
      engine: () => [wav(1, (t) => (saw(55, t) * 0.5 + sq(110, t) * 0.2 + saw(82, t) * 0.2 + noise() * 0.06) * (0.75 + 0.25 * sine(28, t)) * 0.5), true],
      skid: () => [wav(1, () => noise() * 0.25), true],
      click: () => [wav(0.07, (t) => sq(880, t) * 0.25 * env(t, 0.07)), false],
      count: () => [wav(0.25, (t) => sq(440, t) * 0.3 * env(t, 0.25)), false],
      go: () => [wav(0.55, (t) => sq(880, t) * 0.3 * env(t, 0.55)), false],
      crash: () => [wav(0.7, (t) => (noise() * 0.7 + sine(70 - t * 50, t) * 0.6) * env(t, 0.7)), false],
      coin: () => [wav(...notes([988, 1319], 0.07, 0.2)), false],
      near: () => [wav(0.3, (t) => noise() * sine(1.7, t) * 0.35), false],
      boost: () => [wav(1.1, (t) => (noise() * 0.3 + saw(90 + t * 260, t) * 0.3) * env(t, 1.1, 0.1)), false],
      brake: () => [wav(0.5, (t) => (sine(1900 - t * 500, t) * 0.12 + noise() * 0.14) * env(t, 0.5, 0.03)), false],
      win: () => [wav(...notes([523, 659, 784, 1047, 784, 1047], 0.14)), false],
      lose: () => [wav(...notes([392, 330, 262, 196], 0.22)), false],
      menu: () => [song(96, [57, 53, 60, 55], [69, 0, 72, 76, 74, 0, 72, 0, 65, 0, 69, 72, 74, 72, 69, 0, 67, 0, 72, 76, 79, 0, 76, 0, 74, 0, 71, 67, 71, 74, 71, 0]), true],
      race: () => [song(138, [52, 48, 55, 50], [76, 76, 0, 79, 76, 0, 74, 71, 72, 72, 0, 76, 72, 0, 71, 67, 74, 74, 0, 79, 74, 0, 76, 74, 74, 0, 78, 81, 78, 74, 73, 0]), true],
    };
    const [src, loop] = defs[name]();
    return new Howl({ src: [src], format: ['wav'], loop, volume: 0 });
  }
  private get(name: Name) { return (this.bank[name] ??= this.make(name)); }
  private sfxVol() { return this.vol.master * this.vol.sfx; }

  setVolumes(master: number, music: number, sfx: number) {
    this.vol = { master, music, sfx };
    if (this.track) this.bank[this.track]?.volume(master * music);
    if (!sfx || !master) { this.bank.engine?.volume(0); this.bank.skid?.volume(0); }
  }
  play(name: Name, level = 1) {
    const now = performance.now();
    if (now - (this.last[name] ?? 0) < 60) return;
    this.last[name] = now;
    const h = this.get(name);
    h.volume(this.sfxVol() * level);
    h.play();
  }
  music(track: 'menu' | 'race' | null) {
    if (track === this.track) return;
    if (this.track) this.bank[this.track]?.stop();
    this.track = track;
    if (track) { const h = this.get(track); h.volume(this.vol.master * this.vol.music); h.play(); }
  }
  /** Called every frame during a race. rpm 0..1 */
  engine(rpm: number, boosting: boolean, skid: number) {
    const e = this.get('engine'), k = this.get('skid');
    if (!this.engineOn) { this.engineOn = true; e.play(); k.play(); }
    e.rate(0.8 + rpm * 1.7 + (boosting ? 0.35 : 0));
    e.volume(this.sfxVol() * (0.22 + rpm * 0.2 + (boosting ? 0.12 : 0)));
    k.volume(this.sfxVol() * skid);
  }
  stopEngine() {
    if (!this.engineOn) return;
    this.engineOn = false;
    this.bank.engine?.stop(); this.bank.skid?.stop();
  }
  /** Browsers only allow sound after a user gesture. */
  unlock() { if (Howler.ctx?.state === 'suspended') void Howler.ctx.resume(); }
}
export const audio = new AudioSystem();
