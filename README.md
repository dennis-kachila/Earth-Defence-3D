# About the Game

**Earth Defense 3D** is an intense 3D space combat arcade game where you pilot a fighter spacecraft to defend Earth from waves of alien invaders. Command the skies around our home planet as hostile alien forces attempt to breach Earth's defenses and destroy humanity's last stronghold.

## What You'll Experience

- **Epic Space Combat**: Pilot your fighter ship with realistic inertia-based flight physics through 3D space around Earth
- **Strategic Defense**: Work alongside AI-controlled defense drones that orbit Earth and provide crucial support fire
- **Advanced Arsenal**: Engage enemies with rapid-fire lasers, lock-on homing missiles, and a devastating piercing railgun
- **Immersive 3D Environment**: Fight in a fully 3D battlefield with Earth as your backdrop, complete with realistic textures and atmospheric effects
- **Dynamic Targeting**: Use an advanced HUD with lock-on targeting system to track and eliminate multiple threats
- **Escalating Threat**: Face increasingly challenging waves of alien attackers with varied behaviors and attack patterns

Your mission: **Defend Earth at all costs.** Every alien ship that reaches Earth's surface damages humanity's chances of survival. Use your piloting skills, tactical awareness, and advanced weaponry to repel the invasion and save the world.

---

# Earth Defense 3D (Modularized)

A browser-based 3D Earth defense arcade game built with Three.js (r128) and modern ES modules. Features inertia-based flight, autonomous defense drones, homing missiles, a piercing railgun, and a lock-on targeting HUD.

## Structure
```
index.html              # Minimal shell + UI / HUD containers
2k_earth_daymap.jpg     # Earth texture
js/
  constants.js          # Tunable gameplay & physics / weapon constants
  state.js              # Central mutable runtime state object
  entities.js           # Creation of fighter, drones, alien ships
  models.js             # Re‑usable procedural 3D models (missile, etc.)
  projectiles.js        # Lasers, missiles, railgun, collision handlers
  movement.js           # Fighter physics, roll, assist, camera follow
  effects.js            # Thrust, missile exhaust, explosions & VFX
  ui.js                 # HUD (health bars, targeting reticle, score)
  loop.js               # Initialization + per-frame update routing
  main.js               # Bootstrap entrypoint
```

## Local Run
Open `index.html` directly, or run a simple server:
```
python -m http.server 8000
```
Visit http://localhost:8000

## Key Systems
### Flight & Physics
- Inertia + drag + flight assist alignment + brake (Shift)
- Soft distance boundary around Earth (prevents drifting too far)

### Autonomous Drones
- Orbit Earth, hover bob animation, emissive ring / dish / glow
- Select nearest alien within range and fire timed shots

### Enemies (Aliens)
- Procedural multi-part geometry (core, ring, hull segments, thrusters)
- Wobble & rotation animations + randomized thruster flicker

### Weapons
- Player Lasers: Rapid forward projectiles (left click)
- Homing Missiles: Require target lock (right click) – racks visible under wings, ammo regenerates
- Railgun: Piercing hyper-velocity slug (spacebar) can pass through multiple enemies
- Drone Lasers: Support fire from orbiting drones
- Alien Lasers: Periodic shots toward random high-value targets

### Targeting HUD
- Central crosshair (screen center) with dynamic target acquisition
- Lock box turns green → red when lock achieved (time + cone constraint)
- Missile fires only when locked & ammo available

### Explosions & FX
- Thrust + missile exhaust particles (additive, fading)
- Compact fireball explosion on missile impact
- Engine glow scales with thrust input

### Collisions & Damage
- Lasers / missiles / rail slugs use distance thresholds
- Ship-to-ship collision damages player & destroys alien with explosion
- Earth + player + drones maintain health states; UI updates in real-time

### State & Cleanup
- Out-of-bounds or expired entities (projectiles, particles) are removed
- Central `state` object tracks all dynamic arrays for deterministic cleanup

## Tuning & Balancing
All adjustable via `js/constants.js`:
- Health: Earth / Player / Drones
- Movement: acceleration, drag, assist strength, max velocity
- Weapons: missile turn rate, missile speed, max distance, rail cooldown, laser speeds, fire rates
- Targeting: lock cone dot threshold, lock time, cooldowns
- FX: explosion particle counts, exhaust lifetimes

After edits just refresh the browser (no build step).

## Adding Features
| Goal | Where to Start | Notes |
|------|----------------|-------|
| New enemy type | `entities.js` (`spawnEnemy`) | Push new group to `state.enemies` and animate in `alienLogic` |
| Shield recharge power-up | New module or inside `loop.js` update | Track timers/flags in `state` |
| Additional missile type | `models.js` + `projectiles.js` | Add new fire + update path and ammo tracking |
| HUD element (ammo counter) | `index.html` + `ui.js` | Update in `updateUI` each frame |
| Boss wave | Custom spawner in `loop.js` | Adjust fire rates / health scaling |
| Sound | Add audio loader in `init()` | Trigger on weapon fire / explosions |

Keep additions stateless where possible; store dynamic values in `state` to avoid scattering globals.

## Controls
| Action | Input |
|--------|-------|
| Thrust Forward / Back | W / S |
| Strafe Left / Right + Bank | A / D |
| Vertical Up / Down | Q / E |
| Brake / Damp Velocity | Shift |
| Fire Laser | Left Click |
| Fire Missile (lock required) | Right Click |
| Fire Railgun | Space |
| Aim / Look | Mouse Move |

## Notes
- Transient entities (lasers, missiles, particles, exhaust) culled after lifetime or range.
- Missile racks visually reflect remaining ammo (simple visibility toggle per slot).
- Pointer lock requested on first click for frictionless mouse aim.
- Code kept dependency-free besides Three.js for easy portability.

## Performance Tips
- Reduce `DRONE_COUNT` or initial alien spawn count for low-end GPUs.
- Lower star field density (see creation loop in `init`) if fill-rate bound.
- Explosion particle counts can be tuned (`EXPLOSION_PARTICLES`) to trim spikes.

## Roadmap Ideas (Optional)
- Proximity fuse for missiles
- Lock progress indicator (circular ring)
- Boss carrier with spawn pods
- Shield overcharge pickup
- Audio + subtle screen shake on explosions

Enjoy defending Earth!
