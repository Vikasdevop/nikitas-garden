/**
 * Nikita's Garden — Realistic Living 24-Hour Valley of Flowers & Real-Life Bloom Engine
 *
 * Fine-Art Realism + Silky 60fps Architecture:
 *  - Sculpted fractal alpine peaks with sunlit/moonlit snow facets & valley mist
 *  - Winding valley stream with animated water shimmer glints
 *  - Soft volumetric feathered cloud sprites drifting smoothly
 *  - Natural coherent wind wave rippling across valley wildflowers & tapering grass
 *  - Photorealistic hero bloom: 3D cylindrical tapering stem, folded veined leaves,
 *    micro-striated silk petals, glass-refraction crystal dewdrops, realistic species centers,
 *    and delicate "Nikita I love you" softly on the flower itself.
 *  - Click/tap anywhere surprise: "my lovely vampire", "my rashmalai", "i love you baby",
 *    sculpted floating hearts, and drifting petals!
 */

(function () {
  'use strict';

  const Data = window.NikitaGardenData;
  const Sound = window.NikitaGardenSound;
  const canvas = document.getElementById('garden-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  // UI Elements
  const elDateLabel = document.getElementById('date-label');
  const elDayCounter = document.getElementById('day-counter');
  const elSpeciesBadge = document.getElementById('flower-species-badge');
  const elForYouTag = document.getElementById('for-you-tag');
  const elFlowerCard = document.getElementById('flower-card');
  const elFlowerTitle = document.getElementById('flower-title');
  const elFlowerNote = document.getElementById('flower-note');
  const elBirthdayTags = document.getElementById('birthday-tags');
  const elTapHint = document.getElementById('tap-hint');
  const elZoomLabel = document.getElementById('zoom-label');
  const elSkyIcon = document.getElementById('sky-icon');
  const elSkyLabel = document.getElementById('sky-label');
  const elSoundIcon = document.getElementById('sound-icon');
  const elSoundLabel = document.getElementById('sound-label');
  const elToast = document.getElementById('toast');

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnToday = document.getElementById('btn-today');
  const btnReplay = document.getElementById('btn-replay');
  const btnSky = document.getElementById('btn-sky');
  const btnSound = document.getElementById('btn-sound');
  const btnZoom = document.getElementById('btn-zoom');
  const btnSave = document.getElementById('btn-save');
  const btnToggleCard = document.getElementById('btn-toggle-card');
  const btnCalendar = document.getElementById('btn-calendar');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnRandomDay = document.getElementById('btn-random-day');
  const btnYearPrev = document.getElementById('btn-year-prev');
  const btnYearNext = document.getElementById('btn-year-next');
  const elCalYear = document.getElementById('cal-year-label');
  const modalBackdrop = document.getElementById('calendar-modal');
  const monthTabs = document.getElementById('month-tabs');
  const calendarGrid = document.getElementById('calendar-grid');

  function getTodayDate() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  function isSameDate(a, b) {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  let todayDate = getTodayDate();
  let activeDate = new Date(todayDate.getTime());
  let activeFlower = null;

  // 24-Hour Time-of-Day State (defaults to 'auto' real local clock)
  const SKY_MODES = ['auto', 'day', 'sunset', 'dawn', 'twilight', 'night'];
  let skyModeIdx = 0;
  let activeSkyTheme = Data.TIME_THEMES.night;

  // Viewport & Animation State
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let bloomElapsed = 0;
  let lastFrameMs = performance.now();
  const BLOOM_DURATION = 4300;

  let isZoomed = false;
  let currentZoom = 1;
  let targetZoom = 1;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let hasTappedOnce = false;
  let userMutedSound = false;
  let clickPhraseCursor = 0;

  // Offscreen Caches for Fine-Art Realism at 60fps
  let backdropCache = null;
  let cloudSprites = [];
  let flowerSprites = null;

  // Living Valley Entities
  let stars = [];
  let clouds = [];
  let streamGlints = [];
  let butterflies = [];
  let birds = [];
  let shootingStar = null;
  let nextShootingStarAt = performance.now() + 4500;
  let fireflies = [];
  let driftingPetals = [];
  let bgGardenFlowers = [];
  let grassBlades = [];
  let burstItems = [];
  let birthdayLanterns = [];

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function cubicBezierPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
    };
  }

  function cubicBezierTangent(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const dx =
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x);
    const dy =
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y);
    return Math.atan2(dy, dx);
  }

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      elToast.classList.remove('show');
    }, 2400);
  }

  function resolveCurrentSkyTheme() {
    const mode = SKY_MODES[skyModeIdx];
    if (mode === 'auto') {
      const n = new Date();
      return Data.getTimeThemeForHour(n.getHours() + n.getMinutes() / 60);
    }
    return Data.TIME_THEMES[mode];
  }

  function applySkyThemeUI() {
    activeSkyTheme = resolveCurrentSkyTheme();
    document.body.classList.remove('sky-daytime', 'sky-sunset');
    if (activeSkyTheme.bodyClass) {
      document.body.classList.add(activeSkyTheme.bodyClass);
    }
    elSkyIcon.textContent = activeSkyTheme.icon;
    const mode = SKY_MODES[skyModeIdx];
    elSkyLabel.textContent = mode === 'auto' ? 'Auto' : activeSkyTheme.label;
    btnSky.classList.toggle('active', mode !== 'auto');
    if (Sound) Sound.setSkyTheme(activeSkyTheme.id);
  }

  function updateSoundUI(on) {
    if (!btnSound) return;
    btnSound.classList.toggle('active', on);
    elSoundIcon.textContent = on ? '🔊' : '🔇';
    elSoundLabel.textContent = on ? 'On' : 'Sound';
  }

  function applyPaletteCSS(palette) {
    const root = document.documentElement.style;
    root.setProperty('--bg-deep', activeSkyTheme.skyTop);
    root.setProperty('--bg-mid', activeSkyTheme.skyMid);
    root.setProperty('--accent', palette.accent);
    root.setProperty('--accent-2', palette.accent2);
    root.setProperty('--accent-glow', palette.glow);
  }

  // =========================================================================
  // 1. REALISTIC VOLUMETRIC CLOUD SPRITE BAKER (Silky Smooth, Zero Rings!)
  // =========================================================================
  function buildCloudSprites() {
    cloudSprites = [];
    const sky = activeSkyTheme;
    const isDay = sky.id === 'day';
    const isWarm = sky.id === 'sunset' || sky.id === 'dawn';

    const topRGB = isDay ? '255, 255, 255' : (isWarm ? '255, 212, 178' : '165, 184, 228');
    const topA = isDay ? 0.42 : (isWarm ? 0.30 : 0.085);
    const botRGB = isDay ? '182, 212, 240' : (isWarm ? '138, 74, 114' : '74, 88, 136');
    const botA = isDay ? 0.22 : (isWarm ? 0.18 : 0.055);

    for (let v = 0; v < 3; v++) {
      const cw = 360;
      const ch = 110;
      const off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
      const c = off.getContext('2d');
      const rng = Data.createRng(404 + v * 99);

      // Horizontal silky soft atmospheric wisps (stretched wide so zero circular bubbles appear)
      c.save();
      c.scale(1.65, 0.58);
      for (let i = 0; i < 12; i++) {
        const frac = i / 11;
        const arch = Math.sin(frac * Math.PI);
        const px = 48 + frac * 124 + (rng() - 0.5) * 18;
        const py = 108 + (rng() - 0.5) * 14;
        const pr = 26 + arch * 24 + rng() * 14;
        const g = c.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, `rgba(${botRGB}, ${botA})`);
        g.addColorStop(0.5, `rgba(${botRGB}, ${(botA * 0.38).toFixed(4)})`);
        g.addColorStop(1, `rgba(${botRGB}, 0)`);
        c.fillStyle = g;
        c.beginPath();
        c.arc(px, py, pr, 0, Math.PI * 2);
        c.fill();
      }

      for (let i = 0; i < 14; i++) {
        const frac = i / 13;
        const arch = Math.sin(frac * Math.PI);
        const px = 42 + frac * 136 + (rng() - 0.5) * 20;
        const py = 96 - arch * 26 + (rng() - 0.5) * 12;
        const pr = 22 + arch * 26 + rng() * 12;
        const g = c.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, `rgba(${topRGB}, ${topA})`);
        g.addColorStop(0.5, `rgba(${topRGB}, ${(topA * 0.42).toFixed(4)})`);
        g.addColorStop(1, `rgba(${topRGB}, 0)`);
        c.fillStyle = g;
        c.beginPath();
        c.arc(px, py, pr, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      cloudSprites.push(off);
    }
  }

  // =========================================================================
  // 2. REALISTIC HIMALAYAN VALLEY OF FLOWERS BACKDROP CACHE
  //    (Craggy Snow-Dusted Alpine Peaks + Directional Sun/Moon Facets + Stream + Wildflower Carpet)
  // =========================================================================
  function generateAlpineRidge(anchors, roughness, seed) {
    const rng = Data.createRng(seed);
    let pts = anchors.map(p => ({ x: p[0], y: p[1] }));
    for (let iter = 0; iter < 4; iter++) {
      const next = [pts[0]];
      const amp = roughness * Math.pow(0.52, iter);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5 + (rng() - 0.48) * amp;
        next.push({ x: mx, y: my });
        next.push(b);
      }
      pts = next;
    }
    return pts;
  }

  function buildBackdropCache() {
    if (!activeFlower) return;
    const sky = activeSkyTheme;
    const pal = activeFlower.palette;
    const isDay = sky.id === 'day';
    const isWarm = sky.id === 'sunset' || sky.id === 'dawn';

    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.floor(width * dpr));
    off.height = Math.max(1, Math.floor(height * dpr));
    const c = off.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Rich Atmospheric Sky Gradient
    const skyGrad = c.createLinearGradient(0, 0, 0, height * 0.72);
    skyGrad.addColorStop(0, sky.skyTop);
    skyGrad.addColorStop(0.42, sky.skyMid);
    skyGrad.addColorStop(0.76, sky.skyLow);
    skyGrad.addColorStop(1, sky.skyHorizon);
    c.fillStyle = skyGrad;
    c.fillRect(0, 0, width, height);

    // 2. Realistic Celestial Body (Sun / Sunrise / Sunset / Crescent Moon)
    const cx = width * sky.sunPos.x;
    const cy = height * sky.sunPos.y;
    const minDim = Math.min(width, height);

    if (sky.celestial === 'sun' || sky.celestial === 'sunrise' || sky.celestial === 'sunset') {
      const sunR = Math.max(20, Math.min(40, minDim * 0.05));
      const halo = c.createRadialGradient(cx, cy, sunR * 0.2, cx, cy, sunR * 8.5);
      halo.addColorStop(0, isWarm ? 'rgba(255, 242, 198, 0.92)' : 'rgba(255, 254, 232, 0.95)');
      halo.addColorStop(0.18, isWarm ? 'rgba(255, 182, 114, 0.48)' : 'rgba(255, 240, 184, 0.44)');
      halo.addColorStop(0.50, isWarm ? 'rgba(255, 122, 108, 0.16)' : 'rgba(255, 246, 206, 0.12)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo;
      c.beginPath();
      c.arc(cx, cy, sunR * 8.5, 0, Math.PI * 2);
      c.fill();

      const discGrad = c.createRadialGradient(cx, cy, 1, cx, cy, sunR);
      discGrad.addColorStop(0, '#ffffff');
      discGrad.addColorStop(0.75, isWarm ? '#ffe49e' : '#fff9d6');
      discGrad.addColorStop(1, isWarm ? '#ff9d5c' : '#ffe285');
      c.fillStyle = discGrad;
      c.beginPath();
      c.arc(cx, cy, sunR, 0, Math.PI * 2);
      c.fill();

      // Soft natural volumetric crepuscular sunbeams
      if (sky.sunbeamsAlpha > 0) {
        c.save();
        for (let b = 0; b < 6; b++) {
          const spread = -0.40 + b * 0.20;
          const beamGrad = c.createLinearGradient(cx, cy, cx + Math.cos(Math.PI * 0.68 + spread) * height * 0.95, height);
          beamGrad.addColorStop(0, `rgba(255, 248, 218, ${sky.sunbeamsAlpha * 0.85})`);
          beamGrad.addColorStop(1, 'rgba(255, 248, 218, 0)');
          c.fillStyle = beamGrad;
          c.beginPath();
          c.moveTo(cx, cy);
          const a1 = Math.PI * 0.62 + spread;
          const a2 = a1 + 0.095;
          const dist = Math.max(width, height) * 1.15;
          c.lineTo(cx + Math.cos(a1) * dist, cy + Math.sin(a1) * dist);
          c.lineTo(cx + Math.cos(a2) * dist, cy + Math.sin(a2) * dist);
          c.closePath();
          c.fill();
        }
        c.restore();
      }
    } else {
      // Photorealistic Razor-Clean Lunar Crescent via offscreen destination-out cut!
      const mr = Math.max(15, Math.min(25, minDim * 0.042));
      const moonHalo = c.createRadialGradient(cx, cy, mr * 0.2, cx, cy, mr * 5.2);
      moonHalo.addColorStop(0, 'rgba(246, 244, 226, 0.30)');
      moonHalo.addColorStop(0.38, 'rgba(195, 214, 252, 0.10)');
      moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = moonHalo;
      c.beginPath();
      c.arc(cx, cy, mr * 5.2, 0, Math.PI * 2);
      c.fill();

      const mSize = Math.ceil(mr * 3 * dpr);
      const mOff = document.createElement('canvas');
      mOff.width = mSize;
      mOff.height = mSize;
      const mc = mOff.getContext('2d');
      mc.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mHalf = mSize / (2 * dpr);
      mc.translate(mHalf, mHalf);
      mc.rotate(-0.38);

      const moonFill = mc.createLinearGradient(-mr, -mr, mr, mr);
      moonFill.addColorStop(0, '#fffef7');
      moonFill.addColorStop(1, '#f5d9a8');
      mc.fillStyle = moonFill;
      mc.beginPath();
      mc.arc(0, 0, mr, 0, Math.PI * 2);
      mc.fill();

      // Cleanly carve out the shadow disc -> flawless crescent with zero notch!
      mc.globalCompositeOperation = 'destination-out';
      mc.beginPath();
      mc.arc(mr * 0.42, -mr * 0.08, mr * 0.88, 0, Math.PI * 2);
      mc.fill();

      // Subtle earthshine behind crescent
      c.fillStyle = 'rgba(180, 198, 232, 0.06)';
      c.beginPath();
      c.arc(cx, cy, mr, 0, Math.PI * 2);
      c.fill();
      c.drawImage(mOff, cx - mHalf, cy - mHalf, mSize / dpr, mSize / dpr);
    }

    // 3. Aspect-Aware Sculpted Alpine Mountain Ranges (Broad & Majestic on Mobile + Desktop!)
    const isPortrait = height > width;
    const aspectScale = Math.min(1, width / height);

    function paintAlpineRange(anchors, roughness, seed, baseTop, baseBot, snowColor, shadowColor) {
      const scaledRough = roughness * (0.45 + 0.55 * aspectScale);
      const pts = generateAlpineRidge(anchors, scaledRough, seed);

      c.beginPath();
      c.moveTo(0, height);
      for (let i = 0; i < pts.length; i++) {
        c.lineTo(pts[i].x * width, pts[i].y * height);
      }
      c.lineTo(width, height);
      c.closePath();

      const mg = c.createLinearGradient(0, height * 0.40, 0, height * 0.78);
      mg.addColorStop(0, baseTop);
      mg.addColorStop(1, baseBot);
      c.fillStyle = mg;
      c.fill();

      // Gentle wide sunlit/moonlit summit snow slopes (no skinny needles on narrow screens!)
      c.save();
      c.clip();
      const facetW = Math.max(width * 0.09, 38);
      for (let i = 3; i < pts.length - 3; i += 4) {
        const prev = pts[i - 2];
        const curr = pts[i];
        const next = pts[i + 2];
        if (curr.y < prev.y && curr.y < next.y) {
          const px = curr.x * width;
          const py = curr.y * height;
          const facetDrop = height * (isPortrait ? 0.055 : 0.09);

          if (snowColor && curr.y < 0.58) {
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(px + facetW * 0.95, py + facetDrop);
            c.lineTo(px + facetW * 0.15, py + facetDrop * 0.75);
            c.closePath();
            c.fillStyle = snowColor;
            c.fill();
          }

          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(px - facetW * 0.95, py + facetDrop * 1.1);
          c.lineTo(px + facetW * 0.12, py + facetDrop * 0.75);
          c.closePath();
          c.fillStyle = shadowColor;
          c.fill();
        }
      }
      c.restore();
    }

    const snowFar = isDay
      ? 'rgba(248, 252, 255, 0.55)'
      : (isWarm ? 'rgba(255, 214, 178, 0.36)' : 'rgba(205, 220, 252, 0.18)');
    const shadowFar = isDay
      ? 'rgba(42, 68, 108, 0.20)'
      : 'rgba(10, 8, 26, 0.24)';

    // Broad graceful mountain silhouettes on mobile, wider alpine panorama on desktop
    const farAnchors = isPortrait
      ? [[0.0, 0.54], [0.22, 0.48], [0.50, 0.56], [0.78, 0.47], [1.0, 0.53]]
      : [[0.0, 0.50], [0.11, 0.39], [0.22, 0.46], [0.34, 0.53], [0.49, 0.60], [0.64, 0.54], [0.76, 0.44], [0.89, 0.38], [1.0, 0.48]];

    paintAlpineRange(farAnchors, 0.032, 101, sky.mountainFar, sky.mountainMid, snowFar, shadowFar);

    const midHaze = c.createLinearGradient(0, height * 0.46, 0, height * 0.68);
    midHaze.addColorStop(0, 'rgba(255, 255, 255, 0)');
    midHaze.addColorStop(0.6, isDay ? 'rgba(220, 240, 255, 0.30)' : (isWarm ? 'rgba(255, 195, 158, 0.22)' : 'rgba(150, 172, 224, 0.12)'));
    midHaze.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = midHaze;
    c.fillRect(0, height * 0.46, width, height * 0.22);

    const midAnchors = isPortrait
      ? [[0.0, 0.58], [0.26, 0.54], [0.52, 0.61], [0.80, 0.53], [1.0, 0.58]]
      : [[0.0, 0.57], [0.15, 0.52], [0.30, 0.60], [0.47, 0.66], [0.62, 0.63], [0.78, 0.54], [0.91, 0.51], [1.0, 0.56]];

    paintAlpineRange(midAnchors, 0.020, 202, sky.mountainMid, sky.valleyFar, null, 'rgba(10, 18, 28, 0.18)');

    // Soft Dreamy Valley Floor Mist
    const valleyMist = c.createLinearGradient(0, height * 0.59, 0, height * 0.76);
    valleyMist.addColorStop(0, 'rgba(255, 248, 252, 0)');
    valleyMist.addColorStop(0.5, isDay ? 'rgba(245, 252, 255, 0.28)' : (isWarm ? 'rgba(255, 206, 168, 0.20)' : 'rgba(176, 196, 240, 0.12)'));
    valleyMist.addColorStop(1, 'rgba(255, 248, 252, 0)');
    c.fillStyle = valleyMist;
    c.fillRect(0, height * 0.59, width, height * 0.17);

    // 4. Sweeping Valley of Flowers Slopes + Realistic Winding Stream
    function fillValleySlope(yLeft, yMid, yRight, fillTop, fillBot) {
      c.beginPath();
      c.moveTo(0, height);
      c.lineTo(0, yLeft);
      c.quadraticCurveTo(width * 0.27, yMid - 18, width * 0.50, yMid + 10);
      c.quadraticCurveTo(width * 0.75, yMid - 20, width, yRight);
      c.lineTo(width, height);
      c.closePath();
      const vg = c.createLinearGradient(0, Math.min(yLeft, yRight), 0, height);
      vg.addColorStop(0, fillTop);
      vg.addColorStop(1, fillBot);
      c.fillStyle = vg;
      c.fill();
    }

    const vShift = isPortrait ? -0.07 : 0;
    fillValleySlope(height * (0.66 + vShift), height * (0.70 + vShift), height * (0.65 + vShift), sky.valleyFar, sky.valleyMid);

    // Winding Alpine Stream with natural shaded banks & sky reflection
    c.save();
    c.beginPath();
    c.moveTo(width * 0.492, height * (0.685 + vShift));
    c.bezierCurveTo(width * 0.435, height * (0.73 + vShift), width * 0.575, height * (0.77 + vShift), width * 0.455, height * (0.86 + vShift));
    c.lineTo(width * 0.530, height * (0.86 + vShift));
    c.bezierCurveTo(width * 0.620, height * (0.77 + vShift), width * 0.468, height * (0.73 + vShift), width * 0.506, height * (0.685 + vShift));
    c.closePath();
    const riverGrad = c.createLinearGradient(width * 0.46, height * (0.69 + vShift), width * 0.54, height * (0.86 + vShift));
    riverGrad.addColorStop(0, sky.skyHorizon);
    riverGrad.addColorStop(0.5, sky.streamColor);
    riverGrad.addColorStop(1, isDay ? 'rgba(95, 168, 212, 0.78)' : 'rgba(52, 74, 118, 0.56)');
    c.fillStyle = riverGrad;
    c.fill();
    c.strokeStyle = 'rgba(12, 34, 24, 0.35)';
    c.lineWidth = 1.6;
    c.stroke();
    c.restore();

    fillValleySlope(height * (0.75 + vShift), height * (0.80 + vShift), height * (0.74 + vShift), sky.valleyMid, sky.valleyNear);
    fillValleySlope(height * (0.84 + vShift), height * (0.88 + vShift), height * (0.83 + vShift), sky.valleyNear, isDay ? '#164022' : '#081611');

    // 5. Realistic Impressionist Valley of Flowers Carpet (clustered organic wildflower drifts!)
    const carpetRng = Data.createRng(777365);
    const wildDrifts = [
      ['#ff94c2', '#ffd6e8'],
      ['#ffe066', '#fff5bd'],
      ['#ffa47a', '#ffdec9'],
      ['#c9b8ff', '#ece6ff'],
      ['#f7f2f5', '#ffffff'],
      ['#85c8ff', '#d6efff']
    ];
    const bright = sky.gardenBrightness;

    for (let d = 0; d < 28; d++) {
      const cxDrift = carpetRng() * width;
      const depth = carpetRng();
      const hillDip = Math.sin((cxDrift / width) * Math.PI) * 24;
      const cyDrift = height * (0.70 + vShift + depth * 0.25) + hillDip * (1 - depth * 0.6);
      if (cyDrift < height * (0.83 + vShift) && Math.abs(cxDrift - width * 0.495) < width * 0.06) continue;

      const pair = wildDrifts[d % wildDrifts.length];
      const count = 10 + Math.floor(carpetRng() * 14);
      const spreadX = (22 + depth * 44);
      const spreadY = (6 + depth * 12);

      for (let k = 0; k < count; k++) {
        const fx = cxDrift + (carpetRng() - 0.5) * spreadX * 2;
        const fy = cyDrift + (carpetRng() - 0.5) * spreadY * 2;
        const r = (1.1 + depth * 2.4) * (0.75 + carpetRng() * 0.55);

        // Tiny foliage tuft beneath
        c.globalAlpha = (0.28 + depth * 0.35) * bright;
        c.fillStyle = isDay ? '#1d5930' : '#0c2b1e';
        c.beginPath();
        c.ellipse(fx, fy + r * 0.7, r * 1.4, r * 0.7, 0, 0, Math.PI * 2);
        c.fill();

        // Organic flower cluster blotch
        c.globalAlpha = (0.36 + depth * 0.50) * bright;
        c.fillStyle = k % 3 === 0 ? pair[1] : pair[0];
        c.beginPath();
        c.ellipse(fx, fy, r * 1.15, r * 0.82, carpetRng() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;

    // Soft ambient bloom light behind the hero flower
    const heroAura = c.createRadialGradient(width * 0.54, height * 0.44, 10, width * 0.54, height * 0.44, Math.max(width, height) * 0.36);
    heroAura.addColorStop(0, pal.glow);
    heroAura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = heroAura;
    c.beginPath();
    c.arc(width * 0.54, height * 0.44, Math.max(width, height) * 0.36, 0, Math.PI * 2);
    c.fill();

    backdropCache = off;
  }

  // =========================================================================
  // 3. LIVING VALLEY ENVIRONMENT SETUP
  // =========================================================================
  function initGardenEnvironment() {
    stars = [];
    const starCount = Math.min(110, Math.floor((width * height) / 11000));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.52,
        r: 0.55 + Math.random() * 1.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 1.4
      });
    }

    clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: (i / 6) * (width + 240) - 120,
        y: height * (0.05 + Math.random() * 0.25),
        scale: 0.65 + Math.random() * 0.85,
        speed: 0.10 + Math.random() * 0.16,
        variant: i % 3
      });
    }

    // Animated water shimmer glints along the winding valley stream
    streamGlints = [];
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const sx = width * (0.495 + Math.sin(t * Math.PI * 1.8) * 0.032);
      const sy = height * (0.70 + t * 0.14);
      streamGlints.push({
        x: sx,
        y: sy,
        len: 6 + t * 14,
        phase: Math.random() * Math.PI * 2
      });
    }

    const bfColors = [
      ['#ffb8dc', '#fff0f7'],
      ['#ffe082', '#fff9d6'],
      ['#a8dfff', '#eef9ff'],
      ['#ffc49e', '#fff0e6'],
      ['#dfb8ff', '#f7ecff']
    ];
    butterflies = [];
    for (let i = 0; i < 6; i++) {
      butterflies.push({
        x: Math.random() * width,
        y: height * (0.36 + Math.random() * 0.42),
        vx: (Math.random() > 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.52),
        size: 6 + Math.random() * 3.5,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 7.5 + Math.random() * 4.5,
        pathPhase: Math.random() * Math.PI * 2,
        colorMain: bfColors[i % bfColors.length][0],
        colorSpot: bfColors[i % bfColors.length][1]
      });
    }

    birds = [];
    for (let i = 0; i < 5; i++) {
      birds.push({
        x: width * (0.14 + i * 0.05) + Math.random() * 26,
        y: height * (0.18 + (i % 3) * 0.038),
        vx: 0.34 + Math.random() * 0.18,
        span: 6 + Math.random() * 3.2,
        flapPhase: i * 1.15
      });
    }

    fireflies = [];
    const ffCount = Math.min(28, Math.max(16, Math.floor(width / 54)));
    for (let i = 0; i < ffCount; i++) {
      fireflies.push({
        x: Math.random() * width,
        y: height * (0.34 + Math.random() * 0.62),
        r: 2.0 + Math.random() * 4.2,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.07 - Math.random() * 0.20,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 1.5,
        warm: Math.random() > 0.4
      });
    }

    driftingPetals = [];
    for (let i = 0; i < 12; i++) {
      driftingPetals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0.20 + Math.random() * 0.32,
        vy: 0.12 + Math.random() * 0.22,
        size: 4.0 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.016,
        phase: Math.random() * Math.PI * 2
      });
    }

    birthdayLanterns = [];
    for (let i = 0; i < 18; i++) {
      birthdayLanterns.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 5 + Math.random() * 8,
        vy: -0.24 - Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        gold: i % 2 === 0
      });
    }

    // Lush Animated Foreground & Midground Valley Flowers
    bgGardenFlowers = [];
    const gardenColors = [
      ['#e8649b', '#ffbfd9', '#ffe89c'],
      ['#eb7564', '#ffd0bf', '#ffe28a'],
      ['#8f7be0', '#ddd4ff', '#fff0a6'],
      ['#edb43a', '#fff0ad', '#7a3f0c'],
      ['#d94f86', '#ffb8d4', '#ffe28a'],
      ['#e6dbe0', '#ffffff', '#ffd470'],
      ['#5fa8e6', '#d1ecff', '#ffe899']
    ];
    const flowerCount = Math.min(58, Math.max(30, Math.floor(width / 24)));
    const mobileMeadowLift = height > width ? -0.08 : 0;
    for (let i = 0; i < flowerCount; i++) {
      const xFrac = (i + 0.3 + Math.random() * 0.4) / flowerCount;
      if (Math.abs(xFrac - 0.52) < 0.068) continue;

      const depth = Math.random();
      const baseY = height * (0.78 + mobileMeadowLift + depth * 0.28);
      const stemH = (26 + Math.random() * 52) * (0.58 + depth * 0.72);
      const col = gardenColors[i % gardenColors.length];
      bgGardenFlowers.push({
        x: xFrac * width,
        baseY,
        stemH,
        bend: (Math.random() - 0.5) * 20,
        headSize: (6 + Math.random() * 8) * (0.62 + depth * 0.68),
        petalCount: 5 + (i % 3),
        type: i % 3,
        colorDark: col[0],
        colorLight: col[1],
        colorCore: col[2],
        depth,
        alpha: 0.42 + depth * 0.52,
        phase: Math.random() * Math.PI * 2
      });
    }
    bgGardenFlowers.sort((a, b) => a.depth - b.depth);

    // Tapered meadow grass blades
    grassBlades = [];
    const bladeCount = Math.min(96, Math.max(52, Math.floor(width / 14)));
    for (let i = 0; i < bladeCount; i++) {
      grassBlades.push({
        x: (i / bladeCount) * width + (Math.random() - 0.5) * 14,
        h: 24 + Math.random() * 68,
        lean: (Math.random() - 0.5) * 20,
        w: 1.5 + Math.random() * 2.2,
        light: Math.random() > 0.48
      });
    }
  }

  // =========================================================================
  // 4. PHOTOREALISTIC BOTANICAL PETAL & FOLDED LEAF SPRITE BAKER
  // =========================================================================
  function traceRealPetalPath(c, shape, len, hw) {
    c.beginPath();
    c.moveTo(0, 0);
    switch (shape) {
      case 'tulip':
        c.bezierCurveTo(hw * 0.96, -len * 0.14, hw * 1.06, -len * 0.68, 0, -len);
        c.bezierCurveTo(-hw * 1.06, -len * 0.68, -hw * 0.96, -len * 0.14, 0, 0);
        break;
      case 'lotus':
        c.bezierCurveTo(hw * 0.72, -len * 0.22, hw * 0.98, -len * 0.62, 0, -len);
        c.bezierCurveTo(-hw * 0.98, -len * 0.62, -hw * 0.72, -len * 0.22, 0, 0);
        break;
      case 'sakura':
        c.bezierCurveTo(hw * 0.86, -len * 0.22, hw * 1.15, -len * 0.72, hw * 0.34, -len * 0.97);
        c.quadraticCurveTo(hw * 0.10, -len * 0.96, 0, -len * 0.85);
        c.quadraticCurveTo(-hw * 0.10, -len * 0.96, -hw * 0.34, -len * 0.97);
        c.bezierCurveTo(-hw * 1.15, -len * 0.72, -hw * 0.86, -len * 0.22, 0, 0);
        break;
      case 'lily':
      case 'sunflower':
        c.bezierCurveTo(hw * 0.94, -len * 0.26, hw * 0.86, -len * 0.74, 0, -len);
        c.bezierCurveTo(-hw * 0.86, -len * 0.74, -hw * 0.94, -len * 0.26, 0, 0);
        break;
      case 'peony':
        c.bezierCurveTo(hw * 0.84, -len * 0.18, hw * 1.16, -len * 0.56, hw * 0.58, -len * 0.90);
        c.quadraticCurveTo(hw * 0.28, -len * 1.02, 0, -len * 0.94);
        c.quadraticCurveTo(-hw * 0.28, -len * 1.02, -hw * 0.58, -len * 0.90);
        c.bezierCurveTo(-hw * 1.16, -len * 0.56, -hw * 0.84, -len * 0.18, 0, 0);
        break;
      case 'hibiscus':
        c.bezierCurveTo(hw * 0.88, -len * 0.18, hw * 1.20, -len * 0.62, hw * 0.45, -len * 0.95);
        c.quadraticCurveTo(0, -len * 1.04, -hw * 0.45, -len * 0.95);
        c.bezierCurveTo(-hw * 1.20, -len * 0.62, -hw * 0.88, -len * 0.18, 0, 0);
        break;
      case 'magnolia':
        c.bezierCurveTo(hw * 0.76, -len * 0.20, hw * 1.04, -len * 0.68, 0, -len);
        c.bezierCurveTo(-hw * 1.04, -len * 0.68, -hw * 0.76, -len * 0.20, 0, 0);
        break;
      case 'rose':
      default:
        c.bezierCurveTo(hw * 0.94, -len * 0.16, hw * 1.20, -len * 0.62, hw * 0.50, -len * 0.94);
        c.quadraticCurveTo(0, -len * 1.05, -hw * 0.50, -len * 0.94);
        c.bezierCurveTo(-hw * 1.20, -len * 0.62, -hw * 0.94, -len * 0.16, 0, 0);
        break;
    }
    c.closePath();
  }

  /**
   * Draw a photorealistic glass-refraction crystal dewdrop (shadow crescent + bounce glow + specular catchlight)
   */
  function drawRealisticDewdrop(c, dx, dy, r) {
    c.save();
    // Soft contact shadow directly underneath the water droplet
    c.fillStyle = 'rgba(18, 4, 18, 0.28)';
    c.beginPath();
    c.ellipse(dx + r * 0.2, dy + r * 0.55, r * 0.95, r * 0.58, 0.15, 0, Math.PI * 2);
    c.fill();

    // Translucent glass-clear water body with internal bottom light refraction
    const bodyG = c.createRadialGradient(dx + r * 0.15, dy + r * 0.35, r * 0.1, dx, dy, r);
    bodyG.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    bodyG.addColorStop(0.65, 'rgba(255, 240, 248, 0.14)');
    bodyG.addColorStop(1, 'rgba(20, 8, 22, 0.22)');
    c.fillStyle = bodyG;
    c.beginPath();
    c.ellipse(dx, dy, r, r * 0.88, -0.1, 0, Math.PI * 2);
    c.fill();

    // Crisp pinpoint specular highlight on top-left
    c.fillStyle = 'rgba(255, 255, 255, 0.96)';
    c.beginPath();
    c.ellipse(dx - r * 0.32, dy - r * 0.30, r * 0.34, r * 0.22, -0.4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function createPetalSprite(shape, len, hw, pal, layerRatio, showCalligraphy, hasDewdrop) {
    const pad = 16;
    const w = Math.ceil((hw * 2.5 + pad * 2) * dpr);
    const h = Math.ceil((len * 1.15 + pad * 2) * dpr);
    const ox = w / (2 * dpr);
    const oy = (h / dpr) - pad;

    const off = document.createElement('canvas');
    off.width = Math.max(4, w);
    off.height = Math.max(4, h);
    const c = off.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(ox, oy);

    // 1. Multi-stop botanical velvet-silk gradient
    traceRealPetalPath(c, shape, len, hw);
    const grad = c.createLinearGradient(0, 0, 0, -len);
    if (layerRatio < 0.45) {
      grad.addColorStop(0, pal.petalDark);
      grad.addColorStop(0.36, pal.petalMid);
      grad.addColorStop(0.80, pal.petalLight);
      grad.addColorStop(1, pal.petalTip);
    } else {
      grad.addColorStop(0, pal.petalMid);
      grad.addColorStop(0.50, pal.petalLight);
      grad.addColorStop(1, pal.petalTip);
    }
    c.fillStyle = grad;
    c.fill();

    c.save();
    c.clip();

    // 2. Realistic 3D cupped curvature light & shadow
    const cupLight = c.createLinearGradient(-hw, -len * 0.5, hw, -len * 0.5);
    cupLight.addColorStop(0, 'rgba(22, 5, 24, 0.26)');
    cupLight.addColorStop(0.28, 'rgba(255, 255, 255, 0.20)');
    cupLight.addColorStop(0.52, 'rgba(255, 255, 255, 0.04)');
    cupLight.addColorStop(0.78, 'rgba(255, 248, 252, 0.12)');
    cupLight.addColorStop(1, 'rgba(22, 5, 24, 0.22)');
    c.fillStyle = cupLight;
    c.fillRect(-hw * 1.4, -len * 1.1, hw * 2.8, len * 1.2);

    // Subsurface sunlight translucency near upper petal lip
    const tipGlow = c.createRadialGradient(0, -len * 0.85, 2, 0, -len * 0.85, hw * 1.1);
    tipGlow.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    tipGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = tipGlow;
    c.fillRect(-hw * 1.4, -len * 1.1, hw * 2.8, len * 1.2);

    // Rich deep botanical throat shadow at base
    const baseShadow = c.createRadialGradient(0, 4, 2, 0, 0, len * 0.52);
    baseShadow.addColorStop(0, 'rgba(28, 4, 20, 0.46)');
    baseShadow.addColorStop(1, 'rgba(28, 4, 20, 0)');
    c.fillStyle = baseShadow;
    c.fillRect(-hw * 1.4, -len, hw * 2.8, len + 10);

    // 3. Fine silk botanical micro-striations (16 delicate hairline veins!)
    c.lineWidth = 0.55;
    for (let v = -7; v <= 7; v++) {
      const frac = v / 7;
      c.strokeStyle = v % 2 === 0 ? pal.vein : 'rgba(255, 255, 255, 0.14)';
      c.beginPath();
      c.moveTo(frac * hw * 0.08, -2);
      c.quadraticCurveTo(
        frac * hw * 0.72,
        -len * 0.48,
        frac * hw * 0.86,
        -len * (0.94 - Math.abs(frac) * 0.16)
      );
      c.stroke();
    }

    if (shape === 'lily') {
      // Realistic Stargazer Lily vibrant rose-blush central band + dark crimson speckles!
      const stripe = c.createLinearGradient(0, 0, 0, -len * 0.85);
      stripe.addColorStop(0, 'rgba(218, 46, 110, 0.58)');
      stripe.addColorStop(0.65, 'rgba(244, 118, 168, 0.36)');
      stripe.addColorStop(1, 'rgba(255, 210, 230, 0)');
      c.fillStyle = stripe;
      c.beginPath();
      c.ellipse(0, -len * 0.42, hw * 0.34, len * 0.42, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#8c1545';
      c.globalAlpha = 0.62;
      for (let i = 0; i < 16; i++) {
        const sx = Math.sin(i * 3.7) * hw * 0.28;
        const sy = -len * (0.14 + (i / 16) * 0.46);
        c.beginPath();
        c.arc(sx, sy, 1.2 + (i % 2) * 0.65, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Palette-aware contrast so "Nikita I love you" is ALWAYS clearly visible on both pale & deep petals!
    if (showCalligraphy && hw >= 22) {
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const hex = pal.petalLight.replace('#', '');
      const rCol = parseInt(hex.substring(0, 2), 16) || 200;
      const gCol = parseInt(hex.substring(2, 4), 16) || 200;
      const bCol = parseInt(hex.substring(4, 6), 16) || 200;
      const lum = (0.299 * rCol + 0.587 * gCol + 0.114 * bCol);
      const fontSize = Math.max(8.6, Math.min(12.2, hw * 0.22));
      c.font = `italic 600 ${fontSize.toFixed(1)}px "Cormorant Garamond", Georgia, serif`;
      c.fillStyle = lum > 205 ? 'rgba(138, 32, 74, 0.72)' : 'rgba(255, 253, 255, 0.88)';
      c.fillText('Nikita I love you', 0, -len * 0.56, hw * 1.48);
      c.restore();
    }

    // Photorealistic crystal water dewdrop
    if (hasDewdrop) {
      drawRealisticDewdrop(c, hw * 0.28, -len * 0.66, Math.max(3.2, hw * 0.085));
    }

    c.restore();

    // 4. Delicate sunlit rolled-edge petal highlight
    traceRealPetalPath(c, shape, len, hw);
    c.strokeStyle = 'rgba(255, 252, 254, 0.52)';
    c.lineWidth = 1.0;
    c.stroke();

    return { canvas: off, ox, oy, w: w / dpr, h: h / dpr };
  }

  /**
   * Realistic 3D folded botanical leaf (lit half + shaded half across central midrib + natural veins)
   */
  function createLeafSprite(len, hw, pal) {
    const pad = 10;
    const w = Math.ceil((hw * 2.5 + pad * 2) * dpr);
    const h = Math.ceil((len * 1.12 + pad * 2) * dpr);
    const ox = w / (2 * dpr);
    const oy = (h / dpr) - pad;

    const off = document.createElement('canvas');
    off.width = Math.max(4, w);
    off.height = Math.max(4, h);
    const c = off.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(ox, oy);

    // Right sunlit half of folded leaf
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(hw * 1.12, -len * 0.26, hw * 0.94, -len * 0.72, 0, -len);
    c.lineTo(0, 0);
    c.closePath();
    const gRight = c.createLinearGradient(0, 0, hw, -len);
    gRight.addColorStop(0, pal.stemDark);
    gRight.addColorStop(0.55, pal.stemLight);
    gRight.addColorStop(1, '#b6f2c7');
    c.fillStyle = gRight;
    c.fill();

    // Left shaded half of folded leaf (gives instant 3D realism!)
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-hw * 1.08, -len * 0.26, -hw * 0.90, -len * 0.72, 0, -len);
    c.lineTo(0, 0);
    c.closePath();
    const gLeft = c.createLinearGradient(0, 0, -hw, -len);
    gLeft.addColorStop(0, '#123824');
    gLeft.addColorStop(0.65, pal.stemDark);
    gLeft.addColorStop(1, pal.stemLight);
    c.fillStyle = gLeft;
    c.fill();

    // Delicate midrib & branching botanical veins
    c.strokeStyle = 'rgba(218, 255, 230, 0.52)';
    c.lineWidth = 1.0;
    c.beginPath();
    c.moveTo(0, -1);
    c.lineTo(0, -len * 0.94);
    c.stroke();

    c.lineWidth = 0.65;
    c.strokeStyle = 'rgba(218, 255, 230, 0.36)';
    c.beginPath();
    for (let i = 1; i <= 5; i++) {
      const f = i * 0.16;
      const y = -len * f;
      const vw = hw * Math.sin(f * Math.PI) * 0.78;
      c.moveTo(0, y);
      c.quadraticCurveTo(vw * 0.5, y - 3, vw, y - 11);
      c.moveTo(0, y);
      c.quadraticCurveTo(-vw * 0.5, y - 3, -vw, y - 11);
    }
    c.stroke();

    return { canvas: off, ox, oy, w: w / dpr, h: h / dpr };
  }

  function buildFlowerSprites(flower) {
    const rng = Data.createRng(flower.seed ^ 0x517cc1b7);
    const sp = flower.species;
    const pal = flower.palette;
    const refR = 162 * flower.globalScale;

    const layers = sp.layers.map((layer, lIdx) => {
      const len = refR * layer.len;
      const hw = refR * layer.wid * 0.52;
      const layerRatio = sp.layers.length > 1 ? lIdx / (sp.layers.length - 1) : 0.5;

      const spriteMain = createPetalSprite(sp.petalShape, len, hw, pal, layerRatio, true, false);
      const spriteDew = createPetalSprite(sp.petalShape, len, hw, pal, layerRatio, true, true);

      const petals = [];
      for (let i = 0; i < layer.count; i++) {
        let targetAngle;
        let budAngle;
        if (sp.style === 'chalice') {
          targetAngle = layer.spreads[i % layer.spreads.length];
          budAngle = targetAngle * 0.18;
        } else if (sp.style === 'lotus-cup') {
          const frac = layer.count > 1 ? (i / (layer.count - 1)) * 2 - 1 : 0;
          targetAngle = frac * layer.spread;
          budAngle = frac * 0.18;
        } else {
          const offset = layer.offset || (lIdx * 0.55);
          targetAngle = offset + (i / layer.count) * Math.PI * 2 + (rng() - 0.5) * 0.05;
          budAngle = targetAngle;
        }

        petals.push({
          targetAngle,
          budAngle,
          sprite: (lIdx <= 1 && i % 3 === 0) ? spriteDew : spriteMain,
          delay: lIdx * 0.14 + (i / Math.max(1, layer.count)) * 0.10,
          swayPhase: rng() * Math.PI * 2,
          scaleVar: 0.96 + rng() * 0.08
        });
      }

      return { tiltY: layer.tiltY || 1, petals };
    });

    const leafSpriteBig = createLeafSprite(96, 28, pal);
    const leafSpriteSmall = createLeafSprite(74, 22, pal);

    const leaves = [
      { tPos: 0.48, side: -1, angle: -0.78, sprite: leafSpriteBig, delay: 0.12 },
      { tPos: 0.56, side: 1, angle: 0.82, sprite: leafSpriteBig, delay: 0.18 },
      { tPos: 0.70, side: -1, angle: -0.68, sprite: leafSpriteSmall, delay: 0.24 },
      { tPos: 0.76, side: 1, angle: 0.72, sprite: leafSpriteSmall, delay: 0.28 }
    ];

    const stamens = [];
    for (let i = 0; i < sp.stamenCount; i++) {
      stamens.push({
        angle: (i / Math.max(1, sp.stamenCount)) * Math.PI * 2 + rng() * 0.18,
        len: refR * (sp.centerRadius + 0.12 + rng() * 0.14),
        phase: rng() * Math.PI * 2
      });
    }

    return { refR, layers, leaves, stamens };
  }

  // =========================================================================
  // 5. LOAD ANY REAL DATE & SWEET CLICK SURPRISES
  // =========================================================================
  function loadDate(dateObj, animateBloom = true) {
    activeDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    activeFlower = Data.getFlowerForDate(activeDate);

    applySkyThemeUI();
    applyPaletteCSS(activeFlower.palette);
    buildCloudSprites();
    buildBackdropCache();
    flowerSprites = buildFlowerSprites(activeFlower);

    const dateStr = activeFlower.dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    const isToday = isSameDate(activeDate, todayDate);
    elDateLabel.textContent = isToday ? `${dateStr} (Today)` : dateStr;
    elDayCounter.textContent = `Bloom ${activeFlower.dayOfYear} of ${activeFlower.totalDays}`;
    elSpeciesBadge.textContent = activeFlower.speciesName;
    elFlowerTitle.textContent = activeFlower.title;
    elFlowerNote.textContent = activeFlower.note;

    const sp = activeFlower.special;
    elFlowerCard.classList.remove('is-birthday', 'is-milestone');
    if (sp) {
      elForYouTag.textContent = sp.tag;
      if (sp.type === 'birthday') {
        elFlowerCard.classList.add('is-birthday');
        elBirthdayTags.hidden = false;
      } else {
        elFlowerCard.classList.add('is-milestone');
        elBirthdayTags.hidden = true;
      }
    } else {
      elForYouTag.textContent = "Today's Note";
      elBirthdayTags.hidden = true;
    }

    elFlowerCard.classList.remove('card-refresh');
    void elFlowerCard.offsetWidth;
    elFlowerCard.classList.add('card-refresh');

    btnToday.classList.toggle('active', isToday);

    if (animateBloom) {
      bloomElapsed = 0;
      if (Sound && Sound.isEnabled) Sound.playBloomShimmer();
    }
  }

  function stepDays(delta) {
    loadDate(new Date(activeDate.getFullYear(), activeDate.getMonth(), activeDate.getDate() + delta), true);
  }

  function spawnLoveSurprise(clientX, clientY) {
    if (!hasTappedOnce) {
      hasTappedOnce = true;
      elTapHint.classList.add('hidden');
    }
    if (Sound && Sound.isEnabled) {
      Sound.resumeIfNeeded();
      Sound.playTapChime();
    }

    const pal = activeFlower.palette;
    const phrases = Data.CLICK_LOVE_WORDS;

    const primaryPhrase = phrases[clickPhraseCursor % phrases.length];
    clickPhraseCursor++;
    const secondaryPhrase = phrases[(clickPhraseCursor + 2) % phrases.length];

    const wordConfigs = [
      { text: primaryPhrase, dx: 0, dy: -8, vx: (Math.random() - 0.5) * 0.45, vy: -1.12, size: 22 },
      { text: secondaryPhrase, dx: (Math.random() > 0.5 ? 28 : -28), dy: 12, vx: (Math.random() - 0.5) * 0.80, vy: -0.80, size: 16 }
    ];

    wordConfigs.forEach((wc) => {
      burstItems.push({
        kind: 'word',
        x: clientX + wc.dx,
        y: clientY + wc.dy,
        vx: wc.vx,
        vy: wc.vy,
        text: wc.text,
        size: wc.size,
        rot: (Math.random() - 0.5) * 0.14,
        life: 1.0,
        decay: 0.0085
      });
    });

    const heartColors = ['#ff5c93', '#ff8fb8', '#ff4d6d', '#ffc2d9', '#ffe082'];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 0.72 + Math.random() * 1.60;
      burstItems.push({
        kind: 'heart',
        x: clientX,
        y: clientY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.20,
        size: 5 + Math.random() * 5.2,
        color: heartColors[i % heartColors.length],
        phase: Math.random() * Math.PI * 2,
        life: 1.0,
        decay: 0.010 + Math.random() * 0.006
      });
    }

    for (let i = 0; i < 8; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.75 + Math.random() * 1.95;
      burstItems.push({
        kind: 'petal',
        x: clientX,
        y: clientY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.85,
        size: 4 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.07,
        color: i % 2 === 0 ? pal.petalLight : pal.petalTip,
        life: 1.0,
        decay: 0.012 + Math.random() * 0.008
      });
    }
  }

  // =========================================================================
  // 6. REALISTIC 60FPS RENDER HELPERS
  // =========================================================================
  function drawSculptedHeart(c, x, y, size) {
    c.beginPath();
    const t = size * 0.36;
    c.moveTo(x, y + t);
    c.bezierCurveTo(x, y, x - size, y, x - size, y + t);
    c.bezierCurveTo(x - size, y + size * 0.98, x, y + size * 1.32, x, y + size * 1.62);
    c.bezierCurveTo(x, y + size * 1.32, x + size, y + size * 0.98, x + size, y + t);
    c.bezierCurveTo(x + size, y, x, y, x, y + t);
    c.closePath();
    c.fill();
  }

  /**
   * Realistic 3D Cylindrical Tapering Botanical Stem
   */
  function drawCylindricalStem(c, p0, p1, p2, p3, stemP, pal, scale) {
    if (stemP <= 0.01) return;
    const steps = 32;
    const maxStep = Math.max(2, Math.floor(steps * stemP));
    const leftPts = [];
    const rightPts = [];
    const hiPts = [];

    for (let i = 0; i <= maxStep; i++) {
      const t = i / steps;
      const pt = cubicBezierPoint(p0, p1, p2, p3, t);
      const tan = cubicBezierTangent(p0, p1, p2, p3, t);
      const nx = -Math.sin(tan);
      const ny = Math.cos(tan);
      // Naturally thicker near the garden floor, slender near the calyx neck
      const halfThick = (4.6 - t * 2.1) * scale;
      leftPts.push({ x: pt.x - nx * halfThick, y: pt.y - ny * halfThick });
      rightPts.push({ x: pt.x + nx * halfThick, y: pt.y + ny * halfThick });
      hiPts.push({ x: pt.x + nx * halfThick * 0.36, y: pt.y + ny * halfThick * 0.36 });
    }

    c.beginPath();
    c.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < leftPts.length; i++) c.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = rightPts.length - 1; i >= 0; i--) c.lineTo(rightPts[i].x, rightPts[i].y);
    c.closePath();

    const sg = c.createLinearGradient(p0.x - 10, p0.y, p3.x + 12, p3.y);
    sg.addColorStop(0, '#123622');
    sg.addColorStop(0.5, pal.stemDark);
    sg.addColorStop(1, pal.stemLight);
    c.fillStyle = sg;
    c.fill();

    // Cylindrical sunlit rim highlight along right edge of stem
    c.beginPath();
    c.moveTo(hiPts[0].x, hiPts[0].y);
    for (let i = 1; i < hiPts.length; i++) c.lineTo(hiPts[i].x, hiPts[i].y);
    c.strokeStyle = 'rgba(182, 245, 200, 0.42)';
    c.lineWidth = 1.4 * scale;
    c.lineCap = 'round';
    c.stroke();
  }

  function drawDetailedButterfly(c, bf, timeSec, alpha) {
    const flap = Math.abs(Math.sin(timeSec * bf.wingSpeed + bf.wingPhase));
    const ww = bf.size * (0.24 + 0.76 * flap);

    c.save();
    c.translate(bf.x, bf.y);
    c.rotate(bf.vx >= 0 ? 0.16 : -0.16);
    c.globalAlpha = alpha * 0.92;

    // Forewings & Hindwings with subtle dark rim
    c.fillStyle = bf.colorMain;
    c.strokeStyle = 'rgba(42, 22, 38, 0.35)';
    c.lineWidth = 0.7;

    for (let side of [-1, 1]) {
      c.beginPath();
      c.ellipse(side * ww * 0.56, -bf.size * 0.24, ww * 0.72, bf.size * 0.56, side * 0.35, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.beginPath();
      c.ellipse(side * ww * 0.40, bf.size * 0.34, ww * 0.50, bf.size * 0.42, -side * 0.30, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Luminous inner wing spot
      c.fillStyle = bf.colorSpot;
      c.beginPath();
      c.arc(side * ww * 0.58, -bf.size * 0.26, ww * 0.22, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = bf.colorMain;
    }

    // Slender thorax
    c.fillStyle = 'rgba(34, 20, 38, 0.88)';
    c.beginPath();
    c.ellipse(0, 0, 1.0, bf.size * 0.46, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawBackgroundGarden(c, timeSec, brightness) {
    const isDay = activeSkyTheme.id === 'day';

    // Coherent rolling breeze wave across the valley flowers!
    for (let i = 0; i < bgGardenFlowers.length; i++) {
      const f = bgGardenFlowers[i];
      const windWave = Math.sin(timeSec * 1.05 + f.x * 0.0065) * (3.2 + f.depth * 4.8);
      const topX = f.x + f.bend + windWave;
      const topY = f.baseY - f.stemH;

      c.save();
      c.globalAlpha = f.alpha * brightness;

      c.beginPath();
      c.moveTo(f.x, f.baseY + 8);
      c.quadraticCurveTo(f.x + f.bend * 0.4, f.baseY - f.stemH * 0.5, topX, topY);
      c.strokeStyle = isDay ? '#266e3f' : (f.depth > 0.5 ? '#265c42' : '#193d2f');
      c.lineWidth = 1.0 + f.depth * 1.2;
      c.stroke();

      c.translate(topX, topY);
      c.rotate(windWave * 0.022);
      const r = f.headSize;

      if (f.type === 1) {
        c.fillStyle = f.colorDark;
        c.beginPath();
        c.ellipse(-r * 0.28, -r * 0.35, r * 0.40, r * 0.72, -0.24, 0, Math.PI * 2);
        c.ellipse(r * 0.28, -r * 0.35, r * 0.40, r * 0.72, 0.24, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = f.colorLight;
        c.beginPath();
        c.ellipse(0, -r * 0.42, r * 0.38, r * 0.75, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = f.colorDark;
        for (let p = 0; p < f.petalCount; p++) {
          const a = (p / f.petalCount) * Math.PI * 2;
          c.beginPath();
          c.ellipse(Math.cos(a) * r * 0.50, Math.sin(a) * r * 0.42, r * 0.45, r * 0.27, a, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = f.colorLight;
        for (let p = 0; p < f.petalCount; p++) {
          const a = (p / f.petalCount) * Math.PI * 2 + 0.25;
          c.beginPath();
          c.ellipse(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.28, r * 0.30, r * 0.18, a, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = f.colorCore;
        c.beginPath();
        c.arc(0, 0, r * 0.23, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // Coherent wind-rippled foreground tapered meadow grass
    c.save();
    for (let i = 0; i < grassBlades.length; i++) {
      const g = grassBlades[i];
      const sway = Math.sin(timeSec * 1.15 + g.x * 0.008) * 7.5;
      const tipX = g.x + g.lean + sway;
      const tipY = height - g.h;
      c.fillStyle = isDay
        ? (g.light ? 'rgba(66, 152, 84, 0.56)' : 'rgba(28, 92, 48, 0.68)')
        : (g.light ? 'rgba(46, 114, 76, 0.40)' : 'rgba(18, 56, 38, 0.62)');
      c.beginPath();
      c.moveTo(g.x - g.w, height + 4);
      c.quadraticCurveTo(g.x + g.lean * 0.4, height - g.h * 0.5, tipX, tipY);
      c.quadraticCurveTo(g.x + g.w + g.lean * 0.4, height - g.h * 0.5, g.x + g.w, height + 4);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function drawHeroCenter(c, sp, pal, sprites, centerP, timeSec) {
    if (centerP <= 0.01) return;
    const p = easeOutQuart(clamp01(centerP));
    const coreR = sprites.refR * sp.centerRadius;

    c.save();
    c.scale(p, p);

    if (sp.centerType === 'disc') {
      const dg = c.createRadialGradient(0, 0, 2, 0, 0, coreR);
      dg.addColorStop(0, '#3d1c08');
      dg.addColorStop(0.62, pal.centerDark);
      dg.addColorStop(0.90, pal.centerLight);
      dg.addColorStop(1, pal.petalDark);
      c.fillStyle = dg;
      c.beginPath();
      c.arc(0, 0, coreR, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = 'rgba(255, 232, 165, 0.55)';
      for (let i = 0; i < 64; i++) {
        const a = i * 2.39996;
        const r = Math.sqrt(i / 64) * coreR * 0.88;
        c.beginPath();
        c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.6, 0, Math.PI * 2);
        c.fill();
      }
    } else if (sp.centerType === 'hibiscus-pistil') {
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(8, -coreR * 1.4, 2, -coreR * 3.1);
      c.strokeStyle = pal.petalTip;
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      c.stroke();

      c.fillStyle = pal.centerLight;
      for (let i = 0; i < 14; i++) {
        const y = -coreR * (1.4 + (i / 14) * 1.6);
        const side = i % 2 === 0 ? 1 : -1;
        c.beginPath();
        c.arc(2 + side * (5 + (i % 3) * 2), y, 2.5, 0, Math.PI * 2);
        c.fill();
      }
    } else if (sp.centerType === 'rosebud') {
      // Realistic coiled spiral inner rosebud heart!
      const rg = c.createRadialGradient(0, 0, 2, 0, 0, coreR * 1.48);
      rg.addColorStop(0, pal.petalDark);
      rg.addColorStop(0.62, pal.petalMid);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, coreR * 1.48, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = 'rgba(255, 236, 244, 0.52)';
      c.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) {
        const sa = k * 2.1;
        c.beginPath();
        c.arc(0, 0, coreR * (0.36 + k * 0.20), sa, sa + 2.4);
        c.stroke();
      }
    } else {
      for (let i = 0; i < sprites.stamens.length; i++) {
        const st = sprites.stamens[i];
        const ang = st.angle + Math.sin(timeSec * 1.4 + st.phase) * 0.04;
        const tx = Math.cos(ang) * st.len;
        const ty = Math.sin(ang) * st.len * 0.86;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(tx * 0.5, ty * 0.5 - 6, tx, ty);
        c.strokeStyle = 'rgba(255, 240, 200, 0.72)';
        c.lineWidth = sp.centerType === 'lily-stamens' ? 1.8 : 1.05;
        c.stroke();

        c.fillStyle = pal.centerLight;
        c.beginPath();
        c.ellipse(tx, ty, sp.centerType === 'lily-stamens' ? 4.4 : 2.4, 2.0, ang, 0, Math.PI * 2);
        c.fill();
      }

      const cg = c.createRadialGradient(0, 0, 1, 0, 0, coreR * 1.35);
      cg.addColorStop(0, pal.centerLight);
      cg.addColorStop(0.55, pal.centerDark);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = cg;
      c.beginPath();
      c.arc(0, 0, coreR * 1.35, 0, Math.PI * 2);
      c.fill();
    }

    // Soft, intimate "Nikita I love you" resting gently in the heart of the flower
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255, 253, 255, 0.96)';
    c.font = `700 ${Math.max(12, coreR * 0.50).toFixed(1)}px "Dancing Script", cursive`;
    c.fillText('Nikita', 0, -4);
    c.font = `500 ${Math.max(9.5, coreR * 0.34).toFixed(1)}px "Dancing Script", cursive`;
    c.fillStyle = 'rgba(255, 244, 215, 0.94)';
    c.fillText('I love you', 0, coreR * 0.34);

    c.restore();
  }

  function renderScene(c, w, h, nowMs, dtMs, isExport = false) {
    const timeSec = nowMs * 0.001;
    const elapsed = isExport ? BLOOM_DURATION + 1000 : bloomElapsed;
    const normBloom = clamp01(elapsed / BLOOM_DURATION);
    const flower = activeFlower;
    const sp = flower.species;
    const pal = flower.palette;
    const sky = activeSkyTheme;
    const sprites = flowerSprites;
    const isBirthday = Boolean(flower.special && flower.special.type === 'birthday');
    const step = Math.min(2.0, dtMs / 16.6667);

    // 1. Blit Realistic Alpine Valley of Flowers Backdrop
    if (isExport) buildBackdropCache();
    if (backdropCache) {
      c.drawImage(backdropCache, 0, 0, w, h);
    }

    // 2. Twinkling stars + occasional shooting star
    if (sky.starsAlpha > 0) {
      c.fillStyle = '#ffffff';
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
        c.globalAlpha = tw * 0.75 * sky.starsAlpha;
        c.beginPath();
        c.arc(s.x - smoothPointerX * 7, s.y - smoothPointerY * 4, s.r, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;

      if (!isExport && sky.starsAlpha >= 0.6) {
        if (!shootingStar && nowMs > nextShootingStarAt) {
          shootingStar = {
            x: w * (0.15 + Math.random() * 0.55),
            y: h * (0.06 + Math.random() * 0.20),
            vx: 5.5 + Math.random() * 2.5,
            vy: 2.0 + Math.random() * 1.4,
            life: 1.0
          };
          nextShootingStarAt = nowMs + 6500 + Math.random() * 5500;
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx * step;
          shootingStar.y += shootingStar.vy * step;
          shootingStar.life -= 0.022 * step;
          if (shootingStar.life <= 0) {
            shootingStar = null;
          } else {
            const sg = c.createLinearGradient(
              shootingStar.x, shootingStar.y,
              shootingStar.x - shootingStar.vx * 14, shootingStar.y - shootingStar.vy * 14
            );
            sg.addColorStop(0, `rgba(255, 252, 235, ${shootingStar.life})`);
            sg.addColorStop(1, 'rgba(255, 252, 235, 0)');
            c.strokeStyle = sg;
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(shootingStar.x, shootingStar.y);
            c.lineTo(shootingStar.x - shootingStar.vx * 14, shootingStar.y - shootingStar.vy * 14);
            c.stroke();
          }
        }
      }
    }

    // 3. Soft Volumetric Feathered Clouds Drifting Across the Sky
    if (!isExport && cloudSprites.length > 0) {
      for (let i = 0; i < clouds.length; i++) {
        const cl = clouds[i];
        cl.x += cl.speed * step;
        if (cl.x > w + 260) cl.x = -260;
        const spr = cloudSprites[cl.variant % cloudSprites.length];
        c.drawImage(
          spr,
          cl.x - smoothPointerX * 11,
          cl.y,
          spr.width * cl.scale,
          spr.height * cl.scale
        );
      }
    }

    // 4. Shimmering Water Glints on the Winding Valley Stream
    if (!isExport) {
      c.save();
      c.strokeStyle = sky.id === 'day' ? 'rgba(255, 255, 255, 0.72)' : (sky.id === 'sunset' ? 'rgba(255, 224, 165, 0.66)' : 'rgba(220, 235, 255, 0.44)');
      c.lineWidth = 1.2;
      c.lineCap = 'round';
      for (let i = 0; i < streamGlints.length; i++) {
        const sg = streamGlints[i];
        const shimmer = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(timeSec * 2.2 + sg.phase));
        c.globalAlpha = shimmer * 0.65;
        c.beginPath();
        c.moveTo(sg.x - sg.len * 0.5, sg.y);
        c.lineTo(sg.x + sg.len * 0.5, sg.y);
        c.stroke();
      }
      c.restore();
    }

    // 5. Distant Gliding Birds (Morning / Dawn / Sunset)
    if (!isExport && sky.birdsAlpha > 0) {
      c.save();
      c.strokeStyle = sky.id === 'day' ? 'rgba(32, 62, 92, 0.52)' : 'rgba(54, 24, 44, 0.62)';
      c.lineWidth = 1.35;
      c.globalAlpha = sky.birdsAlpha;
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        b.x += b.vx * step;
        if (b.x > w + 40) {
          b.x = -40;
          b.y = h * (0.16 + Math.random() * 0.20);
        }
        const wingY = Math.sin(timeSec * 4.5 + b.flapPhase) * 3.4;
        c.beginPath();
        c.moveTo(b.x - b.span, b.y + wingY);
        c.quadraticCurveTo(b.x - b.span * 0.4, b.y - 3, b.x, b.y);
        c.quadraticCurveTo(b.x + b.span * 0.4, b.y - 3, b.x + b.span, b.y + wingY);
        c.stroke();
      }
      c.restore();
    }

    // 6. Living Swaying Valley Flowers & Coherent Wind-Rippled Meadow Grass
    drawBackgroundGarden(c, timeSec, sky.gardenBrightness);

    // 7. Special Birthday Warm Rising Lanterns
    if (!isExport && isBirthday) {
      for (let i = 0; i < birthdayLanterns.length; i++) {
        const bl = birthdayLanterns[i];
        bl.y += bl.vy * step;
        bl.x += Math.sin(timeSec * 0.75 + bl.phase) * 0.3 * step;
        if (bl.y < -30) {
          bl.y = h + 30;
          bl.x = Math.random() * w;
        }
        const lg = c.createRadialGradient(bl.x, bl.y, 1, bl.x, bl.y, bl.r * 2.4);
        lg.addColorStop(0, bl.gold ? 'rgba(255, 240, 175, 0.88)' : 'rgba(255, 190, 225, 0.84)');
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = lg;
        c.beginPath();
        c.arc(bl.x, bl.y, bl.r * 2.4, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 8. Detailed Fluttering Butterflies (Morning / Dawn / Sunset)
    if (!isExport && sky.butterfliesAlpha > 0) {
      for (let i = 0; i < butterflies.length; i++) {
        const bf = butterflies[i];
        bf.x += bf.vx * step;
        bf.y += Math.sin(timeSec * 1.4 + bf.pathPhase) * 0.48 * step;
        if (bf.x > w + 40) {
          bf.x = -40;
          bf.y = h * (0.36 + Math.random() * 0.42);
        } else if (bf.x < -40) {
          bf.x = w + 40;
          bf.y = h * (0.36 + Math.random() * 0.42);
        }
        drawDetailedButterfly(c, bf, timeSec, sky.butterfliesAlpha);
      }
    }

    // 9. Warm Glowing Fireflies (Night / Twilight / Dusk)
    if (!isExport && sky.firefliesAlpha > 0) {
      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        f.x += (f.vx + Math.sin(timeSec * 0.65 + f.phase) * 0.22) * step;
        f.y += f.vy * step;
        if (f.y < h * 0.14) {
          f.y = h * 0.96;
          f.x = Math.random() * w;
        }
        if (f.x < -15) f.x = w + 15;
        if (f.x > w + 15) f.x = -15;

        const pulse = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(timeSec * f.speed + f.phase));
        const fg = c.createRadialGradient(f.x, f.y, 0.2, f.x, f.y, f.r * 2.2);
        fg.addColorStop(0, f.warm ? 'rgba(255, 245, 195, 0.92)' : 'rgba(255, 215, 238, 0.88)');
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = pulse * 0.75 * sky.firefliesAlpha;
        c.fillStyle = fg;
        c.beginPath();
        c.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // 10. TODAY'S PHOTOREALISTIC HERO FLOWER (Framed cleanly above note card on mobile!)
    const minDim = Math.min(w, h);
    const isMobile = w < 768;
    const flowerScale = isMobile
      ? clamp01(minDim / 520) * 0.52 + 0.32
      : clamp01(minDim / 640) * 0.52 + 0.56;

    const headBaseX = w * 0.5 + (isMobile ? 0 : w * 0.08) + smoothPointerX * 10;
    const headBaseY = h * (isMobile ? 0.31 : 0.44) + smoothPointerY * 7;

    c.save();
    if (!isExport && Math.abs(currentZoom - 1) > 0.002) {
      c.translate(headBaseX, headBaseY);
      c.scale(currentZoom, currentZoom);
      c.translate(-headBaseX, -headBaseY);
    }

    const breeze = Math.sin(timeSec * 0.85) * 7.2 + Math.sin(timeSec * 0.38) * 3.4;
    const headX = headBaseX + breeze;
    const headY = headBaseY + Math.abs(breeze) * 0.14;

    const stemP0 = { x: headBaseX - flower.stemBend * 46, y: h + 18 };
    const stemP1 = { x: headBaseX - flower.stemBend * 74, y: h * 0.78 };
    const stemP2 = { x: headX + flower.stemBend * 52, y: headY + (h - headY) * 0.42 };
    const stemP3 = { x: headX, y: headY + (sp.style === 'chalice' || sp.style === 'lotus-cup' ? 28 : 10) };

    // Realistic 3D Cylindrical Tapering Stem
    const stemP = easeOutQuart(clamp01(normBloom / 0.30));
    drawCylindricalStem(c, stemP0, stemP1, stemP2, stemP3, stemP, pal, flowerScale);

    // 3D Folded Veined Botanical Leaves
    for (let i = 0; i < sprites.leaves.length; i++) {
      const lf = sprites.leaves[i];
      const lp = easeOutQuart(clamp01((normBloom - lf.delay) / 0.26));
      if (lp <= 0.01) continue;
      const pt = cubicBezierPoint(stemP0, stemP1, stemP2, stemP3, lf.tPos);
      const tan = cubicBezierTangent(stemP0, stemP1, stemP2, stemP3, lf.tPos);
      c.save();
      c.translate(pt.x, pt.y);
      c.rotate(tan + Math.PI / 2 + lf.angle + Math.sin(timeSec * 1.05 + i) * 0.03);
      c.scale(lp * flowerScale, lp * flowerScale);
      c.drawImage(lf.sprite.canvas, -lf.sprite.ox, -lf.sprite.oy, lf.sprite.w, lf.sprite.h);
      c.restore();
    }

    // Sculpted Green Calyx Sepals cupping the flower neck
    const calyxP = easeOutCubic(clamp01((normBloom - 0.16) / 0.24));
    if (calyxP > 0.01) {
      c.save();
      c.translate(stemP3.x, stemP3.y);
      c.scale(flowerScale * calyxP, flowerScale * calyxP);
      for (let s = -2; s <= 2; s++) {
        c.save();
        c.rotate(s * 0.44);
        const sepG = c.createLinearGradient(0, 6, 0, -30);
        sepG.addColorStop(0, '#123824');
        sepG.addColorStop(1, pal.stemLight);
        c.fillStyle = sepG;
        c.beginPath();
        c.moveTo(0, 6);
        c.quadraticCurveTo(9, -12, 0, -30);
        c.quadraticCurveTo(-9, -12, 0, 6);
        c.fill();
        c.restore();
      }
      c.restore();
    }

    const headP = clamp01((normBloom - 0.16) / 0.84);
    if (headP > 0.005) {
      c.save();
      c.translate(headX, headY + (sp.style === 'chalice' || sp.style === 'lotus-cup' ? 24 : 0));
      c.scale(flowerScale, flowerScale);

      const haloR = sprites.refR * (isBirthday ? 1.8 : 1.55) * easeOutCubic(headP);
      const halo = c.createRadialGradient(0, 0, 8, 0, 0, Math.max(10, haloR));
      halo.addColorStop(0, pal.glow);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo;
      c.beginPath();
      c.arc(0, 0, Math.max(10, haloR), 0, Math.PI * 2);
      c.fill();

      for (let l = 0; l < sprites.layers.length; l++) {
        const layer = sprites.layers[l];
        c.save();
        if (layer.tiltY !== 1) c.scale(1, layer.tiltY);

        for (let p = 0; p < layer.petals.length; p++) {
          const pet = layer.petals[p];
          const rawP = clamp01((normBloom - (0.18 + pet.delay)) / 0.48);
          if (rawP <= 0.004) continue;

          const smoothP = easeOutQuart(rawP);
          const angle =
            pet.budAngle +
            (pet.targetAngle - pet.budAngle) * easeInOutSine(rawP) +
            Math.sin(timeSec * 0.78 + pet.swayPhase) * 0.014;

          const breathe = 1 + Math.sin(timeSec * 1.1 + pet.swayPhase) * 0.013;
          const sx = (0.28 + 0.72 * smoothP) * pet.scaleVar * breathe;
          const sy = (0.18 + 0.82 * smoothP) * pet.scaleVar * breathe;

          c.save();
          c.rotate(angle);
          c.scale(sx, sy);
          c.globalAlpha = easeInOutSine(clamp01(rawP * 1.4));
          c.drawImage(pet.sprite.canvas, -pet.sprite.ox, -pet.sprite.oy, pet.sprite.w, pet.sprite.h);
          c.restore();
        }
        c.restore();
      }

      const centerP = clamp01((normBloom - 0.56) / 0.36);
      drawHeroCenter(c, sp, pal, sprites, centerP, timeSec);

      c.restore();
    }

    c.restore();

    // 11. Soft Drifting Breeze Petals
    if (!isExport) {
      c.save();
      for (let i = 0; i < driftingPetals.length; i++) {
        const dp = driftingPetals[i];
        dp.x += (dp.vx + Math.sin(timeSec * 0.8 + dp.phase) * 0.25) * step;
        dp.y += dp.vy * step;
        dp.rot += dp.vrot * step;
        if (dp.x > w + 20) dp.x = -20;
        if (dp.y > h + 20) {
          dp.y = -20;
          dp.x = Math.random() * w;
        }
        c.save();
        c.translate(dp.x, dp.y);
        c.rotate(dp.rot);
        c.globalAlpha = 0.42;
        c.fillStyle = pal.petalLight;
        c.beginPath();
        c.ellipse(0, 0, dp.size, dp.size * 0.54, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.restore();
    }

    // 12. Interactive Click Surprises ("my lovely vampire", "my rashmalai", "i love you baby" + Hearts!)
    if (!isExport && burstItems.length > 0) {
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const isDaySky = sky.id === 'day';

      for (let i = burstItems.length - 1; i >= 0; i--) {
        const bi = burstItems[i];
        bi.x += bi.vx * step;
        bi.y += bi.vy * step;
        bi.vx *= Math.pow(0.985, step);
        if (bi.kind === 'petal') {
          bi.vy = bi.vy * Math.pow(0.985, step) + 0.014 * step;
          bi.rot += bi.vrot * step;
        } else if (bi.kind === 'heart') {
          bi.x += Math.sin(timeSec * 3.0 + bi.phase) * 0.35 * step;
          bi.vy *= Math.pow(0.99, step);
        } else {
          bi.vy *= Math.pow(0.992, step);
        }

        bi.life -= bi.decay * step;
        if (bi.life <= 0) {
          burstItems.splice(i, 1);
          continue;
        }

        const alpha = clamp01(bi.life * 1.25);

        if (bi.kind === 'word') {
          c.save();
          c.translate(bi.x, bi.y);
          c.rotate(bi.rot);
          c.globalAlpha = alpha;
          c.font = `700 ${bi.size}px "Dancing Script", cursive`;
          c.lineWidth = 4;
          c.lineJoin = 'round';
          c.strokeStyle = isDaySky ? 'rgba(26, 18, 42, 0.72)' : 'rgba(20, 8, 28, 0.78)';
          c.strokeText(bi.text, 0, 0);
          c.fillStyle = '#fff5fb';
          c.fillText(bi.text, 0, 0);
          c.restore();
        } else if (bi.kind === 'heart') {
          c.save();
          c.globalAlpha = alpha;
          c.fillStyle = bi.color;
          drawSculptedHeart(c, bi.x, bi.y, bi.size * (0.7 + 0.3 * alpha));
          c.restore();
        } else {
          c.save();
          c.translate(bi.x, bi.y);
          c.rotate(bi.rot);
          c.globalAlpha = alpha;
          c.fillStyle = bi.color;
          c.beginPath();
          c.ellipse(0, 0, bi.size, bi.size * 0.52, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      }
      c.restore();
    }

    if (isExport) {
      c.save();
      c.textAlign = 'center';
      c.fillStyle = '#ffffff';
      c.font = '600 36px "Cormorant Garamond", Georgia, serif';
      c.fillText(flower.title, w * 0.5, h - 108);

      c.font = 'italic 500 20px "Cormorant Garamond", Georgia, serif';
      c.fillStyle = 'rgba(255, 248, 252, 0.92)';
      c.fillText(`“${flower.note}”`, w * 0.5, h - 62, w - 140);
      c.restore();
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initGardenEnvironment();
    if (activeFlower) buildBackdropCache();
  }

  function animate(nowMs) {
    const dtMs = Math.min(34, Math.max(0, nowMs - lastFrameMs));
    lastFrameMs = nowMs;
    bloomElapsed += dtMs;

    smoothPointerX += (pointerX - smoothPointerX) * 0.05;
    smoothPointerY += (pointerY - smoothPointerY) * 0.05;
    currentZoom += (targetZoom - currentZoom) * 0.08;

    renderScene(ctx, width, height, nowMs, dtMs, false);
    requestAnimationFrame(animate);
  }

  // Multi-Year 365-Day Calendar Modal
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let calendarYear = todayDate.getFullYear();
  let selectedMonth = todayDate.getMonth();

  function renderMonthTabs() {
    elCalYear.textContent = String(calendarYear);
    monthTabs.innerHTML = '';
    MONTHS.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.className = 'month-tab' + (idx === selectedMonth ? ' active' : '');
      btn.textContent = m;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === selectedMonth ? 'true' : 'false');
      btn.addEventListener('click', () => {
        selectedMonth = idx;
        renderMonthTabs();
        renderCalendarDays(calendarYear, idx);
      });
      monthTabs.appendChild(btn);
    });
  }

  function renderCalendarDays(year, monthIdx) {
    calendarGrid.innerHTML = '';
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, monthIdx, d);
      const fl = Data.getFlowerForDate(dateObj);

      const card = document.createElement('button');
      card.className = 'cal-day-card';
      if (isSameDate(dateObj, activeDate)) card.classList.add('is-selected');
      if (isSameDate(dateObj, todayDate)) card.classList.add('is-today');
      if (fl.special) {
        card.classList.add(fl.special.type === 'birthday' ? 'is-cal-birthday' : 'is-cal-milestone');
      }

      const swatch = document.createElement('span');
      swatch.className = 'cal-swatch';
      swatch.style.background = `radial-gradient(circle at 35% 35%, ${fl.palette.petalLight}, ${fl.palette.petalMid}, ${fl.palette.petalDark})`;

      const dateEl = document.createElement('span');
      dateEl.className = 'cal-date';
      dateEl.textContent = `${MONTHS[monthIdx]} ${d}, ${year}`;

      const nameEl = document.createElement('span');
      nameEl.className = 'cal-name';
      nameEl.textContent = fl.title;

      const spEl = document.createElement('span');
      spEl.className = 'cal-species';
      spEl.textContent = fl.special ? fl.special.calBadge : fl.speciesName;

      card.append(swatch, dateEl, nameEl, spEl);
      card.addEventListener('click', () => {
        loadDate(dateObj, true);
        closeCalendar();
        showToast(`${MONTHS[monthIdx]} ${d}, ${year} · ${fl.title}`);
      });

      calendarGrid.appendChild(card);
    }
  }

  function openCalendar() {
    calendarYear = activeDate.getFullYear();
    selectedMonth = activeDate.getMonth();
    renderMonthTabs();
    renderCalendarDays(calendarYear, selectedMonth);
    modalBackdrop.hidden = false;
  }

  function closeCalendar() {
    modalBackdrop.hidden = true;
  }

  function saveKeepsakePNG() {
    const expW = 1400;
    const expH = 1750;
    const off = document.createElement('canvas');
    off.width = expW;
    off.height = expH;
    const offCtx = off.getContext('2d');

    const prevW = width;
    const prevH = height;
    width = expW;
    height = expH;
    initGardenEnvironment();
    buildBackdropCache();
    renderScene(offCtx, expW, expH, performance.now(), 16.67, true);
    width = prevW;
    height = prevH;
    initGardenEnvironment();
    buildBackdropCache();

    const yyyy = activeDate.getFullYear();
    const mm = String(activeDate.getMonth() + 1).padStart(2, '0');
    const dd = String(activeDate.getDate()).padStart(2, '0');
    const link = document.createElement('a');
    link.download = `nikitas-garden-${yyyy}-${mm}-${dd}.png`;
    link.href = off.toDataURL('image/png');
    link.click();
    showToast('Saved keepsake bloom PNG ✨');
  }

  // Event Listeners
  window.addEventListener('resize', resize);

  canvas.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / width) * 2 - 1;
    pointerY = (e.clientY / height) * 2 - 1;
  });

  canvas.addEventListener('pointerdown', (e) => {
    spawnLoveSurprise(e.clientX, e.clientY);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    targetZoom = Math.max(0.85, Math.min(2.3, targetZoom + delta));
    isZoomed = targetZoom > 1.25;
    btnZoom.classList.toggle('active', isZoomed);
    elZoomLabel.textContent = isZoomed ? `${targetZoom.toFixed(1)}x` : 'Zoom';
  }, { passive: false });

  btnPrev.addEventListener('click', () => stepDays(-1));
  btnNext.addEventListener('click', () => stepDays(1));
  btnToday.addEventListener('click', () => {
    todayDate = getTodayDate();
    loadDate(todayDate, true);
    showToast("Back to Today's Bloom 🌸");
  });
  btnReplay.addEventListener('click', () => {
    bloomElapsed = 0;
    if (Sound && Sound.isEnabled) Sound.playBloomShimmer();
    showToast('Blooming softly ✨');
  });
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      if (!Sound) return;
      const nowOn = Sound.toggle();
      userMutedSound = !nowOn;
      updateSoundUI(nowOn);
      showToast(nowOn ? '🎵 Garden Melody & Nature Sounds On' : '🔇 Sound Muted');
    });
  }
  btnSky.addEventListener('click', () => {
    skyModeIdx = (skyModeIdx + 1) % SKY_MODES.length;
    applySkyThemeUI();
    applyPaletteCSS(activeFlower.palette);
    buildCloudSprites();
    buildBackdropCache();
    const mode = SKY_MODES[skyModeIdx];
    showToast(mode === 'auto' ? `24-Hour Live Sky (${activeSkyTheme.label})` : `Previewing: ${activeSkyTheme.label} ${activeSkyTheme.icon}`);
  });
  btnZoom.addEventListener('click', () => {
    isZoomed = !isZoomed;
    targetZoom = isZoomed ? 1.75 : 1.0;
    btnZoom.classList.toggle('active', isZoomed);
    elZoomLabel.textContent = isZoomed ? '1.8x' : 'Zoom';
  });
  btnSave.addEventListener('click', saveKeepsakePNG);
  if (btnToggleCard) {
    btnToggleCard.addEventListener('click', () => {
      elFlowerCard.classList.toggle('is-collapsed');
    });
  }
  btnCalendar.addEventListener('click', openCalendar);
  btnCloseModal.addEventListener('click', closeCalendar);

  btnYearPrev.addEventListener('click', () => {
    calendarYear -= 1;
    renderMonthTabs();
    renderCalendarDays(calendarYear, selectedMonth);
  });

  btnYearNext.addEventListener('click', () => {
    calendarYear += 1;
    renderMonthTabs();
    renderCalendarDays(calendarYear, selectedMonth);
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeCalendar();
  });

  btnRandomDay.addEventListener('click', () => {
    const total = Data.getTotalDaysInYear(calendarYear);
    const randDay = 1 + Math.floor(Math.random() * total);
    const d = new Date(calendarYear, 0, randDay);
    loadDate(d, true);
    closeCalendar();
    showToast(`${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`);
  });

  window.addEventListener('keydown', (e) => {
    if (!modalBackdrop.hidden && e.key === 'Escape') {
      closeCalendar();
      return;
    }
    if (modalBackdrop.hidden) {
      if (e.key === 'ArrowLeft') stepDays(-1);
      if (e.key === 'ArrowRight') stepDays(1);
      if (e.key === ' ') {
        e.preventDefault();
        bloomElapsed = 0;
      }
    }
  });

  setInterval(() => {
    const freshToday = getTodayDate();
    if (!isSameDate(freshToday, todayDate)) {
      const wasViewingToday = isSameDate(activeDate, todayDate);
      todayDate = freshToday;
      if (wasViewingToday) loadDate(todayDate, true);
    }
    if (SKY_MODES[skyModeIdx] === 'auto') {
      const nextSky = resolveCurrentSkyTheme();
      if (nextSky.id !== activeSkyTheme.id) {
        applySkyThemeUI();
        applyPaletteCSS(activeFlower.palette);
        buildCloudSprites();
        buildBackdropCache();
      }
    }
  }, 60000);

  // Always start with Sound ON whenever the page opens!
  function unlockAutoSound() {
    if (Sound && !userMutedSound) {
      Sound.resumeIfNeeded();
    }
  }
  window.addEventListener('pointerdown', unlockAutoSound, { passive: true });
  window.addEventListener('touchstart', unlockAutoSound, { passive: true });
  window.addEventListener('keydown', unlockAutoSound, { passive: true });

  function startGarden() {
    applySkyThemeUI();
    if (Sound) {
      Sound.enable(true);
      updateSoundUI(true);
    }
    resize();
    loadDate(todayDate, true);
    lastFrameMs = performance.now();
    requestAnimationFrame(animate);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startGarden);
  } else {
    startGarden();
  }
})();
