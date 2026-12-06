// =====================================================================
//  ECHO — config.js
//  EVERY tuning number in the game lives here. Change a value, save,
//  and reload the browser tab to try it out.
//  Distances are in metres, times in seconds, speeds in metres/second.
// =====================================================================

export const CONFIG = {
  // ---------------------------------------------------------------
  // Graphics
  // ---------------------------------------------------------------
  graphics: {
    fov: 75,               // camera field of view in degrees
    maxPixelRatio: 1.25,   // caps resolution on high-DPI screens (lower = faster)
    bloom: true,           // soft glow around bright lines (turn off if slow)
    bloomStrength: 0.9,    // how strong the glow is
    bloomRadius: 0.35,     // how far the glow spreads
    bloomThreshold: 0.25,  // brightness needed before something glows
    grain: 0.05,           // film-grain amount on screen (0 = none)
    dustPerCell: 16,       // number of flickering "salt" dots per open grid cell
  },

  // ---------------------------------------------------------------
  // Echo pulses (the rings of light)
  // ---------------------------------------------------------------
  pulse: {
    maxPulses: 24,         // how many pulses can exist at once (shader array size)
    speed: 15,             // how fast a ring spreads (m/s)
    fadeTime: 2.0,         // how long a surface keeps glowing after the ring passes
    frontWidth: 0.09,      // thickness of the bright wavefront (in seconds of travel)
    falloff: 1.2,          // how quickly pulses weaken with distance (bigger = faster)
    surfaceFill: 0.035,     // how much flat surfaces glow (lines always glow more)
    playerColor: [0.50, 0.88, 1.00],   // pale cyan-white (R, G, B from 0 to 1)
    creatureColor: [1.00, 0.10, 0.06], // red
    gemColor: [0.25, 0.52, 1.00],      // sapphire blue (the tuning gems)
    bellColor: [1.00, 0.72, 0.30],     // warm gold (mine bells)
    bossColor: [1.00, 0.30, 0.85],     // sickly magenta (the Warden's roar)
    elevatorColor: [0.55, 1.00, 0.55], // pale green
    objectColor: [0.85, 0.85, 0.80],   // white-ish (pebbles, cans)
  },

  // ---------------------------------------------------------------
  // Player movement
  // ---------------------------------------------------------------
  player: {
    walkSpeed: 2.6,        // normal walking speed
    runSpeed: 4.6,         // speed while holding Shift
    creepSpeed: 1.1,       // speed while holding C
    acceleration: 12,      // how quickly you reach full speed (higher = snappier)
    eyeHeight: 1.6,        // camera height above the floor
    radius: 0.35,          // collision size of the player
    mouseSensitivity: 0.0022, // mouse look speed
    strideWalk: 1.5,       // metres between footsteps when walking
    strideRun: 2.0,        // metres between footsteps when running
    strideCreep: 1.0,      // metres between (silent) footsteps when creeping
    headBob: 0.035,        // how much the camera bobs while walking
    jumpSpeed: 4.6,        // how hard you jump (higher = higher and longer jumps)
    gravity: 12,           // how fast you fall back down
    startPebbles: 3,       // pebbles you start with
    maxPebbles: 8,         // most pebbles you can carry
  },

  // ---------------------------------------------------------------
  // Sounds the player makes. "loudness" = how many metres away the
  // creature can hear it (in open air, before walls muffle it).
  // ---------------------------------------------------------------
  actions: {
    clapRadius: 18,        // size of the clap pulse
    clapLoudness: 30,      // how far the creature hears a clap
    clapCooldown: 1.2,     // seconds between claps (difficulty can change this)
    snapRadius: 5,         // size of the finger-snap pulse
    snapLoudness: 8,       // how far the creature hears a snap
    snapCooldown: 0.35,    // seconds between snaps
    stepRadiusWalk: 1.5,   // footstep pulse size when walking
    stepRadiusRun: 3.0,    // footstep pulse size when running
    stepLoudnessWalk: 7,   // how far the creature hears walking
    stepLoudnessRun: 15,   // how far the creature hears running
    throwSpeed: 10,        // how hard a pebble is thrown
    throwCooldown: 0.6,    // seconds between throws
    pebbleRadius: 4,       // pulse size when a pebble lands
    pebbleLoudness: 18,    // how far the creature hears a pebble land
    canRadius: 7,          // pulse size when you kick a tin can
    canLoudness: 22,       // how far the creature hears a tin can
    landRadius: 2.4,       // pulse size when you land from a jump
    landLoudness: 9,       // how far the creature hears you land
    fallLoudness: 26,      // how far the creature hears you crash into a crevice
    leverLoudness: 8,      // how far the creature hears a lever clunk
    gateLoudness: 24,      // how far the creature hears a gate grinding
    bellLoudness: 45,      // how far the creature hears a bell (a big distraction)
  },

  // ---------------------------------------------------------------
  // Keyboard keys for each action (names from KeyboardEvent.code).
  // Example: to clap with Space again, use clap: ['Space'] and jump: ['KeyJ'].
  // ---------------------------------------------------------------
  keys: {
    jump: ['Space'],       // jump
    clap: ['KeyF'],        // clap (left mouse button also claps)
    snap: ['KeyQ'],        // snap (right mouse button also snaps)
    throw: ['KeyE'],       // throw a pebble, or pull a lever when you stand next to one
    dart: ['KeyR'],        // fire a tranquilizer dart
    glow: ['KeyG'],        // drop a glow stick
    map: ['KeyM', 'Tab'],  // hold to look at your map of the tunnels you've explored
    pause: ['Escape'],     // pause
  },

  // ---------------------------------------------------------------
  // Tranquilizer darts: pick them up, hit the creature, it's out cold
  // ---------------------------------------------------------------
  darts: {
    pickups: 4,            // darts lying around each mine
    startWith: 1,          // darts you start the game with
    max: 3,                // most darts you can carry
    stunTime: 15,          // seconds the creature stays down after a hit
    range: 14,             // how far a dart flies (metres)
    aimForgiveness: 0.55,  // how close to the creature's body a dart must pass to count (metres)
    fireLoudness: 6,       // how far the creature hears you fire (it's quiet)
    cooldown: 0.8,         // seconds between shots
  },

  // ---------------------------------------------------------------
  // Glow sticks: drop them (G) to mark your way. Creatures can't hear them.
  // ---------------------------------------------------------------
  glowSticks: {
    startWith: 4,          // glow sticks you start with
    max: 8,                // most you can carry
    perPickup: 2,          // sticks in each bundle you find
    pulseEvery: 2.2,       // seconds between each stick's soft glow
    pulseRadius: 2.4,      // how far each glow reaches (metres)
    color: [0.45, 1.0, 0.6], // green
  },

  // ---------------------------------------------------------------
  // Hiding in mine carts (press E next to one)
  // ---------------------------------------------------------------
  hiding: {
    reach: 1.3,            // how close you must be to climb in
    loseTrack: true,       // creatures hunting you lose track when you hide
  },

  // ---------------------------------------------------------------
  // Map (hold M): only shows what you've explored or lit with your pulses
  // ---------------------------------------------------------------
  map: {
    exploreRadius: 1,      // cells around you that count as explored as you walk
    clapReveal: 6,         // a clap reveals open cells this many cells away (in sight)
  },

  // ---------------------------------------------------------------
  // Map features: things to jump over and levers to pull
  // ---------------------------------------------------------------
  features: {
    pits: 7,               // crevices across tunnels that you must jump over
    pitWidth: [1.3, 1.8],  // min/max width in metres (a walking jump clears about 2 m)
    pitDepth: 3,           // how deep they are
    fallTime: 1.4,         // seconds before you climb back out after falling in
    hurdles: 7,            // fallen beams you must jump over (or climb onto)
    hurdleHeight: 0.55,    // beam height (a jump goes about 0.9 m high)
    gates: 4,              // iron gates opened by levers (the creature can't pass a closed gate)
    decoyLevers: 3,        // levers that ring a far-away bell: a loud distraction
    decoyCooldown: 25,     // seconds before a bell lever can be pulled again
    leverReach: 1.5,       // how close you must be to pull a lever
    gateSpeed: 1.2,        // how fast gates rise and fall (metres per second)
  },

  // ---------------------------------------------------------------
  // The creature ("the Listener")
  // ---------------------------------------------------------------
  creature: {
    wanderSpeed: 1.3,      // slow roaming speed
    investigateSpeed: 2.4, // speed when walking to a sound it heard
    huntSpeed: 3.7,        // chase speed (between walking and running)
    huntDistance: 12,      // player sounds heard closer than this start a HUNT
    loseTrackTime: 4.5,    // seconds of silence before it gives up the hunt
    investigateLinger: 4,  // seconds it waits and listens at a sound's location
    wallMuffle: 7,         // each block of rock between it and a sound adds this many metres
    clickRadius: 10,       // size of its red echolocation pulse
    clickWander: [4, 7],   // min/max seconds between clicks while wandering
    clickInvestigate: [2.5, 4], // ...while investigating
    clickHunt: [1.1, 1.8], // ...while hunting
    catchRadius: 0.9,      // how close it must get to catch you
    spawnMinDistance: 32,  // it starts at least this far (path distance) from you
    height: 2.7,           // how tall it is
    stepLength: 0.9,       // metres between its dragging footsteps
    // --- its eyes: the body is pitch black, only the white eyes show ---
    eyeSize: 110,          // size of the eye glow (bigger = larger eyes on screen)
    eyeShine: 5,           // how brightly the eyes catch the light of a pulse
    eyeGlowDistance: 14,   // within this distance the eyes glow faintly even in darkness
    eyeGlow: 0.3,          // how bright that faint glow is (0 = only visible when lit)
    eyeGlowHunting: 0.7,   // ...and how bright while it is hunting you
    blinkEvery: [4, 9],    // min/max seconds between blinks (it never blinks while hunting)
    stareDistance: 16,     // closer than this, its head turns to stare at you
    breathDistance: 8,     // closer than this, you can hear it breathing
  },

  // ---------------------------------------------------------------
  // Other creatures. The Listener is always there; each of these may
  // also appear in a run. chance = how likely (0 = never, 1 = every run).
  // speed / hearing are multipliers on the Listener's values above.
  // size = body size (1 = as big as the Listener). Optional traits:
  //   brain    – a special way of thinking (see behaviors.js)
  //   pose     – how it holds its body: crawl, hang, fly, reach, hulk, tall
  //   ambient  – a sound it keeps making: { kind, every: [min, max] seconds }
  //   touch    – what happens when it reaches you if it isn't deadly
  //   silent   – no clicks, footsteps or breathing
  //   place    – where it starts: 'any', 'corridor' or 'pit'
  // ---------------------------------------------------------------
  species: {
    crawler: {
      chance: 0.35, name: 'a Crawler', blurb: 'fast and low to the ground',
      size: 0.6, headY: 0.75, speed: 1.15, hearing: 0.6, pose: 'crawl',
      clickRadius: 6, clickEvery: 0.55, stepLength: 0.45, eyeSize: 0.6,
    },
    mimic: {
      chance: 0.2, name: 'the Mimic', blurb: 'fakes sounds to lure you in',
      size: 0.75, speed: 0.45, hearing: 0.8, brain: 'mimic', pose: 'cocked',
      mimicEvery: [7, 13],                       // seconds between fake sounds
      lunge: { range: 3, speed: 5.2, time: 1.6 }, // lunges at anyone this close
    },
    shade: {
      chance: 0.08, name: 'the Shade', blurb: 'makes no sound at all',
      size: 0.9, width: 0.75, speed: 0.75, hearing: 0.8, silent: true,
    },
    howler: {
      chance: 0.22, name: 'the Howler', blurb: 'its howl lights up the whole mine',
      size: 1.0, width: 0.8, speed: 0.75, hearing: 0.9, pose: 'tall', clickEvery: 1.6,
      ambient: { kind: 'howl', every: [11, 18] }, // a huge red pulse + an awful howl
    },
    stalker: {
      chance: 0.12, name: 'the Stalker', blurb: 'always knows where you are',
      size: 0.95, width: 0.65, speed: 1, hearing: 0.5, silent: true, brain: 'stalker',
      followSpeed: 1.05,                         // slow... but it never stops coming
    },
    burrower: {
      chance: 0.15, name: 'the Burrower', blurb: 'digs straight through the rock',
      size: 0.7, headY: 0.8, speed: 0.9, hearing: 1.1, pose: 'crawl', brain: 'burrow',
      wallMuffle: 0, silent: true,               // walls don't muffle sound for it
      ambient: { kind: 'dig', every: [2.5, 4] },
    },
    flutter: {
      chance: 0.3, name: 'a Flutter', blurb: 'harmless — but it screams for the others',
      size: 0.28, speed: 2.2, hearing: 0.7, pose: 'fly', brain: 'flutter', silent: true,
      touch: 'alarm', catchRadius: 1.4,          // finds you -> screeches -> everything comes
      ambient: { kind: 'flutter', every: [3, 6] },
    },
    still: {
      chance: 0.12, name: 'the Still One', blurb: 'moves only when it hears nothing',
      size: 0.95, speed: 1, hearing: 1.2, pose: 'reach', brain: 'still', silent: true,
      creepSpeed: 2.3,                           // how fast it comes while you're quiet
      freezeTime: 3,                             // any sound you make freezes it this long
    },
    dangler: {
      chance: 0.3, name: 'the Dangler', blurb: 'hangs from the ceiling — look up',
      size: 0.6, headY: 1.55, speed: 0, hearing: 0.5, pose: 'hang', brain: 'stationary',
      silent: true, catchRadius: 1.0, place: 'corridor', minDistance: 15, eyeGlow: 0.15,
      ambient: { kind: 'drip', every: [4, 8] },  // fake water drips
    },
    hound: {
      chance: 0.18, name: 'a Hound', blurb: 'sharp ears, short memory',
      size: 0.7, headY: 0.85, speed: 1.3, hearing: 1.4, pose: 'crawl', loseTrackTime: 2,
      clickEvery: 3, stepLength: 0.55, ambient: { kind: 'sniff', every: [2.5, 4.5] },
    },
    colossus: {
      chance: 0.1, name: 'the Colossus', blurb: 'huge, slow, and the ground shakes',
      size: 1.15, width: 1.45, speed: 0.65, hearing: 0.9, pose: 'hulk', catchRadius: 1.4,
      stepLength: 1.3, quake: true,              // its steps shake your camera
    },
    lantern: {
      chance: 0.2, name: 'the Lantern', blurb: 'a golden light in the dark — don\'t follow it',
      size: 0.55, speed: 0.5, hearing: 0.6, brain: 'lantern', silent: true, eyesAlwaysOn: true,
      lunge: { range: 3.5, speed: 5, time: 1.4 },
    },
    rattler: {
      chance: 0.2, name: 'a Rattler', blurb: 'you\'ll always hear it coming — fast',
      size: 0.8, speed: 1.25, hearing: 1.0, clickEvery: 2,
      ambient: { kind: 'rattle', every: [1.2, 2] },
    },
    magpie: {
      chance: 0.15, name: 'the Magpie', blurb: 'steals tuning gems and hides them',
      size: 0.7, speed: 1.1, hearing: 1.0, pose: 'cocked', touch: 'steal', clickEvery: 1.4,
      ambient: { kind: 'cackle', every: [8, 14] },
    },
    shrieker: {
      chance: 0.25, name: 'a Shrieker', blurb: 'screams when it hears you, calling the rest',
      size: 0.95, speed: 0, hearing: 1.3, pose: 'reach', brain: 'shrieker', silent: true, minDistance: 18,
      alarmCooldown: 8,                          // seconds between screams
    },
    double: {
      chance: 0.1, name: 'the Double', blurb: 'looks just like one of you',
      size: 1, speed: 0.95, hearing: 1.0, look: 'double', noEyes: true, clickEvery: 99,
    },
    gnawer: {
      chance: 0.18, name: 'a Gnawer', blurb: 'chews through closed gates',
      size: 0.4, headY: 0.5, speed: 1.2, hearing: 1.1, pose: 'crawl', breaksGates: true,
      clickEvery: 0.8, clickRadius: 5, stepLength: 0.35, eyeSize: 0.5,
    },
    deepone: {
      chance: 0.15, name: 'the Deep One', blurb: 'waits at the bottom of the crevices',
      size: 0.9, speed: 0, hearing: 0.4, pose: 'reach', brain: 'stationary', silent: true,
      place: 'pit', eyeGlow: 0.35,                // falling into ITS crevice is deadly
      ambient: { kind: 'gurgle', every: [6, 11] },
    },
    // THE MEGA BOSS: never appears by chance (chance 0). It only comes on
    // the floors listed in CONFIG.boss (on HARD). 3 darts bring it down for good.
    warden: {
      chance: 0, name: 'THE WARDEN', blurb: 'the mine\'s keeper — it takes 3 darts to bring it down',
      size: 1.18, width: 1.9, speed: 0.95, hearing: 1.6, pose: 'hulk', catchRadius: 1.9,
      eyeSize: 1.7, stepLength: 1.5, quake: true, breaksGates: true, loseTrackTime: 9,
      ambient: { kind: 'roar', every: [9, 15] },
      boss: true,
    },
  },

  // ---------------------------------------------------------------
  // Difficulty presets. Multipliers are applied on top of the values above.
  // ---------------------------------------------------------------
  difficulty: {
    easy:   { creatureSpeed: 0.8, hearing: 0.75, clapCooldown: 0.9 },
    normal: { creatureSpeed: 1.0, hearing: 1.0,  clapCooldown: 1.2 },
    hard:   { creatureSpeed: 1.2, hearing: 1.35, clapCooldown: 1.6 },
  },
  defaultDifficulty: 'normal', // which preset is selected on the title screen

  // ---------------------------------------------------------------
  // Floors: the elevator only goes DOWN. Each floor is a new, deeper mine,
  // harder than the last. The elevator on the bottom floor takes you out.
  // Each list has one number per floor (floor 1 first).
  // ---------------------------------------------------------------
  floors: {
    count: 4,                           // the first floor + 3 deeper ones
    spawnBoost: [1, 1.5, 2.0, 2.6],     // each creature's spawn chance is multiplied by this (up to 100%)
    speedBoost: [1, 1.08, 1.16, 1.25],  // creatures move this much faster ("hostility")
    hearingBoost: [1, 1.15, 1.3, 1.45], // ...and hear this much further
    loseTrackBoost: [1, 1.2, 1.4, 1.6], // ...and keep hunting this much longer before giving up
    names: ['THE UPPER SHAFTS', 'THE FLOODED DRIFTS', 'THE DEEP SEAM', 'THE BOTTOM'],
    descendTime: 4,                     // seconds of the elevator ride between floors
    keepItems: true,                    // carry your darts, pebbles and glow sticks down with you
  },

  // ---------------------------------------------------------------
  // The shop in the elevator: on the way down to each new floor, spend
  // the tuning gems you've found. (Each gem counts once: the elevator only
  // needs to hear them hum, so you keep them as money afterwards.)
  // In multiplayer every player gets to spend all the team's gems.
  // ---------------------------------------------------------------
  shop: {
    enabled: true,         // false = no shop, just the ride down
    shopTime: 25,          // multiplayer: seconds to shop before the elevator drops (alone it waits for you)
    // what's for sale: cost in gems, how many you get, and which supply it fills
    items: [
      { id: 'dart',   name: 'TRANQUILIZER DART', blurb: 'stuns a creature for 15 seconds', cost: 3, amount: 1 },
      { id: 'glow',   name: 'GLOW STICKS ×2',    blurb: 'mark your way in the maze',       cost: 1, amount: 2 },
      { id: 'pebble', name: 'PEBBLES ×3',        blurb: 'throw them to make a distraction', cost: 1, amount: 3 },
    ],
  },

  // ---------------------------------------------------------------
  // The mega boss (the Warden, see species.warden)
  // ---------------------------------------------------------------
  boss: {
    difficulties: ['hard'],  // which difficulty levels it appears on
    floors: [4],             // which floors it appears on (4 = the bottom)
    darts: 3,                // dart hits needed to bring it down for good
    staggerTime: 5,          // seconds it staggers after each hit (before the last one)
    extraDarts: 3,           // extra darts lying around on its floor
    minDistance: 30,         // it starts at least this far (metres) from the elevator you arrive in
  },

  // ---------------------------------------------------------------
  // Level generation
  // ---------------------------------------------------------------
  level: {
    gridSize: 39,          // maze size in cells (must be an odd number) — 39 = a really big mine
    cellSize: 3,           // width of one grid cell / tunnel in metres
    wallHeight: 3.2,       // tunnel height
    loopChance: 0.14,      // chance to knock out extra walls (more loops = easier escapes)
    chambers: 12,          // number of small open chambers
    wallJitter: 0.16,      // how rough/uneven the walls look (visual only)
    supportChance: 0.3,    // chance of a wooden support frame in a straight tunnel
    crateChance: 0.18,     // chance of crates in a corner
    tinCans: 26,           // tin cans scattered on the floor
    pebblePiles: 14,       // piles of pebbles you can pick up
    hideCarts: 9,          // old mine carts you can hide in (press E next to one)
    glowPickups: 5,        // bundles of glow sticks lying around
  },

  // ---------------------------------------------------------------
  // Goal objects
  // ---------------------------------------------------------------
  goal: {
    // (the tuning gems are called "forks" in the code — their old name)
    forkCount: 4,          // tuning gems to collect
    groupForkCount: 8,     // ...in a multiplayer room with a bigger group:
    groupSize: 3,          // this many players or more -> groupForkCount gems
    forkPulseRadius: 4,    // size of each gem's faint ripple
    forkPulseInterval: 3.5,// seconds between gem ripples
    forkPickupDistance: 1.2, // how close you must be to grab a gem
    forkRingRadius: 12,    // pulse size when a gem is picked up
    forkRingLoudness: 35,  // how far the creature hears a gem being picked up
    elevatorPulseRadius: 22, // pulse size when the elevator powers up
    elevatorBeaconInterval: 3, // seconds between elevator beacon pulses
    elevatorHumLoudness: 22, // the running elevator keeps making this much noise
    elevatorReachDistance: 1.4, // how close you must get to escape
  },

  // ---------------------------------------------------------------
  // Audio
  // ---------------------------------------------------------------
  audio: {
    masterVolume: 0.8,     // overall volume (0 to 1)
    reverbSeconds: 3.2,    // length of the cave echo
    reverbWet: 0.45,       // how much echo is mixed in
    droneVolume: 0.10,     // low background rumble
    dripMin: 2,            // min seconds between water drips
    dripMax: 6,            // max seconds between water drips
    heartbeatDistance: 22, // heartbeat starts when the creature is this close
    heartbeatSlowBPM: 60,  // heartbeat speed when it is far
    heartbeatFastBPM: 150, // heartbeat speed when it is right next to you
  },

  // ---------------------------------------------------------------
  // Jumpscare (what happens when it catches you)
  // ---------------------------------------------------------------
  jumpscare: {
    shake: 1.0,            // camera shake + zoom punch strength (0 = none, for motion-sensitive players)
    faceShake: 1.0,        // how violently the face thrashes around the screen (0.3 = much calmer)
    volume: 1.3,           // loudness of the jumpscare sounds (1 = normal, up to about 1.5)
    // how long each part lasts (seconds) — together about 1 second
    stareTime: 0.15,       // the still, silent stare
    lungeTime: 0.15,       // the face rushing at you
    shakeTime: 0.55,       // the face shaking violently
    blackTime: 0.15,       // black screen before Game Over
  },

  // ---------------------------------------------------------------
  // Sign-in screen (Google sign-in through Firebase, see auth.js)
  // ---------------------------------------------------------------
  login: {
    enabled: true,         // show the sign-in screen when the game opens
    allowGuest: true,      // offer "play as guest" (false = players must sign in)
    analytics: true,       // Firebase / Google Analytics page statistics
    firebaseVersion: '13.3.0', // Firebase JavaScript SDK version (loaded from Google's CDN)
  },

  // ---------------------------------------------------------------
  // Multiplayer (rooms with friends)
  // ---------------------------------------------------------------
  multiplayer: {
    maxPlayers: 4,         // players per room, including the host
    sendRate: 15,          // position updates sent per second (higher = smoother, more data)
    smoothing: 12,         // how quickly friends' positions catch up (higher = snappier)
    joinTimeout: 10,       // seconds to wait when joining before giving up
    codeLength: 5,         // letters in a room code
    feedTime: 4,           // after catching someone, the creature stands still this long
    // Each player's pulse + body colour (host first). R, G, B from 0 to 1.
    colors: [[0.50, 0.88, 1.00], [0.75, 0.62, 1.00], [1.00, 0.56, 0.80], [0.95, 0.95, 0.90]],
    colorNames: ['cyan', 'violet', 'pink', 'white'],
    // Options for the PeerJS connection broker. Leave empty to use the free
    // public PeerJS server, or e.g. { host: 'my.server.com', port: 443, path: '/' }.
    peerOptions: {},
  },

  // ---------------------------------------------------------------
  // Mobile mode (phones and tablets). Turned on automatically on touch
  // devices. Force it with ?mobile=1 in the address, or turn it off with ?mobile=0.
  // ---------------------------------------------------------------
  mobile: {
    maxPixelRatio: 1.5,    // phones have very sharp screens: cap the resolution to stay smooth
    bloom: true,           // glow effect (set false if your phone gets hot or slow)
    dustPerCell: 8,        // fewer flickering dots than on desktop
    lookSensitivity: 3.2,  // how fast dragging your right thumb turns your head
    stickRadius: 60,       // size of the movement joystick in pixels
    creepZone: 0.45,       // push the stick less than this much = creep (silent)
    runZone: 0.92,         // push it further than this = run (loud)
    vibrate: true,         // short vibrations on claps and when it bites (Android)
    lightAudio: true,      // simpler 3D sound on phones/tablets (stops crackling and clicking noises)
    maxSounds: 20,         // most sounds playing at once on phones/tablets (extra ones are skipped)
  },

  // ---------------------------------------------------------------
  // Captions / HUD
  // ---------------------------------------------------------------
  ui: {
    captions: true,        // show captions for important sounds by default
    captionTime: 3.5,      // seconds a caption stays on screen
    closeDistance: 8,      // sounds closer than this are "close"
    nearDistance: 18,      // closer than this are "nearby", beyond = "distant"
    noiseDecay: 1.4,       // how fast the noise meter falls back down
    creatureIntroTime: 5,  // seconds the "IN THE MINE TONIGHT" list stays up at the start
    rareChance: 0.15,      // creatures rarer than this are marked RARE in that list
  },
};
