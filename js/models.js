import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

/* createMissileModel(options)
 * options: { scale?: number, rack?: boolean }
 * Returns a THREE.Group representing a stylized realistic missile:
 *  - Cylindrical body
 *  - Nose cone
 *  - Guidance ring
 *  - Tail fins (4)
 *  - Engine glow sphere (at aft)
 *  - Hidden exhaust anchor (Object3D) for particle emission
 * Oriented so forward direction is -Z (consistent with fighter forward)
 */
export function createMissileModel(options = {}){
  const { scale = 1, rack = false } = options;
  const g = new THREE.Group();
  // Make the missile body large and visible
  const bodyLen = 14 * scale;
  const bodyRad = 2.2 * scale;
  // Orange body
  const bodyGeo = new THREE.CylinderGeometry(bodyRad, bodyRad, bodyLen, 24, 1, true);
  bodyGeo.rotateX(Math.PI/2);
  const bodyMat = new THREE.MeshStandardMaterial({ color:0xff8800, metalness:0.6, roughness:0.22, emissive:0x442200 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  g.add(body);
  // Gray stripes (two bands)
  for(let s=0;s<2;s++){
    const stripeGeo = new THREE.CylinderGeometry(bodyRad*1.01, bodyRad*1.01, bodyLen*0.18, 24, 1, true);
    stripeGeo.rotateX(Math.PI/2);
    const stripeMat = new THREE.MeshStandardMaterial({ color:0x888888, metalness:0.7, roughness:0.18, emissive:0x222222 });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.z = -bodyLen/2 + bodyLen*0.25 + s*bodyLen*0.5;
    g.add(stripe);
  }
  // Nose
  const noseGeo = new THREE.ConeGeometry(bodyRad*0.95, bodyLen*0.28, 32);
  noseGeo.rotateX(Math.PI/2);
  const noseMat = new THREE.MeshStandardMaterial({ color:0xf6f6f6, metalness:0.5, roughness:0.18, emissive:0x222222 });
  const nose = new THREE.Mesh(noseGeo, noseMat); nose.position.z = -bodyLen/2 - (bodyLen*0.14); g.add(nose);
  // Guidance ring
  const ringGeo = new THREE.TorusGeometry(bodyRad*0.9, bodyRad*0.18, 8, 32);
  const ringMat = new THREE.MeshStandardMaterial({ color:0x556677, metalness:0.6, roughness:0.4, emissive:0x0a0d15 });
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.y = Math.PI/2; ring.position.z = -bodyLen*0.15; g.add(ring);
  // Tail fins
  const finGeo = new THREE.BoxGeometry(bodyRad*0.45, bodyLen*0.25, bodyRad*2.2);
  const finMat = new THREE.MeshStandardMaterial({ color:0x888888, metalness:0.5, roughness:0.5, emissive:0x070909 });
  for(let i=0;i<4;i++){
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.position.set(0,0, bodyLen/2 - bodyLen*0.18);
    fin.rotation.z = (Math.PI/2)*i;
    g.add(fin);
  }
  // Engine collar
  const collarGeo = new THREE.CylinderGeometry(bodyRad*0.85, bodyRad*0.85, bodyLen*0.12, 16);
  collarGeo.rotateX(Math.PI/2);
  const collarMat = new THREE.MeshStandardMaterial({ color:0x444a52, metalness:0.7, roughness:0.3, emissive:0x0c0c0c });
  const collar = new THREE.Mesh(collarGeo, collarMat); collar.position.z = bodyLen/2 - bodyLen*0.1; g.add(collar);
  // Engine glow
  const glowGeo = new THREE.SphereGeometry(bodyRad*0.55, 12, 12);
  const glowMat = new THREE.MeshBasicMaterial({ color:0xffaa55, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending });
  const glow = new THREE.Mesh(glowGeo, glowMat); glow.position.z = bodyLen/2 + bodyLen*0.05; g.add(glow);
  // Exhaust anchor
  const exhaustAnchor = new THREE.Object3D(); exhaustAnchor.position.z = glow.position.z + bodyRad*0.2; g.add(exhaustAnchor);
  g.userData.exhaustAnchor = exhaustAnchor;
  g.userData.engineGlow = glow;
  if (rack){
    // Dim glow / static for rack stored missiles
    glow.material.opacity = 0.15;
    glow.material.color.set(0x447799);
  }
  return g;
}
