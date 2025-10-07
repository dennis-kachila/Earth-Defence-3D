import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';
import { state } from './state.js';
import { EARTH_RADIUS, MAX_DRONE_HEALTH, DRONE_COUNT } from './constants.js';
import { createMissileModel } from './models.js';

export function createFighter() {
  const fighter = new THREE.Group();
  const hullGeo = new THREE.BoxGeometry(2.2, 2, 14);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x9da9b5, metalness: 0.6, roughness: 0.35, emissive: 0x111122 });
  const hull = new THREE.Mesh(hullGeo, hullMat); fighter.add(hull);
  const noseGeo = new THREE.ConeGeometry(2.2, 4, 12); noseGeo.rotateX(Math.PI/2);
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.5, roughness: 0.3, emissive: 0x221144 });
  const nose = new THREE.Mesh(noseGeo, noseMat); nose.position.z = -9.5; fighter.add(nose);
  const cockpitGeo = new THREE.SphereGeometry(2.3, 16, 16, 0, Math.PI);
  const cockpitMat = new THREE.MeshPhysicalMaterial({ color: 0x223344, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.6, transmission: 0.2, emissive: 0x112233 });
  const cockpit = new THREE.Mesh(cockpitGeo, cockpitMat); cockpit.position.set(0,1.1,-3); cockpit.rotation.x = Math.PI; fighter.add(cockpit);
  const wingGeo = new THREE.BoxGeometry(12,0.6,3.5);
  const wingMat = new THREE.MeshStandardMaterial({ color:0x445577, metalness:0.4, roughness:0.5, emissive:0x081020 });
  const leftWing = new THREE.Mesh(wingGeo, wingMat); leftWing.position.set(-7,-0.5,0); leftWing.rotation.z=0.05; fighter.add(leftWing);
  const rightWing = new THREE.Mesh(wingGeo, wingMat); rightWing.position.set(7,-0.5,0); rightWing.rotation.z=-0.05; fighter.add(rightWing);
  const finGeo = new THREE.BoxGeometry(0.8,4,5);
  const finMat = new THREE.MeshStandardMaterial({ color:0x556677, metalness:0.5, roughness:0.4, emissive:0x101820 });
  const finL = new THREE.Mesh(finGeo, finMat); finL.position.set(-3,2,5); finL.rotation.x=-0.4; fighter.add(finL);
  const finR = new THREE.Mesh(finGeo, finMat); finR.position.set(3,2,5); finR.rotation.x=-0.4; fighter.add(finR);
  const enginePodGeo = new THREE.CylinderGeometry(1.6,1.6,6,12); enginePodGeo.rotateX(Math.PI/2);
  const engineMat = new THREE.MeshStandardMaterial({ color:0x33363d, metalness:0.7, roughness:0.25, emissive:0x080808 });
  const engineL = new THREE.Mesh(enginePodGeo, engineMat); engineL.position.set(-3.5,-0.6,5); fighter.add(engineL);
  const engineR = new THREE.Mesh(enginePodGeo, engineMat); engineR.position.set(3.5,-0.6,5); fighter.add(engineR);
  const glowGroup = new THREE.Group();
  const glowGeo = new THREE.SphereGeometry(1.2,12,12);
  const glowMat = new THREE.MeshBasicMaterial({ color:0x44ccff, transparent:true, opacity:0.6, blending:THREE.AdditiveBlending });
  const glowL = new THREE.Mesh(glowGeo, glowMat.clone()); glowL.position.copy(engineL.position).add(new THREE.Vector3(0,0,3.5));
  const glowR = new THREE.Mesh(glowGeo, glowMat.clone()); glowR.position.copy(engineR.position).add(new THREE.Vector3(0,0,3.5));
  glowGroup.add(glowL, glowR); fighter.add(glowGroup);
  fighter.position.set(0,0,150);
  fighter.userData.velocity = new THREE.Vector3();
  fighter.userData.engineGlow = glowGroup;
  // Missile racks (visual) left/right under wings
  fighter.userData.missileMeshes = [];
  for(let side of [-1,1]){
    for(let i=0;i<2;i++){
      const m = createMissileModel({ scale:0.45, rack:true });
      m.position.set(side*5, -1.2, 2 + i*3);
      fighter.add(m); fighter.userData.missileMeshes.push(m);
    }
  }
  // Railgun barrel (front center)
  const railGeo = new THREE.CylinderGeometry(0.4,0.4,6,12); railGeo.rotateX(Math.PI/2);
  const railMat = new THREE.MeshStandardMaterial({ color:0xcccccc, metalness:0.8, roughness:0.3, emissive:0x111111 });
  const rail = new THREE.Mesh(railGeo, railMat); rail.position.set(0,-0.5,-11); fighter.add(rail); fighter.userData.railMuzzle = rail;
  state.scene.add(fighter);
  state.fighter = fighter;
}

export function createDrone(index) {
  const drone = new THREE.Group();
  const coreGeo = new THREE.SphereGeometry(1.6, 18, 18);
  const coreMat = new THREE.MeshStandardMaterial({ color:0x1cffa5, emissive:0x0b5538, metalness:0.3, roughness:0.4 });
  const core = new THREE.Mesh(coreGeo, coreMat); drone.add(core);
  const ringGeo = new THREE.TorusGeometry(3.2, 0.3, 8, 40);
  const ringMat = new THREE.MeshStandardMaterial({ color:0x3996ff, emissive:0x0a2d66, metalness:0.6, roughness:0.35 });
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = Math.PI/2; drone.add(ring);
  const dishGeo = new THREE.ConeGeometry(1.2,2.2,12);
  const dishMat = new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0x112244, metalness:0.4, roughness:0.2 });
  const dish = new THREE.Mesh(dishGeo, dishMat); dish.position.set(0,2.5,0); dish.rotation.x = -Math.PI/2; drone.add(dish);
  const armMat = new THREE.MeshStandardMaterial({ color:0x4b5460, metalness:0.5, roughness:0.5, emissive:0x060606 });
  const thrusterGlowMat = new THREE.MeshBasicMaterial({ color:0x66e0ff, transparent:true, opacity:0.7, blending:THREE.AdditiveBlending });
  const armGeo = new THREE.CylinderGeometry(0.18,0.18,3.5,6);
  const thrusterGeo = new THREE.SphereGeometry(0.5,8,8);
  const glowGroup = new THREE.Group();
  for(let a=0;a<3;a++){
    const angle = a/3 * Math.PI*2;
    const arm = new THREE.Mesh(armGeo, armMat);
    arm.position.set(Math.cos(angle)*2.3,0,Math.sin(angle)*2.3);
    arm.rotation.z = Math.PI/2; arm.lookAt(0,0,0); drone.add(arm);
    const thr = new THREE.Mesh(thrusterGeo, thrusterGlowMat.clone());
    thr.position.copy(arm.position).multiplyScalar(1.4); glowGroup.add(thr);
  }
  drone.add(glowGroup);
  const orbitalAngle = (index / DRONE_COUNT) * Math.PI * 2;
  const orbitalRadius = EARTH_RADIUS * 2.5;
  drone.position.set(Math.cos(orbitalAngle)*orbitalRadius, THREE.MathUtils.randFloatSpread(40), Math.sin(orbitalAngle)*orbitalRadius);
  drone.userData = { orbitalRadius, orbitalAngle, lastFireTime: performance.now() + index*(1000/DRONE_COUNT), health: MAX_DRONE_HEALTH, maxHealth: MAX_DRONE_HEALTH, ring, dish, glowGroup, hoverPhase: Math.random()*Math.PI*2 };
  state.scene.add(drone);
  state.drones.push(drone);
}

export function spawnEnemy() {
  const alien = new THREE.Group();
  const coreGeo = new THREE.SphereGeometry(2.2,16,16);
  const coreMat = new THREE.MeshBasicMaterial({ color:0xff5522, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending });
  const core = new THREE.Mesh(coreGeo, coreMat); alien.add(core);
  const hullMat = new THREE.MeshStandardMaterial({ color:0x551010, metalness:0.7, roughness:0.3, emissive:0x220303 });
  for(let i=0;i<4;i++){ const segGeo = new THREE.BoxGeometry(1.4,5,8); const seg = new THREE.Mesh(segGeo, hullMat); seg.position.set(Math.cos(i*Math.PI/2)*4,0,Math.sin(i*Math.PI/2)*4); seg.rotation.y = i*Math.PI/2; alien.add(seg);}  
  const ringGeo = new THREE.TorusGeometry(6,0.4,10,40);
  const ringMat = new THREE.MeshStandardMaterial({ color:0x992222, emissive:0x440404, metalness:0.5, roughness:0.4 });
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = Math.PI/2; alien.add(ring);
  const thrusterGeo = new THREE.ConeGeometry(1.2,3,10); const glowMat = new THREE.MeshBasicMaterial({ color:0xff6600, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending });
  const thrusters = [];
  for(let t=0;t<3;t++){ const thr = new THREE.Mesh(thrusterGeo, glowMat.clone()); thr.rotation.x = Math.PI; const angle = t/3*Math.PI*2; thr.position.set(Math.cos(angle)*3.5,-2.5,Math.sin(angle)*3.5); alien.add(thr); thrusters.push(thr);}  
  const distance = 400; const angle = Math.random()*Math.PI*2; const height = THREE.MathUtils.randFloatSpread(100);
  alien.position.set(Math.cos(angle)*distance,height,Math.sin(angle)*distance);
  alien.userData = { lastFireTime: performance.now(), core, ring, thrusters, wobblePhase: Math.random()*Math.PI*2 };
  alien.lookAt(state.earth ? state.earth.position : new THREE.Vector3());
  state.scene.add(alien); state.enemies.push(alien);
}
