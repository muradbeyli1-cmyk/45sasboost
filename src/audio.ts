// SAS-Boost səs mühərriki (Web Audio API)
// Bütün səslər brauzerdə sintez olunur: Motsart üslubunda musiqi, xor, simlilər, ritm.
// Siqnal zənciri: mənbələr → (2000–8000 Hz band) → dinamik filtr → sümük keçiriciliyi →
// sol/sağ balans → səs səviyyəsi (dB) → limiter → çıxış.

export type SourceId = 'mozart' | 'chant' | 'strings' | 'parent' | 'mic' | 'rhythm';
export type FilterState = 'dry' | 'low' | 'high';

export interface AudioSettings {
  volumeDb: number; // -40 … -3
  balance: number; // -1 (sol) … 1 (sağ)
  dynamic: number; // 0 … 1 dinamik filtr intensivliyi
  bone: number; // 0 … 1 sümük keçiriciliyi / aşağı tezlik vurğusu
  band: boolean; // 2000–8000 Hz filtr
  sources: SourceId[];
  bpm: number;
}

export const SOURCE_LABEL: Record<SourceId, string> = {
  mozart: 'Motsart (filtr olunmuş)',
  chant: 'Qriqorian xoru',
  strings: 'Yüksək tezlikli simlilər',
  parent: 'Valideyn səsi (süzülmüş)',
  mic: 'Mikrofon (öz səsi)',
  rhythm: 'Ritm / metronom',
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// C major şkalası (MIDI 64 … 91)
const C_MAJOR = [64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89, 91];
const PROG: { bass: number[]; pcs: number[] }[] = [
  { bass: [48, 52, 55], pcs: [0, 4, 7] }, // C
  { bass: [47, 50, 55], pcs: [7, 11, 2] }, // G
  { bass: [45, 48, 52], pcs: [9, 0, 4] }, // Am
  { bass: [45, 48, 53], pcs: [5, 9, 0] }, // F
  { bass: [48, 52, 55], pcs: [0, 4, 7] }, // C
  { bass: [47, 50, 53], pcs: [7, 11, 2, 5] }, // G7
  { bass: [48, 52, 55], pcs: [0, 4, 7] }, // C
  { bass: [48, 52, 55], pcs: [0, 4, 7] }, // C
];
const ALBERTI = [0, 2, 1, 2, 0, 2, 1, 2];
const D_DORIAN = [50, 52, 53, 55, 57, 59, 60, 62];
const HI_SCALE = [81, 84, 86, 88, 91, 93];
const VOWELS: [number, number][] = [
  [800, 1200], // a
  [450, 800], // o
  [325, 700], // u
  [500, 1800], // e
];

export class Engine {
  ctx!: AudioContext;
  analyser!: AnalyserNode;
  filterState: FilterState = 'dry';
  micError: string | null = null;
  micActive = false;
  parentReady = false;

  private settings!: AudioSettings;
  private running = false;
  private musicBus!: GainNode;
  private chantBus!: GainNode;
  private reverb!: ConvolverNode;
  private bandHP!: BiquadFilterNode;
  private bandLP!: BiquadFilterNode;
  private dry!: GainNode;
  private gLow!: GainNode;
  private gHigh!: GainNode;
  private boneGain!: GainNode;
  private shelf!: BiquadFilterNode;
  private gL!: GainNode;
  private gR!: GainNode;
  private master!: GainNode;
  private tickTimer?: number;
  private dynTimer?: number;

  private nextMozart = 0;
  private step = 0;
  private barIdx = 0;
  private melIdx = 7;
  private nextChant = 0;
  private chantCount = 0;
  private nextStrings = 0;
  private nextBeat = 0;
  private beatCount = 0;

  private parentBlob: Blob | null = null;
  private parentBuffer: AudioBuffer | null = null;
  private parentSrc?: AudioBufferSourceNode;
  private parentChain: AudioNode[] = [];

  private micStream?: MediaStream;
  private micNode?: MediaStreamAudioSourceNode;
  private micGain?: GainNode;
  private micPending = false;

  async start(settings: AudioSettings) {
    this.settings = settings;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const c = this.ctx;

    this.musicBus = c.createGain();
    this.chantBus = c.createGain();
    this.reverb = c.createConvolver();
    this.reverb.buffer = this.impulse(2.8, 2.2);
    const reverbGain = c.createGain();
    reverbGain.gain.value = 0.45;
    this.chantBus.connect(this.musicBus);
    this.chantBus.connect(this.reverb);
    this.reverb.connect(reverbGain);
    reverbGain.connect(this.musicBus);

    // 2000–8000 Hz band
    this.bandHP = c.createBiquadFilter();
    this.bandHP.type = 'highpass';
    this.bandHP.Q.value = 0.7;
    this.bandLP = c.createBiquadFilter();
    this.bandLP.type = 'lowpass';
    this.bandLP.Q.value = 0.7;
    const air = c.createGain();
    this.musicBus.connect(this.bandHP);
    this.bandHP.connect(this.bandLP);
    this.bandLP.connect(air);

    // Dinamik filtr: aşağı ↔ yuxarı tezlik keçidləri
    const sum = c.createGain();
    this.dry = c.createGain();
    const lowF = c.createBiquadFilter();
    lowF.type = 'lowpass';
    lowF.frequency.value = 900;
    const highF = c.createBiquadFilter();
    highF.type = 'highpass';
    highF.frequency.value = 3000;
    this.gLow = c.createGain();
    this.gHigh = c.createGain();
    this.gLow.gain.value = 0;
    this.gHigh.gain.value = 0;
    air.connect(this.dry);
    this.dry.connect(sum);
    air.connect(lowF);
    lowF.connect(this.gLow);
    this.gLow.connect(sum);
    air.connect(highF);
    highF.connect(this.gHigh);
    this.gHigh.connect(sum);

    // Sümük keçiriciliyi (aşağı tezlik kanalı)
    const boneLP = c.createBiquadFilter();
    boneLP.type = 'lowpass';
    boneLP.frequency.value = 300;
    this.boneGain = c.createGain();
    this.musicBus.connect(boneLP);
    boneLP.connect(this.boneGain);
    this.boneGain.connect(sum);

    this.shelf = c.createBiquadFilter();
    this.shelf.type = 'lowshelf';
    this.shelf.frequency.value = 250;
    sum.connect(this.shelf);

    // Sol / sağ balans
    const splitter = c.createChannelSplitter(2);
    const merger = c.createChannelMerger(2);
    this.gL = c.createGain();
    this.gR = c.createGain();
    this.shelf.connect(splitter);
    splitter.connect(this.gL, 0);
    splitter.connect(this.gR, 1);
    this.gL.connect(merger, 0, 0);
    this.gR.connect(merger, 0, 1);

    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 12;
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;
    merger.connect(this.master);
    this.master.connect(comp);
    comp.connect(this.analyser);
    this.analyser.connect(c.destination);

    const now = c.currentTime;
    this.nextMozart = this.nextChant = this.nextStrings = this.nextBeat = now + 0.2;
    this.running = true;
    this.applyParams(true);
    // yumşaq başlanğıc (fade-in)
    this.master.gain.setValueAtTime(0, now);
    this.master.gain.linearRampToValueAtTime(this.targetGain(), now + 2.5);

    if (this.parentBlob) await this.decodeParent();
    this.syncSources();
    this.tick();
    this.tickTimer = window.setInterval(this.tick, 100);
    this.dynTick();
  }

  setSettings(s: AudioSettings) {
    this.settings = s;
    if (!this.running) return;
    this.applyParams(false);
    this.applyDyn(this.filterState);
    this.syncSources();
  }

  async setParentBlob(blob: Blob | null) {
    this.parentBlob = blob;
    this.stopParent();
    this.parentBuffer = null;
    this.parentReady = false;
    if (blob && this.running) {
      await this.decodeParent();
      this.syncSources();
    }
  }

  pause() {
    return this.ctx?.suspend();
  }
  resume() {
    return this.ctx?.resume();
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    window.clearInterval(this.tickTimer);
    window.clearTimeout(this.dynTimer);
    const c = this.ctx;
    try {
      this.master.gain.cancelScheduledValues(c.currentTime);
      this.master.gain.setTargetAtTime(0, c.currentTime, 0.08);
    } catch {
      /* ignore */
    }
    this.stopParent();
    this.disableMic();
    window.setTimeout(() => {
      c.close().catch(() => undefined);
    }, 500);
  }

  // ---------- daxili ----------
  private targetGain() {
    return Math.pow(10, this.settings.volumeDb / 20);
  }

  private applyParams(initial: boolean) {
    const c = this.ctx;
    const t = c.currentTime;
    const s = this.settings;
    const tc = initial ? 0.001 : 0.06;
    if (!initial) this.master.gain.setTargetAtTime(this.targetGain(), t, 0.08);
    const left = s.balance > 0 ? Math.pow(10, (-s.balance * 12) / 20) : 1;
    const right = s.balance < 0 ? Math.pow(10, (s.balance * 12) / 20) : 1;
    this.gL.gain.setTargetAtTime(left, t, tc);
    this.gR.gain.setTargetAtTime(right, t, tc);
    this.bandHP.frequency.setTargetAtTime(s.band ? 2000 : 10, t, tc);
    this.bandLP.frequency.setTargetAtTime(s.band ? 8000 : 20000, t, tc);
    this.boneGain.gain.setTargetAtTime(s.bone * 1.4, t, tc);
    this.shelf.gain.setTargetAtTime(s.bone * 6, t, tc);
  }

  private applyDyn(state: FilterState) {
    const t = this.ctx.currentTime;
    const d = this.settings.dynamic;
    const active = d > 0.01;
    const wet = Math.min(1, d * 1.3);
    const dry = !active || state === 'dry' ? 1 : Math.max(0, 1 - d * 0.9);
    this.dry.gain.setTargetAtTime(dry, t, 0.04);
    this.gLow.gain.setTargetAtTime(active && state === 'low' ? wet : 0, t, 0.04);
    this.gHigh.gain.setTargetAtTime(active && state === 'high' ? wet : 0, t, 0.04);
  }

  private dynTick = () => {
    if (!this.running) return;
    const d = this.settings.dynamic;
    if (d <= 0.01) {
      this.filterState = 'dry';
      this.applyDyn('dry');
      this.dynTimer = window.setTimeout(this.dynTick, 500);
      return;
    }
    const prev = this.filterState;
    let next: FilterState;
    const r = Math.random();
    if (prev === 'low') next = r < 0.75 ? 'high' : 'dry';
    else if (prev === 'high') next = r < 0.6 ? 'low' : 'dry';
    else next = r < 0.5 ? 'low' : 'high';
    this.filterState = next;
    this.applyDyn(next);
    this.dynTimer = window.setTimeout(this.dynTick, (rand(0.6, 3.2) / (0.5 + d)) * 1000);
  };

  private tick = () => {
    if (!this.running) return;
    const c = this.ctx;
    const now = c.currentTime;
    const ahead = now + 0.6;
    const s = this.settings.sources;
    const fresh = (t: number) => (t < now ? now + 0.05 : t);
    this.nextMozart = fresh(this.nextMozart);
    this.nextChant = fresh(this.nextChant);
    this.nextStrings = fresh(this.nextStrings);
    this.nextBeat = fresh(this.nextBeat);

    if (s.includes('mozart')) while (this.nextMozart < ahead) this.stepMozart();
    if (s.includes('chant')) while (this.nextChant < ahead) this.stepChant();
    if (s.includes('strings')) while (this.nextStrings < ahead) this.stepStrings();
    if (s.includes('rhythm')) {
      while (this.nextBeat < ahead) {
        this.click(this.nextBeat, this.beatCount % 4 === 0);
        this.beatCount++;
        this.nextBeat += 60 / this.settings.bpm;
      }
    }
  };

  // --- Motsart üslubu: Alberti bası + melodiya
  private stepMozart() {
    const e = 60 / 96 / 2;
    const t = this.nextMozart;
    const chord = PROG[this.barIdx % PROG.length];
    this.piano(mtof(chord.bass[ALBERTI[this.step]]), t, 0.3, 0.13);
    if (this.step % 2 === 0) {
      const strong = this.step === 0 || this.step === 4;
      const lastBar = this.barIdx % 4 === 3;
      let idx = this.melIdx;
      if (lastBar && this.step === 6) {
        idx = C_MAJOR.indexOf(72) + (Math.random() < 0.5 ? 0 : 2);
      } else if (strong) {
        let best = idx;
        let bestD = 99;
        for (let i = Math.max(1, idx - 3); i <= Math.min(C_MAJOR.length - 2, idx + 3); i++) {
          if (chord.pcs.includes(C_MAJOR[i] % 12) && Math.abs(i - idx) < bestD && (i !== idx || Math.random() < 0.3)) {
            best = i;
            bestD = Math.abs(i - idx);
          }
        }
        idx = best;
      } else {
        idx += pick([-2, -1, -1, 1, 1, 2]);
      }
      idx = Math.min(C_MAJOR.length - 3, Math.max(4, idx));
      this.melIdx = idx;
      this.piano(mtof(C_MAJOR[idx]), t, e * 1.9, 0.17);
    }
    this.step++;
    if (this.step >= 8) {
      this.step = 0;
      this.barIdx++;
    }
    this.nextMozart += e;
  }

  private piano(freq: number, t: number, dur: number, vel: number) {
    const c = this.ctx;
    const g = c.createGain();
    const o1 = c.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = freq;
    const o2 = c.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2;
    const g2 = c.createGain();
    g2.gain.value = 0.35;
    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.45);
    g.connect(this.musicBus);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.5);
    o2.stop(t + dur + 0.5);
  }

  // --- Qriqorian xoru (D dorian)
  private stepChant() {
    const t = this.nextChant;
    const dur = rand(3.6, 6);
    const note = pick(D_DORIAN);
    const vowel = pick(VOWELS);
    this.chantVoice(mtof(note), t, dur + 1.2, vowel);
    if (this.chantCount % 3 === 0) this.chantVoice(mtof(38), t, dur + 2, VOWELS[2], 0.2);
    this.chantCount++;
    this.nextChant = t + dur * 0.8;
  }

  private chantVoice(freq: number, t: number, dur: number, vowel: [number, number], level = 0.34) {
    const c = this.ctx;
    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.2;
    const lfoG = c.createGain();
    lfoG.gain.value = freq * 0.005;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(level, t + 0.8);
    out.gain.setValueAtTime(level, t + Math.max(0.9, dur - 1.1));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    vowel.forEach((f, i) => {
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = 5;
      const g = c.createGain();
      g.gain.value = i === 0 ? 2.2 : 1.4;
      osc.connect(bp);
      bp.connect(g);
      g.connect(out);
    });
    out.connect(this.chantBus);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.1);
    lfo.stop(t + dur + 0.1);
  }

  // --- Yüksək tezlikli simlilər
  private stepStrings() {
    const t = this.nextStrings;
    const dur = rand(1.2, 2.6);
    let note = pick(HI_SCALE);
    if (Math.random() < 0.2) note += 12;
    const c = this.ctx;
    const out = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6500;
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.5;
    const lfoG = c.createGain();
    const f = mtof(note);
    lfoG.gain.value = f * 0.004;
    lfo.connect(lfoG);
    [-6, 6].forEach((det) => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = det;
      lfoG.connect(o.frequency);
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.9);
    });
    lp.connect(out);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.06, t + 0.25);
    out.gain.setValueAtTime(0.06, t + dur * 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.8);
    out.connect(this.musicBus);
    lfo.start(t);
    lfo.stop(t + dur + 0.9);
    this.nextStrings = t + rand(0.5, 1.4);
  }

  // --- Ritm / metronom
  private click(t: number, accent: boolean) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = accent ? 880 : 640;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.28 : 0.18, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g);
    g.connect(this.musicBus);
    o.start(t);
    o.stop(t + 0.15);
  }

  // --- Valideyn səsi
  private async decodeParent() {
    if (!this.parentBlob || !this.ctx) return;
    try {
      const ab = await this.parentBlob.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(ab);
      const gap = Math.floor(this.ctx.sampleRate * 1.4);
      const padded = this.ctx.createBuffer(buf.numberOfChannels, buf.length + gap, buf.sampleRate);
      for (let ch = 0; ch < buf.numberOfChannels; ch++) padded.getChannelData(ch).set(buf.getChannelData(ch));
      this.parentBuffer = padded;
      this.parentReady = true;
    } catch {
      this.parentBuffer = null;
      this.parentReady = false;
    }
  }

  private startParent() {
    if (!this.parentBuffer || this.parentSrc) return;
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.parentBuffer;
    src.loop = true;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3000; // yüksək tezliyə süzülmüş səs
    hp.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 2.2;
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start();
    this.parentSrc = src;
    this.parentChain = [hp, g];
  }

  private stopParent() {
    try {
      this.parentSrc?.stop();
    } catch {
      /* ignore */
    }
    this.parentSrc?.disconnect();
    this.parentChain.forEach((n) => n.disconnect());
    this.parentSrc = undefined;
    this.parentChain = [];
  }

  // --- Mikrofon
  private async enableMic() {
    if (this.micActive || this.micPending) return;
    this.micPending = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (!this.running || !this.settings.sources.includes('mic')) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.micStream = stream;
      this.micNode = this.ctx.createMediaStreamSource(stream);
      this.micGain = this.ctx.createGain();
      this.micGain.gain.value = 1.1;
      this.micNode.connect(this.micGain);
      this.micGain.connect(this.musicBus);
      this.micActive = true;
      this.micError = null;
    } catch {
      this.micError = 'Mikrofona icazə verilmədi və ya mikrofon tapılmadı.';
    } finally {
      this.micPending = false;
    }
  }

  private disableMic() {
    this.micNode?.disconnect();
    this.micGain?.disconnect();
    this.micStream?.getTracks().forEach((t) => t.stop());
    this.micNode = undefined;
    this.micGain = undefined;
    this.micStream = undefined;
    this.micActive = false;
  }

  private syncSources() {
    const s = this.settings.sources;
    if (s.includes('parent')) this.startParent();
    else this.stopParent();
    if (s.includes('mic')) void this.enableMic();
    else this.disableMic();
  }

  private impulse(sec: number, decay: number) {
    const c = this.ctx;
    const len = Math.floor(c.sampleRate * sec);
    const b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
}

// Valideyn səsini mikrofonla yazmaq
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.start();
  return {
    stop: () =>
      new Promise<Blob>((resolve) => {
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        };
        rec.stop();
      }),
  };
}
