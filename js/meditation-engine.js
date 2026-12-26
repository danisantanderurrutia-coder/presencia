/* ==========================================================================
   CONSTELACIÓN ALMA — MOTOR DE MEDITACIÓN & PAISAJE SONORO (WEB AUDIO API)
   - 4 Cuencos Tibetanos con síntesis modal (armónicos reales + batimentos)
   - Mezclador ambiental en vivo: Lluvia Nocturna, Viento/Ruido Marrón, Drone 108 Hz
   - Patrones de respiración (Shamatha, Box 4-4-4-4, 4-7-8, Coherencia 5.5s, Zazen)
   - Campanas de intervalo + Modo Inmersivo
   ========================================================================== */

(function () {
  let audioCtx = null;

  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // ==================== 1. CUENCOS TIBETANOS (SÍNTESIS MODAL) ====================
  const BOWLS = [
    { id: "tierra", name: "Tierra", freq: 144, desc: "Enraizamiento · 144 Hz" },
    { id: "corazon", name: "Corazón", freq: 216, desc: "Calma · 216 Hz" },
    { id: "claridad", name: "Claridad", freq: 432, desc: "Shamatha · 432 Hz" },
    { id: "corona", name: "Corona", freq: 528, desc: "Cielo abierto · 528 Hz" }
  ];

  function strikeBowl(freq = 432, volume = 0.22) {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(volume, now);
      master.connect(ctx.destination);

      // Par fundamental ligeramente desafinado (crea el batimento real del metal)
      // + parciales inarmónicos típicos de cuenco tibetano (2.756x y 5.404x)
      const partials = [
        { f: freq, amp: 0.55, dur: 6.2 },
        { f: freq + 1.4, amp: 0.45, dur: 5.8 },
        { f: freq * 2.756, amp: 0.22, dur: 3.8 },
        { f: freq * 5.404, amp: 0.09, dur: 2.2 }
      ];

      partials.forEach(p => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(p.f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.amp, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + p.dur + 0.1);
      });
    } catch (e) {}
  }

  // ==================== 1B. HANDPAN GENERATIVO (ESCALA D KURD · 432 Hz) ====================
  // Escala D Kurd: D3, A3, Bb3, C4, D4, E4, F4, G4, A4 (afinada cálida en 432 Hz)
  const HANDPAN_NOTES = [144.16, 216.0, 228.84, 256.87, 288.33, 323.63, 342.88, 384.87, 432.0];
  let handpanPlaying = false;
  let handpanTimer = null;
  let handpanVolume = 0.22;

  function playHandpanNote(freq, vol = handpanVolume) {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(vol, now);

      // Eco suave de templo (feedback delay sutil)
      const delay = ctx.createDelay(0.6);
      delay.delayTime.setValueAtTime(0.36, now);
      const fb = ctx.createGain();
      fb.gain.setValueAtTime(0.28, now);
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.setValueAtTime(1600, now);

      master.connect(ctx.destination);
      master.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(ctx.destination);

      // Parciales auténticos de Handpan: fundamental + octava (2x) + quinta sobre octava (3x)
      const partials = [
        { f: freq, amp: 0.62, dur: 3.4 },
        { f: freq * 2.0, amp: 0.26, dur: 2.1 },
        { f: freq * 3.0, amp: 0.09, dur: 1.2 }
      ];

      partials.forEach(p => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(p.f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.amp, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + p.dur + 0.08);
      });
    } catch (e) {}
  }

  function scheduleNextHandpan() {
    if (!handpanPlaying) return;
    // Patrón meditativo orgánico: alterna el "Ding" grave (D3) con notas suaves de la escala
    const isDing = Math.random() < 0.28;
    const freq = isDing ? HANDPAN_NOTES[0] : HANDPAN_NOTES[1 + Math.floor(Math.random() * (HANDPAN_NOTES.length - 1))];
    playHandpanNote(freq, handpanVolume * (isDing ? 1.05 : (0.7 + Math.random() * 0.3)));

    // Ocasionalmente un arpegio suave de 2 notas
    if (Math.random() < 0.32) {
      const f2 = HANDPAN_NOTES[2 + Math.floor(Math.random() * (HANDPAN_NOTES.length - 2))];
      setTimeout(() => { if (handpanPlaying) playHandpanNote(f2, handpanVolume * 0.6); }, 420);
    }

    const nextMs = 1400 + Math.random() * 2400;
    handpanTimer = setTimeout(scheduleNextHandpan, nextMs);
  }

  function toggleHandpan() {
    handpanPlaying = !handpanPlaying;
    if (handpanPlaying) {
      playHandpanNote(HANDPAN_NOTES[0], handpanVolume);
      handpanTimer = setTimeout(scheduleNextHandpan, 1600);
    } else {
      clearTimeout(handpanTimer);
    }
    const btn = document.getElementById("header-handpan-btn");
    if (btn) {
      btn.textContent = handpanPlaying ? "🎵 Handpan: ON" : "🎵 Handpan";
      btn.style.borderColor = handpanPlaying ? "var(--gold)" : "";
      btn.style.color = handpanPlaying ? "var(--gold-soft)" : "";
    }
    return handpanPlaying;
  }

  // ==================== 2. MEZCLADOR AMBIENTAL EN VIVO ====================
  const ambientNodes = {
    rain: { active: false, gain: null, source: null, level: 0 },
    wind: { active: false, gain: null, source: null, level: 0 },
    drone: { active: false, gain: null, oscs: [], level: 0 }
  };

  function createNoiseBuffer(ctx, type) {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "brown") {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      } else {
        // Pink-ish rain texture
        data[i] = (lastOut * 0.65 + white * 0.35) * 0.6;
        lastOut = data[i];
      }
    }
    return buffer;
  }

  function setAmbientLevel(channel, percent) {
    const val = Math.max(0, Math.min(100, Number(percent) || 0));
    ambientNodes[channel].level = val;
    const targetGain = (val / 100) * (channel === "drone" ? 0.12 : 0.26);

    if (val === 0 && !ambientNodes[channel].active) return;

    const ctx = getCtx();
    const now = ctx.currentTime;

    if (val > 0 && !ambientNodes[channel].active) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(targetGain, now + 0.8);
      g.connect(ctx.destination);
      ambientNodes[channel].gain = g;
      ambientNodes[channel].active = true;

      if (channel === "rain" || channel === "wind") {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, channel === "wind" ? "brown" : "rain");
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = channel === "wind" ? "lowpass" : "bandpass";
        filter.frequency.setValueAtTime(channel === "wind" ? 320 : 1200, now);
        if (channel === "rain") filter.Q.setValueAtTime(0.5, now);

        src.connect(filter);
        filter.connect(g);
        src.start(now);
        ambientNodes[channel].source = src;
      } else if (channel === "drone") {
        const freqs = [108, 162, 216];
        ambientNodes.drone.oscs = freqs.map((f, idx) => {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = idx === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(f, now);
          og.gain.setValueAtTime(idx === 0 ? 0.6 : 0.2, now);
          osc.connect(og);
          og.connect(g);
          osc.start(now);
          return osc;
        });
      }
    } else if (ambientNodes[channel].active && ambientNodes[channel].gain) {
      ambientNodes[channel].gain.gain.cancelScheduledValues(now);
      ambientNodes[channel].gain.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.2);
      if (val === 0) {
        setTimeout(() => stopAmbientChannel(channel), 900);
      }
    }
  }

  function stopAmbientChannel(channel) {
    const node = ambientNodes[channel];
    if (!node || !node.active) return;
    try {
      if (node.source) node.source.stop();
      if (node.oscs && node.oscs.length) node.oscs.forEach(o => o.stop());
      if (node.gain) node.gain.disconnect();
    } catch (e) {}
    node.active = false;
    node.source = null;
    node.oscs = [];
    node.gain = null;
  }

  function stopAllAmbient() {
    ["rain", "wind", "drone"].forEach(ch => {
      ambientNodes[ch].level = 0;
      stopAmbientChannel(ch);
    });
  }

  // ==================== 3. PATRONES DE RESPIRACIÓN & TEMPORIZADOR ====================
  const PATTERNS = [
    { id: "shamatha", name: "Shamatha", mentor: "Lama Rinchen", desc: "Respiración natural anclada en las fosas nasales.", phases: [{ text: "INHALA SUAVE", sec: 4.5, expand: true }, { text: "EXHALA Y SUELTA", sec: 5.5, expand: false }] },
    { id: "box", name: "Box 4·4·4·4", mentor: "Calma Somática", desc: "Respiración cuadrada para estabilizar el sistema nervioso.", phases: [{ text: "INHALA (4s)", sec: 4, expand: true }, { text: "RETÉN (4s)", sec: 4, expand: true }, { text: "EXHALA (4s)", sec: 4, expand: false }, { text: "VACÍO (4s)", sec: 4, expand: false }] },
    { id: "478", name: "4·7·8 Vagal", mentor: "Sueño & Calma", desc: "Exhalación prolongada para activar el nervio vago.", phases: [{ text: "INHALA (4s)", sec: 4, expand: true }, { text: "RETÉN (7s)", sec: 7, expand: true }, { text: "EXHALA LENTO (8s)", sec: 8, expand: false }] },
    { id: "coherence", name: "Coherencia 5.5s", mentor: "Ritmo Cardíaco", desc: "5.5s inhala · 5.5s exhala. Sincronía corazón-cerebro.", phases: [{ text: "INHALA (5.5s)", sec: 5.5, expand: true }, { text: "EXHALA (5.5s)", sec: 5.5, expand: false }] },
    { id: "zazen", name: "Zazen Puro", mentor: "Dokushô Villalba", desc: "Silencio sin guía forzada. Solo sentarse.", phases: [{ text: "PRESENCIA SILENCIOSA", sec: 8, expand: true }, { text: "SOLO SENTARSE", sec: 8, expand: false }] }
  ];

  let cfg = {
    patternId: "shamatha",
    minutes: 15,
    intervalMins: 5,
    running: false,
    secondsLeft: 15 * 60,
    elapsedSecs: 0,
    immersive: false
  };

  let timerId = null;
  let breathTimeout = null;

  function fmt(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateOrbUI(phaseText, expand) {
    ["meditation-orb", "immersive-orb"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("expand", !!expand);
    });
    ["meditation-phase", "immersive-phase"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = phaseText;
    });
  }

  function updateTimeUI() {
    const txt = fmt(Math.max(0, cfg.secondsLeft));
    ["meditation-time", "immersive-time"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
  }

  function runBreathCycle(pattern, idx) {
    if (!cfg.running) return;
    const p = pattern.phases[idx % pattern.phases.length];
    updateOrbUI(p.text, p.expand);
    breathTimeout = setTimeout(() => runBreathCycle(pattern, idx + 1), p.sec * 1000);
  }

  window.meditationEngine = {
    BOWLS,
    PATTERNS,
    getConfig: () => cfg,
    getAmbientLevels: () => ({
      rain: ambientNodes.rain.level,
      wind: ambientNodes.wind.level,
      drone: ambientNodes.drone.level
    }),
    strikeBowl,
    playHandpanNote,
    toggleHandpan,
    isHandpanPlaying: () => handpanPlaying,
    setAmbientLevel,
    stopAllAmbient,

    selectPattern(id) {
      if (cfg.running) this.stop();
      cfg.patternId = id;
      if (window.constelacionApp) window.constelacionApp.setView("meditacion");
    },

    setMinutes(m) {
      if (cfg.running) this.stop();
      cfg.minutes = Math.max(1, Math.min(60, Number(m) || 15));
      cfg.secondsLeft = cfg.minutes * 60;
      updateTimeUI();
      const label = document.getElementById("med-mins-label");
      if (label) label.textContent = `${cfg.minutes} min`;
      const btn = document.getElementById("med-start-btn");
      if (btn) btn.textContent = `▶ Iniciar Silencio (${cfg.minutes} min)`;
    },

    setIntervalMins(m) {
      cfg.intervalMins = Number(m) || 0;
    },

    start() {
      const pattern = PATTERNS.find(p => p.id === cfg.patternId) || PATTERNS[0];
      cfg.secondsLeft = cfg.minutes * 60;
      cfg.elapsedSecs = 0;
      cfg.running = true;
      strikeBowl(432, 0.24);
      if (window.constelacionApp) window.constelacionApp.setView("meditacion");

      runBreathCycle(pattern, 0);
      timerId = setInterval(() => {
        cfg.secondsLeft--;
        cfg.elapsedSecs++;
        updateTimeUI();

        // Campana de intervalo
        if (cfg.intervalMins > 0 && cfg.secondsLeft > 15 && cfg.elapsedSecs % (cfg.intervalMins * 60) === 0) {
          strikeBowl(432, 0.14);
        }

        if (cfg.secondsLeft <= 0) {
          this.stop(true);
        }
      }, 1000);
    },

    stop(completed = false) {
      clearInterval(timerId);
      clearTimeout(breathTimeout);
      cfg.running = false;
      cfg.immersive = false;
      if (completed) {
        strikeBowl(216, 0.25);
        setTimeout(() => strikeBowl(432, 0.2), 1400);
      }
      if (window.constelacionApp) window.constelacionApp.setView("meditacion");
    },

    toggleImmersive() {
      cfg.immersive = !cfg.immersive;
      if (window.constelacionApp) window.constelacionApp.setView("meditacion");
    }
  };
})();
