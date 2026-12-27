window.JovanGame = window.JovanGame || {};

(function () {
  const FIXED_DT = 1 / 60;
  const PHYS = {
    MAX_RUN: 310,
    GROUND_ACCEL: 2600,
    GROUND_DECEL: 2900,
    AIR_ACCEL: 1850,
    AIR_DECEL: 950,
    GRAVITY: 1850,
    FALL_MULT: 1.35,
    APEX_MULT: 0.62,
    MAX_FALL: 820,
    JUMP_V: -640,
    JUMP_CUT: 0.48,
    DOUBLE_JUMP_V: -575,
    COYOTE: 0.12,
    JUMP_BUFFER: 0.13,
    WALL_SLIDE_MAX: 135,
    WALL_JUMP_VX: 360,
    WALL_JUMP_VY: -610,
    DASH_SPEED: 740,
    DASH_DUR: 0.17,
    DASH_CD: 0.28,
    FOCUS_DRAIN: 28,
    FOCUS_REGEN_G: 42,
    FOCUS_REGEN_A: 26,
    AURA_MAX: 260
  };

  function Engine(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.cb = callbacks || {};

    this.mode = "title"; // "title" | "cutscene" | "playing" | "dialogue" | "paused" | "ending"
    this.actIndex = 0;
    this.level = null;
    this.time = 0;
    this.hitStop = 0;
    this.shake = 0;
    this.timeScale = 1;
    this.calmAssist = false;

    this.collectedMemories = new Set();
    this.resonance = { warmth: 0, courage: 0, clarity: 0 };
    this.triggeredScenes = new Set();
    this.seenScenes = new Set(); // Persists across Try Again so players never re-listen to heard prompts!
    this.tutDone = { move: false, jump: false, focus: false };
    this.lives = 3;
    this.maxLives = 3;
    this.activeSeals = [];
    this.particles = [];

    this.input = {
      left: false, right: false, up: false, down: false,
      jumpHeld: false, jumpQueued: 0,
      dashQueued: 0, focusHeld: false
    };

    this.player = this._createPlayer(120, 460);
    this.scarf = window.JovanGame.Art.createScarfNodes(120, 480);
    this.cam = { x: 0, y: 0 };
    this.checkpoint = { x: 120, y: 460 };
    this.bossTimer = 0;
    this.hintText = "";
    this.hintTimer = 0;
    this.respawnFade = 0;

    window.JovanGame.Art.init(this.ctx);
    this._bindKeyboard();
    this.loadAct(1, true);
  }

  Engine.prototype._createPlayer = function (x, y) {
    return {
      x, y, w: 28, h: 46,
      vx: 0, vy: 0,
      facing: 1,
      grounded: false,
      onWall: 0,
      coyote: 0,
      airJumps: 1,
      canDash: true,
      dashTimer: 0,
      dashCd: 0,
      dashDx: 1,
      dashDy: 0,
      wallLock: 0,
      focus: 100,
      focusDepth: 0,
      focusRegenDelay: 0,
      breathless: false,
      auraRadius: 0,
      burstTimer: 0,
      invulnTimer: 0,
      focusAfterglow: 0,
      scaleX: 1,
      scaleY: 1,
      afterimages: []
    };
  };

  Engine.prototype._bindKeyboard = function () {
    const self = this;
    window.addEventListener("keydown", function (e) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", " "].includes(e.key)) {
        e.preventDefault();
      }
      if (e.code === "Escape") {
        if (self.cb.onPauseToggle) self.cb.onPauseToggle();
        return;
      }
      if (self.mode === "dialogue") {
        if (e.code === "Space" || e.code === "Enter") {
          if (self.cb.onDialogueAdvance) self.cb.onDialogueAdvance();
        }
        return;
      }
      if (e.code === "ArrowLeft") self.input.left = true;
      if (e.code === "ArrowRight") self.input.right = true;
      if (e.code === "ArrowUp" || e.code === "KeyW") {
        if (e.code === "KeyW" && !self.input.jumpHeld && !e.repeat) self.input.jumpQueued = PHYS.JUMP_BUFFER;
        self.input.up = true;
        if (e.code === "KeyW") self.input.jumpHeld = true;
      }
      if (e.code === "ArrowDown" || e.code === "KeyS") self.input.down = true;
      if (e.code === "Space" || e.code === "KeyZ") {
        if (!self.input.jumpHeld && !e.repeat) self.input.jumpQueued = PHYS.JUMP_BUFFER;
        self.input.jumpHeld = true;
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE" || e.code === "KeyK") {
        self.input.focusHeld = true;
      }
    });

    window.addEventListener("keyup", function (e) {
      if (e.code === "ArrowLeft") self.input.left = false;
      if (e.code === "ArrowRight") self.input.right = false;
      if (e.code === "ArrowUp" || e.code === "KeyW") {
        self.input.up = false;
        if (e.code === "KeyW") self._releaseJump();
      }
      if (e.code === "ArrowDown" || e.code === "KeyS") self.input.down = false;
      if (e.code === "Space" || e.code === "KeyZ") self._releaseJump();
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE" || e.code === "KeyK") {
        self.input.focusHeld = false;
      }
    });
  };

  Engine.prototype._releaseJump = function () {
    this.input.jumpHeld = false;
    if (this.player.vy < -220) {
      this.player.vy *= PHYS.JUMP_CUT;
    }
  };

  Engine.prototype.cloneLevel = function (actNum) {
    if (actNum === 0 && window.JovanGame.TutorialLevel) {
      return JSON.parse(JSON.stringify(window.JovanGame.TutorialLevel));
    }
    const src = window.JovanGame.Levels[actNum - 1] || window.JovanGame.Levels[0];
    return JSON.parse(JSON.stringify(src));
  };

  Engine.prototype.loadAct = function (actNum, isTitlePreview, isRetry) {
    const isTut = actNum === 0;
    this.actIndex = isTut ? 1 : Math.max(1, Math.min(5, actNum));
    this.level = this.cloneLevel(isTut ? 0 : this.actIndex);
    this.player = this._createPlayer(this.level.spawn.x, this.level.spawn.y);
    this.checkpoint = { x: this.level.spawn.x, y: this.level.spawn.y };
    this.vortex = null;
    this.scarf = window.JovanGame.Art.createScarfNodes(this.player.x + 14, this.player.y + 20);
    this.particles = [];
    this.activeSeals = [];
    this.bossLaser = null;
    this.bossExplosion = null;
    this.sealPool = [];
    // On Try Again retry, preserve already-heard scenes so the player jumps straight back into gameplay!
    if (isRetry) {
      this.triggeredScenes = new Set(this.seenScenes);
    } else {
      this.triggeredScenes.clear();
    }
    this.lives = this.maxLives;
    if (isTut) this.tutDone = { move: false, jump: false, focus: false };
    this.cam.x = Math.max(0, this.player.x - 240);
    this.cam.y = Math.max(-260, this.player.y - (this.canvas.clientHeight || 720) * 0.74);

    if (this.level.isBossAct) {
      this._initRandomizedSeals();
    }

    if (window.JovanGame.Audio) {
      window.JovanGame.Audio.setAct(this.actIndex);
      window.JovanGame.Audio.setFocus(0);
    }

    if (!isTitlePreview && !isRetry && this.cb.onActChange) {
      this.cb.onActChange(isTut ? 0 : this.actIndex, this.level);
    }
  };

  Engine.prototype._initRandomizedSeals = function () {
    // Single variant of Memory/Seal across all multi-tier Act IV platforms.
    // Strictly 1 active at a time; never repeats a place or the same side back-to-back!
    const spots = [
      { x: 217, y: 215, side: "left" },   // Tier 3 left perch
      { x: 265, y: 305, side: "left" },   // Tier 2 left ledge
      { x: 495, y: 295, side: "left" },   // Tier 2 inner-left Focus
      { x: 155, y: 395, side: "left" },   // Tier 1 left stone
      { x: 680, y: 210, side: "center" }, // Tier 3 center Focus perch
      { x: 680, y: 385, side: "center" }, // Tier 1 center crumble
      { x: 1142, y: 215, side: "right" }, // Tier 3 right perch
      { x: 1095, y: 305, side: "right" }, // Tier 2 right ledge
      { x: 865, y: 295, side: "right" },  // Tier 2 inner-right Focus
      { x: 1205, y: 395, side: "right" }  // Tier 1 right stone
    ];
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = spots[i];
      spots[i] = spots[j];
      spots[j] = tmp;
    }
    this.sealPool = spots;
    this._lastSealSide = null;
    this._lastSealPos = null;
    this._spawnNextSingleSeal();
  };

  Engine.prototype._spawnNextSingleSeal = function () {
    this.activeSeals = [];
    if (!this.sealPool || !this.sealPool.length) return;
    // Prefer a spot on a strictly different side & different position than the previous one
    let pickIdx = this.sealPool.findIndex((s) =>
      s.side !== this._lastSealSide &&
      (!this._lastSealPos || s.x !== this._lastSealPos.x || s.y !== this._lastSealPos.y)
    );
    if (pickIdx < 0) {
      pickIdx = this.sealPool.findIndex((s) =>
        !this._lastSealPos || s.x !== this._lastSealPos.x || s.y !== this._lastSealPos.y
      );
    }
    if (pickIdx < 0) pickIdx = 0;
    const next = this.sealPool.splice(pickIdx, 1)[0];
    this._lastSealSide = next.side;
    this._lastSealPos = { x: next.x, y: next.y };
    // Strictly 1 visible memory/seal at a time!
    this.activeSeals.push({ x: next.x, y: next.y, side: next.side, broken: false, visible: true });
  };

  Engine.prototype.spawnParticles = function (x, y, count, color, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * (speed || 120);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 24,
        r: 2 + Math.random() * 3.5,
        color: color || "#ffe59e",
        life: life || (0.4 + Math.random() * 0.4),
        maxLife: life || 0.7
      });
    }
  };

  Engine.prototype.triggerResonance = function () {
    const p = this.player;
    p.burstTimer = 0.45;
    p.airJumps = 1;
    p.canDash = true;
    this.hitStop = 0.05;
    this.shake = Math.max(this.shake, 7);
    if (window.JovanGame.Audio) window.JovanGame.Audio.playSfx("resonance");
    this.spawnParticles(p.x + p.w * 0.5, p.y + p.h * 0.5, 22, "#ffe59e", 210, 0.55);

    // Solidify nearby focus bridges briefly
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;
    this.level.platforms.forEach((pl) => {
      if (pl.type === "focus") {
        const px = pl.x + pl.w * 0.5;
        const py = pl.y + pl.h * 0.5;
        if (Math.hypot(px - cx, py - cy) < 340) {
          pl.alpha = 1;
        }
      }
    });
  };

  Engine.prototype.step = function (rawDt) {
    const dt = Math.min(0.05, rawDt);
    this.time += dt;

    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }

    if (this.mode === "paused" || this.mode === "ending" || this.mode === "gameover") return;

    // Dramatic vortex pull-in animation when Jovan runs into a bad thought!
    if (this.vortex) {
      const v = this.vortex;
      const p = this.player;
      v.t += dt;
      const prog = Math.min(1, v.t / v.dur);
      const ease = prog * prog;
      const cx = v.x;
      const cy = v.y;
      const ang = v.startAng + prog * Math.PI * 5.2;
      const dist = v.startDist * (1 - ease);
      p.x = cx + Math.cos(ang) * dist - p.w * 0.5;
      p.y = cy + Math.sin(ang) * dist - p.h * 0.5;
      p.scaleX = Math.max(0.08, 1 - ease * 0.92);
      p.scaleY = Math.max(0.08, 1 - ease * 0.92);
      p.spin = prog * Math.PI * 5.2;
      if (Math.random() < 0.7) {
        this.spawnParticles(p.x + 14, p.y + 22, 2, "#ff427c", 110, 0.35);
      }
      this._updateParticles(dt);
      if (prog >= 1) {
        this.vortex = null;
        p.spin = 0;
        p.scaleX = 1;
        p.scaleY = 1;
        this._respawn();
      }
      return;
    }

    // Title screen: gentle living ambient animation
    if (this.mode === "title") {
      const p = this.player;
      window.JovanGame.Art.updateScarf(this.scarf, p.x + 14, p.y + 20, 1, 12, 0.15, this.time, false);
      this.cam.x = Math.sin(this.time * 0.14) * 90 + 120;
      this._updateParticles(dt);
      return;
    }

    if (this.mode === "dialogue") {
      const p = this.player;
      const lvl = this.level;
      // Keep Jovan grounded with soft gravity so he never freezes floating mid-air during a prompt!
      p.vx *= 0.82;
      if (Math.abs(p.vx) < 3) p.vx = 0;
      p.vy = Math.min(PHYS.MAX_FALL, p.vy + PHYS.GRAVITY * dt);
      p.y += p.vy * dt;
      p.grounded = false;
      for (let i = 0; i < lvl.platforms.length; i++) {
        const pl = lvl.platforms[i];
        if (pl.type === "focus") {
          pl.alpha = Math.max(0, pl.alpha - dt * 6.5);
          continue;
        }
        if (!this._isPlatformSolid(pl)) continue;
        if (this._overlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h) && p.vy >= 0) {
          p.y = pl.y - p.h;
          p.vy = 0;
          p.grounded = true;
        }
      }
      p.focusDepth = Math.max(0, p.focusDepth - dt * 5);
      p.auraRadius = Math.max(0, p.auraRadius - dt * 700);
      // Keep Kiri & Maya smoothly resting beside him
      for (let i = 0; i < lvl.npcs.length; i++) {
        const n = lvl.npcs[i];
        if (!n.follow) continue;
        const leadOffset = n.kind === "kiri" ? 56 : -54;
        const bobTargetY = n.kind === "kiri" ? (p.y - 16) : (p.y + p.h);
        const prevX = n.x;
        n.x += ((p.x + leadOffset) - n.x) * Math.min(1, dt * 3.0);
        n.y += (bobTargetY - n.y) * Math.min(1, dt * 3.0);
        n.vx = (n.x - prevX) / Math.max(0.001, dt);
        n.facing = Math.abs(n.vx) > 8 ? Math.sign(n.vx) : p.facing;
      }
      window.JovanGame.Art.updateScarf(this.scarf, p.x + p.w * 0.5 - p.facing * 4, p.y + 22, p.facing, 0, p.focusDepth, this.time, false);
      this._updateParticles(dt);
      return;
    }

    // Cinematic Act entrance cutscene: Jovan runs gracefully into the level with companions!
    if (this.mode === "cutscene") {
      const p = this.player;
      const lvl = this.level;
      p.facing = 1;
      const maxIntroX = Math.min(lvl.spawn.x + 190, lvl.worldW - 180);
      if (p.x < maxIntroX) {
        p.vx = 115;
        p.x = Math.min(maxIntroX, p.x + p.vx * dt);
        p.grounded = true;
      } else {
        p.vx *= 0.85;
        if (Math.abs(p.vx) < 4) p.vx = 0;
        p.grounded = true;
      }
      // Companions glide beside Jovan during the entrance
      for (let i = 0; i < lvl.npcs.length; i++) {
        const n = lvl.npcs[i];
        if (!n.follow) continue;
        const leadOffset = n.kind === "kiri" ? 56 : -54;
        const bobTargetY = n.kind === "kiri" ? (p.y - 16) : (p.y + p.h);
        const prevX = n.x;
        n.x += ((p.x + leadOffset) - n.x) * Math.min(1, dt * 3.4);
        n.y += (bobTargetY - n.y) * Math.min(1, dt * 3.4);
        n.vx = (n.x - prevX) / Math.max(0.001, dt);
        n.facing = Math.abs(n.vx) > 8 ? Math.sign(n.vx) : 1;
      }
      window.JovanGame.Art.updateScarf(this.scarf, p.x + p.w * 0.5 - 4, p.y + 22, 1, lvl.windX || 0, 0.08, this.time, false);
      const viewW = this.canvas.clientWidth || 1280;
      const targetCamX = Math.max(0, Math.min(Math.max(0, lvl.worldW - viewW), p.x - viewW * 0.34));
      this.cam.x += (targetCamX - this.cam.x) * Math.min(1, dt * 4.2);
      this._updateParticles(dt);
      return;
    }

    this._fixedUpdate(dt);
  };

  Engine.prototype._fixedUpdate = function (dt) {
    const p = this.player;
    const lvl = this.level;
    const Audio = window.JovanGame.Audio;

    // Focus / Clarity state
    const wasFocusing = p.focusDepth > 0.25;
    const drainRate = this.calmAssist ? 17 : PHYS.FOCUS_DRAIN;
    const wantsFocus = this.input.focusHeld && !p.breathless && p.focus > 0;

    if (wantsFocus) {
      p.focus = Math.max(0, p.focus - drainRate * dt);
      p.focusRegenDelay = p.grounded ? 0.22 : 0.30;
      p.focusAfterglow = 1.65; // temporary lingering effect after releasing Focus
      p.focusDepth = Math.min(1, p.focusDepth + dt / 0.12);
      if (p.focus <= 0) {
        p.breathless = true;
        if (Audio) Audio.playSfx("focusExit");
      }
      if (!wasFocusing && p.focusDepth > 0.25 && Audio) {
        Audio.playSfx("focusEnter");
      }
    } else {
      if (p.focusRegenDelay > 0) p.focusRegenDelay -= dt;
      else {
        const regen = p.grounded ? PHYS.FOCUS_REGEN_G : PHYS.FOCUS_REGEN_A;
        p.focus = Math.min(100, p.focus + regen * dt);
        if (p.breathless && p.focus >= 28) p.breathless = false;
      }
      if (p.focusAfterglow > 0) {
        p.focusAfterglow = Math.max(0, p.focusAfterglow - dt);
        // Hold a gentle lingering clarity glow while afterglow drains smoothly
        const targetGlow = 0.55 * (p.focusAfterglow / 1.65);
        p.focusDepth += (targetGlow - p.focusDepth) * Math.min(1, dt * 6);
      } else {
        p.focusDepth = Math.max(0, p.focusDepth - dt / 0.32);
      }
      if (wasFocusing && p.focusDepth <= 0.12 && Audio) {
        Audio.playSfx("focusExit");
      }
    }

    if (Audio) Audio.setFocus(p.focusDepth);

    // Target aura radius
    const targetAura = p.focusDepth > 0.05 ? PHYS.AURA_MAX * p.focusDepth : 0;
    p.auraRadius += (targetAura - p.auraRadius) * Math.min(1, dt * 10);

    // Time dilation
    const targetScale = 1 - p.focusDepth * 0.66; // down to 0.34x
    this.timeScale += (targetScale - this.timeScale) * Math.min(1, dt * 9);
    const wDt = dt * this.timeScale;
    const pDt = dt * (1 - p.focusDepth * 0.22); // Jovan feels sharper (0.78x)

    if (p.burstTimer > 0) p.burstTimer = Math.max(0, p.burstTimer - dt);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.wallLock > 0) p.wallLock -= dt;
    if (this.input.jumpQueued > 0) this.input.jumpQueued -= dt;
    if (this.input.dashQueued > 0) this.input.dashQueued -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    // Squash & stretch relax
    p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
    p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

    // Update Focus & Crumble platforms
    const pcx = p.x + p.w * 0.5;
    const pcy = p.y + p.h * 0.5;
    for (let i = 0; i < lvl.platforms.length; i++) {
      const pl = lvl.platforms[i];
      if (pl.type === "focus") {
        const inside = wantsFocus && p.auraRadius > 20 &&
          pcx + p.auraRadius > pl.x && pcx - p.auraRadius < pl.x + pl.w &&
          pcy + p.auraRadius > pl.y && pcy - p.auraRadius < pl.y + pl.h;
        if (inside) {
          pl.alpha = Math.min(1, pl.alpha + dt * 5.5);
        } else {
          // Disappear right away when Focus is released
          pl.alpha = Math.max(0.0, pl.alpha - dt * 6.5);
        }
      } else if (pl.type === "crumble") {
        if (pl.shaking > 0) {
          pl.shaking -= wDt;
          if (pl.shaking <= 0) {
            pl.gone = true;
            pl.falling = true;
            pl.fallY = 0;
            pl.fallVy = 25;
            pl.fallRot = 0;
            pl.fallDir = Math.random() > 0.5 ? 1 : -1;
            pl.respawn = 2.6;
            this.spawnParticles(pl.x + pl.w * 0.5, pl.y + 8, 8, "#ff9e7d", 90, 0.45);
          }
        } else if (pl.gone) {
          if (pl.falling) {
            pl.fallVy += 920 * dt;
            pl.fallY += pl.fallVy * dt;
            pl.fallRot += pl.fallDir * 0.7 * dt;
          }
          pl.respawn -= dt;
          if (pl.respawn <= 0.65 && pl.falling) {
            // Switch to gentle float-back-up phase
            pl.falling = false;
            pl.returning = true;
            pl.fallY = 175;
            pl.fallRot = pl.fallDir * 0.08;
          }
          if (pl.returning) {
            pl.fallY += (0 - pl.fallY) * Math.min(1, dt * 6.5);
            pl.fallRot += (0 - pl.fallRot) * Math.min(1, dt * 7.5);
          }
          if (pl.respawn <= 0) {
            pl.gone = false;
            pl.falling = false;
            pl.returning = false;
            pl.fallY = 0;
            pl.fallRot = 0;
          }
        }
      }
    }

    // Horizontal movement
    const dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDx * PHYS.DASH_SPEED;
      p.vy = p.dashDy * PHYS.DASH_SPEED;
      p.afterimages.push({ x: p.x, y: p.y, alpha: 0.9 });
    } else {
      if (p.wallLock <= 0) {
        const windPush = (lvl.windX || 0) * (1 - p.focusDepth * 0.82);
        const accel = p.grounded ? PHYS.GROUND_ACCEL : PHYS.AIR_ACCEL;
        const decel = p.grounded ? PHYS.GROUND_DECEL : PHYS.AIR_DECEL;
        if (dir !== 0) {
          p.facing = dir;
          p.vx += dir * accel * pDt;
          const cap = PHYS.MAX_RUN;
          if (Math.abs(p.vx) > cap) p.vx = dir * cap;
        } else {
          if (Math.abs(p.vx) <= decel * pDt) p.vx = 0;
          else p.vx -= Math.sign(p.vx) * decel * pDt;
        }
        p.vx += windPush * pDt;
      }

      // Gravity
      let g = PHYS.GRAVITY;
      if (Math.abs(p.vy) < 90 && this.input.jumpHeld && !p.grounded) g *= PHYS.APEX_MULT;
      else if (p.vy > 0) g *= PHYS.FALL_MULT;
      p.vy = Math.min(PHYS.MAX_FALL, p.vy + g * pDt);
      if (p.onWall !== 0 && p.vy > PHYS.WALL_SLIDE_MAX) {
        p.vy = this.input.down ? 340 : PHYS.WALL_SLIDE_MAX;
      }
    }

    // Fade afterimages
    for (let i = p.afterimages.length - 1; i >= 0; i--) {
      p.afterimages[i].alpha -= dt * 4.5;
      if (p.afterimages[i].alpha <= 0) p.afterimages.splice(i, 1);
    }

    // Coyote timer
    if (p.grounded) {
      p.coyote = PHYS.COYOTE;
      p.airJumps = 1;
      p.canDash = true;
    } else if (p.coyote > 0) {
      p.coyote -= dt;
    }

    // Jump execution
    if (this.input.jumpQueued > 0) {
      if (p.coyote > 0) {
        p.vy = PHYS.JUMP_V;
        p.grounded = false;
        p.coyote = 0;
        p.scaleX = 0.84; p.scaleY = 1.18;
        this.input.jumpQueued = 0;
        this.spawnParticles(p.x + p.w * 0.5, p.y + p.h, 5, "#ffe59e", 70, 0.3);
        if (Audio) Audio.playSfx("jump");
      } else if (p.onWall !== 0) {
        p.vx = -p.onWall * PHYS.WALL_JUMP_VX;
        p.vy = PHYS.WALL_JUMP_VY;
        p.facing = -p.onWall;
        p.wallLock = 0.11;
        p.canDash = true;
        this.input.jumpQueued = 0;
        if (Audio) Audio.playSfx("jump");
      } else if (p.airJumps > 0) {
        p.vy = PHYS.DOUBLE_JUMP_V;
        p.airJumps--;
        p.scaleX = 0.86; p.scaleY = 1.16;
        this.input.jumpQueued = 0;
        this.spawnParticles(p.x + p.w * 0.5, p.y + p.h, 8, "#ffe59e", 110, 0.4);
        if (Audio) Audio.playSfx("doubleJump");
      }
    }

    // Dash removed for tighter Move + Double Jump + Focus feel
    this.input.dashQueued = 0;

    // Integrate X & resolve collisions
    p.x += p.vx * pDt;
    p.x = Math.max(0, Math.min(lvl.worldW - p.w, p.x));
    p.onWall = 0;
    for (let i = 0; i < lvl.platforms.length; i++) {
      const pl = lvl.platforms[i];
      if (!this._isPlatformSolid(pl)) continue;
      if (this._overlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vx > 0) { p.x = pl.x - p.w; p.onWall = 1; }
        else if (p.vx < 0) { p.x = pl.x + pl.w; p.onWall = -1; }
        p.vx = 0;
      }
    }

    // Integrate Y & resolve collisions
    const wasGrounded = p.grounded;
    p.grounded = false;
    p.y += p.vy * pDt;
    for (let i = 0; i < lvl.platforms.length; i++) {
      const pl = lvl.platforms[i];
      if (!this._isPlatformSolid(pl)) continue;
      if (this._overlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vy >= 0) {
          p.y = pl.y - p.h;
          if (!wasGrounded && p.vy > 180) {
            p.scaleX = 1.12; p.scaleY = 0.88;
            if (Audio) Audio.playSfx("land", { velocity: Math.min(1, p.vy / 680) });
            this.spawnParticles(p.x + p.w * 0.5, p.y + p.h, 4, "#d7b8e8", 60, 0.25);
          }
          p.vy = 0;
          p.grounded = true;
          if (pl.type === "crumble" && pl.shaking <= 0 && !pl.gone) {
            pl.shaking = 0.72;
          }
        } else {
          p.y = pl.y + pl.h;
          p.vy = 0;
        }
      }
    }

    // Fell off world -> gentle ink-wash respawn
    if (p.y > lvl.worldH + 90) {
      this._respawn();
    }

    // Update hazards (dynamic figure-8 / sweeping patrol bad thoughts!)
    for (let i = 0; i < lvl.hazards.length; i++) {
      const h = lvl.hazards[i];
      if (h.kind === "thought") {
        const beh = h.behavior || "patrol";
        h.phase += wDt * (h.speed * 1.35);
        h.currentR = h.r;
        h.telegraph = false;

        if (beh === "pulse") {
          // Gravity Pull + Expanding Pulse Wave Ring!
          const cyc = (h.phase * 0.42) % (Math.PI * 2);
          const contracting = cyc < Math.PI;
          const dist = Math.hypot(pcx - h.x, pcy - h.y);
          h.x = h.baseX + Math.sin(h.phase * 0.35) * 14;
          h.y = h.baseY + 42 + Math.cos(h.phase * 0.5) * 12;
          h.pulling = contracting && dist < 240;

          if (contracting) {
            const pNorm = cyc / Math.PI;
            h.currentR = h.r * (1.05 - pNorm * 0.42);
            h.ringR = 0;
            // Gently pull Jovan inward while the orb contracts
            if (dist < 240 && dist > 26 && p.focusDepth < 0.45) {
              const pullStrength = (1 - dist / 240) * 135 * wDt;
              p.x += ((h.x - pcx) / dist) * pullStrength;
            }
          } else {
            // Fire expanding shockwave ring outward!
            const wNorm = (cyc - Math.PI) / Math.PI;
            h.currentR = h.r * (0.68 + wNorm * 0.38);
            h.ringR = h.r + wNorm * 135;
            // Ring hurts if Jovan touches the wave edge without jumping over or dodging
            if (p.invulnTimer <= 0 && !this.vortex && Math.abs(dist - h.ringR) < 10 && p.y + p.h > h.y - 26) {
              this._startVortex(h.x, h.y);
            }
          }
        } else if (beh === "snap") {
          // Snap-Burst: stays small & calm until Jovan gets close, flashes, then swells outward on a timed beat!
          const dist = Math.hypot(pcx - h.x, pcy - h.y);
          h.x = h.baseX;
          h.y = h.baseY + 42;
          if (!h.snapState) h.snapState = "idle";
          if (h.snapState === "idle") {
            h.currentR = h.r * 0.58;
            h.telegraph = false;
            if (dist < 230) {
              h.snapState = "charge";
              h.snapTimer = 0.44;
            }
          } else if (h.snapState === "charge") {
            h.telegraph = true;
            h.snapTimer -= wDt;
            h.currentR = h.r * 0.52;
            if (h.snapTimer <= 0) {
              h.snapState = "burst";
              h.snapTimer = 0.62;
              this.shake = Math.max(this.shake, 4);
              if (Audio) Audio.playSfx("hazardPulse");
            }
          } else if (h.snapState === "burst") {
            h.telegraph = false;
            h.snapTimer -= wDt;
            const bProg = 1 - Math.max(0, h.snapTimer / 0.62);
            h.currentR = h.r * (0.6 + Math.sin(Math.min(1, bProg * 2.2) * Math.PI * 0.5) * 1.75);
            if (h.snapTimer <= 0) {
              h.snapState = "cooldown";
              h.snapTimer = 1.1;
            }
          } else {
            h.snapTimer -= wDt;
            h.currentR += (h.r * 0.58 - h.currentR) * Math.min(1, dt * 5);
            if (h.snapTimer <= 0) h.snapState = "idle";
          }
        } else if (beh === "stalker") {
          // Winged shadow ink-moth actively patrols its radius, then swoops fast toward Jovan when near!
          const maxR = h.patrolR || 165;
          const anchorY = h.baseY + 34;
          const distToJovan = Math.hypot(pcx - h.x, pcy - h.y);
          if (distToJovan < maxR + 120 && p.focusDepth < 0.35) {
            h.telegraph = true;
            const dx = pcx - h.x;
            const dy = (pcy - 8) - h.y;
            const mag = Math.hypot(dx, dy) || 1;
            h.x += (dx / mag) * 185 * wDt;
            h.y += (dy / mag) * 140 * wDt;
          } else {
            // Active graceful figure-8 patrol inside its territory (backs off gently in Focus!)
            const idleX = h.baseX + Math.sin(h.phase * 0.9) * (maxR * 0.62);
            const idleY = anchorY + Math.cos(h.phase * 1.6) * 48;
            h.x += (idleX - h.x) * Math.min(1, wDt * 2.8);
            h.y += (idleY - h.y) * Math.min(1, wDt * 2.8);
          }
          // Enforce hard patrol radius boundary around anchor
          const adx = h.x - h.baseX;
          const ady = h.y - anchorY;
          const adist = Math.hypot(adx, ady);
          if (adist > maxR) {
            h.x = h.baseX + (adx / adist) * maxR;
            h.y = anchorY + (ady / adist) * maxR;
          }
        } else if (beh === "lunge") {
          // Coils up with golden telegraph, then darts horizontally across the lane!
          h.lungeTimer -= wDt;
          if (h.lungeActive > 0) {
            h.lungeActive -= wDt;
            h.x += Math.sin(h.lungeActive * 6.5) * 320 * wDt;
            h.y = h.baseY + 48;
          } else if (h.lungeTimer <= 0.55) {
            h.telegraph = true;
            h.x = h.baseX + Math.sin(this.time * 42) * 3;
            h.y = h.baseY + 44;
            if (h.lungeTimer <= 0) {
              h.lungeActive = 0.72;
              h.lungeTimer = 2.6;
            }
          } else {
            h.x += (h.baseX - h.x) * Math.min(1, wDt * 3.0);
            h.y = h.baseY + 38 + Math.sin(h.phase * 0.9) * 20;
          }
        } else {
          // Classic sweeping figure-8 patrol dipping into Jovan's walking lane
          const ampX = h.ampX !== undefined ? h.ampX : 46;
          const ampY = Math.max(56, h.ampY * 1.55);
          h.x = h.baseX + Math.cos(h.phase * 0.85) * ampX;
          h.y = (h.baseY + 34) + Math.sin(h.phase * 1.3) * ampY;
        }

        const shrink = p.focusDepth > 0.2 ? 0.72 : 1.0;
        if (p.invulnTimer <= 0 && !this.vortex && Math.hypot(pcx - h.x, pcy - h.y) < h.currentR * shrink + 10) {
          this._startVortex(h.x, h.y);
        }
      } else if (h.kind === "spikes") {
        if (p.invulnTimer <= 0 && this._overlap(p.x + 5, p.y + 5, p.w - 10, p.h - 10, h.x, h.y, h.w, h.h)) {
          this._onHit();
        }
      }
    }

    // Update Boss (Act IV) & cinematic death explosion
    if (lvl.boss && !lvl.boss.defeated) {
      this._updateBoss(wDt, dt);
    }
    if (this.bossExplosion) {
      this._updateBossExplosion(dt);
    }

    // Track live Tutorial completion checks (with celebratory chime!)
    if (lvl.isTutorial) {
      const checkDone = (k) => {
        if (!this.tutDone[k]) {
          this.tutDone[k] = true;
          if (Audio) Audio.playSfx("checkpoint");
          this.spawnParticles(p.x + p.w * 0.5, p.y + 10, 12, "#ffe59e", 110, 0.5);
        }
      };
      if (Math.abs(p.x - lvl.spawn.x) >= 85) checkDone("move");
      if (p.airJumps === 0 && !p.grounded) checkDone("jump");
      if (p.focusDepth > 0.35) checkDone("focus");
      if (p.dashTimer > 0) checkDone("dash");
    }

    // Checkpoints
    for (let i = 0; i < lvl.checkpoints.length; i++) {
      const cp = lvl.checkpoints[i];
      if (!cp.lit && Math.hypot(pcx - cp.x, (p.y + p.h) - cp.y) < 56) {
        cp.lit = true;
        this.checkpoint = { x: cp.x - 14, y: cp.y - 54 };
        p.focus = 100;
        p.breathless = false;
        this.spawnParticles(cp.x, cp.y - 44, 14, "#ffe59e", 110, 0.55);
        if (Audio) Audio.playSfx("checkpoint");
        if (lvl.isTutorial && this.tutDone) {
          this.tutDone.lantern = true;
          if (this.cb.onHint) this.cb.onHint("Lantern lit — checkpoint saved & Focus restored!");
        }
      }
    }

    // Memory Orbs
    for (let i = lvl.memories.length - 1; i >= 0; i--) {
      const m = lvl.memories[i];
      if (this.collectedMemories.has(m.id)) {
        lvl.memories.splice(i, 1);
        continue;
      }
      if (Math.hypot(pcx - m.x, pcy - m.y) < 38) {
        this.collectedMemories.add(m.id);
        p.focus = 100;
        p.canDash = true;
        p.airJumps = 1;
        this.hitStop = 0.04;
        this.spawnParticles(m.x, m.y, 20, "#fff0b8", 160, 0.7);
        // Fire golden clarity laser immediately at The Unfinished if in the boss arena!
        if (lvl.boss && !lvl.boss.defeated) {
          this.bossLaser = { x0: m.x, y0: m.y, timer: 0.65, maxTimer: 0.65 };
          lvl.boss.hurtTimer = 0.55;
          lvl.boss.memoryHits = (lvl.boss.memoryHits || 0) + 1;
          this.shake = Math.max(this.shake, 9);
          this.spawnParticles(lvl.boss.x, lvl.boss.y, 28, "#ffe59e", 220, 0.65);
          if (Audio) Audio.playSfx("bossHit");
        }
        if (Audio) Audio.playSfx("memoryOrb");
        if (this.cb.onMemoryCollected) this.cb.onMemoryCollected(m.id, this.collectedMemories.size, lvl.id);
        lvl.memories.splice(i, 1);
      }
    }

    // Dialogue & Hint triggers
    for (let i = 0; i < lvl.triggers.length; i++) {
      const tr = lvl.triggers[i];
      if (pcx >= tr.x && pcx <= tr.x + tr.w) {
        const busy = this.cb.isVoiceBusy && this.cb.isVoiceBusy();
        if (tr.scene && !this.triggeredScenes.has(tr.scene) && p.grounded && !busy) {
          this.triggeredScenes.add(tr.scene);
          this.seenScenes.add(tr.scene);
          if (this.cb.onSceneTrigger) this.cb.onSceneTrigger(tr.scene);
        } else if (tr.hint && this.cb.onHint) {
          this.cb.onHint(tr.hint);
        }
      }
    }

    // Exit door / Act transition (wait gently if a Memory reading is still speaking so it is NEVER cut off!)
    const ex = lvl.exit;
    const canExit = !ex.hiddenUntilBossDefeated || (lvl.boss && lvl.boss.defeated);
    const voiceBusy = this.cb.isVoiceBusy && this.cb.isVoiceBusy();
    if (canExit && !voiceBusy && Math.hypot(pcx - ex.x, (p.y + p.h) - ex.y) < 52) {
      if (ex.isEnding) {
        if (this.cb.onEnding) this.cb.onEnding();
      } else if (ex.nextAct) {
        if (this.cb.onTransitionAct) this.cb.onTransitionAct(ex.nextAct);
      }
    }

    // Update following companions (Kiri & Maya walk/glide beside Jovan!)
    for (let i = 0; i < lvl.npcs.length; i++) {
      const n = lvl.npcs[i];
      if (!n.follow) continue;
      // Gently lead slightly ahead when Jovan is calm/walking, or hover close beside him
      const leadOffset = n.kind === "kiri" ? (p.facing * 54) : (-p.facing * 58);
      const bobTargetY = n.kind === "kiri" ? (p.y - 16) : (p.y + p.h);
      const targetX = Math.max(40, Math.min(lvl.worldW - 40, p.x + leadOffset));
      const lerpSpeed = n.kind === "kiri" ? 3.8 : 2.6;
      const prevX = n.x;
      n.x += (targetX - n.x) * Math.min(1, dt * lerpSpeed);
      n.y += (bobTargetY - n.y) * Math.min(1, dt * lerpSpeed);
      n.vx = (n.x - prevX) / Math.max(0.001, dt);
      n.facing = Math.abs(n.vx) > 10 ? Math.sign(n.vx) : p.facing;
    }

    // Scarf & particles
    window.JovanGame.Art.updateScarf(
      this.scarf,
      p.x + p.w * 0.5 - p.facing * 4,
      p.y + 22,
      p.facing,
      lvl.windX || 0,
      p.focusDepth,
      this.time,
      p.dashTimer > 0
    );
    this._updateParticles(dt);

    // Frame Jovan in the lower third so the dusk city skyline, moon & stars tower dramatically above him
    const viewW = this.canvas.clientWidth || 1280;
    const viewH = this.canvas.clientHeight || 720;
    const targetCamX = viewW >= lvl.worldW
      ? (lvl.worldW - viewW) * 0.5
      : Math.max(0, Math.min(lvl.worldW - viewW, p.x - viewW * 0.38 + p.facing * 65));
    const targetCamY = Math.max(-260, Math.min(Math.max(0, lvl.worldH - viewH), p.y - viewH * 0.74));
    this.cam.x += (targetCamX - this.cam.x) * Math.min(1, dt * 6);
    this.cam.y += (targetCamY - this.cam.y) * Math.min(1, dt * 4.5);

    if (this.cb.onHudUpdate) this.cb.onHudUpdate(this);
  };

  Engine.prototype._updateBoss = function (wDt, dt) {
    const boss = this.level.boss;
    const p = this.player;
    const pcx = p.x + p.w * 0.5;
    const pcy = p.y + p.h * 0.5;
    const Audio = window.JovanGame.Audio;

    if (boss.dying) {
      if (this.bossLaser && this.bossLaser.timer > 0) {
        this.bossLaser.timer = Math.max(0, this.bossLaser.timer - dt);
      }
      return;
    }
    // Gentle hover drift & laser/hurt timers
    if (this.bossLaser && this.bossLaser.timer > 0) {
      this.bossLaser.timer = Math.max(0, this.bossLaser.timer - dt);
    }
    if (boss.hurtTimer > 0) {
      boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
    }
    boss.x = 680 + Math.sin(this.time * 0.7) * 180;
    boss.timer -= wDt;

    if (boss.telegraph > 0) {
      boss.telegraph -= wDt;
      if (boss.telegraph <= 0) {
        boss.waveActive = 0.38;
        this.shake = Math.max(this.shake, 6);
        if (Audio) Audio.playSfx("bossLaserFire");
      }
    } else if (boss.waveActive > 0) {
      boss.waveActive -= wDt;
      if (p.invulnTimer <= 0 && Math.abs(pcy - boss.attackY) < 26) {
        this._onHit();
      }
    } else if (boss.timer <= 0) {
      boss.attackY = Math.random() > 0.45 ? 495 : 340;
      boss.telegraph = 0.78;
      boss.timer = boss.phase === 1 ? 2.6 : (boss.phase === 2 ? 2.1 : 1.7);
      if (Audio) Audio.playSfx("bossLaserCharge");
    }

    // Check single active randomized Anchor Seal
    for (let i = 0; i < this.activeSeals.length; i++) {
      const s = this.activeSeals[i];
      if (s.broken) continue;
      if (Math.hypot(pcx - s.x, pcy - s.y) < 38) {
        s.broken = true;
        boss.sealsBroken++;
        boss.hurtTimer = 0.65;
        // Fire golden Clarity beam straight into The Unfinished immediately!
        this.bossLaser = { x0: s.x, y0: s.y, timer: 0.68, maxTimer: 0.68 };
        p.focus = 100;
        p.airJumps = 1;
        p.burstTimer = 0.45;
        this.hitStop = 0.08;
        this.shake = 11;
        this.spawnParticles(s.x, s.y, 26, "#ffe59e", 240, 0.7);
        this.spawnParticles(boss.x, boss.y, 22, "#ffbe55", 220, 0.65);
        if (Audio) {
          Audio.playSfx("anchorShatter");
          Audio.playSfx("bossHit");
        }

        if (boss.sealsBroken === 1 && !this.triggeredScenes.has("act4_seal1")) {
          this.triggeredScenes.add("act4_seal1");
          if (this.cb.onSceneTrigger) this.cb.onSceneTrigger("act4_seal1");
        } else if (boss.sealsBroken === 2 && boss.phase === 1) {
          boss.phase = 2;
          if (this.cb.onSceneTrigger) this.cb.onSceneTrigger("act4_seal2");
        } else if (boss.sealsBroken === 5 && boss.phase === 2) {
          boss.phase = 3;
          if (this.cb.onSceneTrigger) this.cb.onSceneTrigger("act4_phase3");
        }

        if (boss.sealsBroken >= boss.totalSeals) {
          // Trigger dramatic multi-stage implosion -> detonation -> shattering shards!
          boss.dying = true;
          boss.dyingProgress = 0;
          boss.telegraph = 0;
          boss.waveActive = 0;
          this.activeSeals = [];
          this.hitStop = 0.16;
          this.shake = 14;
          this.bossExplosion = {
            x: boss.x,
            y: boss.y - 6,
            timer: 0,
            detonateAt: 0.85,
            detonated: false,
            sceneFired: false,
            shards: []
          };
          this.spawnParticles(boss.x, boss.y, 40, "#fff0b8", 180, 0.9);
          if (Audio) {
            Audio.playSfx("bossLaserCharge");
            Audio.playSfx("bossHit");
          }
        } else {
          this._spawnNextSingleSeal();
        }
      }
    }
  };

  Engine.prototype._updateBossExplosion = function (dt) {
    const exp = this.bossExplosion;
    const boss = this.level.boss;
    const Audio = window.JovanGame.Audio;
    exp.timer += dt;

    if (!exp.detonated) {
      if (boss) {
        exp.x = boss.x;
        exp.y = boss.y - 6;
        boss.dyingProgress = Math.min(1, exp.timer / exp.detonateAt);
      }
      this.shake = Math.max(this.shake, 5 + (exp.timer / exp.detonateAt) * 10);
      // Continual crackling sparks during implosion
      if (Math.random() < 0.85) {
        this.spawnParticles(exp.x + (Math.random() - 0.5) * 48, exp.y + (Math.random() - 0.5) * 64, 3, "#ffe59e", 210, 0.45);
      }
      if (exp.timer >= exp.detonateAt) {
        exp.detonated = true;
        if (boss) boss.defeated = true;
        this.hitStop = 0.18;
        this.shake = 28;
        // Massive radial spark & ember bursts
        this.spawnParticles(exp.x, exp.y, 90, "#fff8dc", 420, 1.45);
        this.spawnParticles(exp.x, exp.y, 55, "#ffbe55", 340, 1.3);
        this.spawnParticles(exp.x, exp.y, 35, "#ff5c8a", 290, 1.15);
        // 32 tumbling porcelain mask & obsidian ink shards
        for (let i = 0; i < 32; i++) {
          const ang = (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const sp = 180 + Math.random() * 380;
          const isGold = i % 3 === 0;
          const isInk = i % 4 === 1;
          exp.shards.push({
            x: exp.x + (Math.random() - 0.5) * 24,
            y: exp.y + (Math.random() - 0.5) * 32,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - 90,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 14,
            sz: 7 + Math.random() * 14,
            alpha: 1,
            fill: isGold ? "#ffe59e" : (isInk ? "#1e092b" : "#ede0ea"),
            stroke: isGold ? "#ffffff" : (isInk ? "#ff5c8a" : "rgba(42,14,38,0.8)")
          });
        }
        if (Audio) {
          Audio.playSfx("anchorShatter");
          Audio.playSfx("bossHit");
        }
      }
    } else {
      // Update flying shards with gravity
      for (let i = exp.shards.length - 1; i >= 0; i--) {
        const s = exp.shards[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 420 * dt;
        s.vx *= 0.985;
        s.rot += s.vrot * dt;
        s.alpha = Math.max(0, s.alpha - dt * 0.55);
      }
      // Fire aftermath dialogue after letting the explosion breathe
      if (!exp.sceneFired && exp.timer >= exp.detonateAt + 1.15) {
        exp.sceneFired = true;
        if (this.cb.onSceneTrigger) this.cb.onSceneTrigger("act4_after_choice");
      }
      if (exp.timer >= exp.detonateAt + 2.2) {
        this.bossExplosion = null;
      }
    }
  };

  Engine.prototype._isPlatformSolid = function (pl) {
    if (pl.type === "focus") return pl.alpha >= 0.42;
    if (pl.type === "crumble") return !pl.gone;
    return true;
  };

  Engine.prototype._overlap = function (ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  };

  Engine.prototype._startVortex = function (vx, vy) {
    const p = this.player;
    const dx = (p.x + p.w * 0.5) - vx;
    const dy = (p.y + p.h * 0.5) - vy;
    this.vortex = {
      x: vx,
      y: vy,
      t: 0,
      dur: 0.58,
      startDist: Math.max(24, Math.hypot(dx, dy)),
      startAng: Math.atan2(dy, dx)
    };
    this.shake = 7;
    if (window.JovanGame.Audio) window.JovanGame.Audio.playSfx("hurt");
    this.spawnParticles(vx, vy, 16, "#ff427c", 180, 0.5);
  };

  Engine.prototype._onHit = function () {
    this.player.invulnTimer = this.calmAssist ? 1.1 : 0.75;
    this.hitStop = 0.06;
    this.shake = 8;
    if (window.JovanGame.Audio) window.JovanGame.Audio.playSfx("hurt");
    this.spawnParticles(this.player.x + 14, this.player.y + 22, 12, "#ff5c8a", 160, 0.45);
    this._respawn();
  };

  Engine.prototype._respawn = function () {
    const p = this.player;
    // Tutorial stays infinitely forgiving; Acts I-V give 3 lives before showing the full-screen Vortex Game Over
    if (!this.level.isTutorial) {
      this.lives--;
      if (this.lives <= 0) {
        this.lives = 0;
        this.mode = "gameover";
        if (this.cb.onGameOver) this.cb.onGameOver(this.actIndex);
        return;
      }
    }
    p.x = this.checkpoint.x;
    p.y = this.checkpoint.y;
    p.vx = 0; p.vy = 0;
    p.focus = 100;
    p.breathless = false;
    p.canDash = true;
    p.airJumps = 1;
    p.invulnTimer = 0.65;
    this.scarf = window.JovanGame.Art.createScarfNodes(p.x + 14, p.y + 20);
    if (this.cb.onRespawnFlash) this.cb.onRespawnFlash();
  };

  Engine.prototype._updateParticles = function (dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 60 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  };

  Engine.prototype.render = function () {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth || 1280;
    const h = this.canvas.clientHeight || 720;
    const Art = window.JovanGame.Art;
    const p = this.player;

    ctx.save();
    Art.drawBackground(ctx, w, h, this.cam.x, this.cam.y, this.actIndex, p.focusDepth, this.time);

    // Apply camera + subtle shake
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    ctx.save();
    ctx.translate(-Math.round(this.cam.x) + sx, -Math.round(this.cam.y) + sy);

    // Platforms
    const lvl = this.level;
    for (let i = 0; i < lvl.platforms.length; i++) {
      Art.drawPlatform(ctx, lvl.platforms[i], this.actIndex, this.time);
    }

    // Track live Tutorial completion checks (with celebratory chime!)
    if (lvl.isTutorial) {
      const checkDone = (k) => {
        if (!this.tutDone[k]) {
          this.tutDone[k] = true;
          if (Audio) Audio.playSfx("checkpoint");
          this.spawnParticles(p.x + p.w * 0.5, p.y + 10, 12, "#ffe59e", 110, 0.5);
        }
      };
      if (Math.abs(p.x - lvl.spawn.x) >= 85) checkDone("move");
      if (p.airJumps === 0 && !p.grounded) checkDone("jump");
      if (p.focusDepth > 0.35) checkDone("focus");
      if (p.dashTimer > 0) checkDone("dash");
    }

    // Checkpoints
    for (let i = 0; i < lvl.checkpoints.length; i++) {
      const cp = lvl.checkpoints[i];
      Art.drawLantern(ctx, cp, !!cp.lit, this.time);
    }

    // Exit / Horizon Door
    const ex = lvl.exit;
    if (!ex.hiddenUntilBossDefeated || (lvl.boss && lvl.boss.defeated)) {
      Art.drawDoor(ctx, ex, this.time, this.collectedMemories.size);
    }

    // In-world floating keycap signs during the Awakening tutorial
    if (lvl.isTutorial && Art.drawTutorialPrompts) {
      Art.drawTutorialPrompts(ctx, this.time, this.tutDone);
    }

    // NPCs
    for (let i = 0; i < lvl.npcs.length; i++) {
      const n = lvl.npcs[i];
      if (n.kind === "kiri") Art.drawKiri(ctx, n.x, n.y, this.time, n);
      else if (n.kind === "maya") Art.drawMaya(ctx, n.x, n.y, this.time);
    }

    // Memory Orbs
    for (let i = 0; i < lvl.memories.length; i++) {
      Art.drawMemoryOrb(ctx, lvl.memories[i], this.time);
    }

    // Hazards
    for (let i = 0; i < lvl.hazards.length; i++) {
      Art.drawHazard(ctx, lvl.hazards[i], this.actIndex, this.time);
    }

    // Boss & Anchor Seals (Act IV) + dramatic defeat explosion
    if (lvl.boss && !lvl.boss.defeated) {
      Art.drawBoss(ctx, lvl.boss, this.time, p.focusDepth, this.bossLaser, this.cam.x);
      for (let i = 0; i < this.activeSeals.length; i++) {
        Art.drawAnchorSeal(ctx, this.activeSeals[i], p.focusDepth, this.time);
      }
    }
    if (this.bossExplosion) {
      Art.drawBossExplosion(ctx, this.bossExplosion, this.time, w, h, this.cam.x);
    }

    // Jovan + Scarf + Aura
    Art.drawJovan(ctx, p, this.actIndex, p.focusDepth, this.time, this.scarf, this.collectedMemories.size);

    // Particles
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    Art.drawGrainAndAtmosphere(ctx, w, h, this.actIndex, p.focusDepth, this.time);
    ctx.restore();
  };

  window.JovanGame.Engine = Engine;
})();
