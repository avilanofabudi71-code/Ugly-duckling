import * as THREE from 'three';

export const POND_RADIUS = 11.5;
export const WORLD_LIMIT = 27;

export interface BirdRig {
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  leftFoot: THREE.Mesh;
  rightFoot: THREE.Mesh;
  head: THREE.Mesh;
}

export interface BeaconRig {
  ring: THREE.Mesh;
  arrow: THREE.Mesh;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.65, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDucklingModel(
  bodyColor = 0x9ca3af,
  scale = 1.0,
  shadowTex?: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();

  // Matte fluffy feathers vs satin beak vs glossy eyes (roughness delta >= 0.35)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.86,
    metalness: 0.02
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.35,
    metalness: 0.05
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.12,
    metalness: 0.1
  });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Soft grounded contact shadow
  if (shadowTex) {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    group.add(shadowPlane);
  }

  // Primary silhouette: plump body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), bodyMat);
  body.scale.set(0.95, 0.85, 1.2);
  body.position.y = 0.62;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 8), bodyMat);
  tail.position.set(0, 0.78, -0.78);
  tail.rotation.x = -Math.PI * 0.35;
  tail.castShadow = true;
  group.add(tail);

  // Secondary: head + tuft
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), bodyMat);
  head.position.set(0, 1.25, 0.42);
  head.castShadow = true;
  group.add(head);

  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), bodyMat);
  tuft.position.set(0, 1.72, 0.4);
  tuft.rotation.x = -0.25;
  group.add(tuft);

  // Accent: rounded bill
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 10), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.scale.set(1.1, 1, 0.55);
  beak.position.set(0, 1.18, 0.92);
  group.add(beak);

  // Eyes with catchlight
  [-0.2, 0.2].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), eyeMat);
    eye.position.set(ex, 1.33, 0.78);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), shineMat);
    shine.position.set(ex * 1.05, 1.36, 0.84);
    group.add(eye, shine);
  });

  // Wings
  const leftWing = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), bodyMat);
  leftWing.scale.set(0.35, 0.65, 1.15);
  leftWing.position.set(-0.62, 0.7, -0.05);
  leftWing.castShadow = true;

  const rightWing = leftWing.clone();
  rightWing.position.x = 0.62;
  group.add(leftWing, rightWing);

  // Feet
  const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), beakMat);
  leftFoot.position.set(-0.26, 0.06, 0.05);
  const rightFoot = leftFoot.clone();
  rightFoot.position.x = 0.26;
  group.add(leftFoot, rightFoot);

  group.scale.setScalar(scale);
  group.userData = { leftWing, rightWing, leftFoot, rightFoot, head } satisfies BirdRig;
  return group;
}

export function createSwanModel(scale = 1.0, shadowTex?: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff7ed,
    emissiveIntensity: 0.08,
    roughness: 0.55,
    metalness: 0.04
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.3,
    metalness: 0.05
  });
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.18,
    metalness: 0.1
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.2,
    metalness: 0.85
  });

  if (shadowTex) {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.5),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    group.add(shadowPlane);
  }

  // Primary silhouette: sleek swan body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 16), whiteMat);
  body.scale.set(0.88, 0.78, 1.45);
  body.position.y = 0.72;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Graceful tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 10), whiteMat);
  tail.position.set(0, 0.95, -1.25);
  tail.rotation.x = -Math.PI * 0.38;
  tail.castShadow = true;
  group.add(tail);

  // Smooth S-Curve Neck via TubeGeometry
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.9, 0.78),
    new THREE.Vector3(0, 1.45, 0.98),
    new THREE.Vector3(0, 1.98, 0.86),
    new THREE.Vector3(0, 2.42, 1.02)
  ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 16, 0.19, 12, false);
  const neckMesh = new THREE.Mesh(neckGeo, whiteMat);
  neckMesh.castShadow = true;
  group.add(neckMesh);

  // Swan head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), whiteMat);
  head.scale.set(0.9, 0.9, 1.15);
  head.position.set(0, 2.48, 1.08);
  head.castShadow = true;
  group.add(head);

  // Beak + basal knob
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 10), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 2.42, 1.48);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), blackMat);
  knob.position.set(0, 2.52, 1.34);
  group.add(beak, knob);

  // Eyes
  [-0.16, 0.16].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), blackMat);
    eye.position.set(ex, 2.54, 1.28);
    group.add(eye);
  });

  // Majestic layered wings
  const leftWing = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), whiteMat);
  leftWing.scale.set(0.28, 0.72, 1.45);
  leftWing.position.set(-0.72, 1.02, -0.15);
  leftWing.rotation.z = 0.25;
  leftWing.castShadow = true;

  const rightWing = leftWing.clone();
  rightWing.position.x = 0.72;
  rightWing.rotation.z = -0.25;
  group.add(leftWing, rightWing);

  // Feet
  const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.4), blackMat);
  leftFoot.position.set(-0.3, 0.05, 0);
  const rightFoot = leftFoot.clone();
  rightFoot.position.x = 0.3;
  group.add(leftFoot, rightFoot);

  // Brushed gold crown
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 10, 20), goldMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.set(0, 2.86, 1.05);
  group.add(crown);

  group.scale.setScalar(scale);
  group.userData = { leftWing, rightWing, leftFoot, rightFoot, head } satisfies BirdRig;
  return group;
}

export function createRoosterModel(shadowTex?: THREE.CanvasTexture): THREE.Group {
  const group = createDucklingModel(0xdc2626, 1.15, shadowTex);
  const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 });
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.38), combMat);
  comb.position.set(0, 1.72, 0.45);
  comb.castShadow = true;
  group.add(comb);
  return group;
}

export function createObjectiveBeacon(colorHex = 0xf59e0b): THREE.Group {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.5, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.85, 6.5, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  beam.position.y = 3.25;

  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 0.9, 6),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.35,
      roughness: 0.3
    })
  );
  arrow.rotation.x = Math.PI;
  arrow.position.y = 3.4;

  group.add(ring, beam, arrow);
  group.userData = { ring, arrow } satisfies BeaconRig;
  return group;
}
