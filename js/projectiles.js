import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';
import { state } from './state.js';
import { PLAYER_LASER_SPEED, DRONE_LASER_SPEED, ALIEN_LASER_SPEED, ALIEN_LASER_DAMAGE, EARTH_RADIUS, MISSILE_SPEED, MISSILE_TURN_RATE, MISSILE_DAMAGE, RAIL_PROJECTILE_SPEED, RAIL_PROJECTILE_LIFETIME, RAIL_PIERCE_COUNT, RAIL_SCORE, MISSILE_MAX_DISTANCE, MISSILE_EXHAUST_LIFE, MISSILE_EXHAUST_PER_FRAME } from './constants.js';
import { spawnExplosion } from './effects.js';
import { createMissileModel } from './models.js';

export function firePlayerLaser(now, FIRE_RATE_MS){
  if (now - state.lastFireTime < FIRE_RATE_MS) return;
  state.lastFireTime = now;
  const laserGeo = new THREE.CylinderGeometry(0.5,0.5,30,8);
  const laserMat = new THREE.MeshBasicMaterial({ color:0x00ff00, emissive:0x00ff00 });
  const laser = new THREE.Mesh(laserGeo, laserMat);
  const direction = new THREE.Vector3(0,0,-1).applyQuaternion(state.fighter.quaternion);
  const firingOffset = new THREE.Vector3(0,0,-6).applyQuaternion(state.fighter.quaternion);
  laser.position.copy(state.fighter.position).add(firingOffset);
  laser.quaternion.copy(state.fighter.quaternion);
  laser.rotation.x += Math.PI/2;
  laser.userData.direction = direction;
  laser.userData.speed = PLAYER_LASER_SPEED;
  state.scene.add(laser);
  state.lasers.push(laser);
}

export function fireDroneLaser(drone, target){
  const geo = new THREE.SphereGeometry(1.5,8,8);
  const mat = new THREE.MeshBasicMaterial({ color:0x00cccc, emissive:0x00ffff });
  const laser = new THREE.Mesh(geo, mat);
  laser.position.copy(drone.position);
  const direction = new THREE.Vector3().subVectors(target.position, drone.position).normalize();
  laser.userData.direction = direction;
  laser.userData.speed = DRONE_LASER_SPEED;
  state.scene.add(laser);
  state.droneLasers.push(laser);
}

export function fireAlienLaser(alien){
  const geo = new THREE.BoxGeometry(2,2,8);
  const mat = new THREE.MeshBasicMaterial({ color:0xff4400, emissive:0xff0000 });
  const laser = new THREE.Mesh(geo, mat);
  laser.position.copy(alien.position);
  let target = state.earth;
  const candidates = [];
  if (state.playerHealth > 0) candidates.push(state.fighter);
  if (state.drones.length) candidates.push(...state.drones);
  candidates.push(state.earth);
  if (candidates.length) target = candidates[Math.floor(Math.random()*candidates.length)];
  const direction = new THREE.Vector3().subVectors(target.position, alien.position).normalize();
  laser.userData.direction = direction;
  laser.userData.speed = ALIEN_LASER_SPEED;
  laser.userData.target = target;
  state.scene.add(laser);
  state.alienLasers.push(laser);
}

export function updateLasers(){
  [state.lasers, state.droneLasers].forEach(arr => {
    for(let i=arr.length-1;i>=0;i--){
      const l = arr[i]; l.position.addScaledVector(l.userData.direction, l.userData.speed);
      if (l.position.length() > 800){ state.scene.remove(l); arr.splice(i,1);} }
  });
  for(let i=state.alienLasers.length-1;i>=0;i--){
    const l = state.alienLasers[i]; l.position.addScaledVector(l.userData.direction, l.userData.speed);
    if (l.position.length()>800 || l.position.distanceTo(state.earth.position) < EARTH_RADIUS*0.5){ state.scene.remove(l); state.alienLasers.splice(i,1);} }
}

// --- Missiles (Homing) -----------------------------------------------------
export function fireMissile(target){
  if (!target || !state.fighter) return;
  const missile = createMissileModel({ scale:0.5 });
  missile.position.copy(state.fighter.position);
  // Align missile forward (-Z in model) with fighter forward
  missile.quaternion.copy(state.fighter.quaternion);
  missile.userData.vel = new THREE.Vector3(0,0,-1).applyQuaternion(missile.quaternion).multiplyScalar(MISSILE_SPEED);
  missile.userData.target = target;
  missile.userData.turnRate = MISSILE_TURN_RATE;
  missile.userData.startPos = missile.position.clone();
  missile.userData.engineGlow.material.opacity = 0.95;
  missile.userData.engineGlow.material.color.set(0xffdd88);
  state.scene.add(missile);
  state.missiles.push(missile);
}

export function updateMissiles(spawnEnemyCb, scoreUpdateCb){
  for (let i=state.missiles.length-1;i>=0;i--){
    const m = state.missiles[i];
    const t = m.userData.target;
    if (!t || !state.enemies.includes(t)){
      // target lost -> straight
      m.position.add(m.userData.vel);
    } else {
      const desired = new THREE.Vector3().subVectors(t.position, m.position).normalize();
      // steer
      m.userData.vel.lerp(desired.multiplyScalar(MISSILE_SPEED), m.userData.turnRate);
      m.position.add(m.userData.vel);
      // Orient model toward velocity
      const look = m.userData.vel.clone().normalize();
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,-1), look);
      m.quaternion.slerp(targetQuat, 0.3);
      // hit check
      if (m.position.distanceTo(t.position) < 8){
        // Big explosion at impact
  spawnExplosion(t.position.clone(), 0xffaa33, true);
        state.scene.remove(m); state.missiles.splice(i,1);
        state.scene.remove(t); const idx = state.enemies.indexOf(t); if(idx>-1) state.enemies.splice(idx,1);
        state.score += 15; scoreUpdateCb(); spawnEnemyCb();
        continue;
      }
    }
    // Exhaust particles
    spawnMissileExhaust(m);
    // Max distance self-detonation
    if (m.position.distanceTo(m.userData.startPos) > MISSILE_MAX_DISTANCE){
      // Detonate (simple removal + score penalty none)
      state.scene.remove(m); state.missiles.splice(i,1);
      continue;
    }
    if (m.position.length() > 900){ state.scene.remove(m); state.missiles.splice(i,1); }
  }
}

// --- Railgun ---------------------------------------------------------------
export function fireRail(now, cooldownMs){
  if (now - state.lastRailTime < cooldownMs) return;
  if (!state.fighter || !state.fighter.userData.railMuzzle) return;
  state.lastRailTime = now;
  const muzzle = state.fighter.userData.railMuzzle;
  const geo = new THREE.CylinderGeometry(0.3,0.3,8,8); geo.rotateX(Math.PI/2);
  const mat = new THREE.MeshBasicMaterial({ color:0x88e0ff, emissive:0x44ccff });
  const slug = new THREE.Mesh(geo, mat);
  slug.position.copy(muzzle.getWorldPosition(new THREE.Vector3()));
  slug.quaternion.copy(state.fighter.quaternion);
  slug.userData.direction = new THREE.Vector3(0,0,-1).applyQuaternion(state.fighter.quaternion);
  slug.userData.life = RAIL_PROJECTILE_LIFETIME;
  slug.userData.pierce = RAIL_PIERCE_COUNT;
  state.scene.add(slug); state.railProjectiles.push(slug);
}

export function updateRail(spawnEnemyCb, scoreUpdateCb){
  for(let i=state.railProjectiles.length-1;i>=0;i--){
    const s = state.railProjectiles[i];
    s.position.addScaledVector(s.userData.direction, RAIL_PROJECTILE_SPEED);
    s.userData.life--; if (s.userData.life<=0){ state.scene.remove(s); state.railProjectiles.splice(i,1); continue; }
    for(let j=state.enemies.length-1;j>=0 && s.userData.pierce>0;j--){
      const alien = state.enemies[j];
      if (s.position.distanceTo(alien.position) < 6){
        state.scene.remove(alien); state.enemies.splice(j,1); s.userData.pierce--; state.score += RAIL_SCORE; scoreUpdateCb(); spawnEnemyCb();
      }
    }
    if (s.userData.pierce<=0){ state.scene.remove(s); state.railProjectiles.splice(i,1); }
  }
}

// --- Missile Exhaust Particles ---------------------------------------------
function spawnMissileExhaust(missile){
  for(let i=0;i<MISSILE_EXHAUST_PER_FRAME;i++){
    const geo = new THREE.SphereGeometry(0.4,6,6);
    const mat = new THREE.MeshBasicMaterial({ color:0xffdd99, transparent:true, opacity:1, blending:THREE.AdditiveBlending });
    const p = new THREE.Mesh(geo, mat);
    const backward = missile.userData.vel.clone().normalize().multiplyScalar(-1);
    const jitter = new THREE.Vector3(THREE.MathUtils.randFloatSpread(0.6),THREE.MathUtils.randFloatSpread(0.6),THREE.MathUtils.randFloatSpread(0.6));
    p.position.copy(missile.position).add(jitter);
    p.userData.life = MISSILE_EXHAUST_LIFE; p.userData.maxLife = MISSILE_EXHAUST_LIFE;
    p.userData.velocity = backward.multiplyScalar(0.5).add(jitter.multiplyScalar(0.2));
    state.scene.add(p); state.missileExhaust.push(p);
  }
}

export function updateMissileExhaust(){
  for(let i=state.missileExhaust.length-1;i>=0;i--){
    const p = state.missileExhaust[i];
    p.position.add(p.userData.velocity);
    p.userData.life--; const t = p.userData.life / p.userData.maxLife;
    p.material.opacity = t; p.scale.setScalar(1 + (1-t)*1.5);
    if (p.userData.life<=0){ state.scene.remove(p); state.missileExhaust.splice(i,1); }
  }
}

export function checkCollisions(ALIEN_LASER_DAMAGE, ALIEN_DAMAGE, spawnEnemy, scoreUpdateCb){
  const checkFriendly = (arr, droneScore)=>{
    for(let i=arr.length-1;i>=0;i--){
      const laser = arr[i];
      for(let j=state.enemies.length-1;j>=0;j--){
        const alien = state.enemies[j];
        if (laser.position.distanceTo(alien.position) < 10){
          state.scene.remove(laser); arr.splice(i,1);
          state.scene.remove(alien); state.enemies.splice(j,1);
          state.score += droneScore ? 5 : 10; scoreUpdateCb(); spawnEnemy(); break; }
      }
    }
  };
  checkFriendly(state.lasers,false); checkFriendly(state.droneLasers,true);
  for(let i=state.alienLasers.length-1;i>=0;i--){
    const laser = state.alienLasers[i];
    if (laser.position.distanceTo(state.earth.position) < 60){ // shield hit
      state.earthHealth -= ALIEN_LASER_DAMAGE;
      state.scene.remove(laser); state.alienLasers.splice(i,1); scoreUpdateCb(); continue; }
    if (laser.position.distanceTo(state.fighter.position) < 10){
      state.playerHealth -= ALIEN_LASER_DAMAGE;
      state.scene.remove(laser); state.alienLasers.splice(i,1); scoreUpdateCb(); continue; }
    for(let j=state.drones.length-1;j>=0;j--){
      const drone = state.drones[j];
      if (laser.position.distanceTo(drone.position) < 8){
        drone.userData.health -= ALIEN_LASER_DAMAGE;
        state.scene.remove(laser); state.alienLasers.splice(i,1);
        if (drone.userData.health <= 0){ state.scene.remove(drone); state.drones.splice(j,1);} break; }
    }
  }
}
