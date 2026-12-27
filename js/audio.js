window.JovanGame = window.JovanGame || {};

(function () {
  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  const ACT_MUSIC = {
    1: {
      bpm: 68,
      padCutoff: 1150,
      chords: [
        [50, 57, 60, 64, 65], // Dm9
        [46, 53, 57, 60, 62], // Bbmaj7
        [48, 55, 60, 62, 64], // Cadd9
        [45, 52, 55, 60, 64]  // Am7
      ],
      arp: [69, 64, 60, 65, 62, 67, 64, 60],
      drone: 38,
      ambienceFreq: 1050,
      ambienceGain: 0.045,
      pulse: false
    },
    2: {
      bpm: 92,
      padCutoff: 1300,
      chords: [
        [48, 55, 58, 62, 63], // Cm9
        [44, 51, 55, 60, 63], // Abmaj7
        [41, 48, 51, 55, 56], // Fm9
        [43, 50, 53, 60, 62]  // G7sus4
      ],
      arp: [67, 63, 62, 60, 68, 63, 62, 58],
      drone: 36,
      ambienceFreq: 1350,
      ambienceGain: 0.09,
      pulse: true
    },
    3: {
      bpm: 72,
      padCutoff: 1550,
      chords: [
        [41, 48, 52, 55, 57, 60], // Fmaj9
        [50, 57, 60, 64, 67],     // Dm11
        [46, 53, 57, 60, 62],     // Bbmaj9
        [48, 55, 57, 62, 64]      // C6/9
      ],
      arp: [72, 69, 65, 64, 67, 65, 64, 62],
      drone: 41,
      ambienceFreq: 800,
      ambienceGain: 0.032,
      pulse: false
    },
    4: {
      bpm: 104,
      padCutoff: 1400,
      chords: [
        [40, 47, 50, 54, 55], // Em(add9)
        [48, 55, 59, 64, 66], // Cmaj7#11
        [45, 52, 55, 59, 60], // Am9
        [42, 47, 52, 54, 59]  // Bsus4/F#
      ],
      arp: [67, 66, 64, 59, 71, 67, 66, 64],
      drone: 40,
      ambienceFreq: 950,
      ambienceGain: 0.068,
      pulse: true
    },
    5: {
      bpm: 78,
      padCutoff: 2200,
      chords: [
        [45, 52, 56, 59, 61],     // Amaj9
        [42, 49, 52, 57, 59],     // F#m11
        [50, 57, 61, 64, 66],     // Dmaj9
        [40, 47, 52, 56, 61, 66]  // E6(add9)
      ],
      arp: [76, 73, 71, 69, 73, 76, 78, 73],
      drone: 45,
      ambienceFreq: 1600,
      ambienceGain: 0.025,
      pulse: false
    }
  };

  const AudioEngine = {
    ctx: null,
    unlocked: false,
    muted: false,
    masterVol: 0.78,
    currentAct: 1,
    focusDepth: 0,
    chordIdx: 0,
    arpStep: 0,
    musicTimer: null,
    hbTimer: null,
    lastSfx: {},
    whiteBuf: null,
    pinkBuf: null,
    nodes: {},

    init() {
      try {
        const savedMuted = localStorage.getItem("jovan_muted");
        const savedVol = localStorage.getItem("jovan_vol");
        if (savedMuted === "1") this.muted = true;
        if (savedVol !== null) this.masterVol = Math.max(0, Math.min(1, parseFloat(savedVol) || 0.78));
      } catch (_) {}

      const unlockOnce = () => {
        this.unlock();
        window.removeEventListener("pointerdown", unlockOnce);
        window.removeEventListener("touchstart", unlockOnce);
        window.removeEventListener("keydown", unlockOnce);
      };
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("touchstart", unlockOnce, { passive: true });
      window.addEventListener("keydown", unlockOnce, { passive: true });

      document.addEventListener("visibilitychange", () => {
        if (!this.ctx || !this.unlocked) return;
        const now = this.ctx.currentTime;
        if (document.hidden) {
          this.nodes.masterGain.gain.setTargetAtTime(0, now, 0.08);
          this.ctx.suspend().catch(() => {});
        } else {
          this.ctx.resume().catch(() => {});
          this.nodes.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVol, now, 0.16);
        }
      });
    },

    unlock() {
      if (this.unlocked) {
        if (this.ctx && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      try {
        this.ctx = new AC();
        if (this.ctx.state === "suspended" || this.ctx.state === "interrupted") {
          this.ctx.resume().catch(() => {});
        }
        // Play 1-sample silent buffer for mobile WebKit unlock
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const sSrc = this.ctx.createBufferSource();
        sSrc.buffer = silent;
        sSrc.connect(this.ctx.destination);
        sSrc.start(0);

        this._buildNoiseBuffers();
        this._buildGraph();
        this._startAmbience();
        this._startMusicScheduler();
        this.unlocked = true;
      } catch (_) {}
    },

    _buildNoiseBuffers() {
      const sr = this.ctx.sampleRate;
      const len = sr * 2;
      this.whiteBuf = this.ctx.createBuffer(1, len, sr);
      this.pinkBuf = this.ctx.createBuffer(1, len, sr);
      const w = this.whiteBuf.getChannelData(0);
      const p = this.pinkBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        w[i] = white;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    },

    _createReverbIR(duration, decay) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * duration);
      const ir = this.ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let y = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          const onset = Math.min(1, i / (sr * 0.035));
          const env = onset * Math.pow(1 - t, decay);
          const n = (Math.random() * 2 - 1) * env;
          y = 0.65 * y + 0.35 * n;
          data[i] = y;
        }
      }
      return ir;
    },

    _buildGraph() {
      const ctx = this.ctx;
      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : this.masterVol;

      const safetyLimiter = ctx.createDynamicsCompressor();
      safetyLimiter.threshold.value = -2;
      safetyLimiter.knee.value = 4;
      safetyLimiter.ratio.value = 12;
      safetyLimiter.attack.value = 0.002;
      safetyLimiter.release.value = 0.08;

      const masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -14;
      masterComp.knee.value = 24;
      masterComp.ratio.value = 3.5;
      masterComp.attack.value = 0.008;
      masterComp.release.value = 0.22;

      const focusLPF = ctx.createBiquadFilter();
      focusLPF.type = "lowpass";
      focusLPF.frequency.value = 18000;
      focusLPF.Q.value = 1.0;

      const sfxShelf = ctx.createBiquadFilter();
      sfxShelf.type = "lowpass";
      sfxShelf.frequency.value = 16000;

      const musicBus = ctx.createGain();
      musicBus.gain.value = 0.62;

      const ambienceBus = ctx.createGain();
      ambienceBus.gain.value = 1.0;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.9;

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.36;

      const convolver = ctx.createConvolver();
      convolver.buffer = this._createReverbIR(2.8, 2.6);

      const reverbHPF = ctx.createBiquadFilter();
      reverbHPF.type = "highpass";
      reverbHPF.frequency.value = 140;

      const reverbLPF = ctx.createBiquadFilter();
      reverbLPF.type = "lowpass";
      reverbLPF.frequency.value = 4800;

      const focusBreathGain = ctx.createGain();
      focusBreathGain.gain.value = 0;

      // Connect graph
      musicBus.connect(focusLPF);
      ambienceBus.connect(focusLPF);
      focusLPF.connect(masterComp);
      focusLPF.connect(reverbSend);

      sfxBus.connect(sfxShelf);
      sfxShelf.connect(masterComp);
      sfxShelf.connect(reverbSend);

      reverbSend.connect(convolver);
      convolver.connect(reverbHPF);
      reverbHPF.connect(reverbLPF);
      reverbLPF.connect(masterComp);

      focusBreathGain.connect(masterComp);

      masterComp.connect(safetyLimiter);
      safetyLimiter.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.nodes = {
        masterGain,
        focusLPF,
        sfxShelf,
        musicBus,
        ambienceBus,
        sfxBus,
        focusBreathGain
      };
    },

    _startAmbience() {
      const ctx = this.ctx;
      const amb = ctx.createBufferSource();
      amb.buffer = this.pinkBuf;
      amb.loop = true;

      const ambBP = ctx.createBiquadFilter();
      ambBP.type = "bandpass";
      ambBP.frequency.value = 1050;
      ambBP.Q.value = 0.7;

      const ambGain = ctx.createGain();
      ambGain.gain.value = 0.04;

      amb.connect(ambBP);
      ambBP.connect(ambGain);
      ambGain.connect(this.nodes.ambienceBus);
      amb.start();

      // Gentle Focus breath bed (stereo filtered pink noise modulated by slow sine)
      const bSrc = ctx.createBufferSource();
      bSrc.buffer = this.pinkBuf;
      bSrc.loop = true;
      const bFilter = ctx.createBiquadFilter();
      bFilter.type = "bandpass";
      bFilter.frequency.value = 440;
      bFilter.Q.value = 0.9;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.16;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain);
      lfoGain.connect(this.nodes.focusBreathGain.gain);
      bSrc.connect(bFilter);
      bFilter.connect(this.nodes.focusBreathGain);
      bSrc.start();
      lfo.start();

      this.nodes.ambBP = ambBP;
      this.nodes.ambGain = ambGain;
    },

    _startMusicScheduler() {
      if (this.musicTimer) clearInterval(this.musicTimer);
      const tick = () => {
        if (!this.ctx || this.ctx.state !== "running") return;
        const spec = ACT_MUSIC[this.currentAct] || ACT_MUSIC[1];
        const barSec = (60 / spec.bpm) * 4;
        this._playChord(spec.chords[this.chordIdx % spec.chords.length], spec, barSec);
        this.chordIdx = (this.chordIdx + 1) % spec.chords.length;

        // Schedule 4 delicate Rhodes / felt-piano arpeggio notes across the bar
        const stepSec = barSec / 4;
        for (let s = 0; s < 4; s++) {
          const midi = spec.arp[(this.arpStep + s) % spec.arp.length];
          const delay = s * stepSec + (Math.random() * 0.025);
          this._playFeltNote(midi, this.ctx.currentTime + delay, stepSec * 1.45, 0.055);
        }
        this.arpStep = (this.arpStep + 2) % spec.arp.length;

        // Schedule gentle rhythmic low pulse in Acts II & IV
        if (spec.pulse) {
          this._playSubPulse(spec.drone, this.ctx.currentTime, 0.08);
          this._playSubPulse(spec.drone, this.ctx.currentTime + barSec * 0.375, 0.06);
        }

        clearInterval(this.musicTimer);
        this.musicTimer = setTimeout(tick, barSec * 1000);
      };
      tick();

      // Heartbeat loop during Focus
      if (this.hbTimer) clearInterval(this.hbTimer);
      this.hbTimer = setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running" || this.focusDepth < 0.18) return;
        this._playHeartbeat(this.focusDepth);
      }, 1040);
    },

    _playChord(notes, spec, duration) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const envGain = ctx.createGain();
      const lpf = ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = spec.padCutoff;
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(0.11 / notes.length, now + 1.15);
      envGain.gain.setTargetAtTime(0.0001, now + duration * 0.72, 0.75);

      lpf.connect(envGain);
      envGain.connect(this.nodes.musicBus);

      notes.forEach((m) => {
        const freq = midiToFreq(m);
        [-4, 4].forEach((cents) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = freq;
          osc.detune.value = cents;
          osc.connect(lpf);
          osc.start(now);
          osc.stop(now + duration + 2.2);
        });
      });
    },

    _playFeltNote(midi, startTime, duration, vol) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = midiToFreq(midi);

      osc.type = "sine";
      osc.frequency.value = freq;
      harm.type = "triangle";
      harm.frequency.value = freq * 2;
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.18, startTime);
      hGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.11);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(this.nodes.musicBus);

      osc.start(startTime);
      harm.start(startTime);
      osc.stop(startTime + duration + 0.1);
      harm.stop(startTime + duration + 0.1);
    },

    _playSubPulse(midi, startTime, vol) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lpf = ctx.createBiquadFilter();
      osc.type = "sawtooth";
      osc.frequency.value = midiToFreq(midi);
      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(220, startTime);
      lpf.frequency.exponentialRampToValueAtTime(90, startTime + 0.45);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);
      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(this.nodes.musicBus);
      osc.start(startTime);
      osc.stop(startTime + 0.6);
    },

    _playHeartbeat(depth) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const beat = (t, f0, f1, dur, amp) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const lpf = ctx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.frequency.value = 120;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp * depth, t + 0.016);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(lpf);
        lpf.connect(g);
        g.connect(this.nodes.masterGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      };
      beat(now, 68, 42, 0.14, 0.17);
      beat(now + 0.18, 54, 38, 0.12, 0.11);
    },

    setAct(actNum) {
      const next = Math.max(1, Math.min(5, actNum | 0));
      if (this.currentAct === next) return;
      this.currentAct = next;
      this.chordIdx = 0;
      if (this.ctx && this.nodes.ambBP) {
        const spec = ACT_MUSIC[next] || ACT_MUSIC[1];
        const now = this.ctx.currentTime;
        this.nodes.ambBP.frequency.setTargetAtTime(spec.ambienceFreq, now, 0.7);
        this.nodes.ambGain.gain.setTargetAtTime(spec.ambienceGain, now, 0.7);
      }
    },

    setFocus(depth) {
      this.focusDepth = Math.max(0, Math.min(1, depth));
      if (!this.ctx || !this.nodes.focusLPF) return;
      const now = this.ctx.currentTime;
      const tc = depth > 0.2 ? 0.12 : 0.22;
      const targetLPF = 18000 * Math.pow(950 / 18000, this.focusDepth);
      this.nodes.focusLPF.frequency.setTargetAtTime(targetLPF, now, tc);
      this.nodes.focusLPF.Q.setTargetAtTime(1.0 + 0.75 * this.focusDepth, now, tc);
      this.nodes.sfxShelf.frequency.setTargetAtTime(16000 - 11000 * this.focusDepth, now, tc);
      this.nodes.ambienceBus.gain.setTargetAtTime(1 - 0.58 * this.focusDepth, now, tc);
      this.nodes.focusBreathGain.gain.setTargetAtTime(0.055 * this.focusDepth, now, tc);
    },

    _canPlay(name, cooldownMs) {
      const now = performance.now();
      if (this.lastSfx[name] && now - this.lastSfx[name] < cooldownMs) return false;
      this.lastSfx[name] = now;
      return true;
    },

    playSfx(name, opts) {
      if (!this.ctx || !this.unlocked || this.muted || this.ctx.state !== "running") return;
      opts = opts || {};
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const bus = this.nodes.sfxBus;

      if (name === "jump") {
        if (!this._canPlay("jump", 70)) return;
        const j = 1 + (Math.random() - 0.5) * 0.12;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(210 * j, now);
        o.frequency.exponentialRampToValueAtTime(440 * j, now + 0.13);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        o.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.18);
      } else if (name === "doubleJump") {
        if (!this._canPlay("doubleJump", 80)) return;
        [523, 784].forEach((f, idx) => {
          const t = now + idx * 0.035;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.085, t + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 0.26);
        });
      } else if (name === "land") {
        if (!this._canPlay("land", 65)) return;
        const v = Math.max(0.2, Math.min(1, opts.velocity || 0.6));
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(125, now);
        o.frequency.exponentialRampToValueAtTime(48, now + 0.09);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11 * v, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        o.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.12);
      } else if (name === "dash") {
        if (!this._canPlay("dash", 140)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.pinkBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 1.1;
        bp.frequency.setValueAtTime(420, now);
        bp.frequency.exponentialRampToValueAtTime(1900, now + 0.08);
        bp.frequency.exponentialRampToValueAtTime(550, now + 0.26);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
        src.connect(bp); bp.connect(g); g.connect(bus);
        src.start(now); src.stop(now + 0.28);
      } else if (name === "focusEnter") {
        if (!this._canPlay("focusEnter", 220)) return;
        [440, 659.25, 987.77].forEach((f, i) => {
          const t = now + i * 0.028;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.06, t + 0.055);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 0.9);
        });
      } else if (name === "focusExit") {
        if (!this._canPlay("focusExit", 220)) return;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = 659.25;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.05, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        o.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.45);
      } else if (name === "memoryOrb") {
        if (!this._canPlay("memoryOrb", 120)) return;
        const notes = [587.33, 739.99, 880, 1174.66];
        notes.forEach((f, i) => {
          const t = now + i * 0.065;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.11, t + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 1.3);
        });
      } else if (name === "anchorShatter") {
        if (!this._canPlay("anchorShatter", 240)) return;
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(160, now);
        sub.frequency.exponentialRampToValueAtTime(44, now + 0.36);
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.24, now + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        sub.connect(sg); sg.connect(bus);
        sub.start(now); sub.stop(now + 0.42);

        [880, 1175, 1480, 1976].forEach((f, i) => {
          const t = now + i * 0.018;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "triangle";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.075, t + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 0.9);
        });
      } else if (name === "checkpoint") {
        if (!this._canPlay("checkpoint", 300)) return;
        [293.66, 440, 587.33].forEach((f, i) => {
          const t = now + i * 0.07;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "triangle";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.095, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 1.2);
        });
      } else if (name === "dialogueBlip") {
        if (!this._canPlay("dialogueBlip", 55)) return;
        const sp = opts.speaker || "Jovan";
        let f = 290;
        let type = "sine";
        if (sp === "Kiri") { f = 560; type = "triangle"; }
        else if (sp === "Maya") { f = 410; type = "sine"; }
        else if (sp === "The Unfinished") { f = 132; type = "sine"; }
        f *= 1 + (Math.random() - 0.5) * 0.1;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.04, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        o.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.065);
      } else if (name === "bossLaserCharge") {
        if (!this._canPlay("bossLaserCharge", 400)) return;
        const o = ctx.createOscillator();
        const lpf = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(115, now);
        o.frequency.exponentialRampToValueAtTime(460, now + 0.72);
        lpf.type = "lowpass";
        lpf.frequency.setValueAtTime(280, now);
        lpf.frequency.exponentialRampToValueAtTime(2400, now + 0.72);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.76);
        o.connect(lpf); lpf.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.78);
      } else if (name === "bossLaserFire") {
        if (!this._canPlay("bossLaserFire", 260)) return;
        // Punchy plasma laser sweep
        const l = ctx.createOscillator();
        const lg = ctx.createGain();
        l.type = "sawtooth";
        const lpf = ctx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.frequency.setValueAtTime(3200, now);
        lpf.frequency.exponentialRampToValueAtTime(260, now + 0.38);
        l.frequency.setValueAtTime(880, now);
        l.frequency.exponentialRampToValueAtTime(85, now + 0.36);
        lg.gain.setValueAtTime(0.0001, now);
        lg.gain.linearRampToValueAtTime(0.22, now + 0.012);
        lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        l.connect(lpf); lpf.connect(lg); lg.connect(bus);
        l.start(now); l.stop(now + 0.44);
        // Sub-bass beam thump + crisp burst
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(145, now);
        sub.frequency.exponentialRampToValueAtTime(38, now + 0.32);
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.28, now + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        sub.connect(sg); sg.connect(bus);
        sub.start(now); sub.stop(now + 0.38);
        const src = ctx.createBufferSource();
        src.buffer = this.pinkBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2200, now);
        bp.frequency.exponentialRampToValueAtTime(420, now + 0.3);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.18, now + 0.01);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        src.connect(bp); bp.connect(ng); ng.connect(bus);
        src.start(now); src.stop(now + 0.36);
      } else if (name === "bossHit") {
        if (!this._canPlay("bossHit", 220)) return;
        // Heavy damaging impact crunch + dark boss recoil groan
        const th = ctx.createOscillator();
        const tg = ctx.createGain();
        th.type = "sine";
        th.frequency.setValueAtTime(195, now);
        th.frequency.exponentialRampToValueAtTime(42, now + 0.42);
        tg.gain.setValueAtTime(0.0001, now);
        tg.gain.linearRampToValueAtTime(0.32, now + 0.006);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
        th.connect(tg); tg.connect(bus);
        th.start(now); th.stop(now + 0.48);

        const gr = ctx.createOscillator();
        const glpf = ctx.createBiquadFilter();
        const gg = ctx.createGain();
        gr.type = "sawtooth";
        gr.frequency.setValueAtTime(160, now + 0.04);
        gr.frequency.exponentialRampToValueAtTime(62, now + 0.52);
        glpf.type = "lowpass";
        glpf.frequency.value = 540;
        gg.gain.setValueAtTime(0.0001, now + 0.04);
        gg.gain.linearRampToValueAtTime(0.20, now + 0.08);
        gg.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
        gr.connect(glpf); glpf.connect(gg); gg.connect(bus);
        gr.start(now + 0.04); gr.stop(now + 0.58);

        // Crisp golden counter-beam crack
        [784, 1174.66].forEach((f, idx) => {
          const t = now + idx * 0.02;
          const o = ctx.createOscillator();
          const og = ctx.createGain();
          o.type = "triangle";
          o.frequency.value = f;
          og.gain.setValueAtTime(0.0001, t);
          og.gain.linearRampToValueAtTime(0.11, t + 0.006);
          og.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          o.connect(og); og.connect(bus);
          o.start(t); o.stop(t + 0.38);
        });
      } else if (name === "hazardPulse" || name === "hurt") {
        if (!this._canPlay("hazardPulse", 220)) return;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(name === "hurt" ? 140 : 110, now);
        o.frequency.exponentialRampToValueAtTime(52, now + 0.24);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(name === "hurt" ? 0.18 : 0.11, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        o.connect(g); g.connect(bus);
        o.start(now); o.stop(now + 0.28);
      } else if (name === "resonance") {
        if (!this._canPlay("resonance", 180)) return;
        [329.63, 493.88, 659.25, 987.77].forEach((f, i) => {
          const t = now + i * 0.022;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f, t);
          o.frequency.exponentialRampToValueAtTime(f * 1.02, t + 0.45);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.09, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
          o.connect(g); g.connect(bus);
          o.start(t); o.stop(t + 0.76);
        });
      }
    },

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    },

    setMuted(m) {
      this.muted = !!m;
      try { localStorage.setItem("jovan_muted", this.muted ? "1" : "0"); } catch (_) {}
      if (this.ctx && this.nodes.masterGain) {
        this.nodes.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVol, this.ctx.currentTime, 0.04);
      }
    },

    setMasterVolume(v) {
      this.masterVol = Math.max(0, Math.min(1, v));
      try { localStorage.setItem("jovan_vol", String(this.masterVol)); } catch (_) {}
      if (this.ctx && this.nodes.masterGain && !this.muted) {
        this.nodes.masterGain.gain.setTargetAtTime(this.masterVol, this.ctx.currentTime, 0.04);
      }
      if (this.muted && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }
  };

  // =========================================================================
  // Exact RMS Loudness-Matched Voice Playback (Web Audio AudioBuffer Engine)
  // Measures Jovan's actual voice RMS and scales every other clip to match it!
  // =========================================================================
  function computeActiveRms(audioBuf) {
    const ch = audioBuf.getChannelData(0);
    let sumSq = 0;
    let count = 0;
    let peak = 0;
    for (let i = 0; i < ch.length; i++) {
      const v = Math.abs(ch[i]);
      if (v > peak) peak = v;
      if (v > 0.012) { // ignore silence padding
        sumSq += v * v;
        count++;
      }
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0.05;
    return { rms, peak: peak || 0.1 };
  }

  const Voice = {
    enabled: true,
    isSpeaking: false,
    _reqToken: 0,
    _srcNode: null,
    _timer: null,
    _nearTimer: null,
    _bufCache: new Map(),
    _rmsCache: new Map(),
    _targetRms: null,
    _targetPromise: null,

    init() {
      try {
        const savedEn = localStorage.getItem("jovan_voice");
        if (savedEn === "0") this.enabled = false;
      } catch (_) {}
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },

    async _decode(src) {
      if (this._bufCache.has(src)) return this._bufCache.get(src);
      const resp = await fetch(src);
      const arr = await resp.arrayBuffer();
      const buf = await AudioEngine.ctx.decodeAudioData(arr);
      this._bufCache.set(src, buf);
      this._rmsCache.set(src, computeActiveRms(buf));
      return buf;
    },

    async _ensureTargetRms() {
      if (this._targetRms !== null) return this._targetRms;
      if (this._targetPromise) return this._targetPromise;
      this._targetPromise = (async () => {
        try {
          const manifest = window.JovanGame.VoiceManifest || {};
          const jovanSrc = manifest["Jovan|Great. My brain built a rooftop with no railing and called it processing."];
          if (jovanSrc) {
            await this._decode(jovanSrc);
            this._targetRms = this._rmsCache.get(jovanSrc).rms;
            return this._targetRms;
          }
        } catch (_) {}
        this._targetRms = 0.08;
        return this._targetRms;
      })();
      return this._targetPromise;
    },

    setEnabled(flag) {
      this.enabled = !!flag;
      try { localStorage.setItem("jovan_voice", this.enabled ? "1" : "0"); } catch (_) {}
      if (!this.enabled) this.stop();
    },

    stop() {
      this._reqToken++;
      this.isSpeaking = false;
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      if (this._nearTimer) { clearTimeout(this._nearTimer); this._nearTimer = null; }
      if (this._srcNode) {
        try { this._srcNode.onended = null; this._srcNode.stop(); } catch (_) {}
        this._srcNode = null;
      }
      if (AudioEngine.ctx && AudioEngine.nodes.musicBus) {
        AudioEngine.nodes.musicBus.gain.setTargetAtTime(0.62, AudioEngine.ctx.currentTime, 0.25);
      }
    },

    // opts: { onNearEnd, onEnd } — returns true if audio playback started/queued
    speak(text, speaker, opts) {
      this.stop();
      opts = opts || {};
      const myToken = this._reqToken;
      if (!this.enabled || AudioEngine.muted) {
        if (opts.onEnd) opts.onEnd(false);
        return false;
      }

      const manifest = window.JovanGame.VoiceManifest || {};
      const clean = String(text || "").replace(/[“”]/g, "\"").replace(/\s+/g, " ").trim();
      if (!clean) {
        if (opts.onEnd) opts.onEnd(false);
        return false;
      }

      const key = (speaker || "Narrator") + "|" + clean;
      const src = manifest[key];
      if (!src) {
        if (opts.onEnd) opts.onEnd(false);
        return false;
      }

      AudioEngine.unlock();
      if (!AudioEngine.ctx) {
        if (opts.onEnd) opts.onEnd(false);
        return false;
      }
      if (AudioEngine.ctx.state !== "running") {
        AudioEngine.ctx.resume().catch(() => {});
      }

      this.isSpeaking = true;
      let ended = false;
      let nearFired = false;

      const fireNearEnd = () => {
        if (nearFired || myToken !== this._reqToken) return;
        nearFired = true;
        if (opts.onNearEnd) opts.onNearEnd();
      };

      const finish = () => {
        if (ended) return;
        ended = true;
        if (this._timer) { clearTimeout(this._timer); this._timer = null; }
        if (this._nearTimer) { clearTimeout(this._nearTimer); this._nearTimer = null; }
        if (myToken !== this._reqToken) return;
        this.isSpeaking = false;
        this._srcNode = null;
        if (AudioEngine.ctx && AudioEngine.nodes.musicBus) {
          AudioEngine.nodes.musicBus.gain.setTargetAtTime(0.62, AudioEngine.ctx.currentTime, 0.28);
        }
        fireNearEnd();
        if (opts.onEnd) opts.onEnd(true);
      };

      (async () => {
        try {
          const [targetRms, buf] = await Promise.all([
            this._ensureTargetRms(),
            this._decode(src)
          ]);
          if (myToken !== this._reqToken || AudioEngine.muted) {
            finish();
            return;
          }

          const stats = this._rmsCache.get(src) || { rms: targetRms, peak: 0.5 };
          // Scale clip RMS to match Jovan's exact voice loudness, capped safely to prevent clipping
          let matchGain = targetRms / Math.max(0.008, stats.rms);
          const maxSafeGain = 0.92 / Math.max(0.05, stats.peak);
          matchGain = Math.max(0.08, Math.min(2.6, Math.min(matchGain, maxSafeGain)));

          const ctx = AudioEngine.ctx;
          const node = ctx.createBufferSource();
          node.buffer = buf;
          const g = ctx.createGain();
          g.gain.value = matchGain;

          if (speaker === "The Unfinished") {
            // Truly intimidating booming multi-layer boss voice!
            node.playbackRate.value = 0.84;
            const mainLPF = ctx.createBiquadFilter();
            mainLPF.type = "lowpass";
            mainLPF.frequency.value = 2400;
            g.gain.value = matchGain * 0.95;
            node.connect(mainLPF);
            mainLPF.connect(g);
            g.connect(AudioEngine.nodes.masterGain);

            // 1. Subterranean deep octave shadow growl
            const deep = ctx.createBufferSource();
            deep.buffer = buf;
            deep.playbackRate.value = 0.68;
            const deepLPF = ctx.createBiquadFilter();
            deepLPF.type = "lowpass";
            deepLPF.frequency.value = 340;
            const dg = ctx.createGain();
            dg.gain.value = matchGain * 0.72;
            deep.connect(deepLPF);
            deepLPF.connect(dg);
            dg.connect(AudioEngine.nodes.masterGain);
            deep.start(0);

            // 2. Haunting detuned spectral whisper echo trailing behind every word
            const ghost = ctx.createBufferSource();
            ghost.buffer = buf;
            ghost.playbackRate.value = 0.95;
            const gbp = ctx.createBiquadFilter();
            gbp.type = "bandpass";
            gbp.frequency.value = 1350;
            gbp.Q.value = 1.6;
            const dly = ctx.createDelay();
            dly.delayTime.value = 0.13;
            const gg = ctx.createGain();
            gg.gain.value = matchGain * 0.30;
            ghost.connect(gbp);
            gbp.connect(dly);
            dly.connect(gg);
            gg.connect(AudioEngine.nodes.masterGain);
            ghost.start(0);

            // 3. Subtle ominous 52Hz chest-rumble drone underneath his voice
            const drone = ctx.createOscillator();
            const drG = ctx.createGain();
            drone.type = "sawtooth";
            drone.frequency.value = 52;
            const drLPF = ctx.createBiquadFilter();
            drLPF.type = "lowpass";
            drLPF.frequency.value = 115;
            const playDur = buf.duration / 0.84;
            drG.gain.setValueAtTime(0.0001, ctx.currentTime);
            drG.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.18);
            drG.gain.setTargetAtTime(0.0001, ctx.currentTime + Math.max(0.2, playDur - 0.35), 0.25);
            drone.connect(drLPF);
            drLPF.connect(drG);
            drG.connect(AudioEngine.nodes.masterGain);
            drone.start(ctx.currentTime);
            drone.stop(ctx.currentTime + playDur + 0.4);
          } else {
            node.connect(g);
            g.connect(AudioEngine.nodes.masterGain);
          }
          this._srcNode = node;

          if (AudioEngine.nodes.musicBus) {
            AudioEngine.nodes.musicBus.gain.setTargetAtTime(0.28, ctx.currentTime, 0.14);
          }

          const durMs = (buf.duration / (speaker === "The Unfinished" ? 0.84 : 1)) * 1000;
          this._nearTimer = setTimeout(fireNearEnd, Math.max(100, durMs - 420));
          this._timer = setTimeout(finish, durMs + 180);
          node.onended = finish;
          node.start(0);
        } catch (_) {
          finish();
        }
      })();

      return true;
    }
  };

  const _origSetMuted = AudioEngine.setMuted.bind(AudioEngine);
  AudioEngine.setMuted = function (m) {
    _origSetMuted(m);
    if (m) Voice.stop();
  };

  window.JovanGame.Audio = AudioEngine;
  window.JovanGame.Voice = Voice;
})();
