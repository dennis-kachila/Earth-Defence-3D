// Game constants and tunables
export const MAX_EARTH_HEALTH = 250;
export const MAX_PLAYER_HEALTH = 50;
export const MAX_DRONE_HEALTH = 20;

export const EARTH_RADIUS = 50;

// Flight / Maneuverability Constants
export const FIGHTER_ACCELERATION = 0.08;
export const FIGHTER_MAX_VELOCITY = 2.4;
export const FIGHTER_DRAG = 0.97;
export const FLIGHT_ASSIST_STRENGTH = 0.12;
export const BRAKE_DAMPING = 0.82;
export const FIGHTER_MAX_DISTANCE = 300;

// Speeds / Rates
export const PLAYER_LASER_SPEED = 5;
export const DRONE_LASER_SPEED = 4;
export const ALIEN_LASER_SPEED = 3;
export const ALIEN_LASER_DAMAGE = 5;
export const DRONE_COUNT = 5;
export const DRONE_FIRE_RATE_MS = 1000;
export const ALIEN_FIRE_RATE_MS = 3000;
export const ALIEN_SPEED = 0.05;
export const ALIEN_DAMAGE = 10;
export const FIRE_RATE_MS = 200;

// Missile / Targeting
export const MISSILE_SPEED = 2.2;           // Base forward speed of missile
export const MISSILE_TURN_RATE = 0.07;      // Steering interpolation factor per frame
export const MISSILE_COOLDOWN_MS = 1500;    // Cooldown between missile launches
export const MISSILE_LOCK_TIME_MS = 500;    // Time required to fully lock target (ms)
export const MISSILE_DAMAGE = 999;          // Ensure kill on hit (overkill simplification)
export const TARGET_CONE_DOT = 0.985;       // Cosine of max angle for candidate (~10 deg)
export const MISSILE_MAX_DISTANCE = 700;    // Max travel distance before auto-detonation
export const MISSILE_EXHAUST_LIFE = 25;     // Frames each exhaust particle lives
export const MISSILE_EXHAUST_PER_FRAME = 2; // Particles spawned per missile per frame

// Railgun
export const RAIL_COOLDOWN_MS = 600;        // Time between rail shots
export const RAIL_PROJECTILE_SPEED = 25;    // Very fast slug
export const RAIL_PROJECTILE_LIFETIME = 120;// Frames before despawn
export const RAIL_PIERCE_COUNT = 3;         // How many enemies one slug can pierce
export const RAIL_SCORE = 12;               // Score per enemy destroyed by rail

// Collisions / Damage
export const SHIP_COLLISION_DISTANCE = 12;  // Fighter vs alien collision radius
export const SHIP_COLLISION_DAMAGE_PLAYER = 15;
export const SHIP_COLLISION_DAMAGE_ALIEN = 999; // Guarantee alien destruction

// Explosion FX
export const EXPLOSION_PARTICLES = 28;
export const EXPLOSION_PARTICLE_LIFE = 45;

// Missile racks
export const MISSILE_RACK_CAPACITY = 4;     // Visible missiles on fighter
export const MISSILE_RELOAD_MS = 5000;      // Time to regenerate one missile