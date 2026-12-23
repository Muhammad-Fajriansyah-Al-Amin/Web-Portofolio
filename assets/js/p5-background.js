(function () {
  const container = document.getElementById("hero-canvas-container");
  if (!container || typeof window.p5 === "undefined") return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (prefersReducedMotion) return;

  // UI Telemetry Elements
  const modeToggleBtn = document.getElementById("canvas-mode-toggle");
  const modeLabelEl = document.getElementById("canvas-mode-label");
  const coordsEl = document.getElementById("cursor-coords");
  const signalBars = document.querySelectorAll(".signal-bar");

  let activeMode = "wave"; // "wave" (Mosaic Signal Field) | "network" (Data Nodes)
  let pointerX = window.innerWidth * 0.65;
  let pointerY = window.innerHeight * 0.35;
  let prevPointerX = pointerX;
  let prevPointerY = pointerY;
  let pointerSpeed = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (coordsEl) {
        const nx = (pointerX / Math.max(window.innerWidth, 1)).toFixed(2);
        const ny = (pointerY / Math.max(window.innerHeight, 1)).toFixed(2);
        coordsEl.textContent = `${nx} X / ${ny} Y`;
      }
    },
    { passive: true },
  );

  if (modeToggleBtn) {
    modeToggleBtn.addEventListener("click", () => {
      activeMode = activeMode === "wave" ? "network" : "wave";
      if (modeLabelEl) {
        modeLabelEl.textContent =
          activeMode === "wave" ? "Wave Grid" : "Data Network";
      }
    });
  }

  new p5((p) => {
    // --- Mode 1: Interactive Signal Wave Grid ---
    let cols = 0;
    let rows = 0;
    let cellSize = 58;
    let gridEnergy = [];

    // --- Mode 2: Interactive Data Network ---
    const particles = [];
    const maxLinkDist = 145;

    function buildGrid() {
      cellSize = window.innerWidth < 768 ? 64 : 58;
      cols = Math.ceil(p.width / cellSize) + 1;
      rows = Math.ceil(p.height / cellSize) + 1;
      gridEnergy = new Float32Array(cols * rows);
    }

    function buildParticles() {
      particles.length = 0;
      const count = window.innerWidth < 768 ? 28 : 52;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: p.random(p.width),
          y: p.random(p.height),
          vx: p.random(-0.45, 0.45),
          vy: p.random(-0.45, 0.45),
          size: p.random(2.2, 4),
        });
      }
    }

    function updateSignalBars(timeSec) {
      if (!signalBars.length) return;
      const boost = Math.min(pointerSpeed * 0.45, 14);
      signalBars.forEach((bar, idx) => {
        const wave = Math.sin(timeSec * 3.2 + idx * 0.85) * 0.5 + 0.5;
        const heightPx = Math.round(
          6 + wave * 12 + boost * ((idx % 3) * 0.45 + 0.4),
        );
        bar.style.height = `${Math.min(heightPx, 24)}px`;
      });
    }

    p.setup = () => {
      const canvas = p.createCanvas(window.innerWidth, window.innerHeight);
      canvas.parent(container);
      p.frameRate(36);
      buildGrid();
      buildParticles();
    };

    p.draw = () => {
      if (document.hidden) return;
      p.clear();

      const dxPointer = pointerX - prevPointerX;
      const dyPointer = pointerY - prevPointerY;
      const instantSpeed = Math.sqrt(
        dxPointer * dxPointer + dyPointer * dyPointer,
      );
      pointerSpeed = pointerSpeed * 0.82 + instantSpeed * 0.18;
      prevPointerX = pointerX;
      prevPointerY = pointerY;

      const t = p.millis() * 0.001;
      updateSignalBars(t);

      if (activeMode === "wave") {
        // Autonomous diagonal pulse wave + cursor ripple injection
        const autoWaveX = (Math.sin(t * 0.55) * 0.5 + 0.5) * p.width;
        const autoWaveY = (Math.cos(t * 0.4) * 0.5 + 0.5) * p.height;
        const influenceRadius = window.innerWidth < 768 ? 140 : 195;

        for (let r = 0; r < rows; r++) {
          const cy = r * cellSize + cellSize * 0.5;
          for (let c = 0; c < cols; c++) {
            const cx = c * cellSize + cellSize * 0.5;
            const idx = r * cols + c;

            const distCursor = Math.hypot(cx - pointerX, cy - pointerY);
            const distAuto = Math.hypot(cx - autoWaveX, cy - autoWaveY);

            if (distCursor < influenceRadius) {
              const strength = (1 - distCursor / influenceRadius) * 0.85;
              if (strength > gridEnergy[idx]) {
                gridEnergy[idx] = strength;
              }
            }

            if (distAuto < 150) {
              const ambientPulse = (1 - distAuto / 150) * 0.24;
              if (ambientPulse > gridEnergy[idx]) {
                gridEnergy[idx] = ambientPulse;
              }
            }

            // Smooth decay
            gridEnergy[idx] *= 0.935;
            const energy = gridEnergy[idx];

            const x = c * cellSize;
            const y = r * cellSize;

            // Subtle architectural grid line
            p.stroke(48, 48, 48, 48 + energy * 120);
            p.strokeWeight(1);

            if (energy > 0.02) {
              // Interpolate from Deep Burgundy (#741F36) to Rose Accent (#A13D57)
              const red = p.lerp(116, 161, energy);
              const green = p.lerp(31, 61, energy);
              const blue = p.lerp(54, 87, energy);
              p.fill(red, green, blue, energy * 95);
            } else {
              p.noFill();
            }

            p.rect(x + 1, y + 1, cellSize - 2, cellSize - 2, 4);
          }
        }
      } else {
        // Interactive Data Network Mode
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;

          if (pt.x < 0 || pt.x > p.width) pt.vx *= -1;
          if (pt.y < 0 || pt.y > p.height) pt.vy *= -1;

          // Cursor attraction & link
          const dMouse = Math.hypot(pt.x - pointerX, pt.y - pointerY);
          if (dMouse < 190) {
            const alpha = p.map(dMouse, 0, 190, 140, 0);
            p.stroke(161, 61, 87, alpha);
            p.strokeWeight(1.2);
            p.line(pt.x, pt.y, pointerX, pointerY);
          }

          for (let j = i + 1; j < particles.length; j++) {
            const other = particles[j];
            const d = Math.hypot(pt.x - other.x, pt.y - other.y);
            if (d < maxLinkDist) {
              const alpha = p.map(d, 0, maxLinkDist, 75, 0);
              p.stroke(161, 61, 87, alpha);
              p.strokeWeight(1);
              p.line(pt.x, pt.y, other.x, other.y);
            }
          }

          p.noStroke();
          p.fill(
            dMouse < 190 ? 245 : 161,
            dMouse < 190 ? 243 : 61,
            dMouse < 190 ? 240 : 87,
            150,
          );
          p.circle(pt.x, pt.y, pt.size);
        }
      }
    };

    p.windowResized = () => {
      p.resizeCanvas(window.innerWidth, window.innerHeight);
      buildGrid();
      buildParticles();
    };
  });
})();
