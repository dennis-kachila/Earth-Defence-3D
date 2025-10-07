# Earth Defence 3D - AI Coding Guidelines

## Project Architecture

This is a **single-file Three.js 3D space defense game** (`index.html`) with complete game logic, rendering, and UI embedded in one HTML document. The game features a player-controlled fighter ship defending Earth from alien invaders with the help of AI-controlled defense drones.

## Core Game Systems

### 1. Physics & Movement System
- **Inertia-based fighter movement**: Uses `fighter.userData.velocity` vector with acceleration/drag mechanics
- **Movement constants**: `FIGHTER_ACCELERATION`, `FIGHTER_MAX_VELOCITY`, `FIGHTER_DRAG` control ship physics
- **Boundary constraints**: Ships limited by `FIGHTER_MAX_DISTANCE` from Earth center
- **Controls**: WASD for thrust, mouse for aiming/rotation, banking effects on A/D keys

### 2. Object Management Pattern
All dynamic objects use **userData for state storage**:
```javascript
// Example: Drones store orbital and health data
droneGroup.userData = {
    orbitalRadius: orbitalRadius,
    orbitalAngle: orbitalAngle,
    health: MAX_DRONE_HEALTH,
    lastFireTime: performance.now()
};
```

### 3. Game Loop Architecture
The `animate()` function follows this update order:
1. `updateFighter()` - Player input & physics
2. `updateDrones()` - AI behavior & orbital movement  
3. `updateLasers()` - Projectile movement
4. `updateEnemies()` - Alien AI & Earth collision
5. `checkCollisions()` - Damage resolution
6. `updateThrustParticles()` - Visual effects

## Key Patterns

### Entity Creation Pattern
Objects are created as Three.js Groups with multiple geometries:
```javascript
const entityGroup = new THREE.Group();
entityGroup.add(coreGeometry);
entityGroup.add(additionalParts);
entityGroup.userData = { /* state data */ };
```

### Collision Detection
Simple distance-based detection using `position.distanceTo()` with hardcoded thresholds (8-10 units typically).

### Health System
- **Earth**: `MAX_EARTH_HEALTH = 250`
- **Player**: `MAX_PLAYER_HEALTH = 50` 
- **Drones**: `MAX_DRONE_HEALTH = 20`
- Health stored in global variables (Earth/Player) or `userData.health` (Drones)

### Asset Dependencies
- **Texture**: `2k_earth_daymap.jpg` - Earth surface texture (must be in project root)
- **Three.js**: Loaded from CDN (r128)

## Game Balance Constants
Located at top of script section - modify these for gameplay tuning:
- `ALIEN_SPEED`, `ALIEN_DAMAGE`, `ALIEN_FIRE_RATE_MS`
- `DRONE_COUNT`, `DRONE_FIRE_RATE_MS` 
- `PLAYER_LASER_SPEED`, `DRONE_LASER_SPEED`, `ALIEN_LASER_SPEED`

## Development Workflow

### Testing
Open `index.html` directly in browser - no build step required. Ensure texture file is accessible.

### Debugging
Use browser DevTools. Key objects: `fighter`, `earth`, `enemies[]`, `drones[]`, `lasers[]` arrays.

### Performance Notes
- Particle system (`thrustParticles`) auto-manages cleanup
- Enemy respawning maintains constant threat level
- Laser arrays cleaned up when projectiles exceed bounds (800 units)

## Visual Effects System
- **Emissive materials** for glowing objects
- **Additive blending** for particles/shields
- **Fog** and **star field** for atmosphere
- **Banking rotation** on fighter for realistic flight feel

## Common Modifications
- **New weapons**: Add to laser creation functions, follow existing speed/damage patterns
- **Enemy types**: Create in `spawnEnemy()`, add to `enemies[]` array
- **Power-ups**: Implement similar to health system with global state variables
- **UI elements**: Styled with embedded CSS, updated via `updateUI()`

## File Structure
```
├── index.html          # Complete game (HTML/CSS/JS)
├── 2k_earth_daymap.jpg # Earth texture (required)
└── .github/
    └── copilot-instructions.md
```