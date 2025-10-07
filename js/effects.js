import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';
import { state } from './state.js';
import { EXPLOSION_PARTICLES, EXPLOSION_PARTICLE_LIFE } from './constants.js';

export function updateThrustParticles(){
  const kb = state.keyboard;
  const fighter = state.fighter; if(!fighter) return;
  const isThrusting = kb['w'] || kb['s'] || kb['q'] || kb['e'];
  if (isThrusting){
    for(let i=0;i<2;i++){
      const geo = new THREE.SphereGeometry(0.3,4,4);
      const mat = new THREE.MeshBasicMaterial({ color:0xffa500, transparent:true, opacity:1, blending:THREE.AdditiveBlending });
      const p = new THREE.Mesh(geo, mat);
      const offset = new THREE.Vector3(THREE.MathUtils.randFloatSpread(1), THREE.MathUtils.randFloatSpread(1), 8).applyQuaternion(fighter.quaternion);
      p.position.copy(fighter.position).add(offset);
      const forwardVector = new THREE.Vector3(0,0,-1).applyQuaternion(fighter.quaternion);
      p.userData.life = 40; p.userData.maxLife = 40; p.userData.velocity = forwardVector.multiplyScalar(THREE.MathUtils.randFloat(0.5,1.0)).negate();
      state.scene.add(p); state.thrustParticles.push(p);
    }
  }
  for(let i=state.thrustParticles.length-1;i>=0;i--){ const pr=state.thrustParticles[i]; pr.position.add(pr.userData.velocity); pr.userData.life--; pr.material.opacity = pr.userData.life / pr.userData.maxLife; pr.scale.multiplyScalar(0.97); if(pr.userData.life<=0){ state.scene.remove(pr); state.thrustParticles.splice(i,1);} }
}

export function spawnExplosion(position, color=0xffaa33, big=false){
  // Small, fireball-like explosion for missiles
  if (big) {
    const count = Math.round(EXPLOSION_PARTICLES * 0.7);
    for(let i=0;i<count;i++){
      // Use orange/yellow/white for fireball
      const fireColors = [0xffa800, 0xfff200, 0xff6600, 0xffffff];
      const fireColor = fireColors[Math.floor(Math.random()*fireColors.length)];
      const geo = new THREE.SphereGeometry(0.45, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color:fireColor, transparent:true, opacity:1, blending:THREE.AdditiveBlending });
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(position);
      const dir = new THREE.Vector3(THREE.MathUtils.randFloatSpread(1),THREE.MathUtils.randFloatSpread(1),THREE.MathUtils.randFloatSpread(1)).normalize();
      p.userData.life = Math.round(EXPLOSION_PARTICLE_LIFE * 0.55);
      p.userData.maxLife = p.userData.life;
      p.userData.velocity = dir.multiplyScalar(THREE.MathUtils.randFloat(0.3, 1.2));
      state.scene.add(p); state.explosions.push(p);
    }
    return;
  }
  // Default explosion
  for(let i=0;i<EXPLOSION_PARTICLES;i++){
    const geo = new THREE.SphereGeometry(0.6, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color, transparent:true, opacity:1, blending:THREE.AdditiveBlending });
    const p = new THREE.Mesh(geo, mat);
    p.position.copy(position);
    const dir = new THREE.Vector3(THREE.MathUtils.randFloatSpread(1),THREE.MathUtils.randFloatSpread(1),THREE.MathUtils.randFloatSpread(1)).normalize();
    p.userData.life = EXPLOSION_PARTICLE_LIFE;
    p.userData.maxLife = p.userData.life;
    p.userData.velocity = dir.multiplyScalar(THREE.MathUtils.randFloat(0.5, 3.2));
    state.scene.add(p); state.explosions.push(p);
  }
}

export function updateExplosions(){
  for(let i=state.explosions.length-1;i>=0;i--){
    const e = state.explosions[i];
    e.position.add(e.userData.velocity);
    e.userData.life--; const t = e.userData.life / e.userData.maxLife;
    e.material.opacity = t; e.scale.setScalar(1 + (1-t)*2);
    if (e.userData.life<=0){ state.scene.remove(e); state.explosions.splice(i,1); }
  }
}
