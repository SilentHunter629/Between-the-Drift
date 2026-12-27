# Jovan: Between the Drift — Master Specification

## Vision
An unforgettable, emotionally resonant 2D action-adventure platformer where the player guides **Jovan** through a fractured dreamscape back toward reality. Every roadblock is a physical manifestation of an emotion—doubt, grief, panic, nostalgia, exhaustion, and hope—and every moment of focus literally bends light, color, and geometry into clarity.

## Core Pillars
1. **Deep Emotional Attachment to Jovan**: Jovan isn't a silent blank slate. He expresses vulnerability, dry humor, fear, warmth, and determination through animated posture, breathing, scarf physics, expressive floating thoughts, memory echoes, and intimate branching dialogue moments with figures from his life.
2. **Focus / Clarity Mechanic (Core Loop)**: Holding **Focus** (Shift / K / E / touch Focus button) slows the chaotic drift of the world, calms Jovan's heartbeat vignette, expands a warm luminous amber ink-ring around him, reveals hidden reality bridges/platforms, aligns fractured ink geometry, and silences intrusive shadows—while consuming a recharging Focus Breath meter.
3. **Wow-Factor Painterly Visuals**: Procedural watercolor wash backgrounds, offscreen paper-grain texture overlay, multi-layer parallax landscapes, glowing neon-dusk ink outlines, additive bloom pools, dynamic lighting tied to Focus and emotional state, flowing verlet-physics amber scarf on Jovan, rain/embers/petals/ink-motes, hit-stop, subtle screen shake, and dramatic ink-bloom transitions between biomes.
4. **Never Boring — Escalating Pacing & Variety**:
   - **Act I: The Quiet Static (Disorientation & Wonder)** — Luminous dusk rooftop ruins drifting in mist. Learn movement, wall/double jump, dash, and Focus to solidify fading memory bridges. Meet the **Paper Fox (Kiri)**, a playful spark of Jovan's younger imagination.
   - **Act II: The Rain of Overthinking (Anxiety & Determination)** — Shifting storm-indigo arches, rushing wind gusts, echoing thought-hazards ("What if?", "Too late"), timed collapsing platforms, and a pulse-pounding upward escape where staying focused calms the storm into golden rain.
   - **Act III: The Amber Archive (Nostalgia & Grief)** — Warm floating lantern library suspended in golden dusk. Interactive memory orbs trigger vivid vignette moments and **branching emotional dialogue choices** with **Maya** (his anchor / loved one), shaping Jovan's inner resilience and ending epilogue.
   - **Act IV: The Fracture (Fear & Courage — Set-Piece Boss/Trial)** — A living ink-storm sentinel (**The Unfinished**) sweeps across shifting bridges. No mindless combat: Jovan must weave, dash, trigger **Focus** to expose golden anchor seals, and shatter the distortion with resonant bursts of clarity while his scarf blazes bright.
   - **Act V: The Horizon Door (Acceptance & Return)** — A breathtaking sunrise-through-watercolor ascent where every memory collected glows beside Jovan as a floating lantern, culminating in a deeply moving interactive choice and tailored ending epilogue reflecting the player's choices and memories found.
5. **Expressive Procedural Web Audio**: Dynamic layered Web Audio synthesizer reacting to biome and Focus state—warm Rhodes-like electric piano chords, soft cello/pad swells, rain/wind filtered noise, crystal memory chimes, muffled low-pass heartbeat filter during Focus, footsteps, dash whoosh, jump sparkle, and triumph harmonic swells.

## Technical Architecture
Clean modular vanilla ES modules (no build step required, works directly via `index.html` over any local HTTP server or single-bundle fallback):
Wait — since many users open `index.html` directly via `file://` (where ES module imports can hit CORS restrictions in browsers), we should **use classic ordered `<script>` tags** or a self-contained single-namespace architecture (`window.JovanGame`) so it works **100% identically from `file://` AND from HTTP servers**! That is a huge win for reliability and user experience.

File layout:
- `index.html` — Viewport shell, canvas, HUD overlays, title screen, dialogue choice UI, pause/chapter select, mobile touch controls, ending screen.
- `css/style.css` — Painterly typography, glassmorphic dusk UI, animated vignette, responsive desktop/tablet/mobile layout.
- `js/audio.js` — Full procedural Web Audio engine (dynamic biome pads, piano arpeggiator, rain/wind, Focus low-pass heartbeat filter, SFX).
- `js/story.js` — Rich emotional script, inner monologue thoughts, biome dialogue sequences, branching choices (Maya, Kiri, The Unfinished), memory fragments, and tailored endings.
- `js/art.js` — Procedural offscreen textures (watercolor paper grain, bokeh stamps, ink washes), painterly parallax biome renderers, Jovan character renderer (breathing, squash-stretch, eyes, scarf physics, Focus aura), creatures/NPCs, and particle systems.
- `js/levels.js` — Hand-crafted, play-tested level geometry for all 5 Acts with checkpoints, focus-phase platforms, wind/hazard zones, lanterns, memory orbs, dialogue triggers, and The Unfinished trial.
- `js/engine.js` — Fixed-timestep physics (coyote time, jump buffering, variable jump height, air dash, wall slide/jump), Focus/Clarity time-dilation, camera lookahead + shake + hit-stop, collision & checkpoint manager, input manager (keyboard + touch + gamepad-ready).
- `js/main.js` — Bootstraps canvas DPI scaling, wires UI/menus/chapter transitions/save progress (`localStorage`), and runs the master game loop.
