# ECHO

A first-person horror game for the web browser. You are trapped in total darkness
in an abandoned salt mine. The only way to see is to make a sound: every clap sends
out an echolocation pulse that briefly outlines the world in glowing lines.
A blind creature, the Listener, hunts by sound. Every clap shows you the way,
and it also tells the creature where you are.

## How to run

You need Python 3 (for a tiny local web server) and an internet connection
(Three.js is loaded from a CDN).

```bash
cd Game-Project-Claude
python3 -m http.server
```

Then open **http://localhost:8000** in Chrome, Edge or Firefox. Headphones are recommended.

## Signing in

The game opens on a sign-in screen. Players can **sign in with Google** (their name and
picture then show on the title screen, and their first name is used in multiplayer) or
choose **Play as guest**. Sign-in uses Firebase Authentication (project `echo-2ecc2`, see
`src/auth.js`). If Firebase can't load (offline, a blocked network, an ad blocker), playing
as a guest still works.

For Google sign-in to work, check two settings in the [Firebase console](https://console.firebase.google.com/):
1. **Authentication → Sign-in method:** enable **Google**.
2. **Authentication → Settings → Authorized domains:** add every address the game runs on.
   `localhost` is there by default. For GitHub Pages add `atk2013.github.io` (and your own
   domain, if you set one up). Without this, sign-in shows a message telling you which
   address to add.

Options are in the `login` section of `src/config.js`:
- `allowGuest: false`: players must sign in.
- `enabled: false`: no sign-in screen at all.
- `analytics: false`: turn off Firebase / Google Analytics page statistics.

The Firebase settings in `src/auth.js` are designed to be public, so they're not passwords.
Firebase protects the project with its own rules and the authorized-domains list.

## Playing on a phone or tablet

ECHO detects phones and tablets and switches to **mobile mode** automatically:

| Touch | Action |
| --- | --- |
| Left thumb (joystick) | move: a small push creeps (silent), a normal push walks, pushing to the edge runs (loud) |
| Right thumb | drag to look around |
| CLAP / SNAP / JUMP | the same as F / Q / Space on a keyboard |
| PEBBLE (says PULL next to a lever, HIDE next to a cart, EXIT while hiding) | the same as E |
| DART (appears when you have one) | the same as R |
| GLOW | drop a glow stick (G) |
| MAP | open or close your map |
| II | pause |

- Hold the device sideways. The game goes fullscreen and locks to landscape where the browser allows it.
- The game pauses when you switch apps. Android phones buzz on claps and bites.
- Graphics are lighter on phones. You can tune this in the `mobile` section of `src/config.js`.
- On iPhone, turn off silent mode (the switch on the side), or you won't hear anything.
- Force mobile mode with `?mobile=1` at the end of the address, or turn it off with `?mobile=0`.
  The title screen also has a link to switch.

To play on a phone, the game must be reachable from the phone's browser. GitHub Pages is the
easiest way (see "Sharing the game" below). On your home network you can also run the
server on your computer and open `http://<your-computer's-IP>:8000` on the phone.

## Playing with friends (multiplayer)

Up to 4 players can explore the mine together. Everyone sees each other's claps in
their own colour, and the Listener hears all of you.

1. Everyone opens the game in their own browser (see "Sharing the game" below).
2. One player clicks **PLAY WITH FRIENDS → CREATE A ROOM** and gets a 5-letter room code.
3. Friends click **PLAY WITH FRIENDS**, type the code and click **JOIN**.
4. The host picks a difficulty and clicks **START GAME**.

How it works together:
- The tuning gems count for the whole team. With **3 or more players** there are
  **8 tuning gems** to find on each floor instead of 4 (the lobby shows how many).
- If the Listener catches you, you watch through a friend's eyes (SPACE switches friend).
  After a catch it stands still for a few seconds, which gives the others a chance to run.
- A floor ends when nobody is left in it. If anyone made it into the elevator, **the whole team
  goes down to the next floor**, and friends who were caught wake up there too. On the bottom
  floor, the team wins if anyone reached the elevator.
- Multiplayer never pauses: pressing Esc opens the menu, but the creature keeps hunting.

**Sharing the game.** Each player needs to open the game. Two easy ways:
- **GitHub Pages (easiest):** in this repository on GitHub, go to *Settings → Pages* and
  publish the `main` branch. Everyone can then just open the Pages address in their browser.
  No downloads and no Python needed.
- **Local copies:** every player downloads the game and runs `python3 -m http.server`.

The connection is browser-to-browser (WebRTC, using PeerJS). PeerJS's free public server only
introduces the players to each other. Some very strict networks (some school or office
networks) block direct connections; if joining fails there, try another network.

**Testing on one computer:** open `http://localhost:8000/?net=local` in two browser tabs.
Rooms then connect the tabs to each other, with no internet needed.

## Controls

| Key | Action |
| --- | --- |
| WASD | move |
| Mouse | look around (click to capture the mouse) |
| Shift | run: faster, but louder |
| C | creep: slow and silent |
| F / left click | **clap**: big pulse (~18 m), loud, 1.2 s cooldown |
| Q / right click | **snap**: small quiet pulse (~5 m) |
| Space | **jump** over crevices and fallen beams |
| E | pull a lever / hide in a mine cart / climb out, otherwise throw a pebble (a distraction) |
| R | fire a tranquilizer dart (if you've found one) |
| G | drop a glow stick (it marks where you've been) |
| M or Tab (hold) | look at your map of the tunnels you've explored |
| Esc | pause |
| Space or F (after being caught) | watch a different friend (multiplayer) |

The mine is **big** (a 39 × 39 maze, about 120 m across), so use your map and glow sticks.

**Goal:** find the 4 humming **tuning gems**: blue crystals floating above stone pedestals
(follow their blue ripples and their hum). They power the old elevator at the far end of the mine.

### Floors: the elevator only goes down
The mine has **4 floors**. The elevator on floors 1–3 takes you **deeper**, to a brand-new
mine. Each floor is harder than the last:

| Floor | Name | Spawn chances | Creature speed | Hearing |
| --- | --- | --- | --- | --- |
| 1 | The Upper Shafts | ×1 | ×1 | ×1 |
| 2 | The Flooded Drifts | ×1.5 | ×1.08 | ×1.15 |
| 3 | The Deep Seam | ×2 | ×1.16 | ×1.3 |
| 4 | The Bottom | ×2.6 | ×1.25 | ×1.45 |

(About 3 extra creatures join the Listener on floor 1, and about 8 on floor 4.) Creatures also
keep hunting longer before they give up. Only the elevator on **floor 4** goes up and out.
You keep your darts, pebbles and glow sticks on the way down, and your time counts over all four floors.
If you're caught on floor 2 or deeper, **RETRY FLOOR** starts that floor again with what you had
when you arrived (that run then doesn't count for records). All of this is in the `floors`
section of `src/config.js`.

### The elevator shop
On the way down to each new floor, the elevator stops at a rusted supply crate. **The tuning gems
you found become money**: spend them on supplies before you ride down.

| Item | Cost |
| --- | --- |
| Tranquilizer dart | 3 gems |
| Glow sticks ×2 | 1 gem |
| Pebbles ×3 | 1 gem |

You can't carry more than the usual limits (3 darts, 8 glow sticks, 8 pebbles). Gems you don't
spend are saved for the next shop (the HUD shows how many you have to spend). Playing alone, the
shop waits until you click **RIDE DOWN**. With friends, **everyone gets to spend all the team's
gems**, and the elevator drops after 25 seconds. Prices and items are in the `shop` section of
`src/config.js`.

### The Warden (HARD mode boss)
On **HARD**, the bottom floor has a mega boss: **THE WARDEN**. It's enormous, fills the tunnel,
hears everything, chews through gates, and its roar lights up the mine and shakes the ground.
A single dart only makes it **stagger for 5 seconds**. It takes **3 dart hits** to bring it
down for good (a health bar at the top of the screen shows how many are left). Its floor has
3 extra darts lying around, and you can carry 3. You don't have to defeat it to escape, but
good luck sneaking past. Change it in the `boss` section of `src/config.js` (for example
`floors: [3, 4]` or `difficulties: ['normal', 'hard']`).

All keys can be changed in the `keys` section of `src/config.js`.

### Creatures

The **Listener** is always in the mine. Each run, other creatures may join it. There are
**18 of them**, so no two runs feel the same (on average about three join the Listener):

| Creature | Chance per run | What it does |
| --- | --- | --- |
| **Crawler** | 35% | Knee-high and fast, scuttling on all fours. Hunts by sound but hears less far. |
| **Mimic** | 20% | Barely moves. It **fakes sounds to lure you** (a clap, footsteps, a tuning gem's hum), then lunges when you get close. |
| **Shade** | 8% · rare | Completely silent, and its eyes never glow. You only see it when a pulse washes over it. |
| **Howler** | 22% | Tall and thin. Every so often it howls, and the howl lights up the tunnels around it. |
| **Stalker** | 12% | Slow, but **always knows where the nearest player is**. Keep moving. |
| **Burrower** | 15% | Digs in straight lines **right through the rock**. Walls don't muffle your sounds for it. |
| **Flutter** | 30% | A tiny flyer. **Harmless**, but if it touches you it screams, and everything comes running. |
| **Still One** | 12% | Creeps toward you **only while it hears nothing**. Any sound you make freezes it for 3 s. |
| **Dangler** | 30% | **Hangs from the ceiling** in a tunnel and never moves. Its eyes glow faintly. Don't walk under it. |
| **Hound** | 18% | Runs on all fours, sharp ears, but gives up the chase after only 2 s of silence. |
| **Colossus** | 10% · rare | Huge and slow, with a long reach. **The ground shakes** when it walks near you. |
| **Lantern** | 20% | Its eyes are always lit, a warm light in the dark. Get close and it lunges. |
| **Rattler** | 20% | Fast, but rattles constantly, so you always hear it coming. |
| **Magpie** | 15% | **Steals a tuning gem you've found** and hides it somewhere else, then flees. Harmless otherwise. |
| **Shrieker** | 25% | Sits still. When it hears you, it screams, and **every creature hears where you are**. |
| **Double** | 10% · rare | Looks just like a player: a pale figure with no eyes. In multiplayer, is that your friend? |
| **Gnawer** | 18% | **Chews through closed gates** in a few seconds. Gates won't keep it out. |
| **Deep One** | 15% | Waits at the bottom of a crevice. Fall into **its** crevice and it's over. Jump carefully. |

When you enter the mine, an **IN THE MINE TONIGHT** list shows which creatures are down there
this run (rare ones are marked RARE, and creatures you've never met before are marked NEW).
Darts stun whichever creature they hit. The chances, speeds and hearing of each one are in the
`species` section of `src/config.js`. Set a `chance` to `1` to meet that creature every time,
or `0` to remove it. Their special behaviours are in `src/behaviors.js`.

### Field Journal, records and Today's Mine
- **Field Journal** (title screen): every creature you've met, with what it does and how often it
  appears. Ones you haven't met yet show as `???`.
- **Records:** your best time to escape all 4 floors, for each difficulty, plus how many times you've escaped and
  been caught, shown on the title screen. Beat your best and the win screen says NEW RECORD!
- **Today's Mine:** the same map for everyone, all day. Race your friends for the best time.

These are saved in your browser (localStorage).

### Things in the mine
- **Crevices:** gaps across a tunnel, marked by the stubs of a broken plank bridge. Jump over
  them. Miss, and you fall in with a loud crash that the creature hears, then climb back out.
- **Fallen beams:** knee-high beams across a tunnel. Jump over them (or onto them).
- **Iron gates and gate levers:** gates block some tunnels, and the creature can't get through
  a closed gate either. Each gate's lever (rusty orange, glowing faintly) is always somewhere
  you can reach. Pull it again to close the gate, maybe in the creature's face.
- **Tranquilizer darts:** you start with one, and two more lie somewhere in each mine,
  glowing faintly yellow-green (walk over one to pick it up). Press **R** to fire where
  you aim (up to 14 m). It's dark,
  so clap first to see the creature. A hit drops it to its knees for **15 seconds**: it can't
  hear, hunt or catch anyone. With 3 seconds left it starts twitching (that's your warning),
  and when it wakes it heads straight for where the dart came from. A miss is lost.
- **Mine carts:** press **E** next to one to climb in and hide. Nothing can catch you in
  there, and anything hunting you loses track. But you can't move, clap or throw while hiding,
  so pick your moment and press **E** again to climb out.
- **Glow sticks:** you start with 4 and can find bundles of 2 more (up to 8). Press **G** to
  drop one: it pulses softly green forever, so you can mark where you've been in the maze.
  Creatures don't care about them.
- **Your map:** hold **M** (or Tab) to see the tunnels you've walked through or lit up with a
  clap, plus gems, levers, gates, carts, glow sticks and the elevator once you've seen them.
- **Bell levers:** ring an old mine bell far away. It's very loud, so the creature goes to look.
  Use it to lure the creature away. It needs 25 seconds before it works again.

The Listener's legs are long enough to step over crevices and beams. How many of each thing
appears, how wide crevices are, and how high you jump are all in `src/config.js`
(`features` and `player`).

## Files

| File | What it does |
| --- | --- |
| `index.html` | page layout, menus, HUD and styles |
| `src/config.js` | **every tuning number**, with a comment on each |
| `src/main.js` | sets up Three.js and runs the game loop |
| `src/pulse.js` | the echo pulse shader (the glowing rings) |
| `src/level.js` | random maze generation, collisions, path-finding |
| `src/player.js` | first-person movement and footsteps |
| `src/input.js` | keyboard, mouse and pointer lock |
| `src/creature.js` | creatures: bodies, hearing and the shared AI |
| `src/behaviors.js` | each species' special tricks: brains, poses, sounds and touches |
| `src/map.js` | the map of the tunnels you've explored (hold M) |
| `src/progress.js` | Field Journal, best times and Today's Mine (saved in the browser) |
| `src/items.js` | tuning gems, tin cans, pebbles, darts, glow sticks, mine carts, elevator |
| `src/jumpscare.js` | the jumpscare: a silent stare, a lunge, then the face shaking violently across the screen |
| `src/net.js` | multiplayer rooms and connections (PeerJS, or browser tabs with `?net=local`) |
| `src/lobby.js` | the "Play with friends" menu and the waiting room |
| `src/multiplayer.js` | keeps everyone's game in sync during a match |
| `src/touch.js` | mobile mode: phone detection and touch controls |
| `src/auth.js` | Google sign-in through Firebase |
| `src/features.js` | places crevices, fallen beams, gates, levers and bells in each map |
| `src/mechanisms.js` | levers, gates and bells: pulling, opening, ringing |
| `src/audio.js` | all sounds, synthesised with the Web Audio API |
| `src/ui.js` | HUD, captions and screens |

## Tweaking

Open `src/config.js`, change a number, save, and reload the page.
Some good ones to start with:

- `creature.huntSpeed`: how fast it chases you
- `creature.huntDistance`: how close a sound must be before it starts hunting
- `actions.clapRadius` / `actions.clapLoudness`: how far you see vs. how far it hears
- `pulse.fadeTime`: how long the world stays visible after a pulse
- `creature.loseTrackTime`: how long you must stay silent to shake it off
- `creature.eyeGlow` / `creature.eyeGlowHunting`: how visible its white eyes are in total darkness (0 = only when a pulse lights them)

The jumpscare is intense: `jumpscare.shake` (camera shake and zoom punch, 0 = off for
motion-sensitive players) and `jumpscare.volume` tone it down.

If the game runs slowly, set `graphics.bloom` to `false` or lower `graphics.maxPixelRatio`.

Tip: open the browser console (F12) and type `ECHO` to inspect the live game state.
