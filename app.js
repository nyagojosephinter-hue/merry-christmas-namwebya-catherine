(() => {
  "use strict";

  /* =========================================================================
     1. Twinkling Starfield
     ========================================================================= */
  function initStarfield() {
    const container = document.getElementById("starfield");
    if (!container) return;
    const count = Math.min(110, Math.max(48, Math.floor((window.innerWidth * window.innerHeight) / 14000)));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "star";
      const size = (1 + Math.random() * 2.2).toFixed(1);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 75).toFixed(2)}%`;
      s.style.setProperty("--dur", `${(2.0 + Math.random() * 3.8).toFixed(2)}s`);
      s.style.setProperty("--delay", `${(-Math.random() * 4).toFixed(2)}s`);
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  /* =========================================================================
     2. Gentle 3-Layer Snowfall + Interactive Golden Sparkle Bursts
     ========================================================================= */
  let spawnSparkleBurst = () => {};

  function initSnowfall() {
    const canvas = document.getElementById("snowfall");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    function makeSoftSprite(size, alpha) {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      const r = size / 2;
      const grad = g.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(0.45, `rgba(232,243,255,${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(215,232,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    }

    function makeCrystalSprite(size) {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      const r = size / 2;
      g.translate(r, r);
      g.strokeStyle = "rgba(255,255,255,0.92)";
      g.lineCap = "round";
      g.lineWidth = Math.max(1.1, size * 0.05);
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((Math.PI / 3) * i);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -r * 0.8);
        g.moveTo(0, -r * 0.45);
        g.lineTo(-r * 0.2, -r * 0.62);
        g.moveTo(0, -r * 0.45);
        g.lineTo(r * 0.2, -r * 0.62);
        g.stroke();
        g.restore();
      }
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(0, 0, r * 0.12, 0, Math.PI * 2);
      g.fill();
      return c;
    }

    const spriteTiny = makeSoftSprite(16, 0.88);
    const spriteMed = makeSoftSprite(26, 0.92);
    const spriteCrystal = makeCrystalSprite(32);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];
    let sparkles = [];
    let lastTime = 0;
    let clock = 0;

    function createFlake(layer, randomY) {
      if (layer === 0) {
        return {
          layer: 0,
          sprite: spriteTiny,
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12 - Math.random() * 40,
          size: 2.5 + Math.random() * 4,
          speedY: 22 + Math.random() * 28,
          wind: -8 + Math.random() * 14,
          amp: 6 + Math.random() * 10,
          freq: 0.45 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.3 + Math.random() * 0.4,
          rot: 0,
          rotSpeed: 0,
        };
      }
      if (layer === 1) {
        return {
          layer: 1,
          sprite: spriteMed,
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -18 - Math.random() * 60,
          size: 5 + Math.random() * 6,
          speedY: 44 + Math.random() * 42,
          wind: -12 + Math.random() * 22,
          amp: 12 + Math.random() * 16,
          freq: 0.65 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.45 + Math.random() * 0.4,
          rot: 0,
          rotSpeed: 0,
        };
      }
      return {
        layer: 2,
        sprite: spriteCrystal,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -28 - Math.random() * 70,
        size: 10 + Math.random() * 11,
        speedY: 62 + Math.random() * 48,
        wind: 10 + Math.random() * 22,
        amp: 16 + Math.random() * 20,
        freq: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.32,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: -0.9 + Math.random() * 1.8,
      };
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

      const scale = Math.min(1.35, Math.max(0.65, (width * height) / (1280 * 720)));
      const counts = [
        Math.floor(150 * scale),
        Math.floor(85 * scale),
        Math.floor(28 * scale),
      ];
      flakes = [];
      counts.forEach((n, layer) => {
        for (let i = 0; i < n; i++) flakes.push(createFlake(layer, true));
      });
    }

    spawnSparkleBurst = (originX, originY, count = 42) => {
      const palette = ["#fff2c6", "#f0c975", "#ffd166", "#ff8fa3", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 240;
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 75,
          life: 1,
          decay: 0.55 + Math.random() * 0.65,
          size: 2.5 + Math.random() * 4.5,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    };

    function drawStarSparkle(x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(0, -r);
        ctx.lineTo(r * 0.28, -r * 0.28);
        ctx.rotate(Math.PI / 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function frame(ts) {
      const dt = lastTime ? Math.min((ts - lastTime) / 1000, 0.045) : 0.016;
      lastTime = ts;
      clock += dt;
      const gust = Math.sin(clock * 0.35) * 14 + Math.cos(clock * 0.19) * 8;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * f.freq;
        const layerGust = f.layer === 0 ? gust * 0.3 : f.layer === 1 ? gust * 0.65 : gust;
        f.y += f.speedY * dt;
        f.x += (f.wind + layerGust + Math.sin(f.phase) * f.amp) * dt;
        f.rot += f.rotSpeed * dt;

        const pad = f.size + 12;
        if (f.y > height + pad) {
          f.y = -pad * 0.6;
          f.x = Math.random() * width;
        }
        if (f.x < -pad) f.x = width + pad * 0.5;
        if (f.x > width + pad) f.x = -pad * 0.5;

        ctx.globalAlpha = f.alpha;
        if (f.rotSpeed !== 0) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(f.sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }

      // Interactive golden sparkles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 190 * dt; // gentle gravity
        sp.vx *= 0.985;
        sp.life -= sp.decay * dt;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        drawStarSparkle(sp.x, sp.y, sp.size, sp.color, Math.max(0, sp.life));
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    requestAnimationFrame(frame);
  }

  /* =========================================================================
     3. Interactive Sparkle Button & Portrait Tap
     ========================================================================= */
  function initSparkleTriggers() {
    const btn = document.getElementById("sparkle-btn");
    const frame = document.getElementById("portrait-frame");

    if (btn) {
      btn.addEventListener("click", () => {
        const rect = btn.getBoundingClientRect();
        spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 54);
        // Second gentle celebratory pop near the portrait
        if (frame) {
          const p = frame.getBoundingClientRect();
          setTimeout(() => {
            spawnSparkleBurst(p.left + p.width / 2, p.top + p.height * 0.35, 36);
          }, 160);
        }
      });
    }

    if (frame) {
      frame.addEventListener("click", (ev) => {
        spawnSparkleBurst(ev.clientX, ev.clientY, 40);
      });
    }
  }

  /* =========================================================================
     4. Background Music Toggle — Jingle Bells (Violin Instrumental)
        Attempts immediate autoplay with silent first-gesture fallback.
     ========================================================================= */
  function initAudioPlayer() {
    const audio = document.getElementById("bg-music");
    const toggle = document.getElementById("music-toggle");
    const label = document.getElementById("music-label");
    if (!audio) return;

    audio.loop = true;
    audio.volume = 0.6;
    let userPaused = false;

    function syncButton() {
      if (!toggle || !label) return;
      const isPlaying = !audio.paused && !audio.ended;
      toggle.setAttribute("aria-pressed", String(isPlaying));
      label.textContent = isPlaying ? "Music On" : "Play Music";
    }

    const unlockEvents = ["pointerdown", "keydown", "touchstart"];
    function removeUnlockListeners() {
      unlockEvents.forEach((ev) => window.removeEventListener(ev, tryAutoplay));
    }

    function tryAutoplay() {
      if (userPaused) return;
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          removeUnlockListeners();
          syncButton();
        }).catch(() => {
          syncButton();
        });
      }
    }

    if (toggle) {
      toggle.addEventListener("click", () => {
        if (audio.paused) {
          userPaused = false;
          audio.play().then(syncButton).catch(syncButton);
        } else {
          userPaused = true;
          audio.pause();
          syncButton();
        }
      });
    }

    audio.addEventListener("play", syncButton);
    audio.addEventListener("pause", syncButton);
    syncButton();
    tryAutoplay();
    unlockEvents.forEach((ev) => window.addEventListener(ev, tryAutoplay, { passive: true }));
  }

  /* =========================================================================
     Boot
     ========================================================================= */
  function boot() {
    initStarfield();
    initSnowfall();
    initSparkleTriggers();
    initAudioPlayer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
