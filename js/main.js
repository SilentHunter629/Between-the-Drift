(function () {
  const Story = window.JovanGame.Story;
  const Audio = window.JovanGame.Audio;
  const Voice = window.JovanGame.Voice;

  const canvas = document.getElementById("game-canvas");
  const hud = document.getElementById("hud");
  const hudActRoman = document.getElementById("hud-act-roman");
  const hudActName = document.getElementById("hud-act-name");
  const hudFocusFill = document.getElementById("hud-focus-fill");
  const hudLives = document.getElementById("hud-lives");
  const hudMemCount = document.getElementById("hud-memory-count");
  const hudBossWrap = document.getElementById("hud-boss-wrap");
  const hudBossHpFill = document.getElementById("hud-boss-hp-fill");
  const hudBossSeals = document.getElementById("hud-boss-seals");
  const vignette = document.getElementById("vignette-overlay");
  const curtain = document.getElementById("transition-curtain");
  const intertitle = document.getElementById("act-intertitle");
  const intertitleRoman = document.getElementById("intertitle-roman");
  const intertitleTitle = document.getElementById("intertitle-title");
  const intertitleSub = document.getElementById("intertitle-sub");
  const memToast = document.getElementById("memory-toast");
  const memToastTitle = document.getElementById("memory-toast-title");
  const memToastText = document.getElementById("memory-toast-text");
  const hintPill = document.getElementById("hint-pill");
  const tutCard = document.getElementById("tutorial-card");
  const tutMove = document.getElementById("tut-move");
  const tutJump = document.getElementById("tut-jump");
  const tutFocus = document.getElementById("tut-focus");
  const dialogBox = document.getElementById("dialogue-box");
  const dialogSpeaker = document.getElementById("dialogue-speaker");
  const dialogPortrait = document.getElementById("dialogue-portrait");
  const dialogText = document.getElementById("dialogue-text");

  const PORTRAITS = {
    Jovan: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="gj" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#4e3d6b"/><stop offset="100%" stop-color="#120e21"/></radialGradient></defs>
      <rect width="48" height="48" fill="url(#gj)"/>
      <path d="M10 46 Q11 26 17 16 Q24 8 31 16 Q37 26 38 46Z" fill="#171429" stroke="#d4a068" stroke-width="1.3"/>
      <ellipse cx="24" cy="23" rx="8.5" ry="7.2" fill="#0b0914"/>
      <ellipse cx="21" cy="23" rx="1.9" ry="2.6" fill="#ffe7b0"/>
      <ellipse cx="27" cy="23" rx="1.9" ry="2.6" fill="#ffe7b0"/>
      <path d="M12 31 Q24 36 36 31 Q37 37 32 39 Q24 41 16 39 Q11 37 12 31Z" fill="#d4825a" stroke="#ffe59e" stroke-width="0.9"/>
      <path d="M16 36 L10 45 L17 43Z" fill="#b86a5e"/>
    </svg>`,
    Kiri: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="gk" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#6b4e3d"/><stop offset="100%" stop-color="#161124"/></radialGradient></defs>
      <rect width="48" height="48" fill="url(#gk)"/>
      <path d="M12 34 L18 11 L26 24Z" fill="#fff3d6" stroke="#f5b864" stroke-width="1.2"/>
      <path d="M36 34 L30 11 L22 24Z" fill="#ffebd0" stroke="#f5b864" stroke-width="1.2"/>
      <path d="M11 28 L24 19 L37 28 L24 40Z" fill="#fff6e3" stroke="#f5b864" stroke-width="1.3"/>
      <circle cx="19" cy="29" r="1.8" fill="#1b1428"/>
      <circle cx="29" cy="29" r="1.8" fill="#1b1428"/>
      <polygon points="24,33 21.5,35.5 26.5,35.5" fill="#d4825a"/>
    </svg>`,
    Maya: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="gm" cx="50%" cy="38%" r="60%"><stop offset="0%" stop-color="#8a4e56"/><stop offset="100%" stop-color="#181121"/></radialGradient></defs>
      <rect width="48" height="48" fill="url(#gm)"/>
      <path d="M12 46 Q12 28 24 27 Q36 28 36 46Z" fill="#f7c8b8" opacity="0.9"/>
      <path d="M15 26 Q14 10 24 10 Q34 10 33 26 Q28 20 24 20 Q20 20 15 26Z" fill="#3a2334"/>
      <circle cx="24" cy="20" r="8.2" fill="#ffe6d6"/>
      <path d="M19.5 21 Q21 19.5 22.5 21" fill="none" stroke="#5a3642" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M25.5 21 Q27 19.5 28.5 21" fill="none" stroke="#5a3642" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`,
    "The Unfinished": `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gu" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#4d1438"/><stop offset="100%" stop-color="#090310"/></radialGradient>
        <radialGradient id="gmask" cx="38%" cy="32%" r="68%"><stop offset="0%" stop-color="#f4ebf0"/><stop offset="70%" stop-color="#c9b4c7"/><stop offset="100%" stop-color="#694d6b"/></radialGradient>
      </defs>
      <rect width="48" height="48" fill="url(#gu)"/>
      <path d="M9 48 Q11 28 24 25 Q37 28 39 48Z" fill="#0d0314"/>
      <ellipse cx="24" cy="22" rx="10.5" ry="13.5" fill="url(#gmask)" stroke="#16061c" stroke-width="1.1"/>
      <path d="M27.5 9.5 L26.2 14.8 L28 19 L26.8 23" fill="none" stroke="rgba(42,14,38,0.55)" stroke-width="0.9"/>
      <ellipse cx="19.8" cy="20.5" rx="2.4" ry="3.4" fill="#0d0312"/>
      <ellipse cx="28.2" cy="20.5" rx="2.4" ry="3.4" fill="#0d0312"/>
      <circle cx="19.8" cy="20.5" r="1.4" fill="#ff5c8a"/>
      <circle cx="28.2" cy="20.5" r="1.4" fill="#ff5c8a"/>
      <path d="M19.8 24 L19.2 29.5 M28.2 24 L28.8 29.5" stroke="rgba(28,6,30,0.5)" stroke-width="0.9" stroke-linecap="round"/>
    </svg>`
  };
  const dialogChoices = document.getElementById("dialogue-choices");
  const dialogHint = document.getElementById("dialogue-hint");

  const titleScreen = document.getElementById("title-screen");
  const chapterScreen = document.getElementById("chapter-screen");
  const pauseScreen = document.getElementById("pause-screen");
  const gameoverScreen = document.getElementById("gameover-screen");
  const gameoverCard = document.getElementById("gameover-card");
  const vortexCanvas = document.getElementById("vortex-canvas");
  let vortexRaf = null;
  let vortexRevealTimer = null;

  function stopVortexEffect() {
    if (vortexRaf) { cancelAnimationFrame(vortexRaf); vortexRaf = null; }
    clearTimeout(vortexRevealTimer);
    if (gameoverScreen) gameoverScreen.classList.remove("closing");
    if (gameoverCard) gameoverCard.classList.remove("revealed");
  }

  function startVortexGameOver() {
    stopVortexEffect();
    if (gameoverScreen) gameoverScreen.classList.remove("hidden");
    requestAnimationFrame(() => {
      if (gameoverScreen) gameoverScreen.classList.add("closing");
    });

    // Smoothly reveal the losing menu card after the vortex pulls in
    vortexRevealTimer = setTimeout(() => {
      if (gameoverCard) gameoverCard.classList.add("revealed");
    }, 680);

    if (!vortexCanvas) return;
    const vctx = vortexCanvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resizeVortex = () => {
      vortexCanvas.width = Math.floor(window.innerWidth * dpr);
      vortexCanvas.height = Math.floor(window.innerHeight * dpr);
      vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeVortex();

    const particles = [];
    for (let i = 0; i < 110; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        dist: 40 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.7,
        speed: 1.4 + Math.random() * 2.4,
        size: 1.8 + Math.random() * 3.8,
        col: i % 4 === 0 ? "#ffe299" : (i % 2 === 0 ? "#ff427c" : "#c77dff")
      });
    }

    const startT = performance.now();
    const renderVortex = (now) => {
      const t = (now - startT) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(w, h) * 0.62;
      vctx.clearRect(0, 0, w, h);

      // Blazing additive crimson-violet logarithmic spiral vortex!
      vctx.save();
      vctx.globalCompositeOperation = "lighter";

      const coreGlow = vctx.createRadialGradient(cx, cy, 12, cx, cy, 320 + Math.sin(t * 2.4) * 32);
      coreGlow.addColorStop(0, "rgba(255, 72, 132, 0.68)");
      coreGlow.addColorStop(0.45, "rgba(164, 56, 255, 0.36)");
      coreGlow.addColorStop(1, "rgba(0,0,0,0)");
      vctx.fillStyle = coreGlow;
      vctx.beginPath();
      vctx.arc(cx, cy, 360, 0, Math.PI * 2);
      vctx.fill();

      for (let arm = 0; arm < 12; arm++) {
        const baseA = (arm / 12) * Math.PI * 2 + t * 0.9;
        vctx.beginPath();
        for (let s = 0; s <= 32; s++) {
          const prog = s / 32;
          const r = 24 + prog * maxR;
          const a = baseA + prog * 3.9;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (s === 0) vctx.moveTo(px, py);
          else vctx.lineTo(px, py);
        }
        vctx.strokeStyle = arm % 3 === 0
          ? "rgba(255, 198, 102, 0.38)"
          : (arm % 2 === 0 ? "rgba(255, 42, 109, 0.58)" : "rgba(176, 82, 255, 0.45)");
        vctx.lineWidth = arm % 2 === 0 ? 14 : 8;
        vctx.lineCap = "round";
        vctx.stroke();
      }

      // Fast inward-streaking luminous ember trails
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const prevAngle = pt.angle;
        const prevDist = pt.dist;
        pt.angle += pt.speed * 0.032;
        pt.dist -= pt.speed * 3.8;
        if (pt.dist < 18) {
          pt.dist = maxR * (0.65 + Math.random() * 0.35);
          pt.angle = Math.random() * Math.PI * 2;
        }
        const x0 = cx + Math.cos(prevAngle) * prevDist;
        const y0 = cy + Math.sin(prevAngle) * prevDist;
        const x1 = cx + Math.cos(pt.angle) * pt.dist;
        const y1 = cy + Math.sin(pt.angle) * pt.dist;
        vctx.strokeStyle = pt.col;
        vctx.globalAlpha = Math.min(0.95, pt.dist / 180);
        vctx.lineWidth = pt.size;
        vctx.beginPath();
        vctx.moveTo(x0, y0);
        vctx.lineTo(x1, y1);
        vctx.stroke();
      }
      vctx.restore();
      vortexRaf = requestAnimationFrame(renderVortex);
    };
    vortexRaf = requestAnimationFrame(renderVortex);
  }
  const endingScreen = document.getElementById("ending-screen");
  const touchControls = document.getElementById("touch-controls");

  let activeScene = null;
  let sceneIndex = 0;
  let hintTimeout = null;
  let toastTimeout = null;
  let intertitleTimeout = null;
  let lineLocked = false;
  let dialogFadeTimer = null;

  Audio.init();
  if (Voice) Voice.init();

  function resize() {
    const root = document.getElementById("game-root") || document.documentElement;
    const w = Math.max(1, root.clientWidth || window.innerWidth);
    const h = Math.max(1, root.clientHeight || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const nextW = Math.floor(w * dpr);
    const nextH = Math.floor(h * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (vortexCanvas) {
      vortexCanvas.width = nextW;
      vortexCanvas.height = nextH;
      const vctx = vortexCanvas.getContext("2d");
      if (vctx) vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 80));
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(resize);
    ro.observe(document.getElementById("game-root") || document.body);
  }
  resize();

  function isTouchDevice() {
    return ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
  }

  function showIntertitle(actId) {
    const meta = Story.acts[actId - 1];
    if (!meta) return;
    hudActRoman.textContent = meta.roman;
    hudActName.textContent = meta.name;
    intertitleRoman.textContent = "ACT " + meta.roman;
    intertitleTitle.textContent = meta.name;
    intertitleSub.textContent = "";
    intertitleSub.classList.remove("sub-visible");
    clearTimeout(intertitleTimeout);
    intertitle.classList.remove("fading-out", "hidden");

    // Lock user input into a cinematic entrance cutscene while the Act title plays
    engine.mode = "cutscene";
    let finished = false;

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      intertitle.classList.add("fading-out");
      clearTimeout(intertitleTimeout);
      intertitleTimeout = setTimeout(() => {
        intertitle.classList.add("hidden");
        intertitle.classList.remove("fading-out");
        if (engine.mode === "cutscene") {
          engine.mode = "playing";
          const introKey = "act" + actId + "_intro";
          if (Story.scenes[introKey] && !engine.triggeredScenes.has(introKey)) {
            engine.triggeredScenes.add(introKey);
            openScene(introKey);
          }
        }
      }, 620);
    };

    if (Voice && Voice.enabled && !Audio.muted) {
      // Every Act title card: Narrator speaks ONLY the Act title (no subtitle text or subtitle audio)
      const titleKey = "Act " + meta.roman + ". " + meta.name + ".";
      const startedTitle = Voice.speak(titleKey, "Narrator", {
        onEnd: () => {
          intertitleTimeout = setTimeout(finishIntro, 900);
        }
      });
      if (!startedTitle) intertitleTimeout = setTimeout(finishIntro, 2400);
    } else {
      intertitleTimeout = setTimeout(finishIntro, 2400);
    }
  }

  function showHint(text) {
    if (hintPill.textContent === text && !hintPill.classList.contains("hidden")) return;
    hintPill.textContent = text;
    hintPill.classList.remove("hidden");
    clearTimeout(hintTimeout);
    hintTimeout = setTimeout(() => hintPill.classList.add("hidden"), 4500);
  }

  function showMemoryToast(memId, total) {
    const m = Story.memories[memId];
    if (!m) return;
    hudMemCount.textContent = total + " / 10";
    memToastTitle.textContent = m.title;
    memToastText.textContent = m.text;
    clearTimeout(toastTimeout);
    memToast.classList.remove("fading-out", "hidden");

    const fadeAndHide = () => {
      memToast.classList.add("fading-out");
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        memToast.classList.add("hidden");
        memToast.classList.remove("fading-out");
      }, 520);
    };

    const started = Voice && Voice.speak(m.title + ". " + m.text, "Narrator", {
      onNearEnd: fadeAndHide,
      onEnd: fadeAndHide
    });
    if (!started) {
      toastTimeout = setTimeout(fadeAndHide, 5600);
    }
  }

  function openScene(sceneId) {
    const lines = Story.scenes[sceneId];
    if (!lines || !lines.length) return;
    activeScene = lines.slice();
    sceneIndex = 0;
    engine.mode = "dialogue";
    renderSceneLine();
  }

  function renderSceneLine() {
    clearTimeout(dialogFadeTimer);
    if (!activeScene || sceneIndex >= activeScene.length) {
      lineLocked = false;
      dialogBox.classList.add("fading-out");
      activeScene = null;
      dialogFadeTimer = setTimeout(() => {
        dialogBox.classList.add("hidden");
        dialogBox.classList.remove("fading-out");
        if (engine.mode === "dialogue") engine.mode = "playing";
      }, 400);
      return;
    }

    // Hide intertitle smoothly if a dialogue scene starts
    intertitle.classList.add("hidden");
    intertitle.classList.remove("fading-out");

    const line = activeScene[sceneIndex];
    const col = Story.speakerColors[line.speaker] || "#f5b864";
    dialogSpeaker.textContent = line.speaker;
    dialogSpeaker.style.color = col;
    if (dialogPortrait) {
      dialogPortrait.innerHTML = PORTRAITS[line.speaker] || PORTRAITS.Jovan;
      dialogPortrait.style.borderColor = col;
      dialogPortrait.style.boxShadow = "0 4px 16px rgba(0,0,0,0.45), 0 0 14px " + col + "55";
    }
    dialogText.textContent = line.text;
    dialogBox.classList.remove("fading-out", "hidden");

    const hasChoices = !!(line.choices && line.choices.length);
    const choiceBtns = [];
    if (hasChoices) {
      dialogChoices.innerHTML = "";
      dialogChoices.classList.remove("hidden");
      line.choices.forEach((ch) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.type = "button";
        btn.textContent = ch.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (lineLocked) return;
          if (ch.effect) {
            engine.resonance.warmth += ch.effect.warmth || 0;
            engine.resonance.courage += ch.effect.courage || 0;
            engine.resonance.clarity += ch.effect.clarity || 0;
          }
          Audio.playSfx("resonance");
          if (ch.reply) {
            activeScene.splice(sceneIndex + 1, 0, { speaker: line.speaker, text: ch.reply });
          }
          dialogChoices.classList.add("hidden");
          sceneIndex++;
          renderSceneLine();
        });
        dialogChoices.appendChild(btn);
        choiceBtns.push(btn);
      });
    } else {
      dialogChoices.classList.add("hidden");
    }

    const unlockLine = () => {
      lineLocked = false;
      choiceBtns.forEach((b) => { b.disabled = false; });
      if (hasChoices) {
        dialogHint.textContent = "Choose a response";
      } else {
        dialogHint.textContent = "";
      }
    };

    const autoAdvance = () => {
      unlockLine();
      if (!hasChoices) {
        clearTimeout(dialogFadeTimer);
        dialogFadeTimer = setTimeout(() => {
          if (!activeScene) return;
          sceneIndex++;
          renderSceneLine();
        }, 620);
      }
    };

    dialogHint.textContent = "";
    if (Voice && Voice.enabled && !Audio.muted) {
      lineLocked = true;
      choiceBtns.forEach((b) => { b.disabled = true; });
      const started = Voice.speak(line.text, line.speaker, {
        onEnd: autoAdvance
      });
      if (!started) {
        const readMs = Math.max(2200, Math.min(5200, line.text.length * 52));
        dialogFadeTimer = setTimeout(autoAdvance, readMs);
      }
    } else {
      Audio.playSfx("dialogueBlip", { speaker: line.speaker });
      const readMs = Math.max(2200, Math.min(5200, line.text.length * 52));
      dialogFadeTimer = setTimeout(autoAdvance, readMs);
    }
  }

  function advanceScene() {
    if (!activeScene || lineLocked) return;
    const line = activeScene[sceneIndex];
    if (line && line.choices && line.choices.length) return; // Must pick a choice
    sceneIndex++;
    renderSceneLine();
  }

  dialogBox.addEventListener("click", advanceScene);

  function transitionToAct(nextAct) {
    curtain.classList.add("visible");
    setTimeout(() => {
      engine.loadAct(nextAct, false);
      try { localStorage.setItem("jovan_act", String(nextAct)); } catch (_) {}
      setTimeout(() => curtain.classList.remove("visible"), 180);
    }, 360);
  }

  function showEnding() {
    engine.mode = "ending";
    hud.classList.add("hidden");
    touchControls.classList.add("hidden");
    const r = engine.resonance;
    let key = "clarity";
    if (r.warmth > r.clarity && r.warmth >= r.courage) key = "warmth";
    else if (r.courage > r.clarity && r.courage > r.warmth) key = "courage";

    const end = Story.endings[key];
    document.getElementById("ending-title").textContent = end.title;
    document.getElementById("ending-body").textContent = end.body;
    document.getElementById("ending-stats").textContent =
      "MEMORIES: " + engine.collectedMemories.size + " / 10  ·  " +
      "WARMTH " + r.warmth + " · COURAGE " + r.courage + " · CLARITY " + r.clarity;

    const gallery = document.getElementById("ending-memories");
    gallery.innerHTML = "";
    engine.collectedMemories.forEach((id) => {
      const m = Story.memories[id];
      if (!m) return;
      const chip = document.createElement("span");
      chip.className = "mem-chip";
      chip.textContent = m.title;
      gallery.appendChild(chip);
    });
    endingScreen.classList.remove("hidden");
    Audio.playSfx("memoryOrb");
    if (Voice) Voice.speak(end.title + ". " + end.body, "Narrator");
  }

  const engine = new window.JovanGame.Engine(canvas, {
    isVoiceBusy() {
      return !!(Voice && Voice.isSpeaking) || activeScene !== null;
    },
    onActChange(actId) {
      if (actId === 0) {
        // Seamless tutorial straight into Act I with persistent checklist + in-world signs
        hudActRoman.textContent = "·";
        hudActName.textContent = "Awakening";
        hudBossWrap.classList.add("hidden");
        if (tutCard) tutCard.classList.remove("hidden");
        engine.mode = "playing";
        return;
      }
      if (tutCard) tutCard.classList.add("hidden");
      showIntertitle(actId);
      hudBossWrap.classList.toggle("hidden", actId !== 4);
    },
    onSceneTrigger(sceneId) {
      openScene(sceneId);
    },
    onDialogueAdvance() {
      advanceScene();
    },
    onMemoryCollected(memId, total, actId) {
      if (actId === 4) {
        hudMemCount.textContent = total + " / 10";
        return;
      }
      showMemoryToast(memId, total);
    },
    onHint(text) {
      showHint(text);
    },
    onTransitionAct(nextAct) {
      transitionToAct(nextAct);
    },
    onEnding() {
      showEnding();
    },
    onRespawnFlash() {
      curtain.classList.add("visible");
      setTimeout(() => curtain.classList.remove("visible"), 220);
    },
    onGameOver() {
      if (Voice) Voice.stop();
      hud.classList.add("hidden");
      touchControls.classList.add("hidden");
      startVortexGameOver();
    },
    onPauseToggle() {
      if (engine.mode === "playing") togglePause(true);
      else if (engine.mode === "paused") togglePause(false);
    },
    onHudUpdate(eng) {
      hudFocusFill.style.width = Math.round(eng.player.focus) + "%";
      hudFocusFill.classList.toggle("breathless", eng.player.breathless);
      vignette.classList.toggle("focus-active", eng.player.focusDepth > 0.2);
      vignette.classList.toggle("breathless", eng.player.breathless);
      hudMemCount.textContent = eng.collectedMemories.size + " / 10";

      if (hudLives) {
        const showLives = !(eng.level && eng.level.isTutorial);
        hudLives.classList.toggle("hidden", !showLives);
        if (showLives) {
          Array.from(hudLives.children).forEach((pip, idx) => {
            pip.classList.toggle("lost", idx >= eng.lives);
          });
        }
      }

      if (eng.level && eng.level.isTutorial && eng.tutDone && tutCard) {
        tutCard.classList.remove("hidden");
        if (tutMove) tutMove.classList.toggle("done", !!eng.tutDone.move);
        if (tutJump) tutJump.classList.toggle("done", !!eng.tutDone.jump);
        if (tutFocus) tutFocus.classList.toggle("done", !!eng.tutDone.focus);
      } else if (tutCard) {
        tutCard.classList.add("hidden");
      }

      if (eng.level && eng.level.boss && !eng.level.boss.defeated) {
        hudBossWrap.classList.remove("hidden");
        const b = eng.level.boss;
        if (hudBossHpFill) {
          const pct = Math.max(0, ((b.totalSeals - b.sealsBroken) / b.totalSeals) * 100);
          hudBossHpFill.style.width = pct + "%";
        }
        if (hudBossSeals.childElementCount !== b.totalSeals) {
          hudBossSeals.innerHTML = "";
          for (let i = 0; i < b.totalSeals; i++) {
            const pip = document.createElement("span");
            pip.className = "seal-pip";
            hudBossSeals.appendChild(pip);
          }
        }
        Array.from(hudBossSeals.children).forEach((pip, idx) => {
          pip.classList.toggle("broken", idx < b.sealsBroken);
        });
      } else {
        hudBossWrap.classList.add("hidden");
      }
    }
  });

  function startAct(actNum, fresh) {
    Audio.unlock();
    if (fresh) {
      engine.collectedMemories.clear();
      engine.resonance = { warmth: 0, courage: 0, clarity: 0 };
    }
    titleScreen.classList.add("hidden");
    chapterScreen.classList.add("hidden");
    endingScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    if (isTouchDevice()) {
      touchControls.classList.remove("hidden");
      try {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock("landscape").catch(() => {});
        }
      } catch (_) {}
    }
    engine.loadAct(actNum, false);
    canvas.focus();
  }

  function togglePause(pause) {
    if (pause) {
      engine.mode = "paused";
      document.getElementById("pause-act").textContent = "Act " + (Story.acts[engine.actIndex - 1]?.roman || "I");
      document.getElementById("pause-memories").textContent = engine.collectedMemories.size + " / 10 Memories";
      pauseScreen.classList.remove("hidden");
    } else {
      engine.mode = "playing";
      pauseScreen.classList.add("hidden");
      canvas.focus();
    }
  }

  // Wire buttons — Begin Journey flows naturally through the brief Awakening tutorial into Act I
  document.getElementById("btn-play").addEventListener("click", () => startAct(0, true));
  const btnContinue = document.getElementById("btn-continue");
  try {
    const savedAct = parseInt(localStorage.getItem("jovan_act") || "0", 10);
    if (savedAct >= 2 && savedAct <= 5) {
      btnContinue.classList.remove("hidden");
      btnContinue.textContent = "Continue (Act " + (Story.acts[savedAct - 1]?.roman || savedAct) + ")";
      btnContinue.addEventListener("click", () => startAct(savedAct, false));
    }
  } catch (_) {}

  document.getElementById("btn-chapters").addEventListener("click", () => {
    const list = document.getElementById("chapter-list");
    list.innerHTML = "";
    Story.acts.forEach((a) => {
      const btn = document.createElement("button");
      btn.className = "chapter-item";
      btn.type = "button";
      btn.innerHTML = "<span><span class='ch-roman'>Act " + a.roman + "</span>" + a.name + "</span><span class='ch-emo'>" + a.emotion + "</span>";
      btn.addEventListener("click", () => startAct(a.id, false));
      list.appendChild(btn);
    });
    titleScreen.classList.add("hidden");
    endingScreen.classList.add("hidden");
    chapterScreen.classList.remove("hidden");
  });

  document.getElementById("btn-chapters-back").addEventListener("click", () => {
    chapterScreen.classList.add("hidden");
    titleScreen.classList.remove("hidden");
  });

  document.getElementById("btn-pause").addEventListener("click", () => togglePause(engine.mode !== "paused"));
  document.getElementById("btn-resume").addEventListener("click", () => togglePause(false));
  document.getElementById("btn-restart-act").addEventListener("click", () => startAct(engine.actIndex, false));
  document.getElementById("btn-to-title").addEventListener("click", () => {
    pauseScreen.classList.add("hidden");
    hud.classList.add("hidden");
    touchControls.classList.add("hidden");
    engine.mode = "title";
    titleScreen.classList.remove("hidden");
  });
  document.getElementById("btn-try-again")?.addEventListener("click", () => {
    Audio.unlock();
    curtain.classList.add("visible");
    setTimeout(() => {
      stopVortexEffect();
      if (gameoverScreen) gameoverScreen.classList.add("hidden");
      hud.classList.remove("hidden");
      if (isTouchDevice()) {
      touchControls.classList.remove("hidden");
      try {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock("landscape").catch(() => {});
        }
      } catch (_) {}
    }
      engine.mode = "playing";
      engine.loadAct(engine.actIndex, false, true);
      canvas.focus();
      setTimeout(() => curtain.classList.remove("visible"), 220);
    }, 320);
  });
  document.getElementById("btn-gameover-title")?.addEventListener("click", () => {
    stopVortexEffect();
    if (gameoverScreen) gameoverScreen.classList.add("hidden");
    engine.mode = "title";
    titleScreen.classList.remove("hidden");
  });
  document.getElementById("btn-play-again").addEventListener("click", () => startAct(0, true));
  document.getElementById("btn-ending-chapters").addEventListener("click", () => {
    endingScreen.classList.add("hidden");
    document.getElementById("btn-chapters").click();
  });

  // Audio controls
  const btnMute = document.getElementById("btn-mute");
  const iconOn = document.getElementById("icon-sound-on");
  const iconOff = document.getElementById("icon-sound-off");
  function syncMuteIcons() {
    iconOn.classList.toggle("hidden", Audio.muted);
    iconOff.classList.toggle("hidden", !Audio.muted);
  }
  syncMuteIcons();
  btnMute.addEventListener("click", () => {
    Audio.unlock();
    Audio.toggleMute();
    syncMuteIcons();
  });

  const sliderVol = document.getElementById("slider-volume");
  sliderVol.value = String(Audio.masterVol);
  sliderVol.addEventListener("input", () => {
    Audio.unlock();
    Audio.setMasterVolume(parseFloat(sliderVol.value));
  });

  const toggleVoice = document.getElementById("toggle-voice");
  if (toggleVoice && Voice) {
    toggleVoice.checked = Voice.enabled;
    toggleVoice.addEventListener("change", (e) => {
      Audio.unlock();
      Voice.setEnabled(e.target.checked);
    });
  }

  document.getElementById("toggle-calm").addEventListener("change", (e) => {
    engine.calmAssist = e.target.checked;
  });

  // Mobile Touch Controls
  function bindTouch(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      Audio.unlock();
      el.classList.add("active");
      onDown();
    });
    const end = (e) => {
      e.preventDefault();
      el.classList.remove("active");
      onUp();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerleave", end);
  }

  // Mobile / Foldable / Tablet Virtual Horizontal Joystick + Tap-to-Jump + Focus
  const joyEl = document.getElementById("virtual-joystick");
  const joyKnob = document.getElementById("joy-knob");
  let joyPointerId = null;

  function updateJoystick(clientX) {
    if (!joyEl || !joyKnob) return;
    const rect = joyEl.getBoundingClientRect();
    const maxOffset = (rect.width - 44) * 0.45;
    const dx = Math.max(-maxOffset, Math.min(maxOffset, clientX - (rect.left + rect.width * 0.5)));
    joyKnob.style.transform = "translateX(" + dx.toFixed(1) + "px)";
    const dead = maxOffset * 0.22;
    engine.input.left = dx < -dead;
    engine.input.right = dx > dead;
  }

  function resetJoystick() {
    joyPointerId = null;
    if (joyKnob) joyKnob.style.transform = "translateX(0px)";
    engine.input.left = false;
    engine.input.right = false;
  }

  if (joyEl) {
    joyEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      Audio.unlock();
      joyPointerId = e.pointerId;
      try { joyEl.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoystick(e.clientX);
    });
    joyEl.addEventListener("pointermove", (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateJoystick(e.clientX);
    });
    joyEl.addEventListener("pointerup", (e) => {
      if (e.pointerId === joyPointerId) resetJoystick();
    });
    joyEl.addEventListener("pointercancel", (e) => {
      if (e.pointerId === joyPointerId) resetJoystick();
    });
  }

  // Tap anywhere on the game canvas to Jump / Double Jump (touch devices)
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && !isTouchDevice()) return;
    if (engine.mode !== "playing") return;
    Audio.unlock();
    engine.input.jumpQueued = 0.14;
    engine.input.jumpHeld = true;
  });
  canvas.addEventListener("pointerup", () => {
    if (!isTouchDevice()) return;
    engine._releaseJump();
  });
  canvas.addEventListener("pointercancel", () => {
    if (!isTouchDevice()) return;
    engine._releaseJump();
  });

  bindTouch("touch-focus", () => { engine.input.focusHeld = true; }, () => { engine.input.focusHeld = false; });

  // Master Animation Loop
  let lastTs = performance.now();
  function frame(ts) {
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    engine.step(dt);
    engine.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
