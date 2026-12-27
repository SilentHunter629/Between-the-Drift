window.JovanGame = window.JovanGame || {};

window.JovanGame.TutorialLevel = {
  id: 0,
  isTutorial: true,
  worldW: 2100,
  worldH: 780,
  spawn: { x: 100, y: 460 },
  windX: 0,
  platforms: [
    { x: -300, y: 520, w: 820, h: 260, type: "solid", alpha: 1, shaking: 0, gone: false, respawn: 0 },
    { x: 590, y: 460, w: 220, h: 24, type: "solid", alpha: 1, shaking: 0, gone: false, respawn: 0 },
    { x: 870, y: 390, w: 240, h: 24, type: "solid", alpha: 1, shaking: 0, gone: false, respawn: 0 },
    { x: 1170, y: 410, w: 240, h: 24, type: "focus", alpha: 0, shaking: 0, gone: false, respawn: 0 },
    { x: 1470, y: 430, w: 1200, h: 350, type: "solid", alpha: 1, shaking: 0, gone: false, respawn: 0 }
  ],
  hazards: [],
  checkpoints: [
    { x: 990, y: 390 }
  ],
  memories: [],
  npcs: [
    { kind: "kiri", x: 185, y: 445, follow: true }
  ],
  triggers: [
    { x: 40, w: 320, hint: "1 / 4  ·  Move with A / D or ← / →" },
    { x: 400, w: 260, hint: "2 / 4  ·  Press Space (or W) twice to Jump & Double Jump" },
    { x: 920, w: 260, hint: "3 / 4  ·  Hold Shift / E (or FOCUS) to solidify golden bridges" },
    { x: 1420, w: 320, hint: "Step into the glowing archway to begin Act I" }
  ],
  exit: { x: 1940, y: 430, nextAct: 1 }
};

window.JovanGame.Levels = (function () {
  function plat(x, y, w, h, type) {
    return {
      x, y, w, h: h || 26,
      type: type || "solid",
      alpha: type === "focus" ? 0 : 1,
      shaking: 0,
      gone: false,
      respawn: 0
    };
  }

  function hazardThought(x, y, r, label, ampY, speed, behavior) {
    return {
      kind: "thought",
      behavior: behavior || "patrol",
      x, y, baseX: x, baseY: y,
      r: r || 22,
      currentR: r || 22,
      label: label || "",
      ampY: ampY || 28,
      speed: speed || 1.6,
      phase: Math.random() * Math.PI * 2,
      lungeTimer: 1.8 + Math.random() * 1.2,
      lungeActive: 0,
      telegraph: false
    };
  }

  function spikes(x, y, w, h) {
    return { kind: "spikes", x, y, w, h: h || 18 };
  }

  return [
    // =========================================================================
    // ACT I — THE QUIET STATIC (Disorientation & Wonder)
    // Expanded 11600px rooftop journey with Focus/Crumble puzzles, vertical
    // switchback towers, split high/low routes, and generous dialogue spacing
    // =========================================================================
    {
      id: 1,
      worldW: 11600,
      worldH: 820,
      spawn: { x: 110, y: 460 },
      windX: 0,
      platforms: [
        plat(-300, 520, 920, 280),
        plat(690, 490, 230, 24, "focus"),
        plat(990, 470, 540, 310),
        plat(1600, 425, 220, 24, "solid"),
        plat(1890, 390, 175, 22, "crumble"),
        plat(2130, 420, 240, 24, "focus"),
        plat(2430, 460, 480, 330),
        plat(2620, 330, 190, 22, "solid"), // Memory 1 high lookout
        plat(2980, 430, 240, 24, "focus"),
        plat(3290, 400, 210, 22, "crumble"),
        plat(3570, 365, 260, 24, "solid"),
        plat(3900, 385, 230, 24, "focus"),
        plat(4190, 340, 220, 22, "focus"), // Vista bridge
        plat(4470, 390, 620, 390),
        plat(5160, 420, 240, 24, "focus"),
        plat(5470, 390, 380, 390),
        plat(5920, 410, 240, 24, "crumble"),
        plat(6230, 390, 460, 390),
        plat(6760, 360, 240, 24, "focus"),
        plat(7070, 390, 320, 390),
        // Puzzle 1 — Alternating Focus/Crumble cadence gap
        plat(7460, 370, 220, 24, "crumble"),
        plat(7750, 340, 210, 24, "focus"),
        plat(8030, 385, 200, 24, "crumble"),
        plat(8300, 390, 440, 390),
        // Puzzle 2 — Split High/Low Rooftop Crossing
        plat(8810, 450, 210, 24, "solid"),     // Low path
        plat(8820, 320, 200, 22, "focus"),     // High Focus shortcut
        plat(9090, 420, 200, 24, "crumble"),   // Low path
        plat(9095, 285, 210, 22, "focus"),     // High Focus shortcut
        plat(9360, 390, 420, 390),
        // Puzzle 3 — Ascending Focus Switchback Tower
        plat(9850, 340, 175, 22, "focus"),
        plat(10095, 275, 190, 22, "solid"),
        plat(10355, 230, 190, 22, "crumble"),
        plat(10615, 310, 200, 22, "focus"),
        // Final Rooftop Run
        plat(10885, 390, 1800, 390)
      ],
      hazards: [
        spikes(1450, 452, 48, 18),
        hazardThought(2100, 330, 22, "Noise", 34, 1.8, "patrol"),
        hazardThought(3180, 330, 22, "Doubt", 32, 2.0, "pulse"),
        spikes(2830, 442, 48, 18),
        hazardThought(4120, 325, 24, "Lost", 36, 1.8, "stalker"),
        hazardThought(4920, 310, 22, "Static", 30, 2.1, "lunge"),
        hazardThought(5220, 320, 24, "Echo", 32, 2.0, "snap"),
        hazardThought(6040, 315, 24, "Drift", 36, 2.2, "stalker"),
        hazardThought(7580, 290, 22, "Hesitate", 34, 2.1, "lunge"),
        hazardThought(7880, 265, 24, "Blur", 34, 2.0, "pulse"),
        spikes(8900, 432, 48, 18),
        hazardThought(9190, 340, 22, "Replay", 34, 2.0, "snap"),
        hazardThought(10200, 200, 22, "Spiral", 30, 2.1, "stalker"),
        hazardThought(10710, 235, 22, "Noise", 32, 2.0, "patrol")
      ],
      checkpoints: [
        { x: 350, y: 520 },
        { x: 1320, y: 470 },
        { x: 2740, y: 460 },
        { x: 3680, y: 365 },
        { x: 4620, y: 390 },
        { x: 6360, y: 390 },
        { x: 7180, y: 390 },
        { x: 8500, y: 390 },
        { x: 9540, y: 390 },
        { x: 11020, y: 390 }
      ],
      memories: [
        { id: "m1_kettle", x: 1710, y: 375 },
        { id: "m2_fox", x: 5660, y: 335 }
      ],
      npcs: [
        { kind: "kiri", x: 210, y: 445, follow: true }
      ],
      triggers: [
        { x: 140, w: 120, scene: "act1_intro", once: true },
        { x: 520, w: 130, hint: "Hold Shift / E (or FOCUS) to solidify the golden bridge" },
        { x: 3560, w: 260, scene: "act1_kiri_bridge", once: true },
        { x: 4580, w: 180, hint: "Focus slows drifting thoughts so you can slip past cleanly" },
        { x: 8340, w: 220, hint: "Choose your path · High Focus bridges dodge the spikes below" }
      ],
      exit: { x: 11380, y: 390, nextAct: 2 }
    },

    // =========================================================================
    // ACT II — THE RAIN OF OVERTHINKING (Anxiety & Determination)
    // Expanded 10800px storm crossing with wind-driven Focus switchbacks,
    // crumbling alpine climbs, and timed pulse crossings
    // =========================================================================
    {
      id: 2,
      worldW: 10800,
      worldH: 820,
      spawn: { x: 90, y: 490 },
      windX: -52,
      platforms: [
        plat(-300, 540, 820, 260),
        plat(590, 505, 190, 24, "crumble"),
        plat(850, 460, 200, 24, "focus"),
        plat(1120, 490, 420, 310),
        plat(1610, 430, 175, 22, "crumble"),
        plat(1850, 375, 200, 22, "focus"),
        plat(2110, 310, 190, 22, "solid"),
        plat(2150, 470, 460, 330),
        plat(2680, 420, 185, 24, "crumble"),
        plat(2930, 365, 210, 24, "focus"),
        plat(3200, 315, 210, 22, "focus"),
        plat(3470, 360, 740, 440),
        plat(4280, 390, 240, 24, "focus"),
        plat(4590, 355, 380, 445),
        plat(5040, 380, 220, 24, "crumble"),
        plat(5330, 360, 460, 440),
        plat(5860, 390, 240, 24, "focus"),
        plat(6170, 355, 360, 445),
        // Puzzle 1 — Storm Cadence Stepping Stones
        plat(6600, 375, 210, 24, "crumble"),
        plat(6880, 345, 220, 24, "focus"),
        plat(7170, 390, 200, 24, "crumble"),
        plat(7440, 360, 440, 440),
        // Puzzle 2 — 3-Tier Mountain Ridge Ascent
        plat(7950, 310, 190, 22, "solid"),
        plat(8210, 250, 200, 22, "focus"),
        plat(8480, 210, 210, 22, "crumble"),
        plat(8760, 280, 210, 22, "focus"),
        plat(9040, 360, 420, 440),
        // Puzzle 3 — Headwind Focus-Crumble Bridge Run
        plat(9530, 380, 200, 24, "focus"),
        plat(9800, 350, 190, 22, "crumble"),
        plat(10060, 380, 200, 24, "focus"),
        plat(10330, 360, 1800, 440)
      ],
      hazards: [
        hazardThought(560, 415, 24, "What if?", 38, 2.0, "patrol"),
        hazardThought(1720, 360, 24, "Too late", 36, 1.8, "lunge"),
        hazardThought(1950, 295, 24, "Not enough", 36, 2.2, "snap"),
        hazardThought(3220, 315, 24, "Give up", 40, 2.0, "stalker"),
        hazardThought(4060, 285, 22, "Stuck", 34, 2.3, "lunge"),
        hazardThought(5140, 295, 24, "Drift", 36, 2.2, "stalker"),
        hazardThought(6710, 295, 24, "Overthink", 34, 2.2, "pulse"),
        hazardThought(7010, 265, 24, "Again?", 34, 2.1, "snap"),
        hazardThought(8320, 175, 22, "Heavy", 28, 2.0, "stalker"),
        hazardThought(8880, 210, 24, "Fog", 32, 2.1, "pulse"),
        hazardThought(9900, 270, 24, "Doubt", 36, 2.2, "lunge"),
        spikes(2510, 452, 48, 18),
        spikes(7650, 342, 48, 18)
      ],
      checkpoints: [
        { x: 180, y: 540 },
        { x: 1260, y: 490 },
        { x: 2290, y: 470 },
        { x: 3580, y: 360 },
        { x: 4700, y: 355 },
        { x: 5460, y: 360 },
        { x: 6280, y: 355 },
        { x: 7530, y: 360 },
        { x: 9220, y: 360 },
        { x: 10460, y: 360 }
      ],
      memories: [
        { id: "m3_ticket", x: 950, y: 390 },
        { id: "m4_umbrella", x: 2780, y: 350 },
        { id: "m5_lamp", x: 4780, y: 295 }
      ],
      npcs: [
        { kind: "kiri", x: 200, y: 470, follow: true }
      ],
      triggers: [
        { x: 110, w: 120, scene: "act2_intro", once: true },
        { x: 560, w: 150, hint: "Focus calms the storm & slows echoing thoughts" },
        { x: 7900, w: 200, hint: "Time Focus bursts across the ridge · recharge on solid ledges" },
        { x: 9090, w: 240, scene: "act2_mid", once: true }
      ],
      exit: { x: 10600, y: 360, nextAct: 3 }
    },

    // =========================================================================
    // ACT III — THE AMBER ARCHIVE (Nostalgia & Grief)
    // Expanded 9200px lantern library with stacked Focus bookshelf puzzles,
    // reflective high/low climbs, and Maya walking peacefully beside you
    // =========================================================================
    {
      id: 3,
      worldW: 9200,
      worldH: 820,
      spawn: { x: 95, y: 490 },
      windX: 0,
      platforms: [
        plat(-300, 540, 860, 260),
        plat(620, 480, 220, 24, "focus"),
        plat(900, 420, 430, 380),
        plat(1390, 360, 220, 24, "solid"),
        plat(1570, 245, 200, 22, "focus"),
        plat(1720, 440, 460, 360),
        plat(2240, 380, 230, 24, "focus"),
        plat(2530, 330, 230, 24, "focus"),
        plat(2820, 390, 960, 410),
        plat(3850, 360, 240, 24, "focus"),
        plat(4160, 390, 420, 410),
        // Puzzle 1 — Stacked Focus Bookshelf Ascent
        plat(4650, 360, 200, 24, "focus"),
        plat(4920, 290, 210, 22, "crumble"),
        plat(5200, 235, 210, 22, "focus"),
        plat(5480, 310, 210, 22, "solid"),
        plat(5760, 390, 460, 410),
        // Puzzle 2 — Crumble-Focus Lantern Gallery
        plat(6290, 355, 200, 24, "crumble"),
        plat(6560, 390, 420, 410),
        plat(7050, 350, 210, 24, "focus"),
        plat(7330, 295, 210, 24, "focus"),
        plat(7610, 360, 210, 24, "crumble"),
        plat(7890, 390, 440, 410),
        plat(8400, 350, 220, 24, "focus"),
        plat(8690, 390, 1800, 410)
      ],
      hazards: [
        hazardThought(2320, 310, 20, "Sorry", 26, 1.2, "snap"),
        hazardThought(3880, 310, 20, "Should've", 28, 1.3, "stalker"),
        hazardThought(5040, 225, 22, "Wait", 26, 1.4, "pulse"),
        hazardThought(6390, 280, 20, "Missed", 26, 1.5, "snap"),
        hazardThought(7440, 220, 22, "Echo", 28, 1.6, "stalker")
      ],
      checkpoints: [
        { x: 200, y: 540 },
        { x: 1020, y: 420 },
        { x: 1920, y: 440 },
        { x: 2940, y: 390 },
        { x: 4280, y: 390 },
        { x: 5940, y: 390 },
        { x: 6760, y: 390 },
        { x: 8080, y: 390 }
      ],
      memories: [
        { id: "m6_voicemail", x: 730, y: 410 },
        { id: "m7_paint", x: 1670, y: 196 },
        { id: "m8_note", x: 2645, y: 265 }
      ],
      npcs: [
        { kind: "maya", x: 260, y: 540, follow: true }
      ],
      triggers: [
        { x: 130, w: 120, scene: "act3_intro", once: true },
        { x: 4580, w: 200, hint: "Climb the golden shelves carefully — some give way underfoot" },
        { x: 6620, w: 240, scene: "act3_maya_choice", once: true }
      ],
      exit: { x: 9000, y: 390, nextAct: 4 }
    },

    // =========================================================================
    // ACT IV — THE FRACTURE (Fear & Courage — "The Unfinished" Boss Trial)
    // Dynamic 3-phase arena using Focus + Anchor Seals
    // =========================================================================
    {
      id: 4,
      worldW: 1360,
      worldH: 780,
      spawn: { x: 210, y: 470 },
      windX: 0,
      isBossAct: true,
      platforms: [
        plat(-400, 530, 2200, 280, "solid"),
        // Tier 1 — low stepping stones (85-95px above floor)
        plat(90, 445, 130, 20, "solid"),
        plat(350, 445, 135, 20, "focus"),
        plat(615, 435, 130, 20, "crumble"),
        plat(875, 445, 135, 20, "focus"),
        plat(1140, 445, 130, 20, "solid"),
        // Tier 2 — mid ledges (90-100px above Tier 1)
        plat(190, 355, 150, 22, "solid"),
        plat(430, 345, 130, 20, "focus"),
        plat(800, 345, 130, 20, "focus"),
        plat(1020, 355, 150, 22, "solid"),
        // Tier 3 — high memory perches (85-90px above Tier 2)
        plat(130, 265, 175, 22, "solid"),
        plat(575, 260, 210, 22, "focus"),
        plat(1055, 265, 175, 22, "solid")
      ],
      hazards: [],
      checkpoints: [],
      memories: [],
      npcs: [],
      triggers: [
        { x: 140, w: 200, scene: "act4_intro", once: true },
        { x: 160, w: 240, hint: "Jump into the glowing Memory to fracture The Unfinished!" }
      ],
      boss: {
        x: 680, y: 210,
        arenaLeft: 80, arenaRight: 1280,
        phase: 1,
        sealsBroken: 0,
        totalSeals: 8,
        timer: 2.2,
        telegraph: 0,
        waveActive: 0,
        attackY: 495,
        defeated: false
      },
      exit: { x: 680, y: 530, nextAct: 5, hiddenUntilBossDefeated: true }
    },

    // =========================================================================
    // ACT V — THE HORIZON DOOR (Acceptance & Return)
    // Expanded 5200px peaceful sunrise ascent with Kiri & Maya beside you
    // =========================================================================
    {
      id: 5,
      worldW: 5200,
      worldH: 780,
      spawn: { x: 100, y: 500 },
      windX: 0,
      platforms: [
        plat(-300, 560, 920, 240),
        plat(690, 495, 280, 24, "focus"),
        plat(1040, 435, 340, 24, "solid"),
        plat(1450, 375, 300, 24, "focus"),
        plat(1820, 325, 480, 460),
        plat(2370, 380, 260, 24, "focus"),
        plat(2700, 330, 260, 24, "solid"),
        plat(3030, 275, 260, 24, "focus"),
        plat(3360, 325, 480, 460),
        plat(3910, 305, 260, 24, "focus"),
        plat(4240, 325, 1900, 460)
      ],
      hazards: [],
      checkpoints: [
        { x: 180, y: 560 },
        { x: 1960, y: 325 },
        { x: 3500, y: 325 }
      ],
      memories: [],
      npcs: [
        { kind: "kiri", x: 200, y: 490, follow: true },
        { kind: "maya", x: 260, y: 560, follow: true }
      ],
      triggers: [
        { x: 120, w: 140, scene: "act5_intro", once: true },
        { x: 4380, w: 220, scene: "act5_door_choice", once: true }
      ],
      exit: { x: 5000, y: 325, isEnding: true }
    }
  ];
})();
