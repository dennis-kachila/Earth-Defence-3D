import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';
import { state } from './state.js';
import { FIGHTER_ACCELERATION, FIGHTER_DRAG, FIGHTER_MAX_VELOCITY, FLIGHT_ASSIST_STRENGTH, BRAKE_DAMPING, EARTH_RADIUS, FIGHTER_MAX_DISTANCE } from './constants.js';

export function updateFighter(){
  const fighter = state.fighter; if(!fighter) return;
  const forward = new THREE.Vector3(0,0,-1).applyQuaternion(fighter.quaternion);
  const right = new THREE.Vector3(1,0,0).applyQuaternion(fighter.quaternion);
  const up = new THREE.Vector3(0,1,0).applyQuaternion(fighter.quaternion);
  const aVec = new THREE.Vector3(); let targetRoll = 0;
  const kb = state.keyboard;
  if (kb['w']) aVec.addScaledVector(forward, FIGHTER_ACCELERATION);
  if (kb['s']) aVec.addScaledVector(forward, -FIGHTER_ACCELERATION);
  if (kb['a']) { aVec.addScaledVector(right, -FIGHTER_ACCELERATION); targetRoll = 0.4; }
  if (kb['d']) { aVec.addScaledVector(right,  FIGHTER_ACCELERATION); targetRoll = -0.4; }
  if (kb['q']) aVec.addScaledVector(up,  FIGHTER_ACCELERATION);
  if (kb['e']) aVec.addScaledVector(up, -FIGHTER_ACCELERATION);
  fighter.userData.velocity.add(aVec);
  fighter.userData.velocity.multiplyScalar(FIGHTER_DRAG);
  if (kb['shift']) fighter.userData.velocity.multiplyScalar(BRAKE_DAMPING);
  if (fighter.userData.velocity.length() > FIGHTER_MAX_VELOCITY) fighter.userData.velocity.normalize().multiplyScalar(FIGHTER_MAX_VELOCITY);
  // flight assist
  const vel = fighter.userData.velocity; const speed = vel.length();
  if (speed > 0.0001){
    const velDir = vel.clone().normalize(); const alignment = velDir.dot(forward);
    if (alignment < 0.995){ const targetVel = forward.clone().multiplyScalar(speed); const factor = FLIGHT_ASSIST_STRENGTH*(1-alignment); vel.lerp(targetVel, Math.min(0.5, factor)); }
  }
  const newPos = fighter.position.clone().add(vel);
  const distToCenter = newPos.length(); const currentDist = fighter.position.length();
  if (distToCenter < FIGHTER_MAX_DISTANCE || distToCenter < currentDist) fighter.position.copy(newPos);
  else { const dirOut = fighter.position.clone().normalize(); const dot = vel.dot(dirOut); if (dot>0) vel.addScaledVector(dirOut,-dot);}  
  const minDistance = EARTH_RADIUS * 3;
  if (fighter.position.length() < minDistance){ const dir = fighter.position.clone().normalize(); fighter.position.copy(dir.multiplyScalar(minDistance)); const inward = dir.clone().negate(); const dot = vel.dot(inward); if (dot>0) vel.addScaledVector(inward,-dot);}  
  const diff = targetRoll - fighter.rotation.z; fighter.rotation.z += diff * 0.1;
  fighter.rotation.y += state.mouseX * state.mouseSensitivity;
  fighter.rotation.x += state.mouseY * state.mouseSensitivity; fighter.rotation.x = Math.max(-Math.PI/3, Math.min(Math.PI/3, fighter.rotation.x));
  state.mouseX = 0; state.mouseY = 0;
  // Engine glow feedback
  const glowGroup = fighter.userData.engineGlow;
  if (glowGroup){ const thrustLevel = Math.min(1, aVec.length() / (FIGHTER_ACCELERATION*2) + (kb['shift']?0.05:0));
    glowGroup.children.forEach(g=>{ g.material.opacity = 0.3 + thrustLevel*0.7; const s = 0.9 + thrustLevel*1.6; g.scale.set(s,s,s); }); }
  const cameraOffset = new THREE.Vector3(0,10,20).applyQuaternion(fighter.quaternion);
  state.camera.position.copy(fighter.position).add(cameraOffset);
  state.camera.lookAt(fighter.position);
}
