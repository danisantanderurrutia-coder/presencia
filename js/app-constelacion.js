/* ==========================================================================
   CONSTELACIÓN ALMA — EXPERIENCIA VISUAL CONTEMPLATIVA
   Banners cinematográficos, Mapa Estelar de Preguntas, Tarot Flip 3D,
   Altar de Meditación limpio y Códices iluminados.
   ========================================================================== */

(function () {
  const STORAGE_KEY = "CONSTELACION_ALMA_V1";

  const RITE_IMAGES = {
    navajo: "assets/banner_rito_navajo.jpg",
    andino: "assets/banner_rito_andino.jpg",
    amazonico: "assets/banner_rito_amazonico.jpg",
    jaguar: "assets/banner_rito_jaguar.jpg"
  };

  const TAROT_SPREADS = {
    dia: { name: "Carta del Día (1)", positions: ["Guía del Día"] },
    sombra: { name: "Sombra & Luz (3)", positions: ["Situación", "Obstáculo", "Guía"] },
    tiempo: { name: "Tríada del Tiempo (3)", positions: ["Pasado", "Presente", "Futuro"] },
    cruz: { name: "Cruz Celta Esencial (5)", positions: ["Centro", "Desafío", "Raíz", "Consejo", "Desenlace"] }
  };

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        p.meditationLogs = p.meditationLogs || [];
        p.honorPrinciples = p.honorPrinciples || JSON.parse(JSON.stringify(CONSTELACION_DATA.seedHonorPrinciples || []));
        p.honorChecks = p.honorChecks || {};
        p.dailyStoicReflections = p.dailyStoicReflections || [];
        p.stoaSubtab = p.stoaSubtab || "sabiduria";
        return p;
      }
    } catch (e) {}
    return {
      activeView: "cosmos",
      activeMentorId: "lama_rinchen",
      activeRiteId: "navajo",
      activeQuestionId: "q-sentido",
      activeBookId: null,
      stoicMode: "noche",
      stoaSubtab: "sabiduria",
      questions: JSON.parse(JSON.stringify(CONSTELACION_DATA.seedQuestions)),
      honorPrinciples: JSON.parse(JSON.stringify(CONSTELACION_DATA.seedHonorPrinciples || [])),
      honorChecks: {},
      dailyStoicReflections: [],
      mentorProgress: {},
      mentorNotes: {},
      riteLogs: [],
      meditationLogs: [],
      tarotReadings: [],
      cycleNotes: [],
      stoicEntries: [],
      bookStates: {}
    };
  }

  let state = loadState();
  let draftTarotCards = [];
  let uiOpen = {
    newQuestion: false,
    medSoundDock: false,
    stoicForm: false,
    cycleForm: false,
    newHonor: false
  };
  let stoicQuoteOffset = 0;

  function getTodayStoicPrompt() {
    const list = CONSTELACION_DATA.stoicPrompts || [];
    const idx = (new Date().getDate() + stoicQuoteOffset) % list.length;
    return list[idx] || list[0];
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function toast(msg) {
    const el = document.getElementById("constelacion-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function suitGlyph(suit) {
    if (suit === "Bastos") return "🜂";
    if (suit === "Copas") return "🜄";
    if (suit === "Espadas") return "🜁";
    if (suit === "Oros") return "🜃";
    return "✦";
  }

  function renderHero(img, eyebrow, title, subtitle, actionHtml = "") {
    return `
      <div class="section-hero">
        <img src="${img}" alt="${esc(title)}">
        <div class="section-hero-overlay">
          <div>
            <span class="eyebrow">${eyebrow}</span>
            <h2>${title}</h2>
            <p>${subtitle}</p>
          </div>
          ${actionHtml ? `<div style="display:flex; gap:8px; flex-wrap:wrap;">${actionHtml}</div>` : ""}
        </div>
      </div>
    `;
  }

  // ==================== CIELO ESTRELLADO ====================
  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const stars = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      stars.length = 0;
      const count = Math.min(90, Math.floor((w * h) / 15000));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.4,
          a: Math.random() * 0.65 + 0.2,
          da: (Math.random() - 0.5) * 0.007,
          gold: Math.random() < 0.25
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(216, 180, 103, 0.05)";
      ctx.lineWidth = 0.7;
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          if (dx * dx + dy * dy < 13000) {
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        }
      }
      stars.forEach(s => {
        s.a += s.da;
        if (s.a > 0.9 || s.a < 0.15) s.da *= -1;
        ctx.fillStyle = s.gold ? `rgba(240, 217, 160, ${s.a})` : `rgba(225, 232, 248, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function playBell() {
    if (window.meditationEngine && typeof window.meditationEngine.strikeBowl === "function") {
      window.meditationEngine.strikeBowl(432, 0.22);
      toast("🔔 Cuenco 432 Hz — Habita el silencio.");
    }
  }

  function getMoonPhaseInfo() {
    const knownNewMoon = new Date(2025, 0, 29, 12, 36, 0).getTime();
    const synodicMonth = 29.53058867 * 86400000;
    const age = ((((Date.now() - knownNewMoon) % synodicMonth) + synodicMonth) % synodicMonth) / 86400000;
    if (age < 1.85) return { icon: "🌑", name: "Luna Nueva", guide: "Sembrar intenciones, silencio y nuevas preguntas." };
    if (age < 7.38) return { icon: "🌒", name: "Creciente", guide: "Nutrir hábitos contemplativos y estudio." };
    if (age < 9.22) return { icon: "🌓", name: "Cuarto Creciente", guide: "Acción consciente y superar resistencias." };
    if (age < 14.77) return { icon: "🌔", name: "Gibosa Creciente", guide: "Refinar, ajustar y profundizar." };
    if (age < 16.61) return { icon: "🌕", name: "Luna Llena", guide: "Claridad máxima, culminación y gratitud." };
    if (age < 22.15) return { icon: "🌖", name: "Gibosa Menguante", guide: "Compartir sabiduría e integrar aprendizajes." };
    if (age < 23.99) return { icon: "🌗", name: "Cuarto Menguante", guide: "Soltar apegos, depurar y perdonar." };
    return { icon: "🌘", name: "Menguante Balsámica", guide: "Descanso profundo, sueños y cierre de ciclo." };
  }

  // ==================== 8 CONSTELACIONES DEL FIRMAMENTO (PARADIGMA STELLARIUM) ====================
  const SKY_CONSTELLATIONS = [
    {
      id: "ciclos",
      name: "CICLOS",
      sub: "Observatorio & Carta Natal",
      cx: 230, cy: 235,
      stars: [[155, 225], [205, 175], [275, 185], [305, 245], [240, 285], [175, 265]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]
    },
    {
      id: "cosmos",
      name: "EL COSMOS",
      sub: "Preguntas de la Existencia",
      cx: 720, cy: 190,
      stars: [[605, 210], [665, 155], [720, 125], [775, 155], [835, 210], [720, 205]],
      edges: [[0,1],[1,2],[2,3],[3,4],[1,5],[3,5],[2,5]]
    },
    {
      id: "mentores",
      name: "MAESTROS",
      sub: "Sabiduría Viva & Estudio",
      cx: 1185, cy: 235,
      stars: [[1090, 205], [1145, 180], [1205, 195], [1265, 235], [1230, 285], [1160, 265]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]]
    },
    {
      id: "meditacion",
      name: "SILENCIO",
      sub: "Meditación & Cuencos 432 Hz",
      cx: 720, cy: 455,
      stars: [[650, 455], [720, 390], [790, 455], [720, 520], [720, 455]],
      edges: [[0,1],[1,2],[2,3],[3,0],[1,4],[3,4]]
    },
    {
      id: "terapia",
      name: "LA STOA",
      sub: "Terapia Estoica & Examen",
      cx: 1185, cy: 485,
      stars: [[1135, 425], [1235, 425], [1150, 520], [1220, 520], [1185, 470]],
      edges: [[0,1],[0,2],[1,3],[2,3],[0,4],[1,4]]
    },
    {
      id: "ritos",
      name: "FUEGO",
      sub: "Ritos Sagrados Ancestrales",
      cx: 245, cy: 605,
      stars: [[245, 525], [195, 600], [245, 665], [295, 600], [245, 585]],
      edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[4,2]]
    },
    {
      id: "tarot",
      name: "EL ORÁCULO",
      sub: "Línea de Tiempo de Tarot",
      cx: 720, cy: 715,
      stars: [[635, 700], [685, 660], [755, 660], [805, 700], [720, 750]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,0],[1,4],[2,4]]
    },
    {
      id: "biblioteca",
      name: "SCRIPTORIUM",
      sub: "Biblioteca del Templo",
      cx: 1185, cy: 715,
      stars: [[1115, 680], [1185, 705], [1255, 680], [1115, 745], [1185, 765], [1255, 745]],
      edges: [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5]]
    }
  ];

  function renderSkyConstellations() {
    const svg = document.getElementById("sky-constellations-svg");
    if (!svg) return;
    svg.innerHTML = SKY_CONSTELLATIONS.map(c => {
      const lines = c.edges.map(([a, b]) =>
        `<line class="c-line" x1="${c.stars[a][0]}" y1="${c.stars[a][1]}" x2="${c.stars[b][0]}" y2="${c.stars[b][1]}"/>`
      ).join("");
      const stars = c.stars.map(([x, y], i) =>
        `<circle class="c-star" cx="${x}" cy="${y}" r="${i === 0 ? 4.5 : 3.4}"/>`
      ).join("");
      return `
        <g class="constellation-group" onclick="constelacionApp.openConstellation('${c.id}')">
          <circle cx="${c.cx}" cy="${c.cy}" r="92" fill="transparent"/>
          ${lines}
          ${stars}
          <text class="c-label" x="${c.cx}" y="${c.cy + 78}" text-anchor="middle">${c.name}</text>
          <text class="c-sub" x="${c.cx}" y="${c.cy + 96}" text-anchor="middle">${c.sub}</text>
        </g>
      `;
    }).join("");
  }

  function openConstellation(viewId) {
    const c = SKY_CONSTELLATIONS.find(x => x.id === viewId);
    const cam = document.getElementById("sky-camera");
    const overlay = document.getElementById("sanctuary-overlay");
    if (cam && c) {
      const dx = (720 - c.cx) * 0.45;
      const dy = (430 - c.cy) * 0.45;
      cam.style.transform = `scale(1.65) translate(${dx}px, ${dy}px)`;
      cam.classList.add("zoomed");
    }
    state.activeView = viewId;
    saveState();
    render();
    if (overlay) {
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      overlay.scrollTop = 0;
    }
  }

  function returnToSky() {
    const cam = document.getElementById("sky-camera");
    const overlay = document.getElementById("sanctuary-overlay");
    if (overlay) {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
    }
    if (cam) {
      cam.style.transform = "scale(1) translate(0px, 0px)";
      cam.classList.remove("zoomed");
    }
  }

  function setView(view) {
    openConstellation(view);
  }

  // ==================== 1. PREGUNTAS DEL COSMOS (MAPA ESTELAR) ====================
  function buildConstellationSVG() {
    const qs = state.questions;
    if (!qs.length) return `<div style="padding:80px; text-align:center; color:var(--text-muted);">Tu cielo está listo para recibir tu primera pregunta.</div>`;

    // Posiciones deterministas elegantes en un lienzo 800x290
    const pts = qs.map((q, i) => {
      const x = 110 + ((i * 195 + (i % 2) * 45) % 580);
      const y = 70 + ((i * 83 + (i % 3) * 42) % 165);
      return { q, x, y, r: Math.min(13, 6 + (q.echoes ? q.echoes.length : 0) * 1.8) };
    });

    let lines = "";
    for (let i = 0; i < pts.length - 1; i++) {
      lines += `<line x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}" stroke="rgba(216,180,103,0.28)" stroke-width="1" stroke-dasharray="3 4"/>`;
    }

    const nodes = pts.map(p => {
      const isSel = p.q.id === state.activeQuestionId;
      const shortLabel = p.q.question.length > 34 ? p.q.question.slice(0, 34) + "…" : p.q.question;
      return `
        <g class="star-node" onclick="constelacionApp.selectQuestion('${p.q.id}')">
          ${isSel ? `<circle cx="${p.x}" cy="${p.y}" r="${p.r + 9}" fill="rgba(216,180,103,0.16)" stroke="rgba(240,217,160,0.6)" stroke-width="1"/>` : ""}
          <circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${isSel ? '#FFF4D2' : '#D8B467'}"/>
          <text x="${p.x}" y="${p.y + p.r + 16}" fill="${isSel ? '#F0D9A0' : '#9AA5BC'}" font-size="11" font-family="Cormorant Garamond, serif" text-anchor="middle">${esc(shortLabel)}</text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 800 290" style="width:100%; height:100%; display:block;">
        ${lines}${nodes}
      </svg>
    `;
  }

  function renderCosmos() {
    const activeQ = state.questions.find(q => q.id === state.activeQuestionId) || state.questions[0];
    return `
      ${renderHero(
        "assets/banner_hypomnemata.jpg",
        "✨ Archivo de Indagación",
        "Preguntas del Cosmos",
        "Toca una estrella para abrir su manuscrito. Cuantos más hallazgos reúne una pregunta, más luminosa se vuelve.",
        `<button class="btn-gold" onclick="constelacionApp.toggleUI('newQuestion')">${uiOpen.newQuestion ? '✕ Cerrar' : '✦ Sembrar Nueva Estrella'}</button>`
      )}

      ${uiOpen.newQuestion ? `
        <div class="obs-card">
          <span class="eyebrow">✦ Nueva Pregunta en el Cielo</span>
          <div class="grid-2" style="gap:10px; margin-bottom:10px;">
            <input id="new-q-text" class="obs-input" placeholder="Escribe tu pregunta (ej. ¿Qué permanece cuando todo cambia?)">
            <input id="new-q-theme" class="obs-input" placeholder="Constelación (ej. Existencia, Tiempo, Amor)">
          </div>
          <button class="btn-gold" onclick="constelacionApp.addQuestion()">Sembrar en la Constelación</button>
        </div>
      ` : ""}

      <div class="constellation-map">
        ${buildConstellationSVG()}
      </div>

      ${activeQ ? `
        <div class="obs-card">
          <div class="codex-sheet" style="margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
              <div>
                <div style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; color:#8B2635; font-weight:700;">${esc(activeQ.theme || "Cosmos")} · ${esc(activeQ.createdAt)}</div>
                <h3 style="font-size:1.45rem; margin:6px 0 14px;">${esc(activeQ.question)}</h3>
              </div>
              <button onclick="constelacionApp.deleteQuestion('${activeQ.id}')" style="background:none;border:none;color:#7E7262;cursor:pointer;" title="Archivar">✕</button>
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
              ${(activeQ.echoes || []).map(e => `
                <div style="border-left:2.5px solid #8B2635; padding-left:14px;">
                  <div style="font-size:0.74rem; color:#7E7262;"><strong>${esc(e.source)}</strong> · ${esc(e.date)}</div>
                  <div class="codex-prose">${esc(e.text)}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <select id="echo-src-${activeQ.id}" class="obs-select" style="width:auto; min-width:135px;">
              <option value="Intuición">✨ Intuición</option>
              <option value="Mentor">☸️ Mentor</option>
              <option value="Libro">📚 Libro</option>
              <option value="Tarot">🃏 Tarot</option>
              <option value="Meditación">🧘 Meditación</option>
              <option value="Rito">🕯️ Rito</option>
            </select>
            <input id="echo-txt-${activeQ.id}" class="obs-input" style="flex:1; min-width:200px;" placeholder="Añadir un nuevo eco o hallazgo a esta estrella...">
            <button class="btn-gold" onclick="constelacionApp.addEcho('${activeQ.id}')">+ Añadir Eco</button>
          </div>
        </div>
      ` : ""}
    `;
  }

  // ==================== 2. MEDITACIÓN (ALTAR VISUAL LIMPIO) ====================
  function renderMeditacion() {
    const me = window.meditationEngine;
    const cfg = me.getConfig();
    const amb = me.getAmbientLevels();
    const pattern = me.PATTERNS.find(p => p.id === cfg.patternId) || me.PATTERNS[0];
    const timeText = formatMMSS(Math.max(0, cfg.secondsLeft));

    return `
      ${cfg.immersive ? `
        <div class="immersive-overlay">
          <span class="eyebrow">🌌 ${esc(pattern.name)} · ${esc(pattern.mentor)}</span>
          <div id="immersive-orb" class="meditation-orb ${cfg.running ? 'expand' : ''}" style="width:260px; height:260px;">
            <div id="immersive-time" class="meditation-time" style="font-size:2.9rem;">${timeText}</div>
            <div id="immersive-phase" class="meditation-phase">${cfg.running ? 'PRESENCIA' : 'EN SILENCIO'}</div>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            ${!cfg.running ? `<button class="btn-gold" onclick="meditationEngine.start()">▶ Iniciar</button>` : `<button class="btn-ghost" onclick="meditationEngine.stop()">⏹ Finalizar</button>`}
            <button class="btn-ghost" onclick="meditationEngine.strikeBowl(432, 0.22)">🔔 Cuenco 432 Hz</button>
            <button class="btn-ghost" onclick="meditationEngine.toggleImmersive()">✕ Salir</button>
          </div>
        </div>
      ` : ""}

      <!-- ALTAR VISUAL CON FONDO DE TEMPLO -->
      <div class="obs-card" style="position:relative; overflow:hidden; padding:0;">
        <img src="assets/banner_meditacion.jpg" alt="Santuario de Meditación" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0.24; pointer-events:none;">
        <div style="position:relative; z-index:1; padding:28px 24px; text-align:center;">
          <div style="display:flex; justify-content:center; gap:6px; flex-wrap:wrap; margin-bottom:16px;">
            ${me.PATTERNS.map(p => `
              <button class="btn-ghost" style="padding:6px 12px; font-size:0.78rem; ${p.id === pattern.id ? 'border-color:var(--gold); color:var(--gold-soft); background:rgba(216,180,103,0.14);' : ''}" onclick="meditationEngine.selectPattern('${p.id}')">
                ${esc(p.name)}
              </button>
            `).join("")}
          </div>

          <div class="meditation-stage" style="padding:6px 0 12px;">
            <div id="meditation-orb" class="meditation-orb ${cfg.running ? 'expand' : ''}">
              <div id="meditation-time" class="meditation-time">${timeText}</div>
              <div id="meditation-phase" class="meditation-phase">${cfg.running ? 'PRESENCIA' : esc(pattern.mentor)}</div>
            </div>

            <div style="display:flex; gap:6px; justify-content:center; margin-bottom:16px; flex-wrap:wrap;">
              ${[5, 10, 15, 20, 30].map(m => `<button class="btn-ghost" style="padding:4px 10px; font-size:0.74rem; ${cfg.minutes === m ? 'border-color:var(--gold);color:var(--gold-soft);' : ''}" onclick="meditationEngine.setMinutes(${m})">${m} min</button>`).join("")}
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
              ${!cfg.running
                ? `<button id="med-start-btn" class="btn-gold" onclick="meditationEngine.start()">▶ Iniciar Silencio (${cfg.minutes} min)</button>`
                : `<button class="btn-ghost" onclick="meditationEngine.stop()">⏹ Finalizar</button>`}
              <button class="btn-ghost" onclick="meditationEngine.toggleImmersive()">🌌 Pantalla Completa</button>
              <button class="btn-ghost" onclick="constelacionApp.toggleUI('medSoundDock')">🎧 ${uiOpen.medSoundDock ? 'Ocultar Sonidos' : 'Cuencos & Paisaje Sonoro'}</button>
            </div>
          </div>
        </div>
      </div>

      ${uiOpen.medSoundDock ? `
        <div class="grid-2" style="margin-bottom:20px;">
          <div class="obs-card" style="margin-bottom:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <h4 style="margin:0;">🎧 Mezclador Ambiental</h4>
              <button class="btn-ghost" style="padding:4px 10px; font-size:0.74rem;" onclick="meditationEngine.stopAllAmbient(); constelacionApp.setView('meditacion');">Silenciar</button>
            </div>
            <div class="mixer-row"><span style="font-size:0.84rem; min-width:125px;">🌧️ Lluvia Nocturna</span><input type="range" min="0" max="100" value="${amb.rain}" class="mixer-slider" oninput="meditationEngine.setAmbientLevel('rain', this.value)"></div>
            <div class="mixer-row"><span style="font-size:0.84rem; min-width:125px;">🌬️ Viento / Marrón</span><input type="range" min="0" max="100" value="${amb.wind}" class="mixer-slider" oninput="meditationEngine.setAmbientLevel('wind', this.value)"></div>
            <div class="mixer-row"><span style="font-size:0.84rem; min-width:125px;">🕉️ Drone 108 Hz</span><input type="range" min="0" max="100" value="${amb.drone}" class="mixer-slider" oninput="meditationEngine.setAmbientLevel('drone', this.value)"></div>
            <div class="mixer-row">
              <span style="font-size:0.84rem; min-width:125px;">🎵 Handpan (D Kurd)</span>
              <button class="btn-ghost" style="padding:4px 12px; font-size:0.76rem; ${me.isHandpanPlaying() ? 'border-color:var(--gold);color:var(--gold-soft);' : ''}" onclick="meditationEngine.toggleHandpan(); constelacionApp.setView('meditacion');">${me.isHandpanPlaying() ? '⏸ Pausar Handpan' : '▶ Activar Handpan'}</button>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-top:10px; font-size:0.8rem; color:var(--text-muted);">
              <span>🔔 Campana de intervalo</span>
              <select class="obs-select" style="width:auto; padding:4px 8px; font-size:0.78rem;" onchange="meditationEngine.setIntervalMins(this.value)">
                <option value="0" ${cfg.intervalMins === 0 ? 'selected' : ''}>Sin intervalo</option>
                <option value="3" ${cfg.intervalMins === 3 ? 'selected' : ''}>Cada 3 min</option>
                <option value="5" ${cfg.intervalMins === 5 ? 'selected' : ''}>Cada 5 min</option>
                <option value="10" ${cfg.intervalMins === 10 ? 'selected' : ''}>Cada 10 min</option>
              </select>
            </div>
          </div>

          <div class="obs-card" style="margin-bottom:0;">
            <h4 style="margin:0 0 12px;">🥣 Cuencos Tibetanos</h4>
            <div class="bowls-grid">
              ${me.BOWLS.map(b => `
                <button class="bowl-btn" onclick="meditationEngine.strikeBowl(${b.freq}, 0.24)">
                  <div style="font-size:1.25rem; margin-bottom:4px;">🥣</div>
                  <div style="font-family:var(--font-title); font-size:0.84rem;">${esc(b.name)}</div>
                  <div style="font-size:0.68rem; color:var(--text-muted);">${esc(b.desc)}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      ` : ""}

      <div class="obs-card">
        <div style="font-family:var(--font-prose); font-style:italic; font-size:1rem; color:var(--text-muted); margin-bottom:10px; border-left:2px solid var(--gold); padding-left:10px;">
          "${esc(getTodayStoicPrompt().quote)}" — ${esc(getTodayStoicPrompt().author)}
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <input id="med-note-input" class="obs-input" style="flex:1; min-width:220px;" placeholder="Nota breve post-meditación (opcional)...">
          <button class="btn-gold" onclick="constelacionApp.saveMeditationLog()">Guardar Sesión</button>
        </div>
        ${state.meditationLogs.length ? `
          <div style="margin-top:14px; display:flex; flex-direction:column; gap:8px;">
            ${state.meditationLogs.slice(0, 6).map(l => `
              <div style="padding:8px 12px; background:rgba(255,255,255,0.03); border-radius:8px; font-size:0.84rem;">
                <strong style="color:var(--gold-soft);">${esc(l.technique)}</strong> <span style="color:var(--text-dim);">· ${l.mins} min · ${esc(l.date)}</span>
                ${l.note ? `<div class="obs-prose" style="font-size:1rem;">${esc(l.note)}</div>` : ""}
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== 3. MENTORES ====================
  function renderMentores() {
    const m = CONSTELACION_DATA.mentors.find(x => x.id === state.activeMentorId) || CONSTELACION_DATA.mentors[0];
    const note = state.mentorNotes[m.id] || "";
    return `
      ${renderHero(
        "assets/banner_construccion_monk.jpg",
        "☸️ Senda de Estudio",
        "Mentores de Sabiduría",
        "Maestros vivos con canales activos y el emperador estoico. Estudia a tu ritmo y lleva tu cuaderno."
      )}

      <div class="grid-3" style="margin-bottom:20px;">
        ${CONSTELACION_DATA.mentors.map(item => `
          <div class="obs-card" onclick="constelacionApp.selectMentor('${item.id}')" style="cursor:pointer; margin-bottom:0; padding:16px; border-color:${item.id === m.id ? 'var(--gold)' : 'var(--glass-border)'};">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="font-size:1.45rem;">${item.icon}</span>
              <div>
                <h4 style="margin:0; font-size:0.95rem;">${esc(item.name)}</h4>
                <span style="font-size:0.73rem; color:var(--text-muted);">${esc(item.status)}</span>
              </div>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="obs-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:14px; margin-bottom:18px;">
          <div style="flex:1; min-width:260px;">
            <span class="eyebrow">${esc(m.tradition)}</span>
            <h2 style="margin:0 0 6px;">${m.icon} ${esc(m.name)}</h2>
            <p class="obs-prose" style="font-style:italic; margin:0; color:var(--text-muted);">"${esc(m.quote)}"</p>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${m.channelUrl ? `<a href="${m.channelUrl}" target="_blank" rel="noopener" class="btn-gold" style="text-decoration:none; text-align:center;">🔴 ${esc(m.channelName)} ↗</a>` : ""}
            ${m.webUrl ? `<a href="${m.webUrl}" target="_blank" rel="noopener" class="btn-ghost" style="text-decoration:none; text-align:center;">🌐 Web & Cursos ↗</a>` : ""}
          </div>
        </div>

        <div class="codex-sheet" style="margin-bottom:18px;">
          <h3 style="margin-bottom:14px;">📖 Códice de Enseñanzas</h3>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${m.lessons.map(l => {
              const st = state.mentorProgress[l.id] || "pendiente";
              return `
                <div style="border-bottom:1px solid var(--codex-border); padding-bottom:12px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <strong style="font-family:var(--font-title); font-size:1rem;">${esc(l.title)}</strong>
                    <select style="background:#FFFDF8; border:1px solid #CBBBA0; border-radius:6px; padding:4px 8px; font-size:0.78rem; color:#221D17;" onchange="constelacionApp.setLessonStatus('${l.id}', this.value)">
                      <option value="pendiente" ${st === 'pendiente' ? 'selected' : ''}>📄 Por estudiar</option>
                      <option value="practica" ${st === 'practica' ? 'selected' : ''}>🧘 En práctica</option>
                      <option value="integrado" ${st === 'integrado' ? 'selected' : ''}>✅ Integrado</option>
                    </select>
                  </div>
                  <p class="codex-prose" style="margin:6px 0;">${esc(l.summary)}</p>
                  <div style="font-size:0.84rem; color:#2D5A47;"><strong>Práctica:</strong> ${esc(l.practice)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <textarea id="mentor-note-box" class="obs-textarea" placeholder="Cuaderno personal de estudio con este mentor...">${esc(note)}</textarea>
        <div style="margin-top:10px; display:flex; gap:10px;">
          <button class="btn-gold" onclick="constelacionApp.saveMentorNote('${m.id}')">Guardar Apuntes</button>
          <button class="btn-ghost" onclick="constelacionApp.setView('meditacion')">🧘 Ir a Meditar</button>
        </div>
      </div>
    `;
  }

  // ==================== 4. RITOS SAGRADOS (GALERÍA FOTOGRÁFICA) ====================
  function renderRitos() {
    const r = CONSTELACION_DATA.rites.find(x => x.id === state.activeRiteId) || CONSTELACION_DATA.rites[0];
    return `
      <div class="grid-2" style="grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); margin-bottom:22px;">
        ${CONSTELACION_DATA.rites.map(item => `
          <div class="visual-tile ${item.id === r.id ? 'active' : ''}" style="height:98px;" onclick="constelacionApp.selectRite('${item.id}')">
            <img src="${RITE_IMAGES[item.id] || 'assets/banner_astral.jpg'}" alt="${esc(item.title)}">
            <div class="visual-tile-cap" style="padding:10px 14px;">
              <span>${item.icon} ${esc(item.origin.split('·')[0].trim())}</span>
              <h4 style="font-size:0.9rem;">${esc(item.title)}</h4>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="obs-card">
        <div class="codex-sheet" style="margin-bottom:18px;">
          <div style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; color:#8B2635; font-weight:700;">${esc(r.origin)}</div>
          <h3 style="font-size:1.45rem; margin:6px 0;">${r.icon} ${esc(r.title)}</h3>
          <p class="codex-prose" style="margin:0 0 16px;">${esc(r.essence)}</p>
          <div class="grid-2">
            <div>
              <h4 style="margin:0 0 6px;">Elementos del Altar</h4>
              <ul style="margin:0; padding-left:18px; color:var(--codex-muted); font-size:0.9rem;">
                ${r.elements.map(e => `<li>${esc(e)}</li>`).join("")}
              </ul>
            </div>
            <div>
              <h4 style="margin:0 0 6px;">Pasos Ceremoniales</h4>
              <ol style="margin:0; padding-left:18px; color:var(--codex-ink); font-size:0.9rem;">
                ${r.steps.map(s => `<li style="margin-bottom:4px;">${esc(s)}</li>`).join("")}
              </ol>
            </div>
          </div>
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <input id="rite-intention" class="obs-input" style="flex:1; min-width:220px;" placeholder="Intención o agradecimiento de esta ceremonia...">
          <button class="btn-gold" onclick="constelacionApp.logRite('${r.id}')">🕯️ Consagrar Rito</button>
        </div>
      </div>

      ${state.riteLogs.length ? `
        <div class="obs-card">
          <h4>📜 Bitácora de Ritos (${state.riteLogs.length})</h4>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${state.riteLogs.slice(0, 6).map(log => `
              <div style="padding:10px 14px; background:rgba(255,255,255,0.03); border-radius:8px; font-size:0.85rem;">
                <strong style="color:var(--gold-soft);">${esc(log.title)}</strong> <span style="color:var(--text-dim);">· ${esc(log.date)}</span>
                <div class="obs-prose" style="font-size:1.02rem;">${esc(log.intention)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;
  }

  // ==================== 5. TAROT (MESA CON FLIP 3D) ====================
  function renderFlipCard(c, idx, interactive) {
    return `
      <div class="tarot-flip-card ${c.flipped ? 'flipped' : ''}" onclick="${interactive ? `constelacionApp.flipDraftCard(${idx})` : ''}" title="${c.flipped ? esc(c.keyword) : 'Toca para voltear la carta'}">
        <div class="tarot-flip-inner">
          <div class="tarot-face tarot-back">
            <div style="font-size:1.5rem; color:var(--gold);">✦</div>
            <div style="font-family:var(--font-title); font-size:0.68rem; letter-spacing:0.12em; color:var(--gold-soft);">${esc(c.position || ("CARTA " + (idx + 1)))}</div>
            <div style="font-size:0.65rem; color:var(--text-muted);">Toca para revelar</div>
          </div>
          <div class="tarot-face tarot-front ${c.reversed ? 'reversed' : ''}">
            <div class="tarot-pos-label">${esc(c.position || ("Carta " + (idx + 1)))}</div>
            <div class="tarot-card-glyph">${suitGlyph(c.suit)}</div>
            <div>
              <div class="tarot-card-name">${esc(c.name)}</div>
              <div class="tarot-card-suit">${c.reversed ? 'Invertida' : esc(c.suit)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTarot() {
    const moon = getMoonPhaseInfo();
    return `
      ${renderHero(
        "assets/banner_astral.jpg",
        `🃏 78 Arcanos · ${moon.icon} ${moon.name}`,
        "Mesa de Tarot & Línea de Tiempo",
        "Elige una tirada y toca cada carta boca abajo para voltearla en 3D.",
        `
          <button class="btn-gold" onclick="constelacionApp.drawSpread('dia')">✨ 1 Carta</button>
          <button class="btn-gold" onclick="constelacionApp.drawSpread('sombra')">✨ Sombra & Luz (3)</button>
          <button class="btn-gold" onclick="constelacionApp.drawSpread('cruz')">✨ Cruz Celta (5)</button>
        `
      )}

      ${draftTarotCards.length ? `
        <div class="obs-card">
          <div class="tarot-spread-grid">
            ${draftTarotCards.map((c, idx) => renderFlipCard(c, idx, true)).join("")}
          </div>
          <div class="grid-2" style="gap:10px; margin-top:14px;">
            <input id="tarot-q" class="obs-input" placeholder="Pregunta o intención de la tirada...">
            <input id="tarot-mood" class="obs-input" placeholder="Estado emocional (ej. Sereno, Curioso)">
          </div>
          <textarea id="tarot-guide" class="obs-textarea" style="margin-top:10px;" placeholder="Interpretación y guía que te deja esta lectura..."></textarea>
          <div style="margin-top:10px; display:flex; gap:8px;">
            <button class="btn-gold" onclick="constelacionApp.saveTarotReading()">Guardar en Línea de Tiempo</button>
            <button class="btn-ghost" onclick="constelacionApp.clearDraftTarot()">Limpiar Mesa</button>
          </div>
        </div>
      ` : ""}

      <div class="timeline-list">
        ${state.tarotReadings.length ? state.tarotReadings.map(r => `
          <div class="timeline-item">
            <div class="obs-card" style="margin-bottom:0;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <span class="chip">${esc(r.date)}</span>
                  ${r.moon ? `<span class="chip">${esc(r.moon)}</span>` : ""}
                  ${r.mood ? `<span class="chip">💭 ${esc(r.mood)}</span>` : ""}
                </div>
                <button class="btn-ghost" style="padding:4px 9px;" onclick="constelacionApp.deleteTarot('${r.id}')">✕</button>
              </div>
              <h3 style="margin:10px 0; color:#FFF;">${esc(r.question)}</h3>
              <div class="tarot-spread-grid" style="justify-content:flex-start;">
                ${(r.cards || []).map((c, idx) => renderFlipCard({ ...c, flipped: true }, idx, false)).join("")}
              </div>
              <p class="obs-prose" style="margin:0;">${esc(r.guide)}</p>
            </div>
          </div>
        `).join("") : `<div class="obs-card" style="text-align:center; color:var(--text-muted);">Elige una tirada arriba para desplegar las cartas sobre la mesa.</div>`}
      </div>
    `;
  }

  // ==================== 6. CICLOS + RUEDA NATAL SVG ====================
  function buildNatalWheelSVG() {
    const cx = 165, cy = 165, rOuter = 148, rMid = 120, rInner = 82;
    const signs = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
    let lines = "", labels = "", planets = "", aspects = "";

    for (let i = 0; i < 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      lines += `<line x1="${cx + rInner * Math.cos(a)}" y1="${cy + rInner * Math.sin(a)}" x2="${cx + rOuter * Math.cos(a)}" y2="${cy + rOuter * Math.sin(a)}" stroke="rgba(216,180,103,0.22)" stroke-width="1"/>`;
      const am = ((i * 30 + 15) - 90) * Math.PI / 180;
      labels += `<text x="${cx + ((rOuter + rMid) / 2) * Math.cos(am)}" y="${cy + ((rOuter + rMid) / 2) * Math.sin(am)}" fill="#D8B467" font-size="12" text-anchor="middle" dominant-baseline="central">${signs[i]}</text>`;
    }

    const pList = CONSTELACION_DATA.natalPlanets;
    for (let i = 0; i < pList.length; i++) {
      for (let j = i + 1; j < pList.length; j++) {
        let diff = Math.abs(pList[i].deg - pList[j].deg) % 360;
        if (diff > 180) diff = 360 - diff;
        let stroke = null;
        if (diff <= 10) stroke = "rgba(245, 208, 107, 0.55)";
        else if (Math.abs(diff - 60) <= 7) stroke = "rgba(136, 212, 200, 0.4)";
        else if (Math.abs(diff - 90) <= 8) stroke = "rgba(232, 106, 90, 0.45)";
        else if (Math.abs(diff - 120) <= 8) stroke = "rgba(122, 164, 232, 0.45)";
        if (stroke) {
          const a1 = (pList[i].deg - 90) * Math.PI / 180;
          const a2 = (pList[j].deg - 90) * Math.PI / 180;
          aspects += `<line x1="${cx + rInner * Math.cos(a1)}" y1="${cy + rInner * Math.sin(a1)}" x2="${cx + rInner * Math.cos(a2)}" y2="${cy + rInner * Math.sin(a2)}" stroke="${stroke}" stroke-width="1.1"/>`;
        }
      }
    }

    pList.forEach((p, idx) => {
      const a = (p.deg - 90) * Math.PI / 180;
      const pr = rMid - 18 - (idx % 2) * 14;
      planets += `<g><title>${p.name} natal en ${p.sign}</title><circle cx="${cx + pr * Math.cos(a)}" cy="${cy + pr * Math.sin(a)}" r="10" fill="rgba(9,14,29,0.92)" stroke="${p.color}" stroke-width="1.2"/><text x="${cx + pr * Math.cos(a)}" y="${cy + pr * Math.sin(a)}" fill="${p.color}" font-size="11" text-anchor="middle" dominant-baseline="central">${p.symbol}</text></g>`;
    });

    const now = new Date();
    const equinox = new Date(now.getFullYear(), 2, 20);
    const sunDeg = (((now - equinox) / 86400000) * (360 / 365.25) + 360) % 360;
    const sa = (sunDeg - 90) * Math.PI / 180;
    const transitMarker = `<g><title>Tránsito Solar Hoy</title><circle cx="${cx + (rOuter + 8) * Math.cos(sa)}" cy="${cy + (rOuter + 8) * Math.sin(sa)}" r="5.5" fill="#F5D06B" stroke="#04060D" stroke-width="1"/></g>`;

    return `
      <svg viewBox="0 0 330 330" style="width:100%; max-width:300px; display:block; margin:0 auto;">
        <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="rgba(4,6,13,0.55)" stroke="rgba(216,180,103,0.5)" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="${rMid}" fill="none" stroke="rgba(216,180,103,0.3)" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="rgba(216,180,103,0.2)" stroke-width="1" stroke-dasharray="3 3"/>
        ${aspects}${lines}${labels}${planets}${transitMarker}
        <text x="${cx}" y="${cy - 6}" fill="#F0D9A0" font-family="Cinzel, serif" font-size="10" text-anchor="middle" letter-spacing="2">ARIES</text>
        <text x="${cx}" y="${cy + 10}" fill="#9AA5BC" font-size="8.5" text-anchor="middle">23 MAR 1996</text>
      </svg>
    `;
  }

  function renderCiclos() {
    const moon = getMoonPhaseInfo();
    return `
      ${renderHero(
        "assets/banner_astral.jpg",
        `🌌 ${moon.icon} ${moon.name}`,
        "Observación & Ciclos",
        moon.guide,
        `<button class="btn-gold" onclick="constelacionApp.toggleUI('cycleForm')">${uiOpen.cycleForm ? '✕ Cerrar' : '✦ Registrar Sincronicidad'}</button>`
      )}

      ${uiOpen.cycleForm ? `
        <div class="obs-card">
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <input id="cycle-note-input" class="obs-input" style="flex:1; min-width:220px;" placeholder="¿Qué sueño, tránsito o sincronicidad observas hoy?">
            <button class="btn-gold" onclick="constelacionApp.addCycleNote('${moon.icon} ${moon.name}')">Guardar</button>
          </div>
        </div>
      ` : ""}

      <div class="grid-2">
        <div class="obs-card" style="text-align:center;">
          <span class="eyebrow">Rueda Natal · Aspectos & Tránsito Solar</span>
          ${buildNatalWheelSVG()}
        </div>
        <div class="obs-card">
          <span class="eyebrow">Ejes Cosmográficos</span>
          <div style="display:flex; flex-direction:column; gap:10px; margin-top:8px;">
            ${CONSTELACION_DATA.natalHighlights.map(h => `
              <div style="background:rgba(255,255,255,0.03); border-left:2px solid var(--gold); padding:9px 12px; border-radius:6px;">
                <strong style="font-size:0.86rem; color:var(--gold-soft);">${esc(h.label)}</strong>
                <div style="font-size:0.82rem; color:var(--text-muted); margin-top:2px;">${esc(h.detail)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      ${state.cycleNotes.length ? `
        <div class="obs-card">
          <h4>📝 Bitácora de Sincronicidades</h4>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${state.cycleNotes.slice(0, 6).map(n => `
              <div style="padding:10px 14px; background:rgba(255,255,255,0.03); border-radius:8px;">
                <span style="font-size:0.74rem; color:var(--gold);">${esc(n.date)} · ${esc(n.moon)}</span>
                <div class="obs-prose" style="font-size:1.05rem;">${esc(n.text)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;
  }

  // ==================== 7. LA STOA: SABIDURÍA ESTOICA, CÓDIGO DE HONOR & EXAMEN ====================
  function renderTerapia() {
    const p = getTodayStoicPrompt();
    const sub = state.stoaSubtab || "sabiduria";
    const mode = state.stoicMode || "noche";
    const today = todayIso();
    const todayChecks = (state.honorChecks && state.honorChecks[today]) || {};
    const principles = state.honorPrinciples || [];
    const doneCount = principles.filter(pr => !!todayChecks[pr.id]).length;

    const subnav = `
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:20px;">
        <button class="btn-ghost" style="${sub === 'sabiduria' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.14);' : ''}" onclick="constelacionApp.setStoaSubtab('sabiduria')">🏛️ Sabiduría & Reflexión</button>
        <button class="btn-ghost" style="${sub === 'honor' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.14);' : ''}" onclick="constelacionApp.setStoaSubtab('honor')">👑 Código de Honor (${doneCount}/${principles.length})</button>
        <button class="btn-ghost" style="${sub === 'examen' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.14);' : ''}" onclick="constelacionApp.setStoaSubtab('examen')">✍️ Examen Socrático</button>
      </div>
    `;

    let bodyHtml = "";

    if (sub === "sabiduria") {
      bodyHtml = `
        <div class="obs-card">
          <div class="codex-sheet" style="margin-bottom:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; color:#8B2635; font-weight:700;">Oráculo Estoico del Día</span>
              <button onclick="constelacionApp.nextStoicQuote()" style="background:none; border:1px solid #CBBBA0; border-radius:6px; padding:3px 9px; font-size:0.74rem; color:#5A5043; cursor:pointer;">↻ Otra cita</button>
            </div>
            <p class="codex-prose" style="font-style:italic; font-size:1.25rem; margin:4px 0 6px;">"${esc(p.quote)}"</p>
            <div style="font-size:0.84rem; color:#5A5043;">— ${esc(p.author)}</div>
          </div>

          <span class="eyebrow">Reflexión Breve de Hoy</span>
          <h3 style="margin:0 0 12px; font-size:1.12rem; color:#FFF;">¿Qué está bajo mi control hoy y qué suelto?</h3>
          <div class="grid-2" style="gap:10px; margin-bottom:12px;">
            <textarea id="stoa-control-today" class="obs-textarea" style="min-height:76px;" placeholder="Bajo mi control hoy (mi actitud, mi palabra, mis actos)..."></textarea>
            <textarea id="stoa-release-today" class="obs-textarea" style="min-height:76px;" placeholder="Lo que suelto con serenidad (lo externo, resultados ajenos)..."></textarea>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn-gold" onclick="constelacionApp.saveDailyStoicReflection()">Guardar Reflexión</button>
            <button class="btn-ghost" onclick="constelacionApp.openConstellation('meditacion')">🧘 Llevar al Silencio</button>
          </div>
        </div>

        ${(state.dailyStoicReflections || []).length ? `
          <div class="timeline-list">
            ${state.dailyStoicReflections.slice(0, 8).map(r => `
              <div class="timeline-item">
                <div class="obs-card" style="margin-bottom:0;">
                  <span class="chip">${esc(r.date)}</span>
                  <div style="margin-top:8px; font-size:0.88rem; color:#EAE4D9;"><strong>Bajo mi control:</strong> ${esc(r.control)}</div>
                  <div style="margin-top:4px; font-size:0.88rem; color:var(--text-muted);"><strong>Suelto:</strong> ${esc(r.release)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      `;
    } else if (sub === "honor") {
      bodyHtml = `
        <div class="obs-card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
            <div>
              <span class="eyebrow">👑 Brújula de Carácter · ${today}</span>
              <h3 style="margin:0; color:#FFF;">Principios No Negociables</h3>
              <div style="font-size:0.82rem; color:var(--text-muted); margin-top:3px;">
                ${doneCount} de ${principles.length} principios honrados hoy
              </div>
            </div>
            <button class="btn-gold" onclick="constelacionApp.toggleUI('newHonor')">${uiOpen.newHonor ? '✕ Cerrar' : '+ Añadir Principio'}</button>
          </div>

          ${uiOpen.newHonor ? `
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
              <input id="new-honor-text" class="obs-input" style="flex:1; min-width:220px;" placeholder="Escribe un principio personal de integridad o templanza...">
              <button class="btn-gold" onclick="constelacionApp.addHonorPrinciple()">Añadir</button>
            </div>
          ` : ""}

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${principles.length ? principles.map(pr => {
              const checked = !!todayChecks[pr.id];
              return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 14px; border-radius:10px; background:${checked ? 'rgba(216,180,103,0.12)' : 'rgba(255,255,255,0.03)'}; border:1px solid ${checked ? 'var(--gold)' : 'rgba(255,255,255,0.08)'}; transition:all 0.2s;">
                  <div onclick="constelacionApp.toggleHonorCheck('${pr.id}')" style="display:flex; align-items:center; gap:12px; cursor:pointer; flex:1;">
                    <span style="width:22px; height:22px; border-radius:50%; border:1.5px solid ${checked ? 'var(--gold)' : 'var(--text-dim)'}; background:${checked ? 'var(--gold)' : 'transparent'}; color:#090D16; display:flex; align-items:center; justify-content:center; font-size:0.78rem; font-weight:700; flex-shrink:0;">
                      ${checked ? '✓' : ''}
                    </span>
                    <span class="obs-prose" style="font-size:1.08rem; color:${checked ? '#FFF4D2' : '#DDD6C8'};">${esc(pr.text)}</span>
                  </div>
                  <button class="btn-ghost" style="padding:4px 8px; font-size:0.74rem;" onclick="constelacionApp.deleteHonorPrinciple('${pr.id}')" title="Eliminar principio">✕</button>
                </div>
              `;
            }).join("") : `<div style="color:var(--text-muted); font-size:0.86rem;">Añade tu primer principio no negociable arriba.</div>`}
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="obs-card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            <div style="display:flex; gap:8px;">
              <button class="btn-ghost" style="${mode === 'manana' ? 'border-color:var(--gold);color:var(--gold-soft);' : ''}" onclick="constelacionApp.setStoicMode('manana')">🌅 Mañana (Praemeditatio)</button>
              <button class="btn-ghost" style="${mode === 'noche' ? 'border-color:var(--gold);color:var(--gold-soft);' : ''}" onclick="constelacionApp.setStoicMode('noche')">🌙 Noche (Examen)</button>
            </div>
            <button class="btn-ghost" onclick="constelacionApp.exportStoicMarkdown()">📄 Exportar .md</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <input id="stoic-event" class="obs-input" placeholder="${mode === 'manana' ? '1. ¿Qué obstáculo podría surgir hoy?' : '1. ¿Qué te inquietó hoy?'}">
            <input id="stoic-fact" class="obs-input" placeholder="${mode === 'manana' ? '2. ¿Cómo responderá tu mejor versión?' : '2. Hecho desnudo (sin dramatismo)'}">
            <input id="stoic-control" class="obs-input" placeholder="3. ¿Qué depende de ti y qué sueltas?">
            <input id="stoic-commit" class="obs-input" placeholder="4. Compromiso concreto de virtud">
            <div><button class="btn-gold" onclick="constelacionApp.saveStoicEntry()">Consagrar Examen</button></div>
          </div>
        </div>

        <div class="timeline-list">
          ${state.stoicEntries.length ? state.stoicEntries.map(s => `
            <div class="timeline-item">
              <div class="obs-card" style="margin-bottom:0;">
                <span class="chip">${esc(s.date)} ${s.mode === 'manana' ? '· 🌅 Mañana' : '· 🌙 Noche'}</span>
                <h4 style="margin:8px 0 6px; color:#FFF;">${esc(s.event)}</h4>
                <div style="font-size:0.86rem; color:var(--text-muted); margin-bottom:4px;"><strong>${s.mode === 'manana' ? 'Respuesta:' : 'Hecho:'}</strong> ${esc(s.fact)}</div>
                <div style="font-size:0.86rem; color:var(--text-muted); margin-bottom:4px;"><strong>Control:</strong> ${esc(s.control)}</div>
                <div style="font-size:0.86rem; color:var(--gold-soft);"><strong>Compromiso:</strong> ${esc(s.commitment)}</div>
              </div>
            </div>
          `).join("") : `<div class="obs-card" style="text-align:center; color:var(--text-muted);">Pregunta guía de hoy: <strong style="color:var(--gold-soft);">${esc(p.prompt)}</strong></div>`}
        </div>
      `;
    }

    return `
      ${renderHero(
        "assets/stoic_roman_bg.jpg",
        "🏛️ La Stoa · Carácter & Sabiduría",
        "Sabiduría Estoica & Código de Honor",
        "Integridad, palabra propia, dicotomía del control y examen sereno de cada día."
      )}
      ${subnav}
      ${bodyHtml}
    `;
  }

  // ==================== 8. BIBLIOTECA (ESTANTERÍA VISUAL) ====================
  function renderBiblioteca() {
    const activeBook = CONSTELACION_DATA.books.find(b => b.id === state.activeBookId);
    const activeBs = activeBook ? (state.bookStates[activeBook.id] || { status: "pendiente", notes: "" }) : null;

    return `
      ${renderHero(
        "assets/banner_lectura.jpg",
        "📚 Scriptorium Contemplativo",
        "Biblioteca del Templo",
        "Toca cualquier obra de la estantería para abrir su ficha de lectura y enviar citas a tus Preguntas del Cosmos."
      )}

      ${activeBook ? `
        <div class="obs-card">
          <div class="codex-sheet" style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
              <div>
                <div style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; color:#8B2635; font-weight:700;">${esc(activeBook.category)} · ${esc(activeBook.author)}</div>
                <h3 style="font-size:1.4rem; margin:4px 0 8px;">${esc(activeBook.title)}</h3>
                <p class="codex-prose" style="margin:0;">${esc(activeBook.desc)}</p>
              </div>
              <button onclick="constelacionApp.selectBook(null)" style="background:none;border:none;color:#7E7262;cursor:pointer;">✕</button>
            </div>
          </div>
          <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px;">
            <span style="font-size:0.8rem; color:var(--text-muted);">Estado:</span>
            <select class="obs-select" style="width:auto;" onchange="constelacionApp.setBookStatus('${activeBook.id}', this.value)">
              <option value="pendiente" ${activeBs.status === 'pendiente' ? 'selected' : ''}>Por leer</option>
              <option value="leyendo" ${activeBs.status === 'leyendo' ? 'selected' : ''}>📖 Leyendo</option>
              <option value="leido" ${activeBs.status === 'leido' ? 'selected' : ''}>✅ Leído</option>
            </select>
          </div>
          <textarea id="book-note-${activeBook.id}" class="obs-textarea" placeholder="Cita o reflexión personal de este libro...">${esc(activeBs.notes || "")}</textarea>
          <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
            <button class="btn-gold" onclick="constelacionApp.saveBookNote('${activeBook.id}')">Guardar Nota</button>
            <button class="btn-ghost" onclick="constelacionApp.sendBookNoteToCosmos('${activeBook.id}')">✨ Enviar al Cosmos</button>
          </div>
        </div>
      ` : ""}

      <div class="grid-3">
        ${CONSTELACION_DATA.books.map(b => {
          const bs = state.bookStates[b.id] || { status: "pendiente", notes: "" };
          return `
            <div class="book-cover-card" onclick="constelacionApp.selectBook('${b.id}')">
              <div>
                <span class="eyebrow">${esc(b.category)}</span>
                <h4 style="margin:2px 0 4px; font-family:var(--font-title); font-size:1rem; color:#FFF;">${esc(b.title)}</h4>
                <div style="font-size:0.78rem; color:var(--text-muted);">${esc(b.author)}</div>
              </div>
              <div style="margin-top:14px; font-size:0.74rem; color:var(--gold-soft);">
                ${bs.status === 'leido' ? '✅ Leído' : (bs.status === 'leyendo' ? '📖 Leyendo' : '📄 Por leer')}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function render() {
    const moon = getMoonPhaseInfo();
    const moonPill = document.getElementById("header-moon-pill");
    if (moonPill) moonPill.textContent = `${moon.icon} ${moon.name}`;

    const root = document.getElementById("constelacion-main");
    if (!root) return;
    if (state.activeView === "cosmos") root.innerHTML = renderCosmos();
    else if (state.activeView === "meditacion") root.innerHTML = renderMeditacion();
    else if (state.activeView === "mentores") root.innerHTML = renderMentores();
    else if (state.activeView === "ritos") root.innerHTML = renderRitos();
    else if (state.activeView === "tarot") root.innerHTML = renderTarot();
    else if (state.activeView === "ciclos") root.innerHTML = renderCiclos();
    else if (state.activeView === "terapia") root.innerHTML = renderTerapia();
    else if (state.activeView === "biblioteca") root.innerHTML = renderBiblioteca();
  }

  // ==================== PARADIGMA 2: TEMPLO INTERACTIVO (OBJETOS DEL SANTUARIO) ====================
  function renderTempleStage() {
    const el = document.getElementById("temple-stage");
    if (!el) return;
    el.innerHTML = `
      <svg viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" style="width:100%; height:100%; display:block;">
        <defs>
          <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(245,165,75,0.45)"/>
            <stop offset="100%" stop-color="rgba(245,165,75,0)"/>
          </radialGradient>
          <radialGradient id="altarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(216,180,103,0.28)"/>
            <stop offset="100%" stop-color="rgba(216,180,103,0)"/>
          </radialGradient>
        </defs>

        <!-- Arquitectura del templo nocturno (arco central hacia el cielo) -->
        <path d="M 0 0 H 1440 V 860 H 0 Z M 430 430 A 290 290 0 1 1 1010 430 V 580 H 430 Z" fill="rgba(7,10,20,0.82)" fill-rule="evenodd"/>
        <path d="M 430 580 V 430 A 290 290 0 1 1 1010 430 V 580" fill="none" stroke="rgba(216,180,103,0.35)" stroke-width="2"/>
        <!-- Suelo de piedra del observatorio -->
        <rect x="0" y="580" width="1440" height="280" fill="rgba(10,13,24,0.92)"/>
        <line x1="0" y1="580" x2="1440" y2="580" stroke="rgba(216,180,103,0.22)" stroke-width="1"/>

        <!-- 1. VENTANA AL CIELO -> PREGUNTAS DEL COSMOS -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('cosmos')">
          <circle cx="720" cy="270" r="120" fill="url(#altarGlow)"/>
          <circle cx="670" cy="245" r="3.5" fill="#F0D9A0"/>
          <circle cx="720" cy="215" r="5" fill="#FFF"/>
          <circle cx="775" cy="250" r="3.5" fill="#F0D9A0"/>
          <line x1="670" y1="245" x2="720" y2="215" stroke="rgba(240,217,160,0.55)" stroke-width="1.2"/>
          <line x1="720" y1="215" x2="775" y2="250" stroke="rgba(240,217,160,0.55)" stroke-width="1.2"/>
          <text class="t-label" x="720" y="320" text-anchor="middle">VENTANA DEL COSMOS</text>
          <text class="t-sub" x="720" y="340" text-anchor="middle">Preguntas de la Existencia</text>
        </g>

        <!-- 2. ASTROLABIO -> OBSERVACIÓN & CICLOS -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('ciclos')">
          <circle cx="230" cy="300" r="56" fill="none" stroke="#D8B467" stroke-width="1.5"/>
          <circle cx="230" cy="300" r="36" fill="none" stroke="rgba(216,180,103,0.5)" stroke-width="1" stroke-dasharray="4 4"/>
          <line x1="170" y1="300" x2="290" y2="300" stroke="rgba(216,180,103,0.5)" stroke-width="1"/>
          <line x1="230" y1="240" x2="230" y2="360" stroke="rgba(216,180,103,0.5)" stroke-width="1"/>
          <text class="t-label" x="230" y="388" text-anchor="middle">ASTROLABIO</text>
          <text class="t-sub" x="230" y="408" text-anchor="middle">Ciclos & Carta Natal</text>
        </g>

        <!-- 3. PERGAMINO DE MAESTROS -> MENTORES -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('mentores')">
          <rect x="1155" y="245" width="90" height="110" rx="8" fill="rgba(243,236,224,0.12)" stroke="#D8B467" stroke-width="1.5"/>
          <line x1="1175" y1="278" x2="1225" y2="278" stroke="#D8B467" stroke-width="1.2"/>
          <line x1="1175" y1="298" x2="1225" y2="298" stroke="rgba(216,180,103,0.6)" stroke-width="1.2"/>
          <line x1="1175" y1="318" x2="1210" y2="318" stroke="rgba(216,180,103,0.6)" stroke-width="1.2"/>
          <text class="t-label" x="1200" y="388" text-anchor="middle">CÓDICE DE MAESTROS</text>
          <text class="t-sub" x="1200" y="408" text-anchor="middle">Mentores & Estudio</text>
        </g>

        <!-- 4. CUENCO TIBETANO CENTRAL -> MEDITACIÓN -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('meditacion')">
          <circle cx="720" cy="545" r="85" fill="url(#altarGlow)"/>
          <path d="M 655 535 Q 720 600 785 535 Z" fill="rgba(216,180,103,0.28)" stroke="#F0D9A0" stroke-width="2"/>
          <ellipse cx="720" cy="535" rx="65" ry="12" fill="rgba(216,180,103,0.16)" stroke="#F0D9A0" stroke-width="1.5"/>
          <text class="t-label" x="720" y="618" text-anchor="middle">CUENCO DEL SILENCIO</text>
          <text class="t-sub" x="720" y="638" text-anchor="middle">Meditación & Paisaje Sonoro</text>
        </g>

        <!-- 5. FUEGO CEREMONIAL -> RITOS SAGRADOS -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('ritos')">
          <circle cx="250" cy="665" r="95" fill="url(#fireGlow)"/>
          <path d="M 250 605 Q 285 655 250 700 Q 215 655 250 605 Z" fill="rgba(245,175,85,0.8)" stroke="#F0D9A0" stroke-width="1.5"/>
          <text class="t-label" x="250" y="738" text-anchor="middle">FUEGO SAGRADO</text>
          <text class="t-sub" x="250" y="758" text-anchor="middle">Ritos Ancestrales</text>
        </g>

        <!-- 6. MESA DE CARTAS -> TAROT -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('tarot')">
          <rect x="655" y="705" width="42" height="64" rx="5" fill="#131B33" stroke="#D8B467" stroke-width="1.4" transform="rotate(-10 676 737)"/>
          <rect x="700" y="698" width="42" height="64" rx="5" fill="#182240" stroke="#F0D9A0" stroke-width="1.6"/>
          <rect x="745" y="705" width="42" height="64" rx="5" fill="#131B33" stroke="#D8B467" stroke-width="1.4" transform="rotate(10 766 737)"/>
          <text class="t-label" x="720" y="798" text-anchor="middle">MESA DEL ORÁCULO</text>
          <text class="t-sub" x="720" y="818" text-anchor="middle">Línea de Tiempo de Tarot</text>
        </g>

        <!-- 7. BUSTO ESTOICO -> TERAPIA ESTOICA -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('terapia')">
          <rect x="1020" y="545" width="76" height="86" rx="6" fill="rgba(255,255,255,0.05)" stroke="#D8B467" stroke-width="1.3"/>
          <text x="1058" y="598" font-size="34" text-anchor="middle">🏛️</text>
          <text class="t-label" x="1058" y="660" text-anchor="middle">PÓRTICO ESTOICO</text>
          <text class="t-sub" x="1058" y="680" text-anchor="middle">Terapia & Examen</text>
        </g>

        <!-- 8. ESTANTERÍA -> BIBLIOTECA -->
        <g class="temple-hotspot" onclick="constelacionApp.openConstellation('biblioteca')">
          <rect x="1205" y="545" width="110" height="125" rx="6" fill="rgba(255,255,255,0.04)" stroke="#D8B467" stroke-width="1.4"/>
          <line x1="1205" y1="585" x2="1315" y2="585" stroke="rgba(216,180,103,0.4)" stroke-width="1"/>
          <line x1="1205" y1="625" x2="1315" y2="625" stroke="rgba(216,180,103,0.4)" stroke-width="1"/>
          <text x="1260" y="612" font-size="28" text-anchor="middle">📚</text>
          <text class="t-label" x="1260" y="702" text-anchor="middle">SCRIPTORIUM</text>
          <text class="t-sub" x="1260" y="722" text-anchor="middle">Biblioteca del Templo</text>
        </g>
      </svg>
    `;
  }

  // ==================== PARADIGMA 3: GALERÍA EDITORIAL FULL-BLEED ====================
  function renderGalleryStage() {
    const el = document.getElementById("gallery-stage");
    if (!el) return;
    const chapters = [
      { id: "cosmos", img: "assets/banner_hypomnemata.jpg", num: "CAPÍTULO I", title: "Preguntas del Cosmos", desc: "Tu constelación personal de grandes preguntas existenciales que maduran contigo a lo largo de los años." },
      { id: "meditacion", img: "assets/banner_meditacion.jpg", num: "CAPÍTULO II", title: "Santuario del Silencio", desc: "Orbe respiratorio, cuencos tibetanos en síntesis modal y paisajes sonoros nocturnos." },
      { id: "mentores", img: "assets/banner_construccion_monk.jpg", num: "CAPÍTULO III", title: "Mentores & Sabiduría Viva", desc: "Lama Rinchen, Mingyur Rinpoche, Marco Aurelio, Eckhart Tolle y Dokushô Villalba." },
      { id: "ritos", img: "assets/banner_ritos_sagrados.jpg", num: "CAPÍTULO IV", title: "Ritos Sagrados", desc: "Navajo Diné, Andino Quechua, Vegetalista Amazónico y Fuego Nuevo." },
      { id: "tarot", img: "assets/banner_astral.jpg", num: "CAPÍTULO V", title: "El Oráculo de Tarot", desc: "Mazo completo de 78 cartas con tiradas en Flip 3D y línea de tiempo simbólica." },
      { id: "ciclos", img: "assets/banner_astral.jpg", num: "CAPÍTULO VI", title: "Observación & Ciclos", desc: "Rueda Natal SVG con aspectos, tránsito solar de hoy y fase lunar en vivo." },
      { id: "terapia", img: "assets/stoic_roman_bg.jpg", num: "CAPÍTULO VII", title: "La Stoa · Carácter & Sabiduría", desc: "Código de Honor diario, Oráculo Estoico, reflexión de control y examen socrático." },
      { id: "biblioteca", img: "assets/banner_lectura.jpg", num: "CAPÍTULO VIII", title: "Biblioteca del Templo", desc: "Estantería contemplativa conectada directamente con tus Preguntas del Cosmos." }
    ];

    el.innerHTML = chapters.map(ch => `
      <section class="gallery-chapter">
        <img src="${ch.img}" alt="${esc(ch.title)}">
        <div class="gallery-chapter-overlay">
          <div>
            <span class="eyebrow">${ch.num} · DESLIZA HACIA ABAJO ↓</span>
            <h2>${ch.title}</h2>
            <p>${ch.desc}</p>
          </div>
          <button class="btn-gold" style="padding:12px 24px; font-size:0.9rem;" onclick="constelacionApp.openConstellation('${ch.id}')">Entrar al Santuario →</button>
        </div>
      </section>
    `).join("");
  }

  function setExperienceMode(mode) {
    state.experienceMode = mode;
    saveState();
    returnToSky();

    const sky = document.getElementById("sky-stage");
    const temple = document.getElementById("temple-stage");
    const gallery = document.getElementById("gallery-stage");
    const hint = document.getElementById("sky-hint-text");

    if (sky) sky.style.display = mode === "sky" ? "block" : "none";
    if (temple) {
      temple.style.display = mode === "temple" ? "block" : "none";
      if (mode === "temple") renderTempleStage();
    }
    if (gallery) {
      gallery.style.display = mode === "gallery" ? "block" : "none";
      if (mode === "gallery") renderGalleryStage();
    }

    document.querySelectorAll(".mode-btn").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
    if (hint) {
      if (mode === "sky") hint.textContent = "Paradigma 1 (Stellarium): toca cualquier constelación";
      else if (mode === "temple") hint.textContent = "Paradigma 2 (Templo): toca los objetos del santuario";
      else hint.textContent = "Paradigma 3 (Galería): desliza verticalmente por los capítulos";
    }
  }

  // ==================== EXPERIENCIA UNIFICADA: CIELO (CAP. 0) + GALERÍA FULL-BLEED ====================
  function buildMiniConstellationSVG(id) {
    const c = SKY_CONSTELLATIONS.find(x => x.id === id);
    if (!c) return "";
    const xs = c.stars.map(s => s[0]), ys = c.stars.map(s => s[1]);
    const minX = Math.min(...xs) - 18, maxX = Math.max(...xs) + 18;
    const minY = Math.min(...ys) - 18, maxY = Math.max(...ys) + 18;
    const lines = c.edges.map(([a, b]) =>
      `<line x1="${c.stars[a][0]}" y1="${c.stars[a][1]}" x2="${c.stars[b][0]}" y2="${c.stars[b][1]}" stroke="rgba(240,217,160,0.65)" stroke-width="1.6"/>`
    ).join("");
    const stars = c.stars.map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="3.6" fill="#FFF4D2"/>`
    ).join("");
    return `<svg class="chapter-constellation-sigil" viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}">${lines}${stars}</svg>`;
  }

  function renderUnifiedGalleryAndSky() {
    const el = document.getElementById("gallery-stage");
    if (!el) return;
    const chapters = [
      { id: "cosmos", img: "assets/banner_hypomnemata.jpg", num: "CAPÍTULO I", title: "Preguntas del Cosmos", desc: "Tu constelación personal de grandes preguntas existenciales que maduran contigo a lo largo de los años." },
      { id: "meditacion", img: "assets/banner_meditacion.jpg", num: "CAPÍTULO II", title: "Santuario del Silencio", desc: "Orbe respiratorio, cuencos tibetanos en síntesis modal y paisajes sonoros nocturnos." },
      { id: "mentores", img: "assets/banner_construccion_monk.jpg", num: "CAPÍTULO III", title: "Mentores & Sabiduría Viva", desc: "Lama Rinchen, Mingyur Rinpoche, Marco Aurelio, Eckhart Tolle y Dokushô Villalba." },
      { id: "ritos", img: "assets/banner_ritos_sagrados.jpg", num: "CAPÍTULO IV", title: "Ritos Sagrados", desc: "Navajo Diné, Andino Quechua, Vegetalista Amazónico y Fuego Nuevo." },
      { id: "tarot", img: "assets/banner_astral.jpg", num: "CAPÍTULO V", title: "El Oráculo de Tarot", desc: "Mazo completo de 78 cartas con tiradas en Flip 3D y línea de tiempo simbólica." },
      { id: "ciclos", img: "assets/banner_astral.jpg", num: "CAPÍTULO VI", title: "Observación & Ciclos", desc: "Rueda Natal SVG con aspectos, tránsito solar de hoy y fase lunar en vivo." },
      { id: "terapia", img: "assets/stoic_roman_bg.jpg", num: "CAPÍTULO VII", title: "La Stoa · Carácter & Sabiduría", desc: "Código de Honor diario, Oráculo Estoico, reflexión de control y examen socrático." },
      { id: "biblioteca", img: "assets/banner_lectura.jpg", num: "CAPÍTULO VIII", title: "Biblioteca del Templo", desc: "Estantería contemplativa conectada directamente con tus Preguntas del Cosmos." }
    ];

    const locKey = (window.planetarium3D && window.planetarium3D.getLocation) ? window.planetarium3D.getLocation() : "hannover";
    const skyChapter = `
      <section class="gallery-chapter gallery-chapter-sky" id="chapter-sky">
        <canvas id="planetarium-3d-canvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>

        <!-- Selector de Ubicación (Hannover / Parral / Bilbao) + Brújula en vivo -->
        <div style="position:absolute; bottom:74px; left:24px; z-index:10; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-ghost" style="padding:5px 11px; font-size:0.75rem; ${locKey === 'hannover' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.16);' : ''}" onclick="planetarium3D.setLocation('hannover'); constelacionApp.scrollToSky(); location.reload();">🇩🇪 Hannover</button>
            <button class="btn-ghost" style="padding:5px 11px; font-size:0.75rem; ${locKey === 'parral' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.16);' : ''}" onclick="planetarium3D.setLocation('parral'); constelacionApp.scrollToSky(); location.reload();">🇨🇱 Parral</button>
            <button class="btn-ghost" style="padding:5px 11px; font-size:0.75rem; ${locKey === 'bilbao' ? 'border-color:var(--gold);color:var(--gold-soft);background:rgba(216,180,103,0.16);' : ''}" onclick="planetarium3D.setLocation('bilbao'); constelacionApp.scrollToSky(); location.reload();">🇪🇸 Bilbao</button>
          </div>
          <div id="sky-compass-readout" style="font-size:0.75rem; color:var(--gold-soft); background:rgba(4,6,13,0.62); border:1px solid var(--glass-border); padding:5px 12px; border-radius:99px; backdrop-filter:blur(8px);">
            🧭 Cargando horizonte local...
          </div>
        </div>

        <button class="sky-scroll-cue" onclick="document.getElementById('chapter-cosmos').scrollIntoView({behavior:'smooth'})">
          ⇄ Arrastra el cielo en 3D · ↓ Desliza para la Galería
        </button>
      </section>
    `;

    const galleryChapters = chapters.map(ch => `
      <section class="gallery-chapter" id="chapter-${ch.id}">
        <img src="${ch.img}" alt="${esc(ch.title)}">
        ${buildMiniConstellationSVG(ch.id)}
        <div class="gallery-chapter-overlay">
          <div>
            <span class="eyebrow">${ch.num}</span>
            <h2>${ch.title}</h2>
            <p>${ch.desc}</p>
          </div>
          <button class="btn-gold" style="padding:12px 24px; font-size:0.9rem;" onclick="constelacionApp.openConstellation('${ch.id}')">Entrar al Santuario →</button>
        </div>
      </section>
    `).join("");

    el.innerHTML = skyChapter + galleryChapters;
    if (window.planetarium3D && typeof window.planetarium3D.init === "function") {
      window.planetarium3D.init("planetarium-3d-canvas");
    }
  }

  function scrollToSky() {
    returnToSky();
    const sky = document.getElementById("chapter-sky");
    if (sky) sky.scrollIntoView({ behavior: "smooth" });
  }

  // ==================== API PÚBLICA ====================
  window.constelacionApp = {
    setView,
    openConstellation,
    returnToSky,
    scrollToSky,
    playBell,

    toggleUI(key) {
      uiOpen[key] = !uiOpen[key];
      render();
    },

    selectQuestion(id) {
      state.activeQuestionId = id;
      saveState();
      render();
    },

    addQuestion() {
      const text = (document.getElementById("new-q-text")?.value || "").trim();
      if (!text) return toast("Escribe una pregunta primero.");
      const id = "q-" + Date.now();
      state.questions.unshift({ id, question: text, theme: (document.getElementById("new-q-theme")?.value || "").trim() || "Cosmos", createdAt: todayIso(), echoes: [] });
      state.activeQuestionId = id;
      uiOpen.newQuestion = false;
      saveState();
      render();
      toast("✦ Estrella sembrada en la constelación.");
    },

    deleteQuestion(id) {
      state.questions = state.questions.filter(q => q.id !== id);
      state.activeQuestionId = state.questions[0]?.id || null;
      saveState();
      render();
    },

    addEcho(qId) {
      const text = (document.getElementById("echo-txt-" + qId)?.value || "").trim();
      const source = document.getElementById("echo-src-" + qId)?.value || "Intuición";
      if (!text) return toast("Escribe un hallazgo o pista.");
      const q = state.questions.find(x => x.id === qId);
      if (!q) return;
      q.echoes = q.echoes || [];
      q.echoes.push({ id: "e-" + Date.now(), date: todayIso(), source, text });
      saveState();
      render();
      toast("✨ Eco añadido.");
    },

    saveMeditationLog() {
      const me = window.meditationEngine;
      const cfg = me ? me.getConfig() : { patternId: "shamatha", minutes: 15 };
      const pattern = me ? (me.PATTERNS.find(p => p.id === cfg.patternId) || me.PATTERNS[0]) : { name: "Shamatha", mentor: "Lama Rinchen" };
      const note = (document.getElementById("med-note-input")?.value || "").trim();
      state.meditationLogs.unshift({ id: "m-" + Date.now(), date: todayIso(), technique: `${pattern.name} (${pattern.mentor})`, mins: cfg.minutes, note });
      saveState();
      render();
      toast("🧘 Sesión guardada.");
    },

    selectMentor(id) { state.activeMentorId = id; saveState(); render(); },
    setLessonStatus(id, st) { state.mentorProgress[id] = st; saveState(); toast("☸️ Progreso guardado."); },
    saveMentorNote(id) { state.mentorNotes[id] = document.getElementById("mentor-note-box")?.value || ""; saveState(); toast("✍️ Apuntes guardados."); },
    selectRite(id) { state.activeRiteId = id; saveState(); render(); },

    logRite(riteId) {
      const r = CONSTELACION_DATA.rites.find(x => x.id === riteId);
      const intention = (document.getElementById("rite-intention")?.value || "").trim() || "Presencia y gratitud.";
      state.riteLogs.unshift({ id: "r-" + Date.now(), date: todayIso(), riteId, title: r ? r.title : "Rito", intention });
      saveState();
      render();
      playBell();
    },

    drawSpread(spreadKey) {
      const sp = TAROT_SPREADS[spreadKey] || TAROT_SPREADS.dia;
      const pool = [...CONSTELACION_DATA.tarotDeck];
      draftTarotCards = sp.positions.map(pos => {
        const idx = Math.floor(Math.random() * pool.length);
        const picked = pool.splice(idx, 1)[0];
        return { ...picked, position: pos, reversed: Math.random() < 0.25, flipped: false };
      });
      render();
      toast(`🃏 ${sp.name} sobre la mesa — toca cada carta para voltearla.`);
    },

    flipDraftCard(idx) {
      if (draftTarotCards[idx]) {
        draftTarotCards[idx].flipped = !draftTarotCards[idx].flipped;
        render();
      }
    },

    clearDraftTarot() {
      draftTarotCards = [];
      render();
    },

    saveTarotReading() {
      const question = (document.getElementById("tarot-q")?.value || "").trim() || "Guía del momento presente";
      const mood = (document.getElementById("tarot-mood")?.value || "").trim();
      const guide = (document.getElementById("tarot-guide")?.value || "").trim();
      if (!draftTarotCards.length) return;
      const moon = getMoonPhaseInfo();
      state.tarotReadings.unshift({
        id: "t-" + Date.now(),
        date: todayIso(),
        moon: `${moon.icon} ${moon.name}`,
        mood,
        question,
        cards: draftTarotCards.map(c => ({ ...c, flipped: true })),
        guide: guide || draftTarotCards.map(c => `${c.name}: ${c.keyword}`).join(" · ")
      });
      draftTarotCards = [];
      saveState();
      render();
      toast("🃏 Lectura guardada en tu línea de tiempo.");
    },

    deleteTarot(id) { state.tarotReadings = state.tarotReadings.filter(t => t.id !== id); saveState(); render(); },

    addCycleNote(moonLabel) {
      const text = (document.getElementById("cycle-note-input")?.value || "").trim();
      if (!text) return toast("Escribe una observación.");
      state.cycleNotes.unshift({ id: "c-" + Date.now(), date: todayIso(), moon: moonLabel, text });
      uiOpen.cycleForm = false;
      saveState();
      render();
      toast("🌌 Sincronicidad guardada.");
    },

    setStoicMode(mode) { state.stoicMode = mode; saveState(); render(); },

    setStoaSubtab(tab) {
      state.stoaSubtab = tab;
      saveState();
      render();
    },

    nextStoicQuote() {
      stoicQuoteOffset++;
      render();
    },

    saveDailyStoicReflection() {
      const control = (document.getElementById("stoa-control-today")?.value || "").trim();
      const release = (document.getElementById("stoa-release-today")?.value || "").trim();
      if (!control && !release) return toast("Escribe al menos una reflexión breve.");
      state.dailyStoicReflections = state.dailyStoicReflections || [];
      state.dailyStoicReflections.unshift({
        id: "sr-" + Date.now(),
        date: todayIso(),
        control: control || "—",
        release: release || "—"
      });
      saveState();
      render();
      toast("🏛️ Reflexión estoica guardada.");
    },

    addHonorPrinciple() {
      const text = (document.getElementById("new-honor-text")?.value || "").trim();
      if (!text) return toast("Escribe un principio primero.");
      state.honorPrinciples = state.honorPrinciples || [];
      state.honorPrinciples.push({ id: "h-" + Date.now(), text });
      uiOpen.newHonor = false;
      saveState();
      render();
      toast("👑 Principio añadido a tu Código de Honor.");
    },

    toggleHonorCheck(id) {
      const today = todayIso();
      state.honorChecks = state.honorChecks || {};
      state.honorChecks[today] = state.honorChecks[today] || {};
      state.honorChecks[today][id] = !state.honorChecks[today][id];
      saveState();
      render();
    },

    deleteHonorPrinciple(id) {
      state.honorPrinciples = (state.honorPrinciples || []).filter(p => p.id !== id);
      saveState();
      render();
      toast("Principio eliminado.");
    },

    saveStoicEntry() {
      const event = (document.getElementById("stoic-event")?.value || "").trim();
      if (!event) return toast("Describe qué te inquieta.");
      state.stoicEntries.unshift({
        id: "s-" + Date.now(),
        date: todayIso(),
        mode: state.stoicMode || "noche",
        event,
        fact: (document.getElementById("stoic-fact")?.value || "").trim() || "—",
        control: (document.getElementById("stoic-control")?.value || "").trim() || "—",
        commitment: (document.getElementById("stoic-commit")?.value || "").trim() || "Templanza y claridad."
      });
      uiOpen.stoicForm = false;
      saveState();
      render();
      toast("🏛️ Examen registrado.");
    },

    exportStoicMarkdown() {
      const md = ["# Diario Estoico — Constelación Alma\n"].concat(
        state.stoicEntries.map(s => `## ${s.date} (${s.mode === 'manana' ? 'Mañana' : 'Noche'})\n- **Inquietud:** ${s.event}\n- **Hecho / Respuesta:** ${s.fact}\n- **Control:** ${s.control}\n- **Compromiso:** ${s.commitment}\n`)
      ).join("\n");
      const blob = new Blob([md], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `diario-estoico-${todayIso()}.md`;
      a.click();
      URL.revokeObjectURL(url);
      toast("📄 Diario exportado en Markdown.");
    },

    selectBook(id) { state.activeBookId = id; saveState(); render(); },
    setBookStatus(id, st) { state.bookStates[id] = state.bookStates[id] || { status: "pendiente", notes: "" }; state.bookStates[id].status = st; saveState(); render(); toast("📚 Estado actualizado."); },
    saveBookNote(id) { state.bookStates[id] = state.bookStates[id] || { status: "leyendo", notes: "" }; state.bookStates[id].notes = document.getElementById("book-note-" + id)?.value || ""; saveState(); toast("📚 Nota guardada."); },

    sendBookNoteToCosmos(id) {
      const b = CONSTELACION_DATA.books.find(x => x.id === id);
      const text = (document.getElementById("book-note-" + id)?.value || "").trim();
      if (!text) return toast("Escribe primero una cita o nota.");
      if (!state.questions.length) return toast("Crea primero una Pregunta del Cosmos.");
      state.questions[0].echoes = state.questions[0].echoes || [];
      state.questions[0].echoes.push({ id: "e-" + Date.now(), date: todayIso(), source: `Libro: ${b ? b.title : "Biblioteca"}`, text });
      saveState();
      toast("✨ Cita enviada a Preguntas del Cosmos.");
    },

    exportBackup() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `constelacion-alma-backup-${todayIso()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("💾 Respaldo descargado.");
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    initStarfield();
    renderUnifiedGalleryAndSky();
    const moon = getMoonPhaseInfo();
    const moonPill = document.getElementById("header-moon-pill");
    if (moonPill) moonPill.textContent = `${moon.icon} ${moon.name}`;
    const hint = document.getElementById("sky-hint-text");
    if (hint) hint.textContent = "Constelación Alma";

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") returnToSky();
    });
  });
})();
