import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';
import { state } from './state.js';
import { updateFighter } from './movement.js';
import { updateThrustParticles, updateExplosions, spawnExplosion } from './effects.js';
import { updateUI, showGameOver, renderTargeting } from './ui.js';
import { updateLasers, checkCollisions, firePlayerLaser, fireDroneLaser, fireAlienLaser, fireMissile, updateMissiles, fireRail, updateRail, updateMissileExhaust } from './projectiles.js';
import { createFighter, createDrone, spawnEnemy } from './entities.js';
import { DRONE_COUNT, DRONE_FIRE_RATE_MS, ALIEN_FIRE_RATE_MS, ALIEN_SPEED, ALIEN_DAMAGE, FIRE_RATE_MS, EARTH_RADIUS, ALIEN_LASER_DAMAGE, TARGET_CONE_DOT, MISSILE_COOLDOWN_MS, MISSILE_LOCK_TIME_MS, RAIL_COOLDOWN_MS, SHIP_COLLISION_DISTANCE, SHIP_COLLISION_DAMAGE_PLAYER, SHIP_COLLISION_DAMAGE_ALIEN, MISSILE_RACK_CAPACITY, MISSILE_RELOAD_MS } from './constants.js';

export function init() {
  state.scene = new THREE.Scene();
  state.scene.fog = new THREE.Fog(0x000000, 1, 1000);
  state.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  state.camera.position.set(0,50,100); state.camera.lookAt(0,0,0);
  state.renderer = new THREE.WebGLRenderer({ antialias:true });
  state.renderer.setSize(window.innerWidth, window.innerHeight);
  state.renderer.setClearColor(0x000000);
  document.body.appendChild(state.renderer.domElement);
  const ambientLight = new THREE.AmbientLight(0x404040, 5); state.scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 2); directionalLight.position.set(100,100,100); state.scene.add(directionalLight);
  // Earth + shield
  const loader = new THREE.TextureLoader();
  const earthTex = loader.load('2k_earth_daymap.jpg');
  const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 64, 64);
  const earthMat = new THREE.MeshLambertMaterial({ map: earthTex });
  state.earth = new THREE.Mesh(earthGeo, earthMat); state.scene.add(state.earth);
  const shieldGeo = new THREE.SphereGeometry(EARTH_RADIUS*1.2,32,32);
  const shieldMat = new THREE.MeshBasicMaterial({ color:0x00ffcc, transparent:true, opacity:0.15, wireframe:true, blending:THREE.AdditiveBlending });
  state.shield = new THREE.Mesh(shieldGeo, shieldMat); state.scene.add(state.shield);
  // Fighter
  createFighter();
  // Drones
  for(let i=0;i<DRONE_COUNT;i++) createDrone(i);
  // Enemies
  for(let i=0;i<20;i++) spawnEnemy();
  // Star field
  const starGeo = new THREE.BufferGeometry();
  const starVertices=[]; for(let i=0;i<5000;i++){ starVertices.push(THREE.MathUtils.randFloatSpread(2000),THREE.MathUtils.randFloatSpread(2000),THREE.MathUtils.randFloatSpread(2000)); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVertices,3));
  const starMat = new THREE.PointsMaterial({ color:0xffffff, size:1.5 });
  const stars = new THREE.Points(starGeo, starMat); state.scene.add(stars);
  document.getElementById('max-drone-count').textContent = DRONE_COUNT;
  // Initialize missile ammo
  state.missileAmmo = MISSILE_RACK_CAPACITY;
  state.lastMissileReload = performance.now();
  updateUI();
  animate();
}

function alienLogic(){
  const now = performance.now();
  for(let i=state.enemies.length-1;i>=0;i--){
    const alien = state.enemies[i];
    const direction = new THREE.Vector3().subVectors(state.earth.position, alien.position).normalize();
    alien.position.addScaledVector(direction, ALIEN_SPEED);
    if (alien.userData){
      alien.userData.wobblePhase += 0.02; const wobble = Math.sin(alien.userData.wobblePhase) * 0.2; alien.rotation.y += 0.01; alien.rotation.x = wobble * 0.3;
      if (alien.userData.ring) alien.userData.ring.rotation.y += 0.04;
      if (alien.userData.core) alien.userData.core.scale.setScalar(0.9 + (Math.sin(performance.now()*0.006 + alien.userData.wobblePhase)+1)*0.1);
      if (alien.userData.thrusters){ const power = 0.8 + Math.random()*0.2; alien.userData.thrusters.forEach(t=>{ const s = power*(0.9+Math.random()*0.2); t.scale.set(s,s,s); t.material.opacity = 0.6+Math.random()*0.35; }); }
    }
    if (now - alien.userData.lastFireTime > ALIEN_FIRE_RATE_MS){ fireAlienLaser(alien); alien.userData.lastFireTime = now; }
    if (alien.position.distanceTo(state.earth.position) < EARTH_RADIUS + 5){ state.earthHealth -= ALIEN_DAMAGE; updateUI(); state.scene.remove(alien); state.enemies.splice(i,1); spawnEnemy(); if (state.earthHealth <= 0){ showGameOver('Earth has been destroyed!'); return; } }
  }
}

function droneLogic(){
  const now = performance.now();
  state.drones.forEach(drone => {
    drone.userData.orbitalAngle += 0.005;
    const r = drone.userData.orbitalRadius;
    drone.position.x = Math.cos(drone.userData.orbitalAngle) * r;
    drone.position.z = Math.sin(drone.userData.orbitalAngle) * r;
    drone.userData.hoverPhase += 0.02; drone.position.y += Math.sin(drone.userData.hoverPhase)*0.05;
    if (drone.userData.ring) drone.userData.ring.rotation.y += 0.05;
    if (drone.userData.dish) drone.userData.dish.rotation.z += 0.01;
    if (drone.userData.glowGroup){ const pulse = (Math.sin(performance.now()*0.005 + drone.userData.hoverPhase)+1)/2; drone.userData.glowGroup.children.forEach(g=>{ g.material.opacity = 0.4 + pulse*0.5; const s=0.7 + pulse*0.6; g.scale.set(s,s,s); }); }
    // find nearest enemy
    let nearest=null; let min=Infinity; state.enemies.forEach(a=>{ const d=drone.position.distanceTo(a.position); if(d<min){min=d; nearest=a;} });
    if (nearest){ drone.lookAt(nearest.position); if (now - drone.userData.lastFireTime > DRONE_FIRE_RATE_MS){ fireDroneLaser(drone, nearest); drone.userData.lastFireTime = now; } }
  });
}

function update(){
  updateFighter();
  droneLogic();
  updateLasers();
  alienLogic();
  checkCollisions(ALIEN_LASER_DAMAGE, ALIEN_DAMAGE, spawnEnemy, updateUI);
  acquireTarget();
  updateMissiles(spawnEnemy, updateUI);
  updateRail(spawnEnemy, updateUI);
  updateThrustParticles();
  updateMissileExhaust();
  updateExplosions();
  handleShipCollisions();
  reloadMissiles();
}

function animate(){
  requestAnimationFrame(animate);
  if (state.isGameOver) return;
  update();
  state.earth.rotation.y += 0.003; state.shield.rotation.y += 0.005;
  state.renderer.render(state.scene, state.camera);
  renderTargeting();
}

export function onFire(){ firePlayerLaser(performance.now(), FIRE_RATE_MS); }

export function setupEvents(){
  window.addEventListener('resize', ()=>{ state.camera.aspect = window.innerWidth / window.innerHeight; state.camera.updateProjectionMatrix(); state.renderer.setSize(window.innerWidth, window.innerHeight); });
  document.addEventListener('keydown', e=> state.keyboard[e.key.toLowerCase()] = true);
  document.addEventListener('keyup', e=> state.keyboard[e.key.toLowerCase()] = false);
  document.addEventListener('mousemove', e=> { state.mouseX = e.movementX||0; state.mouseY = e.movementY||0; });
  document.addEventListener('mousedown', e=> { if (e.button===0) onFire(); if (e.button===2) attemptMissile(); });
  document.addEventListener('keydown', e=>{ if(e.code==='Space') attemptRail(); });
  document.addEventListener('click', ()=>{ const canvas = state.renderer && state.renderer.domElement; if(canvas && canvas.requestPointerLock) canvas.requestPointerLock(); });
  window.addEventListener('contextmenu', e=> e.preventDefault());
}

// --- Target Acquisition -----------------------------------------------------
function acquireTarget(){
  if (!state.fighter || !state.enemies.length) { state.currentTarget = null; return; }
  const forward = new THREE.Vector3(0,0,-1).applyQuaternion(state.fighter.quaternion).normalize();
  let best = null; let bestDot = TARGET_CONE_DOT; // min threshold
  state.enemies.forEach(enemy => {
    const dir = enemy.position.clone().sub(state.fighter.position).normalize();
    const d = forward.dot(dir);
    if (d > bestDot){ bestDot = d; best = enemy; }
  });
  if (best !== state.currentTarget){
    state.currentTarget = best;
    state.targetLockStart = best ? performance.now() : 0;
  } else if (best) {
    // maintain
  }
}

function attemptMissile(){
  if (!state.currentTarget) return;
  const now = performance.now();
  if (now - state.lastMissileTime < MISSILE_COOLDOWN_MS) return;
  if (now - state.targetLockStart < MISSILE_LOCK_TIME_MS) return; // not locked yet
  if (state.missileAmmo<=0) return;
  fireMissile(state.currentTarget);
  state.missileAmmo--;
  state.lastMissileTime = now;
}

function attemptRail(){
  const now = performance.now();
  fireRail(now, RAIL_COOLDOWN_MS);
}

function handleShipCollisions(){
  if (!state.fighter) return;
  for(let i=state.enemies.length-1;i>=0;i--){
    const alien = state.enemies[i];
    if (alien.position.distanceTo(state.fighter.position) < SHIP_COLLISION_DISTANCE){
      state.playerHealth -= SHIP_COLLISION_DAMAGE_PLAYER; // damage player
      // destroy alien
      spawnExplosion(alien.position.clone(), 0xff5522);
      state.scene.remove(alien); state.enemies.splice(i,1); spawnEnemy();
      if (state.playerHealth <= 0){ showGameOver('Your fighter was destroyed in a collision!'); }
    }
  }
}

function reloadMissiles(){
  const now = performance.now();
  if (state.missileAmmo < MISSILE_RACK_CAPACITY && now - state.lastMissileReload > MISSILE_RELOAD_MS){
    state.missileAmmo++; state.lastMissileReload = now;
  }
  // Update visible missile meshes (simple show/hide)
  if (state.fighter && state.fighter.userData.missileMeshes){
    state.fighter.userData.missileMeshes.forEach((m, idx)=>{ m.visible = idx < state.missileAmmo; });
  }
}
