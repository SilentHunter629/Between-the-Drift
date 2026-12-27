window.JovanGame = window.JovanGame || {};

window.JovanGame.Story = {
  acts: [
    {
      id: 1,
      roman: "I",
      name: "The Quiet Static",
      emotion: "Disorientation & Wonder",
      subtitle: "Hold still. Hold your breath. Watch the static remember what it was."
    },
    {
      id: 2,
      roman: "II",
      name: "The Rain of Overthinking",
      emotion: "Anxiety & Determination",
      subtitle: "Stop rehearsing the fall. Just take the next dry stone."
    },
    {
      id: 3,
      roman: "III",
      name: "The Amber Archive",
      emotion: "Nostalgia & Grief",
      subtitle: "I kept every apology I never sent."
    },
    {
      id: 4,
      roman: "IV",
      name: "The Fracture",
      emotion: "Fear & Courage",
      subtitle: "You sound like me on a Tuesday at 2 a.m."
    },
    {
      id: 5,
      roman: "V",
      name: "The Horizon Door",
      emotion: "Acceptance & Return",
      subtitle: "I don't have to be whole to walk back into the room."
    }
  ],

  speakerColors: {
    Jovan: "#f5b864",
    Kiri: "#ffe59e",
    Maya: "#f4978e",
    "The Unfinished": "#ff5c8a"
  },

  memories: {
    m1_kettle: {
      title: "Burnt Kettle",
      text: "Tuesday, 7:12 a.m. I forgot the water until the whistle turned hoarse. Maya laughed and poured two mugs of lukewarm tea anyway — said burnt mornings still counted as mornings."
    },
    m2_fox: {
      title: "Creased Origami Fox",
      text: "Folded from the back of a math quiz I failed in fourth grade. I told myself I'd keep making crooked little things until I stopped being embarrassed to be seen trying."
    },
    m3_ticket: {
      title: "Train Ticket to Nowhere",
      text: "Stamped, unused, tucked behind my license. I bought it on the worst night of October just to prove the world still had exits if I needed one."
    },
    m4_umbrella: {
      title: "The Broken Umbrella",
      text: "Three ribs bent backward in a bus-stop gale. We shared it anyway, laughing so hard neither of us noticed we were soaked through."
    },
    m5_lamp: {
      title: "Desk Lamp at 3 A.M.",
      text: "Buzzing low over half-finished sketches. Every time I wanted to quit, I left one corner warm so morning-me knew I hadn't walked away completely."
    },
    m6_voicemail: {
      title: "Voicemail — 0:11",
      text: "'Hey, it's me. Nothing urgent. Just saw a dog wearing rain boots and thought you'd smile.' I replayed eleven seconds of background traffic until my battery gave out."
    },
    m7_paint: {
      title: "Blue Paint Under the Thumb",
      text: "Two summers ago we painted the bedroom wall wrong three times. We never fixed the streak behind the door — still my favorite mistake in the house."
    },
    m8_note: {
      title: "Folded Receipt",
      text: "Grocery list on the front. On the back, in Maya's rushed cursive: 'Don't forget to eat something green and stop apologizing for resting.'"
    },
    m9_key: {
      title: "The Spare Brass Key",
      text: "Warm from someone else's pocket. Nobody asked me to earn it; they just set it beside the fruit bowl and said, 'Use it when your hands stop shaking.'"
    },
    m10_scarf: {
      title: "Loose Thread",
      text: "Kiri tugged the corner of my scarf once and refused to let go. 'See? Even frayed things know how to hold warmth.'"
    }
  },

  scenes: {
    act1_intro: [
      { speaker: "Jovan", text: "Great. My brain built a rooftop with no railing and called it processing." },
      { speaker: "Kiri", text: "Hold still. Hold your breath. Watch the static remember what it was." }
    ],
    act1_kiri_bridge: [
      { speaker: "Kiri", text: "Your scarf's still warm, Jovan. That means you're not actually gone." },
      { speaker: "Jovan", text: "Feels pretty gone from up here." },
      { speaker: "Kiri", text: "Then stop staring at the drop. Hold Focus and walk across the light." }
    ],
    act2_intro: [
      { speaker: "Jovan", text: "Why is it always raining thoughts I already tried to throw away?" },
      { speaker: "Kiri", text: "Rain only hurts when you try to catch every drop at once! Breathe through it!" }
    ],
    act2_mid: [
      { speaker: "Jovan", text: "Stop rehearsing the fall. Just take the next dry stone." }
    ],
    act3_intro: [
      { speaker: "Jovan", text: "I kept every apology I never sent. Turns out they weigh more than books." },
      { speaker: "Maya", text: "You always disappear right before the part where you're allowed to ask for help." }
    ],
    act3_maya_choice: [
      { speaker: "Maya", text: "I didn't need a hero, Jovan. I just needed you to leave the kettle on and tell me it was a hard week." },
      {
        speaker: "Maya",
        text: "Why do you keep shutting me out when it gets heavy?",
        choices: [
          {
            id: "maya_honest",
            label: "“I didn't want to hand you my mess.”",
            effect: { warmth: 1, courage: 0, clarity: 2 },
            reply: "A mess shared is just two people sitting on the kitchen floor sorting it out."
          },
          {
            id: "maya_brave",
            label: "“Because I was scared you'd leave too.”",
            effect: { warmth: 2, courage: 1, clarity: 0 },
            reply: "Then listen to me right now: I'm still here. Keep walking."
          },
          {
            id: "maya_steady",
            label: "“I thought I had to fix it solo first.”",
            effect: { warmth: 0, courage: 2, clarity: 1 },
            reply: "You don't earn love by finishing yourself before anyone sees the draft."
          }
        ]
      }
    ],
    act4_intro: [
      { speaker: "The Unfinished", text: "If we stop here, nobody gets to see what we couldn't finish." },
      { speaker: "Jovan", text: "You sound like me on a Tuesday at 2 a.m. Sit down." }
    ],
    act4_seal1: [
      { speaker: "The Unfinished", text: "You always confuse being loud with being sure." }
    ],
    act4_seal2: [
      { speaker: "Jovan", text: "No — I'm finally listening to what matters instead of what's loudest." }
    ],
    act4_phase3: [
      { speaker: "The Unfinished", text: "You can't outrun what was never meant to be perfect." }
    ],
    act4_after_choice: [
      { speaker: "The Unfinished", text: "I was only keeping you small so nothing else could break you." },
      {
        speaker: "The Unfinished",
        text: "What do you do with the part of you that's still afraid?",
        choices: [
          {
            id: "doubt_hold",
            label: "“Let it sit in the light with me.”",
            effect: { warmth: 2, courage: 0, clarity: 1 },
            reply: "Then maybe it won't have to shout so loud to be heard."
          },
          {
            id: "doubt_name",
            label: "“Name it honestly, then keep walking.”",
            effect: { warmth: 0, courage: 2, clarity: 1 },
            reply: "Honesty always makes the shadows shrink back to their real size."
          },
          {
            id: "doubt_release",
            label: "“Thank it for guarding me, then let go.”",
            effect: { warmth: 1, courage: 1, clarity: 2 },
            reply: "...All right. The static is finally quiet."
          }
        ]
      }
    ],
    act5_intro: [
      { speaker: "Jovan", text: "I don't have to be whole to walk back into the room." },
      { speaker: "Maya", text: "Whenever you're ready, the porch light doesn't keep score." }
    ],
    act5_door_choice: [
      { speaker: "Kiri", text: "Don't fold me away this time. Just leave me on the desk." },
      {
        speaker: "Kiri",
        text: "What do you want waiting on the other side?",
        choices: [
          {
            id: "door_people",
            label: "“A loud kitchen and people I missed.”",
            effect: { warmth: 3, courage: 0, clarity: 0 },
            reply: "Go warm your hands, Jovan. They've kept a mug out for you."
          },
          {
            id: "door_start",
            label: "“Blank paper and a brave first line.”",
            effect: { warmth: 0, courage: 3, clarity: 0 },
            reply: "Then let's see what you draw when you stop erasing."
          },
          {
            id: "door_quiet",
            label: "“Just myself, finally breathing easy.”",
            effect: { warmth: 0, courage: 0, clarity: 3 },
            reply: "Take a deep one. The door's open."
          }
        ]
      }
    ]
  },

  endings: {
    warmth: {
      title: "The Open Kitchen",
      body: "Joe-Vaughn wakes to the clink of a ceramic mug and morning light catching dust above the sink. His scarf lies draped across the chair, ordinary and warm. When Maya asks how he slept, he doesn't reach for the easy lie — he just pulls up a stool, sets a small crooked paper fox beside the sugar jar, and stays for the whole conversation."
    },
    courage: {
      title: "First Step Past the Frame",
      body: "Joe-Vaughn doesn't wait for the fog to clear completely before stepping off the curb. His notebook is half-empty, his hands still tremble a little, and the unfinished pages don't scare him the way they used to. Somewhere between the static and the streetlamp noise, he remembers: courage was never the absence of shaking — it was moving anyway, amber scarf trailing into the wind."
    },
    clarity: {
      title: "Quiet Morning, Unedited",
      body: "The alarm rings once, and for the first time in months, Joe-Vaughn lets the silence breathe before reaching for his phone. Every memory he carried out of the drift sits light and unhurried in his chest — nothing erased, nothing worshipped. He opens the window, tastes the cool dusk-turned-dawn air, and begins an ordinary day with clear eyes."
    }
  }
};
