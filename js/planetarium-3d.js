/* ==========================================================================
   CONSTELACIÓN ALMA — PLANETARIO 3D REALISTA CON HORIZONTE LOCAL
   - Conversión astronómica real: (RA, Dec) + Hora Sidérea Local (LST) +
     Latitud/Longitud del observador -> (Altitud, Azimut)
   - Presets de ubicación: Hannover (Alemania), Parral (Chile), Bilbao (España)
   - Horizonte nocturno + 8 Puntos Cardinales (N, NE, E, SE, S, SO, O, NO)
   - Planetas reales (Luna, Mercurio, Venus, Marte, Júpiter, Saturno)
   - 8 Constelaciones Interactuables (con silueta mitológica al pasar el cursor)
   - Constelaciones secundarias de aprendizaje (Cruz del Sur, Tauro, Géminis,
     Canis Major/Sirio, Pegaso, Sagitario)
   ========================================================================== */

(function () {
  const LOCATIONS = {
    hannover: { id: "hannover", label: "🇩🇪 Hannover, Alemania", lat: 52.3759, lon: 9.7320 },
    parral:   { id: "parral",   label: "🇨🇱 Parral, Chile",      lat: -36.1431, lon: -71.8260 },
    bilbao:   { id: "bilbao",   label: "🇪🇸 Bilbao, España",     lat: 43.2630, lon: -2.9350 }
  };

  // 8 Constelaciones Interactuables (Santuarios) con arte griego real de Stellarium
  const INTERACTIVE_CONSTELLATIONS = [
    {
      id: "cosmos", realName: "CASIOPEA", starHighlight: "Schedar · Caph", sanctuary: "✨ Preguntas del Cosmos",
      artFile: "assets/constellations/cassiopeia.png",
      stars: [[0.15, 59.1], [0.68, 56.5], [0.95, 60.7], [1.43, 60.2], [1.90, 63.7]],
      edges: [[0,1],[1,2],[2,3],[3,4]]
    },
    {
      id: "ciclos", realName: "ARIES", starHighlight: "Hamal · Sheratan", sanctuary: "🌌 Observación & Ciclos",
      artFile: "assets/constellations/aries.png",
      stars: [[2.12, 23.5], [1.91, 20.8], [1.89, 19.3], [2.83, 27.3]],
      edges: [[2,1],[1,0],[0,3]]
    },
    {
      id: "ritos", realName: "ORIÓN", starHighlight: "Betelgeuse · Rigel", sanctuary: "🕯️ Ritos Sagrados",
      artFile: "assets/constellations/orion.png",
      stars: [[5.92, 7.4], [5.42, 6.3], [5.53, -0.3], [5.60, -1.2], [5.68, -1.9], [5.24, -8.2], [5.80, -9.7]],
      edges: [[0,1],[0,4],[1,2],[2,3],[3,4],[2,5],[4,6],[5,6]]
    },
    {
      id: "mentores", realName: "OSA MAYOR", starHighlight: "Dubhe · Merak · Alkaid", sanctuary: "☸️ Mentores & Estudio",
      artFile: "assets/constellations/ursa-major.png",
      stars: [[11.06, 61.7], [11.03, 56.4], [11.90, 53.7], [12.26, 57.0], [12.90, 55.9], [13.40, 54.9], [13.79, 49.3]],
      edges: [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]
    },
    {
      id: "terapia", realName: "LEO", starHighlight: "Regulus · Denebola", sanctuary: "🏛️ La Stoa · Carácter & Sabiduría",
      artFile: "assets/constellations/leo.png",
      stars: [[10.14, 11.9], [10.12, 16.8], [10.33, 19.8], [10.28, 23.4], [11.24, 20.5], [11.82, 14.6], [11.24, 15.4]],
      edges: [[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[6,0]]
    },
    {
      id: "tarot", realName: "ESCORPIO", starHighlight: "Antares · Shaula", sanctuary: "🃏 El Oráculo de Tarot",
      artFile: "assets/constellations/scorpius.png",
      stars: [[16.09, -19.8], [16.00, -22.6], [16.49, -26.4], [16.84, -34.3], [17.20, -43.2], [17.56, -37.1]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,5]]
    },
    {
      id: "meditacion", realName: "LYRA", starHighlight: "Vega · Sheliak", sanctuary: "🧘 Santuario del Silencio",
      artFile: "assets/constellations/lyra.png",
      stars: [[18.62, 38.8], [18.75, 37.6], [18.90, 36.9], [18.98, 32.7], [18.83, 33.4]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,1]]
    },
    {
      id: "biblioteca", realName: "CYGNUS", starHighlight: "Deneb · Albireo", sanctuary: "📚 Biblioteca del Templo",
      artFile: "assets/constellations/cygnus.png",
      stars: [[20.69, 45.3], [20.37, 40.3], [19.51, 27.9], [19.75, 45.1], [20.77, 33.9]],
      edges: [[0,1],[1,2],[3,1],[1,4]]
    }
  ];

  // Convierte el fondo negro de las ilustraciones de Stellarium en transparencia real (alpha)
  function makeBlackTransparent(img) {
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const id = g.getImageData(0, 0, c.width, c.height);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Fondo negro/casi negro -> totalmente transparente; trazos luminosos -> opacos
        d[i + 3] = luma < 16 ? 0 : Math.min(255, Math.round((luma - 16) * 2.8));
      }
      g.putImageData(id, 0, 0);
      return c;
    } catch (e) {
      return img; // Fallback si file:// bloquea getImageData por seguridad
    }
  }

  // Precargar ilustraciones griegas reales de Stellarium
  INTERACTIVE_CONSTELLATIONS.forEach(c => {
    const img = new Image();
    img.onload = () => { c._art = makeBlackTransparent(img); };
    img.src = c.artFile;
    c._img = img;
  });

  // Constelaciones secundarias (no interactuables, más tenues, para aprender el cielo real)
  const BACKGROUND_CONSTELLATIONS = [
    {
      name: "CRUX (Cruz del Sur)",
      stars: [[12.44, -63.1], [12.52, -57.1], [12.79, -59.7], [12.25, -58.7]],
      edges: [[0,1],[2,3]]
    },
    {
      name: "CANIS MAJOR (Sirio)",
      stars: [[6.75, -16.7], [6.38, -17.9], [6.98, -28.9], [7.14, -26.4], [7.40, -29.3]],
      edges: [[1,0],[0,3],[3,2],[3,4]]
    },
    {
      name: "TAURO (Aldebarán)",
      stars: [[4.60, 16.5], [4.33, 15.6], [4.48, 19.2], [5.44, 28.6], [5.63, 21.1]],
      edges: [[1,0],[0,2],[0,4],[2,3]]
    },
    {
      name: "GÉMINIS (Cástor & Pólux)",
      stars: [[7.58, 31.9], [7.76, 28.0], [6.63, 16.4], [7.34, 22.0]],
      edges: [[0,1],[0,2],[1,3]]
    },
    {
      name: "PEGASO",
      stars: [[23.08, 15.2], [23.06, 28.1], [0.22, 15.2], [0.14, 29.1]],
      edges: [[0,1],[1,3],[3,2],[2,0]]
    },
    {
      name: "SAGITARIO",
      stars: [[18.40, -34.4], [18.46, -25.4], [18.92, -26.3], [19.04, -29.9], [18.35, -29.8]],
      edges: [[0,4],[4,1],[1,2],[2,3],[3,0]]
    }
  ];

  // Planetas con precisión NASA vía astronomy-engine (fallback aproximado si no carga)
  function getExactPlanets(date, loc) {
    const defs = [
      { body: "Moon",    name: "☽ Luna",     color: "#F4F7FF", r: 5.4 },
      { body: "Mercury", name: "☿ Mercurio", color: "#C8D0DC", r: 3.0 },
      { body: "Venus",   name: "♀ Venus",    color: "#FFF1C1", r: 4.5 },
      { body: "Mars",    name: "♂ Marte",    color: "#F08065", r: 3.9 },
      { body: "Jupiter", name: "♃ Júpiter",  color: "#F2D29B", r: 4.7 },
      { body: "Saturn",  name: "♄ Saturno",  color: "#D9C398", r: 4.1 }
    ];
    if (window.Astronomy && typeof window.Astronomy.Observer === "function") {
      const obs = new window.Astronomy.Observer(loc.lat, loc.lon, 50);
      return defs.map(p => {
        const eq = window.Astronomy.Equator(p.body, date, obs, true, true);
        const hor = window.Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal");
        return {
          name: p.name, color: p.color, r: p.r,
          alt: hor.altitude * Math.PI / 180,
          az: hor.azimuth * Math.PI / 180
        };
      });
    }
    return [];
  }

  const INTERACTIVE_IAU_IDS = new Set(["Cas", "Ari", "Ori", "UMa", "Leo", "Sco", "Lyr", "Cyg"]);

  // 24 constelaciones secundarias más icónicas con nombres claros y verificados en español
  const CURATED_BG_NAMES = {
    Cru: "Cruz del Sur",
    CMa: "Can Mayor",
    Tau: "Tauro",
    Gem: "Géminis",
    Cnc: "Cáncer",
    Vir: "Virgo",
    Lib: "Libra",
    Sgr: "Sagitario",
    Cap: "Capricornio",
    Aqr: "Acuario",
    Psc: "Piscis",
    Peg: "Pegaso",
    And: "Andrómeda",
    Per: "Perseo",
    Aur: "Auriga",
    Aql: "Águila",
    Boo: "Boyero",
    Cen: "Centauro",
    UMi: "Osa Menor",
    Dra: "Dragón",
    Her: "Hércules",
    Oph: "Ofiuco",
    CrB: "Corona Boreal",
    Car: "Carina"
  };

  // Color espectral realista según índice B-V de cada estrella
  function bvToColor(bv) {
    if (bv < -0.05) return "#B9D6FF"; // Azul-blanco (Rigel, Spica)
    if (bv < 0.25)  return "#EBF3FF"; // Blanco puro (Sirio, Vega)
    if (bv < 0.65)  return "#FFF6DF"; // Blanco cálido (Proción, Sol)
    if (bv < 1.15)  return "#FFE0A8"; // Dorado (Capella, Arturo)
    return "#FFB885";                 // Ámbar-rojo (Betelgeuse, Antares, Aldebarán)
  }

  // Hora Sidérea Local (LST en horas)
  function getLSTHours(date, lonDeg) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const d = jd - 2451545.0;
    let gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    if (gmst < 0) gmst += 24;
    let lst = (gmst + lonDeg / 15) % 24;
    if (lst < 0) lst += 24;
    return lst;
  }

  // Conversión astronómica real: (RA, Dec) -> (Altitud, Azimut) en radianes
  function raDecToAltAz(raH, decDeg, latDeg, lstH) {
    const ha = ((lstH - raH) * 15) * Math.PI / 180;
    const dec = decDeg * Math.PI / 180;
    const lat = latDeg * Math.PI / 180;
    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAz = (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat) + 1e-9);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(ha) > 0) az = 2 * Math.PI - az;
    return { alt, az }; // az: 0=N, PI/2=E, PI=S, 3PI/2=O
  }

  // (Alt, Az) -> vector 3D en el marco local del observador (Y=Zenit, Z=Norte, X=Este)
  function altAzToVec3(alt, az) {
    return {
      x: Math.cos(alt) * Math.sin(az),
      y: Math.sin(alt),
      z: Math.cos(alt) * Math.cos(az)
    };
  }

  // Silueta mitológica griega estilizada dibujada alrededor del centroide al hacer hover
  function drawMythSilhouette(ctx, myth, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "rgba(243, 217, 153, 0.36)";
    ctx.fillStyle = "rgba(216, 180, 103, 0.08)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (myth === "corona") {
      ctx.moveTo(-42, 18); ctx.lineTo(-34, -18); ctx.lineTo(-14, 2); ctx.lineTo(0, -24);
      ctx.lineTo(14, 2); ctx.lineTo(34, -18); ctx.lineTo(42, 18); ctx.closePath();
    } else if (myth === "lira") {
      ctx.arc(0, 6, 26, 0, Math.PI);
      ctx.moveTo(-26, 6); ctx.quadraticCurveTo(-32, -24, -14, -30);
      ctx.moveTo(26, 6); ctx.quadraticCurveTo(32, -24, 14, -30);
      ctx.moveTo(-14, -30); ctx.lineTo(14, -30);
    } else if (myth === "cazador") {
      ctx.arc(0, -34, 10, 0, Math.PI * 2);
      ctx.moveTo(-28, -14); ctx.lineTo(28, -14); ctx.lineTo(18, 28); ctx.lineTo(-18, 28); ctx.closePath();
      ctx.moveTo(28, -14); ctx.quadraticCurveTo(54, 0, 34, 24);
    } else if (myth === "cisne") {
      ctx.moveTo(0, -36); ctx.lineTo(0, 32);
      ctx.moveTo(-48, -6); ctx.quadraticCurveTo(0, -18, 48, -6);
    } else if (myth === "escorpion") {
      ctx.moveTo(-28, -14); ctx.quadraticCurveTo(0, -26, 18, 0); ctx.quadraticCurveTo(32, 24, 10, 34);
      ctx.quadraticCurveTo(-4, 34, 4, 20);
    } else if (myth === "carnero") {
      ctx.arc(-18, -6, 16, Math.PI * 0.2, Math.PI * 1.6);
      ctx.moveTo(18, -6); ctx.arc(18, -6, 16, -Math.PI * 0.6, Math.PI * 0.8);
    } else {
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 380 estrellas de fondo con RA/Dec reales aleatorias
  const bgStars = [];
  const spectralColors = ["#CFE2FF", "#E8F0FF", "#FFF8E7", "#FFE6B8", "#FFD199"];
  for (let i = 0; i < 380; i++) {
    bgStars.push({
      ra: Math.random() * 24,
      dec: (Math.acos(2 * Math.random() - 1) * 180) / Math.PI - 90,
      r: Math.random() < 0.12 ? 1.7 : (Math.random() * 1.0 + 0.4),
      alpha: Math.random() * 0.6 + 0.25,
      color: spectralColors[Math.floor(Math.random() * spectralColors.length)]
    });
  }

  const CARDINALS = [
    { label: "N", az: 0 }, { label: "NE", az: 45 }, { label: "E", az: 90 }, { label: "SE", az: 135 },
    { label: "S", az: 180 }, { label: "SO", az: 225 }, { label: "O", az: 270 }, { label: "NO", az: 315 }
  ];

  function azToCompass(deg) {
    const dirs = ["NORTE", "NORESTE", "ESTE", "SURESTE", "SUR", "SUROESTE", "OESTE", "NOROESTE"];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  let currentLocKey = localStorage.getItem("CONSTELACION_LOC") || "hannover";

  function initPlanetarium3D(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = 0, h = 0;
    // Cámara en azimut (rad) y altitud (rad) sobre el horizonte
    let camAz = Math.PI;      // Mirando al Sur inicialmente
    let camAlt = 0.42;        // ~24° sobre el horizonte
    let dragging = false, didDrag = false, lastX = 0, lastY = 0;
    let mouseX = -999, mouseY = -999;
    let hoveredId = null;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = rect.width || window.innerWidth;
      h = canvas.height = rect.height || window.innerHeight;
    }

    function projectLocalVec(vec) {
      // Rotar el mundo por -camAz alrededor de Y, luego -camAlt alrededor de X
      const cosA = Math.cos(-camAz), sinA = Math.sin(-camAz);
      const x1 = vec.x * cosA + vec.z * sinA;
      const z1 = -vec.x * sinA + vec.z * cosA;
      const y1 = vec.y;

      const cosP = Math.cos(camAlt), sinP = Math.sin(camAlt);
      const y2 = y1 * cosP - z1 * sinP;
      const z2 = y1 * sinP + z1 * cosP;
      const x2 = x1;

      if (z2 <= 0.12) return null;
      const fov = Math.min(w, h) * 0.78;
      return { x: w / 2 + (x2 / z2) * fov, y: h / 2 - (y2 / z2) * fov, z: z2 };
    }

    function drawFrame() {
      ctx.clearRect(0, 0, w, h);
      const loc = LOCATIONS[currentLocKey] || LOCATIONS.hannover;
      const now = new Date();
      const lst = getLSTHours(now, loc.lon);

      // 1. Catálogo real de ~1,200 estrellas visibles a simple vista (magnitud y color B-V reales)
      const starList = Array.isArray(window.REAL_STARS) ? window.REAL_STARS : [];
      for (let i = 0; i < starList.length; i++) {
        const [ra, dec, mag, bv] = starList[i];
        const { alt, az } = raDecToAltAz(ra, dec, loc.lat, lst);
        if (alt < -0.01) continue;
        const p = projectLocalVec(altAzToVec3(alt, az));
        if (!p || p.x < -12 || p.x > w + 12 || p.y < -12 || p.y > h + 12) continue;

        // Brillo físico basado en magnitud visual real (mag -1.5 a 4.75)
        const norm = Math.max(0, Math.min(1, (4.85 - mag) / 6.2));
        const r = 0.55 + Math.pow(norm, 1.85) * 3.1;
        const alpha = Math.min(1, (0.28 + norm * 0.72) * Math.min(1, (alt + 0.08) * 3));
        const col = bvToColor(bv);

        if (mag < 1.9) {
          // Halo luminoso suave para estrellas de 1ª y 2ª magnitud (Sirio, Vega, Rigel, Betelgeuse...)
          ctx.globalAlpha = alpha * 0.28;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Constelaciones secundarias icónicas (líneas reales IAU + solo 24 nombres claros en español)
      if (Array.isArray(window.IAU88_LINES)) {
        ctx.strokeStyle = "rgba(154, 178, 218, 0.17)";
        ctx.lineWidth = 0.9;
        window.IAU88_LINES.forEach(c => {
          if (INTERACTIVE_IAU_IDS.has(c.id)) return;
          const cleanName = CURATED_BG_NAMES[c.id];
          if (!cleanName) return; // Solo mostrar constelaciones icónicas y reconocibles

          c.segs.forEach(line => {
            let started = false;
            ctx.beginPath();
            for (let k = 0; k < line.length; k++) {
              const raH = ((line[k][0] + 360) % 360) / 15;
              const decD = line[k][1];
              const { alt, az } = raDecToAltAz(raH, decD, loc.lat, lst);
              const p = alt > -0.02 ? projectLocalVec(altAzToVec3(alt, az)) : null;
              if (p) {
                if (!started) { ctx.moveTo(p.x, p.y); started = true; }
                else ctx.lineTo(p.x, p.y);
              } else {
                started = false;
              }
            }
            ctx.stroke();
          });
          const meta = window.IAU88_META && window.IAU88_META[c.id];
          if (meta && meta.coord) {
            const raH = ((meta.coord[0] + 360) % 360) / 15;
            const decD = meta.coord[1];
            const { alt, az } = raDecToAltAz(raH, decD, loc.lat, lst);
            if (alt > 0.04) {
              const p = projectLocalVec(altAzToVec3(alt, az));
              if (p && p.x > 0 && p.x < w && p.y > 0 && p.y < h) {
                ctx.textAlign = "center";
                ctx.font = "500 10px Inter, sans-serif";
                ctx.fillStyle = "rgba(165, 190, 230, 0.52)";
                ctx.fillText(cleanName, p.x, p.y);
              }
            }
          }
        });
      }

      // 3. Planetas visibles (precisión real vía astronomy-engine)
      const planets = getExactPlanets(now, loc);
      planets.forEach(pl => {
        if (pl.alt < 0) return;
        const p = projectLocalVec(altAzToVec3(pl.alt, pl.az));
        if (!p) return;
        ctx.fillStyle = "rgba(255, 240, 200, 0.22)";
        ctx.beginPath(); ctx.arc(p.x, p.y, pl.r + 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pl.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, pl.r, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = "center";
        ctx.font = "600 10.5px Inter, sans-serif";
        ctx.fillStyle = pl.color;
        ctx.fillText(pl.name, p.x, p.y - 10);
      });

      // 4. 8 Constelaciones Interactuables + Silueta Mitológica al pasar el cursor
      let nextHover = null;
      const computed = INTERACTIVE_CONSTELLATIONS.map(c => {
        const pts = c.stars.map(([ra, dec]) => {
          const { alt, az } = raDecToAltAz(ra, dec, loc.lat, lst);
          return { alt, p: alt > -0.05 ? projectLocalVec(altAzToVec3(alt, az)) : null };
        });
        let sx = 0, sy = 0, cnt = 0;
        pts.forEach(it => { if (it.p) { sx += it.p.x; sy += it.p.y; cnt++; } });
        const cx = cnt ? sx / cnt : -999, cy = cnt ? sy / cnt : -999;
        if (cnt > 0 && Math.hypot(mouseX - cx, mouseY - cy) < 72) nextHover = c.id;
        return { c, pts, cx, cy, visible: cnt > 0 };
      });

      hoveredId = nextHover;
      canvas.style.cursor = dragging ? "grabbing" : (hoveredId ? "pointer" : "grab");

      computed.forEach(({ c, pts, cx, cy, visible }) => {
        if (!visible) return;
        const isHov = c.id === hoveredId;

        const artSrc = c._art || (c._img && c._img.complete && c._img.naturalWidth > 0 ? c._img : null);
        if (isHov && artSrc) {
          // Calcular el tamaño real proyectado de la constelación en pantalla
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          pts.forEach(it => {
            if (!it.p) return;
            if (it.p.x < minX) minX = it.p.x;
            if (it.p.x > maxX) maxX = it.p.x;
            if (it.p.y < minY) minY = it.p.y;
            if (it.p.y > maxY) maxY = it.p.y;
          });
          const spanW = Math.max(90, (maxX - minX) * 1.55);
          const spanH = Math.max(90, (maxY - minY) * 1.55);
          const drawSize = Math.min(340, Math.max(spanW, spanH));
          const midX = (minX + maxX) / 2;
          const midY = (minY + maxY) / 2;

          // Orientación aproximada según el eje principal de las estrellas proyectadas
          const pFirst = pts[0] && pts[0].p;
          const pLast = pts[pts.length - 1] && pts[pts.length - 1].p;
          const angle = (pFirst && pLast) ? Math.atan2(pLast.y - pFirst.y, pLast.x - pFirst.x) * 0.25 : 0;

          ctx.save();
          ctx.translate(midX, midY);
          ctx.rotate(angle);
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.58;
          ctx.drawImage(artSrc, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        }

        ctx.strokeStyle = isHov ? "rgba(255, 224, 130, 0.96)" : "rgba(216, 180, 103, 0.42)";
        ctx.lineWidth = isHov ? 2.2 : 1.2;
        c.edges.forEach(([a, b]) => {
          if (pts[a].p && pts[b].p) {
            ctx.beginPath(); ctx.moveTo(pts[a].p.x, pts[a].p.y); ctx.lineTo(pts[b].p.x, pts[b].p.y); ctx.stroke();
          }
        });

        pts.forEach(it => {
          if (!it.p) return;
          if (isHov) {
            ctx.fillStyle = "rgba(255, 224, 130, 0.28)";
            ctx.beginPath(); ctx.arc(it.p.x, it.p.y, 9, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = isHov ? "#FFFFFF" : "#F3D999";
          ctx.beginPath(); ctx.arc(it.p.x, it.p.y, isHov ? 4.2 : 3.0, 0, Math.PI * 2); ctx.fill();
        });

        ctx.textAlign = "center";
        ctx.font = `${isHov ? "700" : "600"} 12px Cinzel, serif`;
        ctx.fillStyle = isHov ? "#FFFFFF" : "rgba(240, 217, 160, 0.9)";
        ctx.fillText(c.realName, cx, cy + 36);

        ctx.font = "italic 13px 'Cormorant Garamond', serif";
        ctx.fillStyle = isHov ? "#F3D999" : "rgba(185, 196, 218, 0.78)";
        ctx.fillText(isHov ? `${c.sanctuary} (${c.starHighlight})` : c.sanctuary, cx, cy + 53);
      });

      // 5. Línea del Horizonte (Alt = 0°) y Puntos Cardinales
      ctx.strokeStyle = "rgba(216, 180, 103, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      let hStart = false;
      for (let azDeg = 0; azDeg <= 360; azDeg += 4) {
        const p = projectLocalVec(altAzToVec3(0, azDeg * Math.PI / 180));
        if (p) {
          if (!hStart) { ctx.moveTo(p.x, p.y); hStart = true; }
          else ctx.lineTo(p.x, p.y);
        } else { hStart = false; }
      }
      ctx.stroke();

      CARDINALS.forEach(cd => {
        const p = projectLocalVec(altAzToVec3(0.02, cd.az * Math.PI / 180));
        if (!p || p.x < -30 || p.x > w + 30) return;
        ctx.textAlign = "center";
        ctx.font = cd.label.length === 1 ? "700 14px Cinzel, serif" : "600 11px Cinzel, serif";
        ctx.fillStyle = cd.label.length === 1 ? "#F0D9A0" : "rgba(216, 180, 103, 0.65)";
        ctx.fillText(cd.label, p.x, p.y - 6);
      });

      // 6. Brújula en vivo en la esquina inferior izquierda
      const azDeg = Math.round(((camAz * 180 / Math.PI) % 360 + 360) % 360);
      const altDeg = Math.round(camAlt * 180 / Math.PI);
      const compassEl = document.getElementById("sky-compass-readout");
      if (compassEl) {
        compassEl.textContent = `🧭 Mirando al ${azToCompass(azDeg)} (${azDeg}° · Alt ${altDeg}°) · ${loc.label}`;
      }

      requestAnimationFrame(drawFrame);
    }

    canvas.addEventListener("pointerdown", e => {
      dragging = true; didDrag = false; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener("pointermove", e => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left; mouseY = e.clientY - rect.top;
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) didDrag = true;
      camAz -= dx * 0.0045;
      camAlt = Math.max(-0.08, Math.min(1.42, camAlt + dy * 0.0045));
      lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("click", () => {
      if (!didDrag && hoveredId && window.constelacionApp) {
        window.constelacionApp.openConstellation(hoveredId);
      }
    });

    resize();
    window.addEventListener("resize", resize);
    drawFrame();
  }

  window.planetarium3D = {
    LOCATIONS,
    getLocation: () => currentLocKey,
    setLocation(key) {
      if (LOCATIONS[key]) {
        currentLocKey = key;
        localStorage.setItem("CONSTELACION_LOC", key);
      }
    },
    init: initPlanetarium3D
  };
})();
