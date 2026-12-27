window.JovanGame = window.JovanGame || {};

(function () {
  const PALETTES = {
    1: {
      name: "The Quiet Static",
      skyTop: "#14162A",
      skyMid: "#2A2444",
      skyHorizon: "#5D4566",
      midWash: "rgba(104, 86, 128, 0.34)",
      farInk: "#1D1B30",
      fgInk: "#0E0D1B",
      fgHighlight: "#9E82B5",
      memoryAmber: "#F5B864",
      focusAura: "rgba(245, 184, 100, 0.42)",
      hazardVoid: "#4B2B5E",
      particleA: "#D7B8E8",
      particleB: "#F5B864",
      scarf: "#B86A5E",
      orbColor: "#FFE2A6",
      moonColor: "#E8D7F2"
    },
    2: {
      name: "The Rain of Overthinking",
      skyTop: "#0B1224",
      skyMid: "#192642",
      skyHorizon: "#314969",
      midWash: "rgba(42, 74, 108, 0.38)",
      farInk: "#121E33",
      fgInk: "#080E1A",
      fgHighlight: "#67A8C9",
      memoryAmber: "#FFBE5C",
      focusAura: "rgba(255, 198, 92, 0.48)",
      hazardVoid: "#C93B6B",
      particleA: "#8ECAE6",
      particleB: "#FFBE5C",
      scarf: "#D4825A",
      orbColor: "#FFDB94",
      moonColor: "#B7DCED"
    },
    3: {
      name: "The Amber Archive",
      skyTop: "#1F1629",
      skyMid: "#4A2A3B",
      skyHorizon: "#9A5B47",
      midWash: "rgba(196, 118, 74, 0.28)",
      farInk: "#2B1B28",
      fgInk: "#140E17",
      fgHighlight: "#F2A663",
      memoryAmber: "#FFD166",
      focusAura: "rgba(255, 209, 102, 0.50)",
      hazardVoid: "#6E2E4E",
      particleA: "#FFD166",
      particleB: "#F4978E",
      scarf: "#E8A657",
      orbColor: "#FFE8A8",
      moonColor: "#FFD7A0"
    },
    4: {
      name: "The Fracture",
      skyTop: "#0E091A",
      skyMid: "#2A1238",
      skyHorizon: "#5F1F4E",
      midWash: "rgba(116, 36, 86, 0.34)",
      farInk: "#190C24",
      fgInk: "#09040E",
      fgHighlight: "#FF5C8A",
      memoryAmber: "#FFC845",
      focusAura: "rgba(255, 208, 79, 0.62)",
      hazardVoid: "#FF2A6D",
      particleA: "#FF5C8A",
      particleB: "#FFC845",
      scarf: "#FFBE55",
      orbColor: "#FFE082",
      moonColor: "#FF8FB1"
    },
    5: {
      name: "The Horizon Door",
      skyTop: "#283258",
      skyMid: "#7A5B7A",
      skyHorizon: "#F7B267",
      midWash: "rgba(255, 198, 130, 0.32)",
      farInk: "#3A314C",
      fgInk: "#1C1829",
      fgHighlight: "#FFE1A8",
      memoryAmber: "#FFF0B8",
      focusAura: "rgba(255, 240, 184, 0.55)",
      hazardVoid: "#5E548E",
      particleA: "#FFE59E",
      particleB: "#FFFFFF",
      scarf: "#FFE59E",
      orbColor: "#FFF6D6",
      moonColor: "#FFF0C2"
    }
  };

  function createPaperGrain() {
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 220;
    const g = c.getContext("2d");
    const img = g.createImageData(c.width, c.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = 215 + Math.floor(Math.random() * 40);
      d[i] = n;
      d[i + 1] = n - 4;
      d[i + 2] = n - 10;
      d[i + 3] = 28 + Math.floor(Math.random() * 20);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function createScarfNodes(x, y) {
    const nodes = [];
    for (let i = 0; i < 8; i++) {
      nodes.push({ x: x - i * 5.5, y: y, ox: x - i * 5.5, oy: y });
    }
    return nodes;
  }

  const Art = {
    PALETTES,
    grainPattern: null,
    grainCanvas: null,
    stars: [],
    bokeh: [],

    init(ctx) {
      this.grainCanvas = createPaperGrain();
      this.grainPattern = ctx.createPattern(this.grainCanvas, "repeat");
      this.stars = [];
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random() * 1800,
          y: Math.random() * 460,
          r: 0.6 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.4
        });
      }
      this.bokeh = [];
      for (let i = 0; i < 24; i++) {
        this.bokeh.push({
          x: Math.random() * 1600,
          y: Math.random() * 720,
          r: 22 + Math.random() * 78,
          alpha: 0.04 + Math.random() * 0.09,
          drift: 6 + Math.random() * 16,
          phase: Math.random() * Math.PI * 2
        });
      }
      // Pre-bake seamless tall offscreen skyline sprites so buildings & windows extend cleanly all the way down!
      this._cityFarCanvas = this._bakeCityCanvas(1800, 380, 1);
      this._cityNearCanvas = this._bakeCityCanvas(1800, 300, 2);
      // Pre-bake misty mountain ridges + lush jungle/pine tree silhouette for Act II!
      this._mountainCanvas = this._bakeMountainCanvas(1800, 360);
      this._jungleCanvas = this._bakeJungleCanvas(1800, 260);
    },

    _bakeMountainCanvas(totalW, ch) {
      const c = document.createElement("canvas");
      c.width = totalW;
      c.height = ch;
      const g = c.getContext("2d");

      const drawRange = (peaks, topColor, botColor, mistAlpha, litColor) => {
        const pts = [];
        for (let i = 0; i < peaks.length; i++) {
          pts.push({ x: (peaks[i][0] / 1800) * totalW, y: ch - peaks[i][1] });
        }
        // Main smooth mountain body
        const mg = g.createLinearGradient(0, ch - 300, 0, ch);
        mg.addColorStop(0, topColor);
        mg.addColorStop(0.65, botColor);
        mg.addColorStop(1, "#09101d");
        g.fillStyle = mg;
        g.beginPath();
        g.moveTo(0, ch);
        g.lineTo(pts[0].x, pts[0].y);
        for (let i = 0; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) * 0.5;
          const midY = (pts[i].y + pts[i + 1].y) * 0.5;
          g.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        g.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        g.lineTo(totalW, ch);
        g.closePath();
        g.fill();

        // Moonlit faceted left-slope highlight ridges
        g.fillStyle = litColor;
        for (let i = 1; i < pts.length - 1; i += 2) {
          const p = pts[i];
          const prev = pts[i - 1];
          const next = pts[i + 1];
          if (p.y < prev.y && p.y < next.y) {
            g.beginPath();
            g.moveTo(p.x, p.y);
            g.lineTo(p.x - 42, p.y + 88);
            g.lineTo(p.x + 8, p.y + 68);
            g.closePath();
            g.fill();
          }
        }

        // Soft valley mist band fading down the slope
        const fog = g.createLinearGradient(0, ch - 180, 0, ch);
        fog.addColorStop(0, "rgba(130, 178, 212, 0)");
        fog.addColorStop(1, "rgba(116, 162, 198, " + mistAlpha + ")");
        g.fillStyle = fog;
        g.fillRect(0, ch - 180, totalW, 180);
      };

      // Far alpine range
      drawRange(
        [[0,150],[130,245],[260,165],[420,285],[590,175],[740,260],[900,155],[1080,305],[1240,185],[1390,265],[1560,160],[1700,235],[1800,150]],
        "#2f496f", "#182942", 0.14, "rgba(190, 224, 245, 0.14)"
      );
      // Mid misty ridge
      drawRange(
        [[0,110],[180,195],[340,125],[510,225],[680,130],[860,205],[1020,118],[1190,230],[1360,135],[1520,210],[1680,122],[1800,110]],
        "#213654", "#111e33", 0.16, "rgba(164, 206, 232, 0.10)"
      );
      // Closer forested foothill swell
      drawRange(
        [[0,75],[220,135],[460,82],[710,148],[950,86],[1210,142],[1460,80],[1660,128],[1800,75]],
        "#15273e", "#0a1322", 0.18, "rgba(128, 178, 206, 0.06)"
      );
      return c;
    },

    _bakeJungleCanvas(totalW, ch) {
      const c = document.createElement("canvas");
      c.width = totalW;
      c.height = ch;
      const g = c.getContext("2d");

      // Draw a feathery organic conifer tree (no flat triangles!)
      const drawPine = (x, baseY, h, col, alpha) => {
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = col;
        g.fillRect(x - 2.2, baseY - h * 0.25, 4.4, h * 0.35);
        const tiers = 7;
        for (let t = 0; t < tiers; t++) {
          const prog = t / (tiers - 1);
          const ty = baseY - h * (0.16 + prog * 0.8);
          const spread = (1 - prog * 0.72) * (h * 0.25 + 10);
          g.beginPath();
          g.moveTo(x, ty - 26 + prog * 10);
          g.quadraticCurveTo(x + spread * 0.55, ty - 2, x + spread, ty + 14 - prog * 6);
          g.quadraticCurveTo(x + spread * 0.35, ty + 6, x, ty + 10 - prog * 4);
          g.quadraticCurveTo(x - spread * 0.35, ty + 6, x - spread, ty + 14 - prog * 6);
          g.quadraticCurveTo(x - spread * 0.55, ty - 2, x, ty - 26 + prog * 10);
          g.closePath();
          g.fill();
        }
        g.restore();
      };

      // Draw soft distant misty treeline behind foreground trees
      for (let i = 0; i < 42; i++) {
        const px = (i / 42) * totalW + Math.sin(i * 5.2) * 18;
        const ph = 72 + Math.abs(Math.sin(i * 1.8)) * 88;
        drawPine(px, ch - 28, ph, "#14263a", 0.58);
      }

      // Thin ground mist separating background & foreground forest
      const fog = g.createLinearGradient(0, ch - 110, 0, ch);
      fog.addColorStop(0, "rgba(104, 152, 186, 0)");
      fog.addColorStop(1, "rgba(12, 26, 42, 0.72)");
      g.fillStyle = fog;
      g.fillRect(0, ch - 110, totalW, 110);

      // Rich foreground layered evergreen pines + soft mossy hill base
      g.fillStyle = "#060e18";
      g.beginPath();
      g.moveTo(0, ch);
      for (let x = 0; x <= totalW; x += 60) {
        g.lineTo(x, ch - 34 - Math.sin(x * 0.009) * 10);
      }
      g.lineTo(totalW, ch);
      g.closePath();
      g.fill();

      for (let i = 0; i < 34; i++) {
        const px = (i / 34) * totalW + Math.cos(i * 3.9) * 20;
        const ph = 94 + Math.abs(Math.sin(i * 2.7 + 0.8)) * 124;
        drawPine(px, ch - 26, ph, i % 3 === 0 ? "#0a1826" : "#06101a", 0.96);
      }

      // Delicate tall forest fern/grass tufts along the foreground edge
      g.strokeStyle = "#091724";
      g.lineWidth = 2;
      g.lineCap = "round";
      for (let x = 6; x < totalW; x += 14) {
        const gh = 14 + Math.abs(Math.sin(x * 0.13)) * 22;
        const lean = Math.sin(x * 0.07) * 9;
        g.beginPath();
        g.moveTo(x, ch - 26);
        g.quadraticCurveTo(x + lean * 0.4, ch - 26 - gh * 0.6, x + lean, ch - 26 - gh);
        g.stroke();
      }
      return c;
    },

    _bakeCityCanvas(totalW, ch, layer) {
      const c = document.createElement("canvas");
      c.width = totalW;
      c.height = ch;
      const g = c.getContext("2d");
      const baseColor = layer === 1 ? "#1b182e" : "#110f20";
      const rimColor = layer === 1 ? "rgba(182, 152, 212, 0.22)" : "rgba(245, 192, 128, 0.16)";

      // 1. Solid opaque base silhouette (no overlapping semi-transparent vertical stripes!)
      g.fillStyle = baseColor;
      let cx = 0;
      let i = 0;
      const buildings = [];
      while (cx < totalW) {
        const w = Math.round(74 + ((i * 37 + layer * 19) % 58));
        const hBase = layer === 1 ? 185 : 130;
        const hRange = layer === 1 ? 95 : 70;
        const h = Math.round(hBase + Math.abs(Math.sin(i * 1.9 + layer * 2.7)) * hRange);
        const roofType = (i + layer) % 4;
        buildings.push({ x: cx, w, h, roofType, idx: i });
        cx += w + 10; // Clean sky gap between every building!
        i++;
      }

      // Draw silhouettes completely opaque onto the offscreen canvas
      for (let j = 0; j < buildings.length; j++) {
        const b = buildings[j];
        const by = ch - b.h;
        g.fillStyle = baseColor;
        g.beginPath();
        g.roundRect(b.x, by, b.w, ch - by + 2, [5, 5, 0, 0]);
        g.fill();
        if (b.roofType === 1) {
          g.beginPath();
          g.moveTo(b.x - 1, by + 3);
          g.quadraticCurveTo(b.x + b.w * 0.5, by - 18, b.x + b.w + 1, by + 3);
          g.closePath();
          g.fill();
        } else if (b.roofType === 2) {
          g.beginPath();
          g.arc(b.x + b.w * 0.5, by + 2, b.w * 0.3, Math.PI, 0, false);
          g.fill();
        } else if (b.roofType === 3) {
          g.beginPath();
          g.moveTo(b.x + b.w * 0.28, by + 2);
          g.quadraticCurveTo(b.x + b.w * 0.5, by - 22, b.x + b.w * 0.72, by + 2);
          g.closePath();
          g.fill();
        }
        // Subtle top rim highlight
        g.fillStyle = rimColor;
        g.fillRect(b.x + 6, by, b.w - 12, 1.5);
      }

      // Softly paint rich, dense warm city windows running ALL the way down every building
      for (let j = 0; j < buildings.length; j++) {
        const b = buildings[j];
        const by = ch - b.h;
        const cols = Math.max(3, Math.floor((b.w - 14) / 11));
        const rows = Math.max(3, Math.floor((ch - by - 10) / 12));
        for (let r = 0; r < rows; r++) {
          for (let c2 = 0; c2 < cols; c2++) {
            const v = Math.sin(b.idx * 4.3 + r * 7.7 + c2 * 9.1 + layer);
            if (v > -0.15) {
              const alpha = v > 0.72 ? 0.88 : (v > 0.35 ? 0.62 : 0.34);
              const col = v > 0.8 ? "255, 240, 194" : (v > 0.3 ? "255, 206, 128" : "242, 162, 118");
              g.fillStyle = "rgba(" + col + ", " + alpha + ")";
              g.fillRect(b.x + 8 + c2 * 11, by + 8 + r * 12, 4.5, 6);
            }
          }
        }
        // Tiny warm glowing rooftop accent lights
        if (b.w > 78 && b.roofType === 0) {
          const dots = Math.max(2, Math.floor((b.w - 16) / 22));
          for (let d = 0; d < dots; d++) {
            const lx = b.x + 12 + d * 22;
            const lg = g.createRadialGradient(lx, by - 1, 0.5, lx, by - 1, 5.5);
            lg.addColorStop(0, "rgba(255, 224, 150, 0.85)");
            lg.addColorStop(1, "rgba(255, 190, 100, 0)");
            g.fillStyle = lg;
            g.beginPath();
            g.arc(lx, by - 1, 5.5, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      return c;
    },

    createScarfNodes,

    updateScarf(nodes, anchorX, anchorY, facing, windX, focusDepth, time, dashing) {
      if (!nodes || !nodes.length) return;
      const segLen = 5.6;
      const grav = 0.14 * (1 - focusDepth * 0.85);
      const damp = focusDepth > 0.2 ? 0.94 : 0.89;
      const flutterScale = 1 - focusDepth * 0.72;

      nodes[0].x = anchorX;
      nodes[0].y = anchorY;
      nodes[0].ox = anchorX;
      nodes[0].oy = anchorY;

      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        const vx = (n.x - n.ox) * damp;
        const vy = (n.y - n.oy) * damp;
        n.ox = n.x;
        n.oy = n.y;
        const flutter = Math.sin(time * 6.5 - i * 0.75) * 0.22 * flutterScale;
        const floatUp = focusDepth > 0.1 ? -0.18 * focusDepth * Math.sin(i * 0.5) : 0;
        const pushX = (windX * 0.008) - facing * (dashing ? 1.8 : 0.22);
        n.x += vx + pushX;
        n.y += vy + grav + flutter + floatUp;
      }

      const iters = dashing ? 5 : 3;
      for (let it = 0; it < iters; it++) {
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - segLen) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.45;
            a.y += dy * diff * 0.45;
            b.x -= dx * diff * 0.55;
            b.y -= dy * diff * 0.55;
          }
        }
      }
    },

    drawBackground(ctx, w, h, camX, camY, act, focusDepth, time) {
      const p = PALETTES[act] || PALETTES[1];

      // 1. Painterly sky wash gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, p.skyTop);
      sky.addColorStop(0.55, p.skyMid);
      sky.addColorStop(1, p.skyHorizon);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Watercolor nebula washes (soft radial pools)
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const bx = ((i * 440 - camX * 0.05) % (w + 600) + (w + 600)) % (w + 600) - 300;
        const by = h * (0.28 + (i % 2) * 0.24) + Math.sin(time * 0.2 + i) * 18;
        const br = 260 + (i % 3) * 80;
        const rg = ctx.createRadialGradient(bx, by, 10, bx, by, br);
        rg.addColorStop(0, i % 2 === 0 ? p.midWash : "rgba(255, 196, 120, " + (0.06 + focusDepth * 0.1 + (act === 5 ? 0.12 : 0)) + ")");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      }
      ctx.restore();

      // 3. Rich Painterly Starfield, Faint Constellations & Occasional Shooting Star
      const starAlpha = act === 5 ? 0.35 : 0.92;
      // Subtle constellation hairlines connecting first 10 hero stars
      ctx.save();
      ctx.strokeStyle = "rgba(255, 236, 200, " + (0.11 * starAlpha) + ")";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let i = 0; i < Math.min(8, this.stars.length - 1); i++) {
        const a = this.stars[i];
        const b = this.stars[i + 1];
        const ax = ((a.x - camX * 0.03) % w + w) % w;
        const ay = (a.y / 460) * (h * 0.58);
        const bx = ((b.x - camX * 0.03) % w + w) % w;
        const by = (b.y / 460) * (h * 0.58);
        if (Math.hypot(bx - ax, by - ay) < 220) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const sx = ((s.x - camX * 0.03) % w + w) % w;
        const sy = (s.y / 460) * (h * 0.62);
        const tw = 0.38 + 0.62 * Math.abs(Math.sin(time * s.speed + s.phase));
        const a = tw * starAlpha * (0.72 + focusDepth * 0.28);
        const col = i % 5 === 0 ? "255, 224, 168" : (i % 4 === 0 ? "214, 198, 255" : "255, 245, 228");
        ctx.fillStyle = "rgba(" + col + ", " + a + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
        // Delicate 4-point sparkle flare on brighter hero stars
        if (s.r > 1.85 && tw > 0.68) {
          const fl = s.r * (3.2 + tw * 2.2);
          ctx.strokeStyle = "rgba(" + col + ", " + (a * 0.55) + ")";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(sx - fl, sy);
          ctx.lineTo(sx + fl, sy);
          ctx.moveTo(sx, sy - fl);
          ctx.lineTo(sx, sy + fl);
          ctx.stroke();
        }
      }

      // Gentle drifting shooting star across the dusk sky
      if (act !== 5) {
        const cycle = time % 11;
        if (cycle < 1.2) {
          const p2 = cycle / 1.2;
          const sx = w * 0.85 - p2 * w * 0.42;
          const sy = h * 0.09 + p2 * h * 0.22;
          const sg = ctx.createLinearGradient(sx, sy, sx + 95, sy - 48);
          sg.addColorStop(0, "rgba(255, 244, 214, " + ((1 - p2) * 0.85) + ")");
          sg.addColorStop(1, "rgba(255, 244, 214, 0)");
          ctx.save();
          ctx.strokeStyle = sg;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 95, sy - 48);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Sculpted Luminous Moon / Sunrise Sun with Atmospheric Corona & Cloud Wisps
      const discX = w * (act === 5 ? 0.56 : 0.72) - (camX * 0.015) % 160;
      const discY = act === 5 ? h * 0.52 : h * 0.23;
      const discR = act === 5 ? 96 : 58;
      ctx.save();
      // Multi-layered watercolor atmospheric glow
      const outerHalo = ctx.createRadialGradient(discX, discY, discR * 0.4, discX, discY, discR * 4.8);
      outerHalo.addColorStop(0, act === 5 ? "rgba(255, 232, 168, 0.58)" : "rgba(255, 224, 195, 0.34)");
      outerHalo.addColorStop(0.32, act === 4 ? "rgba(255, 82, 132, 0.16)" : "rgba(182, 162, 232, 0.14)");
      outerHalo.addColorStop(0.65, "rgba(245, 184, 100, 0.05)");
      outerHalo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(discX, discY, discR * 4.8, 0, Math.PI * 2);
      ctx.fill();

      // Main moon/sun sphere with soft surface gradient (no outer ring line)
      const mg = ctx.createRadialGradient(discX - discR * 0.25, discY - discR * 0.28, discR * 0.1, discX, discY, discR);
      mg.addColorStop(0, act === 5 ? "#fffbe6" : "#fff9f0");
      mg.addColorStop(0.75, p.moonColor);
      mg.addColorStop(1, act === 5 ? "#ffbe6b" : "#b8a2cc");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(discX, discY, discR, 0, Math.PI * 2);
      ctx.fill();

      // Delicate watercolor craters on the moon (Acts I-IV)
      if (act !== 5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(discX, discY, discR - 1, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "rgba(124, 102, 152, 0.18)";
        [
          [-0.28, -0.2, 0.22],
          [0.24, -0.05, 0.16],
          [-0.08, 0.3, 0.26],
          [0.32, 0.32, 0.12]
        ].forEach((c) => {
          ctx.beginPath();
          ctx.arc(discX + c[0] * discR, discY + c[1] * discR, c[2] * discR, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // Translucent drifting cloud wisps sweeping gently across the moon halo
      for (let i = 0; i < 3; i++) {
        const cw = 180 + i * 75;
        const ch = 16 + i * 6;
        const cx2 = discX - 240 + ((time * (8 + i * 3) + i * 190) % 520);
        const cy2 = discY + (i - 1) * 34;
        const cg = ctx.createRadialGradient(cx2, cy2, 4, cx2, cy2, cw * 0.5);
        cg.addColorStop(0, "rgba(255, 224, 198, 0.13)");
        cg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx2, cy2, cw * 0.5, ch, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Layered City Skyline & Parallax Silhouette Layers with Horizon Mist
      this._drawParallaxLayer(ctx, w, h, camX * 0.10, act, p.farInk, 0.78, 0.73, 1, time);
      // Soft atmospheric horizon mist between far and near city layers
      const mistG = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.92);
      mistG.addColorStop(0, "rgba(255, 200, 160, 0)");
      mistG.addColorStop(0.55, act === 4 ? "rgba(180, 42, 96, 0.14)" : (act === 5 ? "rgba(255, 204, 138, 0.24)" : "rgba(134, 108, 174, 0.16)"));
      mistG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mistG;
      ctx.fillRect(0, h * 0.56, w, h * 0.36);

      this._drawParallaxLayer(ctx, w, h, camX * 0.22, act, p.fgInk, 0.58, 0.81, 2, time);

      // 6. Soft drifting bokeh orbs
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < this.bokeh.length; i++) {
        const b = this.bokeh[i];
        const bx = ((b.x - camX * 0.18 + time * b.drift) % (w + 200) + (w + 200)) % (w + 200) - 100;
        const by = ((b.y + Math.sin(time * 0.5 + b.phase) * 26) % h + h) % h;
        const rg = ctx.createRadialGradient(bx, by, 1, bx, by, b.r);
        const col = i % 2 === 0 ? p.memoryAmber : p.particleA;
        rg.addColorStop(0, col);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = b.alpha * (0.65 + focusDepth * 0.8);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    _drawParallaxLayer(ctx, w, h, scrollX, act, color, alpha, baseRatio, seed, time) {
      time = time || 0;
      ctx.save();
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      const step = seed === 1 ? 132 : 108;
      const offset = -((scrollX % step) + step) % step;
      const baseY = h * baseRatio;

      if (act === 1 || act === 3) {
        // Blit single pre-baked offscreen skyline canvas — 100% glitch-free, zero alpha stacking, buttery smooth!
        const img = seed === 1 ? this._cityFarCanvas : this._cityNearCanvas;
        if (!img) { ctx.restore(); return; }
        const wrapW = img.width;
        const shift = ((scrollX % wrapW) + wrapW) % wrapW;
        const drawY = h - img.height + 4;
        ctx.globalAlpha = seed === 1 ? 0.85 : 0.94;
        for (let x = -shift; x < w; x += wrapW) {
          ctx.drawImage(img, x, drawY);
        }
        ctx.restore();
        return;
      }

      if (act === 2) {
        // Act II: Seamless misty mountain ridges (far) + lush jungle & pine tree canopy (near)
        const img = seed === 1 ? this._mountainCanvas : this._jungleCanvas;
        if (!img) { ctx.restore(); return; }
        const wrapW = img.width;
        const shift = ((scrollX % wrapW) + wrapW) % wrapW;
        const drawY = h - img.height + 6;
        ctx.globalAlpha = seed === 1 ? 0.88 : 0.94;
        for (let x = -shift; x < w; x += wrapW) {
          ctx.drawImage(img, x, drawY);
        }
        ctx.restore();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = offset - step; x <= w + step; x += step) {
        const idx = Math.floor((x + scrollX) / step);
        const hVar = Math.abs(Math.sin(idx * 1.7 + seed * 3.1)) * (seed === 1 ? 120 : 88);
        if (act === 4) {
          ctx.lineTo(x + step * 0.28, baseY - hVar - 38);
          ctx.lineTo(x + step * 0.52, baseY - hVar * 0.28);
          ctx.lineTo(x + step * 0.8, baseY - hVar * 0.9);
          ctx.lineTo(x + step, baseY);
        } else {
          ctx.quadraticCurveTo(x + step * 0.5, baseY - hVar * 0.85 - 20, x + step, baseY - Math.sin(idx) * 28);
        }
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    drawPlatform(ctx, plat, act, time) {
      const p = PALETTES[act] || PALETTES[1];
      const isFocus = plat.type === "focus";
      const isCrumble = plat.type === "crumble";
      let alpha = isFocus ? plat.alpha : 1;
      if (isCrumble && plat.gone) {
        if (plat.falling) alpha = Math.max(0, 1 - (plat.fallY || 0) / 260);
        else if (plat.returning) alpha = Math.max(0.2, 1 - (plat.fallY || 0) / 200);
        else alpha = 0;
      }

      if (alpha <= 0.03) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0.0, Math.min(1, alpha));

      let shakeX = 0;
      if (isCrumble && plat.shaking > 0) {
        shakeX = Math.sin(time * 58) * 3.2;
      }
      const x = plat.x + shakeX;
      const y = plat.y + (isCrumble ? (plat.fallY || 0) : 0);
      const w = plat.w;
      const h = plat.h;

      if (isCrumble && (plat.fallRot || 0) !== 0) {
        ctx.translate(x + w * 0.5, y + h * 0.5);
        ctx.rotate(plat.fallRot);
        ctx.translate(-(x + w * 0.5), -(y + h * 0.5));
      }

      if (isFocus) {
        // Luminous curved calligraphy-ink golden bridge (soft organic glow, not a flat box)
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, "rgba(255, 232, 168, 0.94)");
        grad.addColorStop(0.65, "rgba(232, 166, 87, 0.55)");
        grad.addColorStop(1, "rgba(212, 130, 90, 0.08)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x + 8, y);
        ctx.lineTo(x + w - 8, y);
        ctx.quadraticCurveTo(x + w + 2, y + h * 0.5, x + w - 12, y + h);
        ctx.quadraticCurveTo(x + w * 0.5, y + h + 6, x + 12, y + h);
        ctx.quadraticCurveTo(x - 2, y + h * 0.5, x + 8, y);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous top ridge line
        ctx.strokeStyle = "#FFF4CC";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 1);
        ctx.lineTo(x + w - 6, y + 1);
        ctx.stroke();

        // Soft floating light filaments beneath bridge
        ctx.fillStyle = "rgba(255, 236, 178, 0.35)";
        const dots = Math.max(3, Math.floor(w / 46));
        for (let i = 0; i < dots; i++) {
          const dx = x + 18 + (i / Math.max(1, dots - 1)) * (w - 36);
          const dy = y + h + 5 + Math.sin(time * 2.5 + i * 1.4 + plat.x * 0.01) * 4;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Sculpted painterly floating rooftop / weathered stone ruin (no blocky rectangle!)
        const isDeep = h >= 120;
        const drawH = Math.min(h, 280);
        const seed = plat.x * 0.013 + plat.y * 0.017;

        // Main organic polygon silhouette
        const grad = ctx.createLinearGradient(x, y, x, y + drawH);
        grad.addColorStop(0, isCrumble ? "#492944" : "#211d36");
        grad.addColorStop(0.28, isCrumble ? "#2c172b" : p.fgInk);
        grad.addColorStop(1, "#06050d");
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(x + 6, y);
        // Subtle organic weathered top stone edge
        const topSegs = Math.max(4, Math.floor(w / 48));
        for (let i = 1; i <= topSegs; i++) {
          const tx = x + (i / topSegs) * w;
          const ty = y + (i === topSegs ? 2 : Math.sin(seed + i * 2.1) * 1.5);
          ctx.lineTo(tx, ty);
        }

        if (isDeep) {
          // Grounded cliffside / building ruin sides with slight rocky taper
          ctx.lineTo(x + w + Math.sin(seed) * 4, y + drawH * 0.5);
          ctx.lineTo(x + w, y + drawH);
          ctx.lineTo(x, y + drawH);
          ctx.lineTo(x - Math.cos(seed) * 4, y + drawH * 0.5);
        } else {
          // Sculpted floating stone island underside with tapered crags!
          ctx.quadraticCurveTo(x + w + 2, y + h * 0.72, x + w - 12, y + h + 4);
          const botSegs = Math.max(4, Math.floor(w / 44));
          for (let i = botSegs - 1; i >= 1; i--) {
            const bx = x + (i / botSegs) * w;
            const dip = 8 + Math.abs(Math.sin(seed * 1.7 + i * 2.6)) * (isCrumble ? 14 : 22);
            ctx.lineTo(bx, y + h + dip);
          }
          ctx.lineTo(x + 12, y + h + 4);
          ctx.quadraticCurveTo(x - 2, y + h * 0.72, x + 6, y);
        }
        ctx.closePath();
        ctx.fill();

        // Layered top stone cap ledge for rich tactile depth
        ctx.fillStyle = isCrumble ? "#5e3556" : "#2c2647";
        ctx.beginPath();
        ctx.roundRect(x - 1, y - 1, w + 2, 10, [6, 6, 3, 3]);
        ctx.fill();

        // Soft glowing painterly rim light across top edge
        const rimGrad = ctx.createLinearGradient(x, y, x + w, y);
        rimGrad.addColorStop(0, "rgba(255,255,255,0)");
        rimGrad.addColorStop(0.12, isCrumble ? "#ffab8a" : p.fgHighlight);
        rimGrad.addColorStop(0.88, isCrumble ? "#ffab8a" : p.fgHighlight);
        rimGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 0.5);
        ctx.lineTo(x + w - 2, y + 0.5);
        ctx.stroke();

        // Subtle stone seam lines & tiny glowing cracks
        ctx.strokeStyle = "rgba(10, 8, 22, 0.55)";
        ctx.lineWidth = 1.2;
        const seams = Math.max(2, Math.floor(w / 72));
        for (let i = 1; i < seams; i++) {
          const sx = x + (i / seams) * w + Math.sin(seed + i * 3) * 8;
          ctx.beginPath();
          ctx.moveTo(sx, y + 2);
          ctx.lineTo(sx - 2, y + Math.min(drawH - 6, 18 + (i % 2) * 14));
          ctx.stroke();
        }

        // Diverse, longer swaying silk-moss vines (S-curves, curled tendrils, forked branches & beaded light strings)
        if (!isDeep && !isCrumble) {
          const vines = Math.max(4, Math.floor(w / 38));
          for (let i = 0; i < vines; i++) {
            const vx = x + 14 + (i / Math.max(1, vines - 1)) * (w - 28);
            const shape = Math.floor(Math.abs(Math.sin(seed * 2.1 + i * 3.9)) * 4) % 4;
            const vlen = 24 + Math.abs(Math.sin(seed + i * 4.3)) * 70; // varied 24..94px!
            const lw = 0.9 + Math.abs(Math.cos(seed + i * 2.7)) * 1.3;
            const sway = Math.sin(time * (1.2 + (i % 3) * 0.22) + vx * 0.015 + i) * (5 + vlen * 0.11);
            const midSway = Math.cos(time * 1.15 + vx * 0.012 + i) * 5;
            const endX = vx + sway;
            const endY = y + h + vlen;

            const vg = ctx.createLinearGradient(vx, y + h, endX, endY);
            vg.addColorStop(0, "rgba(182, 154, 212, 0.65)");
            vg.addColorStop(0.55, "rgba(245, 198, 132, 0.42)");
            vg.addColorStop(1, "rgba(255, 226, 162, 0.72)");
            ctx.strokeStyle = vg;
            ctx.lineWidth = lw;
            ctx.lineCap = "round";

            ctx.beginPath();
            ctx.moveTo(vx, y + h + 2);
            if (shape === 1) {
              // Curled tendril looping gently into a delicate hook
              ctx.bezierCurveTo(
                vx + midSway, y + h + vlen * 0.4,
                endX + 10, y + h + vlen * 0.85,
                endX - 6, endY
              );
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(endX - 3, endY - 4, 3.6, Math.PI * 0.2, Math.PI * 1.45);
              ctx.stroke();
            } else if (shape === 2) {
              // Forked double-branch moss vine
              const splitX = vx + sway * 0.42;
              const splitY = y + h + vlen * 0.52;
              ctx.quadraticCurveTo(vx + midSway, y + h + vlen * 0.26, splitX, splitY);
              ctx.stroke();
              ctx.lineWidth = Math.max(0.8, lw * 0.72);
              ctx.beginPath();
              ctx.moveTo(splitX, splitY);
              ctx.quadraticCurveTo(splitX - 8, splitY + vlen * 0.25, endX - 10, endY - 6);
              ctx.moveTo(splitX, splitY);
              ctx.quadraticCurveTo(splitX + 8, splitY + vlen * 0.28, endX + 9, endY + 4);
              ctx.stroke();
              ctx.fillStyle = "rgba(255, 232, 174, 0.76)";
              ctx.beginPath();
              ctx.arc(endX - 10, endY - 6, 1.5, 0, Math.PI * 2);
              ctx.arc(endX + 9, endY + 4, 1.9, 0, Math.PI * 2);
              ctx.fill();
            } else if (shape === 3) {
              // Beaded light-string vine with tiny warm dew pearls along its length
              ctx.bezierCurveTo(
                vx + midSway, y + h + vlen * 0.35,
                endX - midSway * 0.5, y + h + vlen * 0.7,
                endX, endY
              );
              ctx.stroke();
              ctx.fillStyle = "rgba(255, 236, 184, 0.85)";
              [0.36, 0.68, 1.0].forEach((t, bi) => {
                const bx = vx + (endX - vx) * t + midSway * (1 - t) * 0.3;
                const by = y + h + vlen * t;
                ctx.beginPath();
                ctx.arc(bx, by, 1.3 + bi * 0.4, 0, Math.PI * 2);
                ctx.fill();
              });
            } else {
              // Classic long sweeping silk S-curve
              ctx.bezierCurveTo(
                vx + midSway, y + h + vlen * 0.32,
                vx + sway * 0.7 - midSway * 0.5, y + h + vlen * 0.72,
                endX, endY
              );
              ctx.stroke();
              ctx.fillStyle = "rgba(255, 232, 174, 0.8)";
              ctx.beginPath();
              ctx.arc(endX, endY, 1.6 + lw * 0.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Subtle crumbling warning hairline cracks in warm ember coral
        if (isCrumble) {
          ctx.strokeStyle = plat.shaking > 0 ? "#ffd166" : "rgba(255, 158, 125, 0.55)";
          ctx.lineWidth = plat.shaking > 0 ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.moveTo(x + w * 0.32, y + 1);
          ctx.lineTo(x + w * 0.38, y + 11);
          ctx.lineTo(x + w * 0.34, y + h - 2);
          ctx.moveTo(x + w * 0.68, y + 1);
          ctx.lineTo(x + w * 0.62, y + 12);
          ctx.lineTo(x + w * 0.67, y + h - 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    drawHazard(ctx, haz, act, time) {
      const p = PALETTES[act] || PALETTES[1];
      ctx.save();
      if (haz.kind === "thought") {
        // Living jagged ink-storm bad thought with pulsing veins, drifting shards & glitching label
        const pulse = 0.84 + 0.16 * Math.sin(time * 5.2 + haz.baseX * 0.02);
        const cx = haz.x;
        const cy = haz.y;
        const r = haz.currentR || haz.r;
        const beh = haz.behavior || "patrol";

        // Soft crimson-violet threat bloom
        const glow = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 2.5);
        glow.addColorStop(0, beh === "pulse" ? "rgba(255, 110, 64, " + (0.55 * pulse) + ")" : (beh === "stalker" ? "rgba(154, 66, 255, " + (0.55 * pulse) + ")" : "rgba(255, 36, 98, " + (0.55 * pulse) + ")"));
        glow.addColorStop(0.5, beh === "stalker" ? "rgba(62, 14, 118, 0.3)" : "rgba(128, 22, 72, " + (0.28 * pulse) + ")");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (beh === "stalker") {
          // Detailed winged shadow ink-moth with feathered layered wings, glowing veins & antennae
          const flap = Math.sin(time * 10.5 + haz.baseX) * 0.58;
          ctx.save();
          ctx.translate(cx, cy);

          // Trailing dark shadow wisps
          for (let w = 0; w < 3; w++) {
            const wy = 14 + w * 7 + Math.sin(time * 6 + w) * 3;
            const wx = Math.sin(time * 4 + w * 2) * 5;
            ctx.fillStyle = "rgba(181, 107, 255, " + (0.28 - w * 0.08) + ")";
            ctx.beginPath();
            ctx.arc(wx, wy, 4.5 - w, 0, Math.PI * 2);
            ctx.fill();
          }

          [-1, 1].forEach((side) => {
            ctx.save();
            ctx.scale(side, 1);
            // Upper main wing
            ctx.save();
            ctx.rotate(flap);
            const wg = ctx.createLinearGradient(0, -10, r * 1.9, 6);
            wg.addColorStop(0, "#120422");
            wg.addColorStop(0.65, "#3b1163");
            wg.addColorStop(1, "rgba(210, 128, 255, 0.72)");
            ctx.fillStyle = wg;
            ctx.strokeStyle = "#d99bff";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(4, -3);
            ctx.quadraticCurveTo(r * 1.4, -r * 1.25, r * 1.95, -r * 0.15);
            ctx.quadraticCurveTo(r * 1.45, r * 0.35, r * 0.95, r * 0.15);
            ctx.quadraticCurveTo(r * 0.55, r * 0.55, 4, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Glowing wing vein highlight
            ctx.strokeStyle = "rgba(255, 200, 255, 0.6)";
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(6, -1);
            ctx.quadraticCurveTo(r * 0.9, -r * 0.48, r * 1.6, -r * 0.18);
            ctx.stroke();
            ctx.restore();

            // Lower fluttering tail wing
            ctx.save();
            ctx.rotate(flap * 0.65 + 0.18);
            ctx.fillStyle = "rgba(28, 7, 48, 0.92)";
            ctx.strokeStyle = "#9b5de5";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(4, 3);
            ctx.quadraticCurveTo(r * 0.95, r * 0.4, r * 0.85, r * 1.15);
            ctx.quadraticCurveTo(r * 0.35, r * 0.85, 2, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            ctx.restore();
          });

          // Curved shadow antennae
          ctx.strokeStyle = "#d99bff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-4, -10);
          ctx.quadraticCurveTo(-11, -22, -16, -20);
          ctx.moveTo(4, -10);
          ctx.quadraticCurveTo(11, -22, 16, -20);
          ctx.stroke();

          // Segmented body carapace + glowing eyes
          const bg = ctx.createLinearGradient(0, -14, 0, 16);
          bg.addColorStop(0, "#24093d");
          bg.addColorStop(1, "#090212");
          ctx.fillStyle = bg;
          ctx.strokeStyle = "#c77dff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.42, r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fff0ff";
          ctx.beginPath();
          ctx.ellipse(-4.5, -3, 2.8, 1.8, -0.25, 0, Math.PI * 2);
          ctx.ellipse(4.5, -3, 2.8, 1.8, 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (beh === "pulse") {
          // Gravity Pull + Expanding Pulse Wave Ring
          ctx.save();
          if (haz.pulling) {
            // Subtle inward-pulling gravity arcs
            ctx.strokeStyle = "rgba(255, 138, 178, 0.35)";
            ctx.lineWidth = 1.3;
            for (let i = 0; i < 6; i++) {
              const a = time * 2.2 + (i * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(a) * (r + 44), cy + Math.sin(a) * (r + 44));
              ctx.lineTo(cx + Math.cos(a + 0.25) * (r + 12), cy + Math.sin(a + 0.25) * (r + 12));
              ctx.stroke();
            }
          }
          if (haz.ringR && haz.ringR > r) {
            const ra = Math.max(0.08, 1 - (haz.ringR - r) / 140);
            ctx.strokeStyle = "rgba(255, 168, 92, " + ra + ")";
            ctx.lineWidth = 3.2 * ra + 1;
            ctx.beginPath();
            ctx.arc(cx, cy, haz.ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
          const pg = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.4);
          pg.addColorStop(0, "rgba(255, 198, 92, 0.45)");
          pg.addColorStop(0.55, "rgba(255, 58, 92, 0.22)");
          pg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
          ctx.fill();

          const cr = Math.max(9, r * 0.65);
          ctx.fillStyle = "#16040e";
          ctx.strokeStyle = haz.pulling ? "#ff5c8a" : "#ffa85c";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffe299";
          ctx.beginPath();
          ctx.arc(cx, cy, 4.8 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (beh === "snap") {
          // Snap-Burst: small calm ember until charged, then flashes hot gold & swells outward!
          ctx.save();
          const charging = !!haz.telegraph;
          const bursting = haz.snapState === "burst";
          const sg = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.7);
          sg.addColorStop(0, charging ? "rgba(255, 240, 150, 0.85)" : (bursting ? "rgba(255, 68, 124, 0.72)" : "rgba(255, 148, 102, 0.35)"));
          sg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = bursting ? "#240514" : "#180814";
          ctx.strokeStyle = charging ? "#fff2a6" : (bursting ? "#ff2a6d" : "rgba(255, 158, 125, 0.65)");
          ctx.lineWidth = charging || bursting ? 3 : 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = charging ? "#ffffff" : "#ffd166";
          ctx.beginPath();
          ctx.arc(cx, cy, charging ? 5.5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Rich dual-layered jagged ink-storm cloud (patrol / lunge)
          const spikes = beh === "lunge" ? 16 : 14;
          const drawBlob = (scale, rotOffset, fill, stroke, lw) => {
            ctx.beginPath();
            for (let i = 0; i <= spikes; i++) {
              const a = (i / spikes) * Math.PI * 2 + time * (beh === "lunge" ? 1.8 : 0.9) + rotOffset;
              const jag = r * scale * (0.86 + 0.26 * Math.sin(i * 3.1 + time * 6.5) + 0.12 * Math.cos(i * 5 + time * 4));
              const px = cx + Math.cos(a) * jag;
              const py = cy + Math.sin(a) * jag;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            if (fill) { ctx.fillStyle = fill; ctx.fill(); }
            if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
          };

          drawBlob(1.16, 0.3, "rgba(62, 8, 48, 0.55)", beh === "lunge" && haz.telegraph ? "rgba(255, 224, 128, 0.85)" : "rgba(255, 58, 122, 0.45)", 1.6);
          drawBlob(1.0, 0, "#120312", beh === "lunge" && haz.telegraph ? "#ffd166" : "#ff427c", 2.2);

          // Inner glowing fractured core eye
          ctx.fillStyle = beh === "lunge" ? "#ffbe55" : "#ff8fb1";
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 0.36 * pulse, r * 0.16, Math.sin(time * 2) * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff5f8";
          ctx.beginPath();
          ctx.arc(cx, cy, 2.6 * pulse, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting crystalline ink shards
          for (let i = 0; i < 5; i++) {
            const a = time * 2.5 + (i * Math.PI * 2) / 5;
            const sx = cx + Math.cos(a) * (r + 14);
            const sy = cy + Math.sin(a) * (r + 10);
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(a + time);
            ctx.fillStyle = i % 2 === 0 ? "#ff427c" : "#3a0e32";
            ctx.beginPath();
            ctx.moveTo(0, -5);
            ctx.lineTo(3.5, 0);
            ctx.lineTo(0, 5);
            ctx.lineTo(-3.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Haunting italic label with faint chromatic shadow
        if (haz.label) {
          const jitX = Math.sin(time * 18 + haz.baseX) > 0.92 ? (Math.random() - 0.5) * 4 : 0;
          ctx.font = "italic 700 13px Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(255, 42, 109, 0.55)";
          ctx.fillText(haz.label, cx + 1.5 + jitX, cy - r - 18);
          ctx.fillStyle = "rgba(255, 224, 232, 0.96)";
          ctx.fillText(haz.label, cx + jitX, cy - r - 18);
        }
      } else if (haz.kind === "spikes") {
        // Upgraded crystalline obsidian void-thorn spikes with glowing magenta tips & base mist
        const count = Math.max(2, Math.floor(haz.w / 18));
        const sw = haz.w / count;

        // Subtle menacing crimson mist along base
        const mist = ctx.createLinearGradient(haz.x, haz.y, haz.x, haz.y + haz.h);
        mist.addColorStop(0, "rgba(255, 42, 109, 0)");
        mist.addColorStop(1, "rgba(255, 42, 109, 0.34)");
        ctx.fillStyle = mist;
        ctx.fillRect(haz.x - 4, haz.y - 2, haz.w + 8, haz.h + 4);

        for (let i = 0; i < count; i++) {
          const sx = haz.x + i * sw;
          const midX = sx + sw * 0.5;
          const tipY = haz.y - (i % 2 === 0 ? 4 : 0);
          const sg = ctx.createLinearGradient(midX, tipY, midX, haz.y + haz.h);
          sg.addColorStop(0, "#ff5c8a");
          sg.addColorStop(0.32, "#4a0e36");
          sg.addColorStop(1, "#0d0414");

          ctx.fillStyle = sg;
          ctx.strokeStyle = "#ff7aa2";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sx - 1, haz.y + haz.h);
          ctx.quadraticCurveTo(sx + sw * 0.25, haz.y + haz.h * 0.45, midX, tipY);
          ctx.quadraticCurveTo(sx + sw * 0.75, haz.y + haz.h * 0.45, sx + sw + 1, haz.y + haz.h);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Sharp specular edge highlight on left facet
          ctx.strokeStyle = "rgba(255, 226, 236, 0.65)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(sx + sw * 0.22, haz.y + haz.h * 0.8);
          ctx.lineTo(midX, tipY + 1);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    drawLantern(ctx, cp, active, time) {
      const bob = Math.sin(time * 2.4 + cp.x * 0.01) * 3;
      const x = cp.x;
      const y = cp.y - 46 + bob;
      ctx.save();
      // Post
      ctx.strokeStyle = active ? "#ffe59e" : "#4a4262";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x, cp.y);
      ctx.lineTo(x, y + 6);
      ctx.stroke();

      // Glow when lit
      if (active) {
        const rg = ctx.createRadialGradient(x, y, 2, x, y, 62);
        rg.addColorStop(0, "rgba(255, 224, 140, 0.65)");
        rg.addColorStop(0.5, "rgba(245, 164, 80, 0.18)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, 62, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lantern body
      ctx.fillStyle = active ? "#fff0b8" : "#2b2540";
      ctx.strokeStyle = active ? "#ffbe55" : "#6c5d88";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x - 7, y - 9, 14, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    drawMemoryOrb(ctx, orb, time) {
      // Enchanted floating golden memory lantern / glowing lotus teardrop (no harsh crossbars or rings!)
      const bob = Math.sin(time * 2.2 + orb.x * 0.025) * 8;
      const pulse = 0.90 + 0.10 * Math.sin(time * 2.8 + orb.x * 0.01);
      const x = orb.x;
      const y = orb.y + bob;
      ctx.save();

      // Soft warm watercolor bloom behind the memory
      ctx.globalCompositeOperation = "lighter";
      const bloom = ctx.createRadialGradient(x, y, 2, x, y, 52 * pulse);
      bloom.addColorStop(0, "rgba(255, 240, 190, 0.62)");
      bloom.addColorStop(0.38, "rgba(245, 176, 94, 0.24)");
      bloom.addColorStop(0.72, "rgba(244, 138, 138, 0.08)");
      bloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(x, y, 52 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Graceful rising warm firefly embers
      for (let i = 0; i < 4; i++) {
        const cyc = (time * 0.52 + i * 0.25 + orb.x * 0.001) % 1;
        const mx = x + Math.sin(time * 1.8 + i * 2.1) * (9 + cyc * 9);
        const my = y + 10 - cyc * 42;
        ctx.fillStyle = "rgba(255, 236, 176, " + ((1 - cyc) * 0.72) + ")";
        ctx.beginPath();
        ctx.arc(mx, my, 1.9 - cyc * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Sculpted translucent lotus-teardrop memory flame
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 1.5 + orb.x * 0.02) * 0.08);

      // Outer petal silhouette
      const outerGrad = ctx.createLinearGradient(0, -18, 0, 16);
      outerGrad.addColorStop(0, "#fff6d6");
      outerGrad.addColorStop(0.45, "#f7be6d");
      outerGrad.addColorStop(1, "#e0846f");
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.moveTo(0, -18 * pulse);
      ctx.bezierCurveTo(13, -6, 13, 10, 0, 15);
      ctx.bezierCurveTo(-13, 10, -13, -6, 0, -18 * pulse);
      ctx.closePath();
      ctx.fill();

      // Delicate side petals folded around base
      ctx.fillStyle = "rgba(255, 224, 156, 0.55)";
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(0, 15);
        ctx.quadraticCurveTo(side * 15, 8, side * 12, -2);
        ctx.quadraticCurveTo(side * 6, 4, 0, 15);
        ctx.closePath();
        ctx.fill();
      });

      // Pure glowing white-gold heart flame
      const innerGrad = ctx.createRadialGradient(0, 1, 1, 0, 1, 9);
      innerGrad.addColorStop(0, "#ffffff");
      innerGrad.addColorStop(0.55, "#fff2bd");
      innerGrad.addColorStop(1, "rgba(245, 184, 100, 0)");
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.arc(0, 1, 8.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawKiri(ctx, x, y, time, npc) {
      const facing = (npc && npc.facing) ? npc.facing : 1;
      const speed = (npc && typeof npc.vx === "number") ? Math.min(1, Math.abs(npc.vx) / 180) : 0;
      const bob = Math.sin(time * (3.2 + speed * 4.5)) * (4 + speed * 3);
      const tilt = facing * (0.06 * speed) + Math.sin(time * 2.2) * 0.04;
      const earTwitch = Math.sin(time * 2.8) > 0.92 ? -0.18 : 0;
      const tailWave = Math.sin(time * (4.5 + speed * 5)) * (4.5 + speed * 4);
      const pawSwing = Math.sin(time * (6 + speed * 9)) * (2.5 + speed * 4.5);
      const blink = Math.sin(time * 1.15 + 1.2) > 0.96;

      ctx.save();
      ctx.translate(x, y + bob);
      ctx.rotate(tilt);
      ctx.scale(facing, 1);

      // Soft warm paper-lantern glow
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
      rg.addColorStop(0, "rgba(255, 232, 168, 0.56)");
      rg.addColorStop(0.55, "rgba(245, 184, 100, 0.16)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      // Animated fluffy origami tail (ember gold + cream tip)
      ctx.fillStyle = "#f5b864";
      ctx.strokeStyle = "#ffe59e";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-9, 5);
      ctx.quadraticCurveTo(-20, 2 + tailWave * 0.5, -26, -6 + tailWave);
      ctx.quadraticCurveTo(-20, 12 + tailWave * 0.4, -11, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff6de";
      ctx.beginPath();
      ctx.arc(-25, -5 + tailWave, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Little paddling origami paws
      ctx.strokeStyle = "#ffe59e";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-6, 7);
      ctx.lineTo(-7 - pawSwing, 13);
      ctx.moveTo(6, 7);
      ctx.lineTo(7 + pawSwing, 13);
      ctx.stroke();

      // Crisp folded origami body
      ctx.fillStyle = "#fff3d6";
      ctx.strokeStyle = "#f5b864";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(10, 8);
      ctx.lineTo(16, -2);
      ctx.lineTo(0, -10);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner origami fold crease line
      ctx.strokeStyle = "rgba(212, 130, 90, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(2, 8);
      ctx.lineTo(16, -2);
      ctx.stroke();

      // Twitching ears
      ctx.save();
      ctx.translate(6, -9);
      ctx.rotate(earTwitch);
      ctx.fillStyle = "#fff3d6";
      ctx.strokeStyle = "#f5b864";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(1, -11);
      ctx.lineTo(5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#ffebd0";
      ctx.strokeStyle = "#f5b864";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(-2, -17);
      ctx.lineTo(4, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm blinking eye + tiny nose
      ctx.fillStyle = "#1b1428";
      if (!blink) {
        ctx.beginPath();
        ctx.arc(8, -2, 1.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(8.6, -2.5, 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(6.2, -2, 3.6, 1.1);
      }
      ctx.fillStyle = "#d4825a";
      ctx.beginPath();
      ctx.arc(15.5, -2, 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawMaya(ctx, x, y, time) {
      const bob = Math.sin(time * 2) * 3;
      ctx.save();
      ctx.translate(x, y + bob);
      const rg = ctx.createRadialGradient(0, -24, 4, 0, -24, 58);
      rg.addColorStop(0, "rgba(244, 151, 142, 0.52)");
      rg.addColorStop(0.55, "rgba(255, 209, 102, 0.16)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, -24, 58, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 224, 198, 0.88)";
      ctx.beginPath();
      ctx.arc(0, -38, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(-13, -28, 0, -29);
      ctx.quadraticCurveTo(13, -28, 12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    drawDoor(ctx, door, time, memoriesCount) {
      const x = door.x;
      const y = door.y;
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(time * 2.5);
      const rg = ctx.createRadialGradient(x, y - 48, 8, x, y - 48, 120 * pulse);
      rg.addColorStop(0, "rgba(255, 244, 200, 0.85)");
      rg.addColorStop(0.45, "rgba(247, 178, 103, 0.35)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y - 48, 120 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Archway door frame
      ctx.fillStyle = "#fff7df";
      ctx.strokeStyle = "#f5b864";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 28, y);
      ctx.lineTo(x - 28, y - 64);
      ctx.arc(x, y - 64, 28, Math.PI, 0, false);
      ctx.lineTo(x + 28, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Orbiting memory constellation dots around the Horizon Door
      for (let i = 0; i < memoriesCount; i++) {
        const a = time * 0.9 + (i * Math.PI * 2) / Math.max(1, memoriesCount);
        const mx = x + Math.cos(a) * 52;
        const my = y - 52 + Math.sin(a) * 38;
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawBoss(ctx, boss, time, focusDepth, bossLaser, camX) {
      if (!boss || boss.defeated) return;
      camX = camX || 0;
      const viewW = ctx.canvas.clientWidth || 1280;
      const edgeLeft = camX;
      const edgeRight = camX + viewW;
      ctx.save();
      const hurtShake = boss.hurtTimer > 0 ? Math.sin(time * 75) * 6 : 0;
      const sealFrac = boss.totalSeals > 0 ? Math.min(1, (boss.sealsBroken || 0) / boss.totalSeals) : 0;
      const memFrac = Math.min(0.4, (boss.memoryHits || 0) * 0.2);
      const frac = boss.dying ? 1 : Math.min(1, Math.max(0, sealFrac * 0.8 + memFrac));
      const dyingShake = boss.dying ? Math.sin(time * 95) * (5 + (boss.dyingProgress || 0) * 14) : 0;
      const instability = frac > 0.35 ? Math.sin(time * (16 + frac * 22)) * (frac * 1.9) : 0;
      const x = boss.x + hurtShake + instability + dyingShake;
      const y = boss.y + Math.sin(time * 1.45) * 11 + (boss.dying ? Math.cos(time * 82) * (3 + (boss.dyingProgress || 0) * 6) : 0);
      const isHurt = boss.hurtTimer > 0 || boss.dying;
      const charging = boss.telegraph > 0;

      // 1. Deep atmospheric ink-eclipse aura (brightens with warm Clarity bleed as boss fractures)
      const bgAura = ctx.createRadialGradient(x, y + 6, 18, x, y + 6, 220 + frac * 30);
      bgAura.addColorStop(0, isHurt ? "rgba(255, 228, 148, 0.6)" : (frac > 0.55 ? "rgba(255, 194, 118, " + (0.28 + frac * 0.28) + ")" : (charging ? "rgba(255, 62, 108, 0.42)" : "rgba(182, 34, 92, 0.28)")));
      bgAura.addColorStop(0.42, frac > 0.5 ? "rgba(58, 22, 36, 0.52)" : "rgba(26, 6, 36, 0.55)");
      bgAura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bgAura;
      ctx.beginPath();
      ctx.arc(x, y + 6, 220 + frac * 30, 0, Math.PI * 2);
      ctx.fill();

      // 2. Subtle tilted broken ink-eclipse halo (splits into drifting arcs as boss fractures!)
      ctx.save();
      ctx.translate(x, y - 16);
      ctx.rotate(-0.14 + Math.sin(time * 0.6) * 0.04);
      ctx.strokeStyle = isHurt || frac > 0.6 ? "rgba(255, 232, 158, " + (0.55 + frac * 0.35) + ")" : (charging ? "rgba(255, 168, 120, 0.65)" : "rgba(220, 92, 142, 0.42)");
      ctx.lineWidth = 2.2;
      if (frac < 0.25) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 74, 24, 0, Math.PI * 0.12, Math.PI * 1.82);
        ctx.stroke();
      } else {
        const segs = frac > 0.65 ? 4 : 3;
        const gap = 0.22 + frac * 0.38;
        const arcSpan = (Math.PI * 2 - segs * gap) / segs;
        for (let s = 0; s < segs; s++) {
          const drift = Math.sin(time * (1.2 + s * 0.3) + s) * frac * 6;
          const a0 = s * (arcSpan + gap) + 0.15;
          ctx.beginPath();
          ctx.ellipse(drift, drift * 0.3, 74 + frac * 10, 24 + frac * 4, 0, a0, a0 + arcSpan);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 3. Billowing layered ink-veil smoke cloak (smooth flowing bezier drapes, zero jagged polygons!)
      for (let layer = 2; layer >= 0; layer--) {
        const w = 52 + layer * 24;
        const h = 112 + layer * 22;
        const sway = Math.sin(time * 1.6 + layer * 0.9) * (10 + layer * 4);
        const cg = ctx.createLinearGradient(x, y - 48, x, y + h);
        if (layer === 2) {
          cg.addColorStop(0, "rgba(16, 4, 24, 0.55)");
          cg.addColorStop(0.65, "rgba(10, 3, 18, 0.35)");
          cg.addColorStop(1, "rgba(10, 3, 18, 0)");
        } else if (layer === 1) {
          cg.addColorStop(0, "rgba(22, 6, 32, 0.78)");
          cg.addColorStop(0.7, "rgba(12, 3, 20, 0.48)");
          cg.addColorStop(1, "rgba(12, 3, 20, 0)");
        } else {
          cg.addColorStop(0, isHurt ? "#2e1f14" : "#0b0312");
          cg.addColorStop(0.72, "rgba(8, 2, 14, 0.85)");
          cg.addColorStop(1, "rgba(8, 2, 14, 0)");
        }
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.7, y - 16);
        ctx.bezierCurveTo(x - w * 0.8, y - 62, x + w * 0.8, y - 62, x + w * 0.7, y - 16);
        ctx.bezierCurveTo(x + w * 1.05, y + h * 0.35, x + w * 0.85 + sway, y + h * 0.82, x + w * 0.32 + sway, y + h);
        ctx.quadraticCurveTo(x + sway * 0.5, y + h - 22, x - w * 0.25 + sway * 0.4, y + h + 8);
        ctx.bezierCurveTo(x - w * 0.85 + sway * 0.5, y + h * 0.78, x - w * 1.05, y + h * 0.35, x - w * 0.7, y - 16);
        ctx.closePath();
        ctx.fill();
      }

      // 3b. Progressive glowing golden fracture fissures tearing through the cloak
      if (frac > 0.08) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const cloakCracks = [
          [[0, 26], [-8, 52], [-4, 78], [-12, 108]],
          [[10, 32], [22, 58], [16, 86], [28, 114]],
          [[-14, 38], [-32, 62], [-26, 92]],
          [[2, 48], [-16, 68], [-22, 98]],
          [[18, 46], [36, 70], [34, 96]]
        ];
        const visibleCloakCracks = Math.ceil(frac * cloakCracks.length);
        for (let c = 0; c < visibleCloakCracks; c++) {
          const pts = cloakCracks[c];
          const cAlpha = Math.min(1, (frac - c * 0.14) * 2.1);
          if (cAlpha <= 0) continue;
          const drawPath = () => {
            ctx.beginPath();
            ctx.moveTo(x + pts[0][0], y + pts[0][1]);
            for (let k = 1; k < pts.length; k++) {
              ctx.lineTo(x + pts[k][0] + Math.sin(time * 2 + c + k) * frac * 2.5, y + pts[k][1]);
            }
            ctx.stroke();
          };
          ctx.strokeStyle = "rgba(255, 194, 96, " + (0.35 * cAlpha) + ")";
          ctx.lineWidth = 5.5 + frac * 3;
          ctx.lineCap = "round";
          drawPath();
          ctx.strokeStyle = "rgba(255, 248, 214, " + (0.85 * cAlpha) + ")";
          ctx.lineWidth = 1.4 + frac * 1.1;
          drawPath();
        }
        ctx.restore();
      }

      // 4. Sweeping calligraphic smoke-ribbon arms tapering smoothly
      [-1, 1].forEach((side) => {
        for (let a = 0; a < 2; a++) {
          const wave = Math.sin(time * (1.8 + a * 0.4) + side + a) * 16;
          const ag = ctx.createLinearGradient(x + side * 24, y + 4, x + side * 145, y + 48 + wave);
          ag.addColorStop(0, isHurt ? "rgba(255, 224, 148, 0.65)" : "rgba(24, 6, 36, 0.82)");
          ag.addColorStop(0.55, isHurt ? "rgba(255, 198, 102, 0.35)" : "rgba(182, 42, 98, 0.42)");
          ag.addColorStop(1, "rgba(0,0,0,0)");
          ctx.strokeStyle = ag;
          ctx.lineWidth = a === 0 ? 11 : 5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x + side * 28, y - 2 + a * 18);
          ctx.bezierCurveTo(
            x + side * 78, y - 28 + a * 26 + wave * 0.5,
            x + side * 108, y + 24 + a * 20 - wave * 0.4,
            x + side * (152 + a * 18), y + 42 + wave
          );
          ctx.stroke();
        }
      });

      // 5. Eerie minimalist porcelain-obsidian hollow mask with delicate hairline crack
      const maskG = ctx.createRadialGradient(x - 8, y - 22, 4, x, y - 6, 44);
      if (isHurt) {
        maskG.addColorStop(0, "#fff8e0");
        maskG.addColorStop(0.75, "#f2c882");
        maskG.addColorStop(1, "#a86842");
      } else {
        maskG.addColorStop(0, "#f2e9f0");
        maskG.addColorStop(0.68, "#cab8c8");
        maskG.addColorStop(1, "#6c536e");
      }
      ctx.fillStyle = maskG;
      ctx.beginPath();
      ctx.ellipse(x, y - 8, 28, 37, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft dark shadow rim around mask edge
      ctx.strokeStyle = isHurt ? "rgba(255, 224, 148, 0.7)" : "rgba(16, 4, 24, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Progressive fracture cracks across the porcelain mask (spread & glow golden as memories/seals shatter!)
      const maskCracks = [
        // Primary upper-right hairline (always present, splits wide with golden light as frac grows)
        { min: 0.0, pts: [[9, -42], [6, -28], [11, -16], [8, -6]] },
        // Deepens down cheek to chin
        { min: 0.15, pts: [[8, -6], [13, 6], [6, 18], [2, 28]] },
        // Upper-left crown crack
        { min: 0.25, pts: [[-10, -40], [-7, -26], [-13, -14]] },
        // Cross-bridge fracture linking crown crack toward center
        { min: 0.38, pts: [[6, -28], [-2, -22], [-7, -26]] },
        // Left cheek fracture from eye toward jaw
        { min: 0.5, pts: [[-13, -4], [-18, 9], [-11, 20]] },
        // Right temple spiderweb branch
        { min: 0.62, pts: [[11, -16], [21, -20], [25, -10]] },
        // Lower central fault splitting the chin
        { min: 0.72, pts: [[-2, 4], [4, 14], [1, 28]] },
        // Final shattering cross-fracture across face
        { min: 0.85, pts: [[-24, -6], [-12, 2], [0, 0], [15, 4], [24, 12]] }
      ];
      for (let c = 0; c < maskCracks.length; c++) {
        const mc = maskCracks[c];
        if (frac < mc.min && c > 0) continue;
        const glowAmt = mc.min === 0 ? frac : Math.min(1, (frac - mc.min) / 0.22);
        const drawCrack = () => {
          ctx.beginPath();
          ctx.moveTo(x + mc.pts[0][0], y + mc.pts[0][1]);
          for (let k = 1; k < mc.pts.length; k++) {
            ctx.lineTo(x + mc.pts[k][0], y + mc.pts[k][1]);
          }
          ctx.stroke();
        };
        if (glowAmt > 0.05) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "rgba(255, 206, 108, " + (0.55 * glowAmt) + ")";
          ctx.lineWidth = 3.6 + glowAmt * 2.4;
          ctx.lineCap = "round";
          drawCrack();
          ctx.strokeStyle = "rgba(255, 252, 224, " + (0.9 * glowAmt) + ")";
          ctx.lineWidth = 1.2 + glowAmt * 0.8;
          drawCrack();
          ctx.restore();
        }
        ctx.strokeStyle = "rgba(38, 12, 32, " + (0.52 + glowAmt * 0.35) + ")";
        ctx.lineWidth = 1.1 + glowAmt * 0.7;
        drawCrack();
      }

      // Detached drifting porcelain & glowing Clarity shards peeling off the fractured boss
      if (frac > 0.12) {
        const shardCount = Math.floor(frac * 14) + 2;
        for (let s = 0; s < shardCount; s++) {
          const seed = s * 13.7;
          const cycle = (time * (0.45 + (s % 3) * 0.18) + seed) % 1;
          const ang = (s / shardCount) * Math.PI * 2 + Math.sin(time * 0.8 + seed) * 0.35;
          const dist = 34 + cycle * (38 + frac * 68);
          const sx = x + Math.cos(ang) * dist;
          const sy = y - 6 + Math.sin(ang) * dist * 0.8 + cycle * cycle * 28;
          const sz = (3 + (s % 4) * 1.6) * (1 - cycle * 0.45);
          const alpha = (1 - cycle) * Math.min(1, frac * 1.4);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(time * (s % 2 === 0 ? 1.8 : -1.5) + seed);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s % 3 === 0 ? "#ffe59e" : "#e6d8e4";
          ctx.strokeStyle = s % 3 === 0 ? "#fff8dc" : "rgba(42, 14, 38, 0.7)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -sz);
          ctx.lineTo(sz * 0.75, sz * 0.35);
          ctx.lineTo(-sz * 0.65, sz * 0.8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Deep hollow ink-well eyes glowing softly from within
      const eyeGlow = charging ? 1.0 : 0.72;
      [-1, 1].forEach((side) => {
        const ex = x + side * 11;
        const ey = y - 12;
        ctx.fillStyle = "#0e0314";
        ctx.beginPath();
        ctx.ellipse(ex, ey, 6.2, 8.8, side * 0.14, 0, Math.PI * 2);
        ctx.fill();

        const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 6.5);
        eg.addColorStop(0, isHurt ? "#fffbe0" : "rgba(255, 112, 152, " + eyeGlow + ")");
        eg.addColorStop(1, "rgba(255, 42, 109, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Subtle falling ink-tear trail beneath eye
        ctx.strokeStyle = "rgba(28, 6, 30, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex, ey + 8);
        ctx.lineTo(ex + side * 1.5, ey + 20 + Math.sin(time * 2 + side) * 2);
        ctx.stroke();
      });

      // Helper: sleek obsidian void-emitter cannon anchored at each end of the beam lane
      const drawEmitter = (ex, ey, dir, chargeAmt, firing) => {
        ctx.save();
        const recoil = firing ? -dir * 7 : 0;
        ctx.translate(ex + recoil, ey);
        ctx.scale(dir, 1);

        // Soft outer bloom behind emitter
        const eg = ctx.createRadialGradient(14, 0, 2, 14, 0, 36 + chargeAmt * 22);
        eg.addColorStop(0, firing ? "rgba(255, 240, 246, 0.92)" : "rgba(255, 62, 118, " + (0.28 + chargeAmt * 0.52) + ")");
        eg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(14, 0, 36 + chargeAmt * 22, 0, Math.PI * 2);
        ctx.fill();

        // Sculpted dark emitter housing + curved prongs
        ctx.fillStyle = "#160622";
        ctx.strokeStyle = firing ? "#fff0f6" : (chargeAmt > 0.65 ? "#ffd166" : "#ff427c");
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(10, -16);
        ctx.lineTo(22, -9);
        ctx.lineTo(14, -4);
        ctx.lineTo(14, 4);
        ctx.lineTo(22, 9);
        ctx.lineTo(10, 16);
        ctx.lineTo(-14, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Growing charging energy sphere inside the cannon mouth
        const orbR = firing ? 11 : (3 + chargeAmt * 9.5);
        const og = ctx.createRadialGradient(16, 0, 0.5, 16, 0, orbR);
        og.addColorStop(0, "#ffffff");
        og.addColorStop(0.55, firing ? "#ff99b8" : (chargeAmt > 0.65 ? "#ffe59e" : "#ff427c"));
        og.addColorStop(1, "rgba(255, 42, 109, 0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(16, 0, orbR, 0, Math.PI * 2);
        ctx.fill();

        // Inward-pulling charge sparks during telegraph
        if (!firing && chargeAmt > 0) {
          ctx.strokeStyle = "rgba(255, 224, 180, " + (0.45 + chargeAmt * 0.45) + ")";
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 4; i++) {
            const a = time * 4 + (i * Math.PI) / 2;
            const d1 = 26 * (1 - chargeAmt * 0.55) + 10;
            const d2 = d1 - 7;
            ctx.beginPath();
            ctx.moveTo(16 + Math.cos(a) * d1, Math.sin(a) * d1);
            ctx.lineTo(16 + Math.cos(a) * d2, Math.sin(a) * d2);
            ctx.stroke();
          }
        }
        ctx.restore();
      };

      // 6. Natural Converging Telegraph Stream + Charging Cannons pinned flush to screen edges!
      if (boss.telegraph > 0) {
        const wLeft = edgeLeft;
        const wRight = edgeRight;
        const ay = boss.attackY;
        const chargeAmt = Math.max(0, Math.min(1, 1 - boss.telegraph / 0.78));
        const pulse = 0.5 + 0.5 * Math.sin(time * (18 + chargeAmt * 24));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const tg = ctx.createLinearGradient(0, ay - 22, 0, ay + 22);
        tg.addColorStop(0, "rgba(255, 58, 112, 0)");
        tg.addColorStop(0.5, "rgba(255, 92, 138, " + (0.12 + chargeAmt * 0.22 + pulse * 0.1) + ")");
        tg.addColorStop(1, "rgba(255, 58, 112, 0)");
        ctx.fillStyle = tg;
        ctx.fillRect(wLeft, ay - 22, wRight - wLeft, 44);

        // Thin warning filament linking the two charging cannons
        ctx.strokeStyle = "rgba(255, 226, 200, " + (0.3 + chargeAmt * 0.6) + ")";
        ctx.lineWidth = 1.2 + chargeAmt * 1.4;
        ctx.beginPath();
        ctx.moveTo(wLeft + 18, ay);
        ctx.lineTo(wRight - 18, ay);
        ctx.stroke();
        ctx.restore();

        drawEmitter(wLeft + 18, ay, 1, chargeAmt, false);
        drawEmitter(wRight - 18, ay, -1, chargeAmt, false);
      }

      // 7. Smooth Natural Energy Beam + Recoiling Firing Cannons spanning 100% edge-to-edge!
      if (boss.waveActive > 0) {
        const wLeft = edgeLeft;
        const wRight = edgeRight;
        const ay = boss.attackY;
        const fade = Math.min(1, boss.waveActive / 0.12);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const wide = ctx.createLinearGradient(0, ay - 48, 0, ay + 48);
        wide.addColorStop(0, "rgba(182, 42, 128, 0)");
        wide.addColorStop(0.32, "rgba(255, 62, 118, " + (0.42 * fade) + ")");
        wide.addColorStop(0.5, "rgba(255, 224, 236, " + (0.85 * fade) + ")");
        wide.addColorStop(0.68, "rgba(255, 62, 118, " + (0.42 * fade) + ")");
        wide.addColorStop(1, "rgba(182, 42, 128, 0)");
        ctx.fillStyle = wide;
        ctx.fillRect(wLeft, ay - 48, wRight - wLeft, 96);

        const core = ctx.createLinearGradient(0, ay - 10, 0, ay + 10);
        core.addColorStop(0, "rgba(255, 240, 246, 0)");
        core.addColorStop(0.5, "rgba(255, 255, 255, " + fade + ")");
        core.addColorStop(1, "rgba(255, 240, 246, 0)");
        ctx.fillStyle = core;
        ctx.fillRect(wLeft, ay - 10, wRight - wLeft, 20);
        ctx.restore();

        drawEmitter(wLeft + 18, ay, 1, 1, true);
        drawEmitter(wRight - 18, ay, -1, 1, true);
      }

      // 8. Luminous Golden Clarity Counter-Beam (soft organic tapered comet beam into the mask!)
      if (bossLaser && bossLaser.timer > 0) {
        const prog = bossLaser.timer / bossLaser.maxTimer;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Outer soft honey glow
        ctx.strokeStyle = "rgba(245, 184, 100, " + (0.45 * prog) + ")";
        ctx.lineWidth = 34 * prog + 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bossLaser.x0, bossLaser.y0);
        ctx.lineTo(x, y - 6);
        ctx.stroke();

        // Warm bright inner core
        ctx.strokeStyle = "rgba(255, 248, 220, " + (0.95 * prog) + ")";
        ctx.lineWidth = 8 * prog + 2;
        ctx.beginPath();
        ctx.moveTo(bossLaser.x0, bossLaser.y0);
        ctx.lineTo(x, y - 6);
        ctx.stroke();

        // Soft expanding ripple impact halo on mask
        const ir = (1 - prog) * 110 + 26;
        const ig = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, ir);
        ig.addColorStop(0, "rgba(255, 252, 232, " + (0.85 * prog) + ")");
        ig.addColorStop(0.5, "rgba(245, 184, 100, " + (0.35 * prog) + ")");
        ig.addColorStop(1, "rgba(245, 184, 100, 0)");
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(x, y - 6, ir, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    },

    drawBossExplosion(ctx, exp, time, viewW, viewH, camX) {
      if (!exp) return;
      const t = exp.timer;
      const bx = exp.x;
      const by = exp.y;
      const det = exp.detonateAt;

      ctx.save();
      // PHASE A: Violent implosion / light-ray build-up before detonation
      if (t < det) {
        const p = Math.min(1, t / det);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Converging golden implosion ring
        const rIn = (1 - p) * 210 + 14;
        ctx.strokeStyle = "rgba(255, 224, 138, " + (0.25 + p * 0.65) + ")";
        ctx.lineWidth = 2 + p * 5;
        ctx.beginPath();
        ctx.arc(bx, by, rIn, 0, Math.PI * 2);
        ctx.stroke();

        // Piercing god-rays bursting out from the cracking mask
        const rayCount = 12;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2 + time * 0.9;
          const len = (40 + (i % 3) * 35) * p * p + 40;
          const spread = 0.04 + p * 0.08;
          const rg = ctx.createRadialGradient(bx, by, 4, bx, by, len);
          rg.addColorStop(0, "rgba(255, 252, 228, " + (0.85 * p) + ")");
          rg.addColorStop(0.5, "rgba(255, 194, 96, " + (0.45 * p) + ")");
          rg.addColorStop(1, "rgba(255, 194, 96, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
          ctx.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
          ctx.closePath();
          ctx.fill();
        }

        // Intense white-hot core swell
        const cg = ctx.createRadialGradient(bx, by, 2, bx, by, 24 + p * 78);
        cg.addColorStop(0, "rgba(255, 255, 255, " + (0.4 + p * 0.6) + ")");
        cg.addColorStop(0.55, "rgba(255, 214, 128, " + (0.3 + p * 0.5) + ")");
        cg.addColorStop(1, "rgba(255, 168, 72, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(bx, by, 24 + p * 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // PHASE B & C: Massive detonation flash, god-rays, triple shockwave rings & shattering shards!
        const dt = t - det;
        const life = Math.max(0, 1 - dt / 1.85);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Full-screen incandescent Clarity flash fading smoothly
        if (dt < 0.72) {
          const flash = Math.pow(1 - dt / 0.72, 1.8) * 0.88;
          ctx.fillStyle = "rgba(255, 246, 218, " + flash + ")";
          ctx.fillRect((camX || 0) - 200, -200, (viewW || 1600) + 400, (viewH || 1000) + 400);
        }

        // Wide radial sunburst glow
        const sunR = 140 + dt * 520;
        const sg = ctx.createRadialGradient(bx, by, 10, bx, by, sunR);
        sg.addColorStop(0, "rgba(255, 255, 240, " + (0.95 * Math.pow(life, 1.4)) + ")");
        sg.addColorStop(0.35, "rgba(255, 206, 112, " + (0.65 * life) + ")");
        sg.addColorStop(0.7, "rgba(255, 96, 138, " + (0.28 * life) + ")");
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(bx, by, sunR, 0, Math.PI * 2);
        ctx.fill();

        // Sweeping aftermath light rays
        if (life > 0.08) {
          const rays = 14;
          for (let i = 0; i < rays; i++) {
            const ang = (i / rays) * Math.PI * 2 + 0.25;
            const len = 360 + dt * 480 + (i % 2) * 140;
            const spread = 0.055;
            const rg = ctx.createRadialGradient(bx, by, 20, bx, by, len);
            rg.addColorStop(0, "rgba(255, 250, 224, " + (0.45 * life) + ")");
            rg.addColorStop(1, "rgba(255, 200, 100, 0)");
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
            ctx.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
            ctx.closePath();
            ctx.fill();
          }
        }

        // 3 staggered expanding shockwave rings
        const rings = [
          { delay: 0.0, speed: 690, maxW: 16, col: "255, 255, 240" },
          { delay: 0.08, speed: 540, maxW: 26, col: "255, 204, 108" },
          { delay: 0.19, speed: 410, maxW: 18, col: "255, 92, 138" }
        ];
        for (let r = 0; r < rings.length; r++) {
          const rg = rings[r];
          const rt = dt - rg.delay;
          if (rt <= 0 || rt > 1.3) continue;
          const rp = rt / 1.3;
          const rad = 22 + rt * rg.speed;
          const alpha = Math.pow(1 - rp, 1.5) * 0.9;
          ctx.strokeStyle = "rgba(" + rg.col + ", " + alpha + ")";
          ctx.lineWidth = Math.max(1.5, rg.maxW * (1 - rp));
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Tumbling porcelain mask shards & glowing embers
      if (exp.shards) {
        for (let i = 0; i < exp.shards.length; i++) {
          const s = exp.shards[i];
          if (s.alpha <= 0.01) continue;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = s.fill;
          ctx.strokeStyle = s.stroke;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -s.sz);
          ctx.lineTo(s.sz * 0.85, s.sz * 0.25);
          ctx.lineTo(-s.sz * 0.3, s.sz * 0.95);
          ctx.lineTo(-s.sz * 0.9, -s.sz * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    },

    drawAnchorSeal(ctx, seal, focusDepth, time) {
      if (seal.broken) return;
      const revealed = seal.visible || focusDepth > 0.15;
      const alpha = revealed ? Math.min(1, 0.42 + focusDepth * 0.85 + Math.sin(time * 6) * 0.12) : 0.22;
      ctx.save();
      ctx.globalAlpha = alpha;
      const x = seal.x;
      const y = seal.y + Math.sin(time * 3 + seal.x) * 4;
      const rg = ctx.createRadialGradient(x, y, 3, x, y, 44);
      rg.addColorStop(0, "rgba(255, 224, 102, 0.9)");
      rg.addColorStop(0.5, "rgba(255, 160, 64, 0.35)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(x, y);
      ctx.rotate(time * 1.1);
      ctx.strokeStyle = "#fff6d6";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#ffbe55";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.restore();
    },

    drawJovan(ctx, player, act, focusDepth, time, scarfNodes, memoriesCount) {
      const p = PALETTES[act] || PALETTES[1];
      const cx = player.x + player.w * 0.5;
      const cy = player.y + player.h;

      // Orbiting memory lanterns in Act V (or subtle sparks in earlier acts)
      if (memoriesCount > 0) {
        const show = act === 5 ? memoriesCount : Math.min(3, memoriesCount);
        for (let i = 0; i < show; i++) {
          const a = time * 1.5 + (i * Math.PI * 2) / show;
          const ox = cx + Math.cos(a) * (act === 5 ? 42 : 28);
          const oy = cy - 28 + Math.sin(a * 1.3) * 14;
          ctx.save();
          ctx.fillStyle = "rgba(255, 232, 168, 0.85)";
          ctx.beginPath();
          ctx.arc(ox, oy, act === 5 ? 3.4 : 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 1. Focus Clarity Aura (pure soft watercolor glow, no dashed yellow lines)
      if (player.auraRadius > 4) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const auraGrad = ctx.createRadialGradient(cx, cy - 24, 12, cx, cy - 24, player.auraRadius);
        auraGrad.addColorStop(0, "rgba(255, 226, 148, 0.28)");
        auraGrad.addColorStop(0.55, "rgba(245, 184, 100, 0.11)");
        auraGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(cx, cy - 24, player.auraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Resonance Burst Expanding Ring
      if (player.burstTimer > 0) {
        const prog = 1 - player.burstTimer / 0.45;
        const r = prog * 340;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 238, 178, " + (1 - prog) + ")";
        ctx.lineWidth = 6 * (1 - prog) + 1;
        ctx.beginPath();
        ctx.arc(cx, cy - 24, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Draw Verlet Scarf Ribbon
      if (scarfNodes && scarfNodes.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        // Soft bloom stroke underneath
        ctx.strokeStyle = act >= 4 || focusDepth > 0.25 ? "rgba(255, 210, 110, 0.55)" : "rgba(245, 164, 96, 0.28)";
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(scarfNodes[0].x, scarfNodes[0].y);
        for (let i = 1; i < scarfNodes.length; i++) {
          ctx.lineTo(scarfNodes[i].x, scarfNodes[i].y);
        }
        ctx.stroke();

        // Main painted scarf ribbon
        ctx.strokeStyle = focusDepth > 0.3 ? "#ffe59e" : p.scarf;
        for (let i = 0; i < scarfNodes.length - 1; i++) {
          ctx.lineWidth = Math.max(2, 6.8 - i * 0.68);
          ctx.beginPath();
          ctx.moveTo(scarfNodes[i].x, scarfNodes[i].y);
          ctx.lineTo(scarfNodes[i + 1].x, scarfNodes[i + 1].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Dash Afterimages
      if (player.afterimages) {
        for (let i = 0; i < player.afterimages.length; i++) {
          const ai = player.afterimages[i];
          ctx.save();
          ctx.globalAlpha = ai.alpha * 0.42;
          ctx.fillStyle = "#ffbe55";
          ctx.beginPath();
          ctx.roundRect(ai.x + 2, ai.y + 4, 24, 38, 12);
          ctx.fill();
          ctx.restore();
        }
      }

      // 5. Jovan Character Body
      const breathFreq = [0.42, 0.36, 0.28, 0.26, 0.22][act - 1] || 0.32;
      const breath = Math.sin(time * Math.PI * 2 * breathFreq) * 0.03;
      const baseLean = [0.16, 0.12, 0.04, 0, -0.02][act - 1] || 0;
      const runLean = Math.abs(player.vx) > 25 ? (player.vx / 310) * 0.18 : baseLean * player.facing;
      const hover = focusDepth > 0.1 ? -3 * focusDepth : 0;

      ctx.save();
      ctx.translate(cx, cy + hover);
      ctx.rotate(runLean + (player.spin || 0));
      ctx.scale(player.scaleX, player.scaleY + breath);

      // Feet / stride ink strokes
      const stride = player.grounded && Math.abs(player.vx) > 20 ? Math.sin(time * 16) * 6 : 0;
      ctx.strokeStyle = "#121022";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, -12);
      ctx.lineTo(-4 + stride, -2);
      ctx.moveTo(4, -12);
      ctx.lineTo(4 - stride, -2);
      ctx.stroke();

      // Cloak / Hooded Trench Silhouette
      ctx.fillStyle = player.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0 ? "#d94e7a" : "#151426";
      ctx.strokeStyle = focusDepth > 0.25 ? "#ffe59e" : p.fgHighlight;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.quadraticCurveTo(-14, -28, -9, -36);
      ctx.quadraticCurveTo(0, -48, 10, -36);
      ctx.quadraticCurveTo(14, -26, 12, -10);
      ctx.quadraticCurveTo(0, -7, -12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm collar wrap
      ctx.fillStyle = focusDepth > 0.3 ? "#ffe59e" : p.scarf;
      ctx.beginPath();
      ctx.ellipse(0, -25, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shadow face inside hood + expressive warm glowing eyes
      ctx.fillStyle = "#0b0a16";
      ctx.beginPath();
      ctx.ellipse(player.facing * 2.5, -34, 7.2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const blink = Math.sin(time * 0.9) > 0.97;
      ctx.fillStyle = focusDepth > 0.3 ? "#fff8dc" : "#ffe7b0";
      if (!blink) {
        const eyeH = focusDepth > 0.25 ? 2.1 : 3.2;
        ctx.beginPath();
        ctx.ellipse(player.facing * 4.5 - 2.6, -34, 1.8, eyeH, 0, 0, Math.PI * 2);
        ctx.ellipse(player.facing * 4.5 + 2.6, -34, 1.8, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(player.facing * 4.5 - 4.4, -34, 3.6, 1.2);
        ctx.fillRect(player.facing * 4.5 + 0.8, -34, 3.6, 1.2);
      }

      ctx.restore();
    },

    drawTutorialPrompts(ctx, time, tutDone) {
      const guides = [
        { x: 260, y: 420, key: "←   →", sub: "Move", done: tutDone && tutDone.move },
        { x: 640, y: 345, key: "SPACE ×2", sub: "Jump & Double Jump", done: tutDone && tutDone.jump },
        { x: 990, y: 275, key: "LANTERN", sub: "Checkpoint · Refills Focus", done: tutDone && tutDone.lantern },
        { x: 1285, y: 300, key: "HOLD SHIFT / E", sub: "Solidify Golden Bridge", done: tutDone && tutDone.focus },
        { x: 1940, y: 295, key: "ENTER →", sub: "Begin Act I", done: false }
      ];
      ctx.save();
      ctx.textAlign = "center";
      for (let i = 0; i < guides.length; i++) {
        const g = guides[i];
        const bob = Math.sin(time * 2.6 + i) * 5;
        const y = g.y + bob;
        ctx.globalAlpha = g.done ? 0.35 : 0.94;

        ctx.font = "700 13px system-ui, sans-serif";
        const tw = ctx.measureText(g.key).width;
        const pw = Math.max(76, tw + 24);

        // Glowing painted keycap pill
        ctx.fillStyle = "rgba(16, 13, 30, 0.78)";
        ctx.strokeStyle = g.done ? "rgba(255, 229, 158, 0.45)" : "#ffcf70";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(g.x - pw * 0.5, y - 16, pw, 28, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff3d1";
        ctx.fillText(g.key, g.x, y + 3);

        ctx.font = "italic 12px Georgia, serif";
        ctx.fillStyle = "rgba(255, 232, 184, 0.9)";
        ctx.fillText(g.sub, g.x, y + 29);

        // Gentle downward pointer line
        ctx.strokeStyle = "rgba(255, 212, 128, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(g.x, y + 36);
        ctx.lineTo(g.x, y + 52);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawGrainAndAtmosphere(ctx, w, h, act, focusDepth, time) {
      // Paper grain multiply overlay for tactile watercolor craft
      if (this.grainPattern) {
        ctx.save();
        ctx.globalAlpha = 0.085;
        ctx.globalCompositeOperation = "overlay";
        ctx.fillStyle = this.grainPattern;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Gentle rain streaks in Act II (slow into golden drops during Focus!)
      if (act === 2) {
        ctx.save();
        const isGolden = focusDepth > 0.3;
        ctx.strokeStyle = isGolden ? "rgba(255, 224, 130, 0.52)" : "rgba(142, 202, 230, 0.32)";
        ctx.lineWidth = isGolden ? 1.8 : 1.1;
        const count = 65;
        const speed = isGolden ? 140 : 620;
        for (let i = 0; i < count; i++) {
          const rx = ((i * 197 + time * (isGolden ? 20 : -90)) % (w + 160) + (w + 160)) % (w + 160) - 80;
          const ry = ((i * 131 + time * speed) % (h + 80) + (h + 80)) % (h + 80) - 40;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - (isGolden ? 2 : 9), ry + (isGolden ? 12 : 24));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  window.JovanGame.Art = Art;
})();
