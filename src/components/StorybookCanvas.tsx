import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SoundEngine, VoiceNarrator } from '../audio/soundEngine';
import {
  CHAPTERS,
  ChapterId,
  InteractTarget,
  KNOWLEDGE_STARS_DATA,
  StoryModalData
} from '../data/gameData';
import {
  BeaconRig,
  BirdRig,
  POND_RADIUS,
  WORLD_LIMIT,
  createContactShadowTexture,
  createDucklingModel,
  createObjectiveBeacon,
  createRoosterModel,
  createSwanModel
} from '../scene/worldModels';

export type MoveDirection = 'up' | 'down' | 'left' | 'right';

export interface SceneController {
  loadChapter: (chNum: ChapterId, showIntro?: boolean) => void;
  setMoveKey: (dir: MoveDirection, pressed: boolean) => void;
  doQuackJump: () => void;
  doInteract: () => void;
  resetAll: () => void;
}

export interface StorybookCallbacks {
  onChapterChanged: (ch: ChapterId, objective: string, subtitle: string) => void;
  onHudUpdate: (objective: string, subtitle?: string) => void;
  onAddReward: (points: number, empathy: number) => void;
  onCompleteChapter: (ch: ChapterId) => void;
  onOpenStoryModal: (data: StoryModalData) => void;
  onOpenQuiz: () => void;
  onShowToast: (msg: string) => void;
  onInteractPromptChange: (prompt: string | null) => void;
  onControllerReady: (ctrl: SceneController) => void;
}

interface Props {
  started: boolean;
  modalOpen: boolean;
  sound: SoundEngine;
  narrator: VoiceNarrator;
  callbacks: StorybookCallbacks;
}

interface CollectibleItem {
  mesh: THREE.Group;
  collected: boolean;
  type: 'star' | 'winter';
  index: number;
}

// Pre-allocated vectors for zero-GC animation loop
const _tempColor = new THREE.Color();

export function StorybookCanvas({ started, modalOpen, sound, narrator, callbacks }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const startedRef = useRef(started);
  const modalOpenRef = useRef(modalOpen);
  const callbacksRef = useRef(callbacks);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader, llvmpipe, WARP) for rendering-cost pacing
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8fd3fe);
    scene.fog = new THREE.FogExp2(0x8fd3fe, 0.011);

    // Mandatory studio environment reflections for PBR materials
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(0, 8, 16);

    // Three-point outdoor daylight rig: warm sun + cool hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x4d7c0f, 0.85);
    hemiLight.position.set(0, 40, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff5d6, 1.15);
    dirLight.position.set(18, 28, 16);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 85;
    const d = 32;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);

    // Rim fill from opposite angle
    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.35);
    rimLight.position.set(-16, 14, -18);
    scene.add(rimLight);

    // Warm shelter point light (Chapter 3)
    const shelterLight = new THREE.PointLight(0xff9d3b, 0, 14, 2);
    shelterLight.position.set(-16, 2.5, -14);
    scene.add(shelterLight);

    // =========================================================================
    // WORLD TERRAIN & NATURAL PERIMETER (no floating box edges)
    // =========================================================================
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x6abf69,
      roughness: 0.92,
      metalness: 0.0
    });
    const groundGeo = new THREE.RingGeometry(POND_RADIUS - 0.8, 95, 56);
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = 0.02;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const pondBedMat = new THREE.MeshStandardMaterial({
      color: 0x1e4e8c,
      roughness: 0.95,
      metalness: 0.0
    });
    const pondBed = new THREE.Mesh(new THREE.CircleGeometry(POND_RADIUS + 0.5, 44), pondBedMat);
    pondBed.rotation.x = -Math.PI / 2;
    pondBed.position.y = -0.45;
    pondBed.receiveShadow = true;
    scene.add(pondBed);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.12,
      roughness: 0.12,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.82
    });
    const waterMesh = new THREE.Mesh(new THREE.CircleGeometry(POND_RADIUS + 0.2, 42), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = -0.05;
    waterMesh.receiveShadow = true;
    scene.add(waterMesh);

    // Shore stones using InstancedMesh (>20 stones)
    const rockGeo = new THREE.DodecahedronGeometry(0.55, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.85,
      flatShading: true
    });
    const ROCK_COUNT = 26;
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, ROCK_COUNT);
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ROCK_COUNT; i++) {
      const angle = (i / ROCK_COUNT) * Math.PI * 2 + (i % 3) * 0.07;
      const rad = POND_RADIUS + 0.35 + (i % 4) * 0.26;
      const s = 0.75 + (i % 5) * 0.14;
      dummy.position.set(Math.cos(angle) * rad, 0.14, Math.sin(angle) * rad);
      dummy.rotation.set(0, angle * 1.7, 0);
      dummy.scale.set(s * 1.2, s * 0.55, s);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
      _tempColor.setHex(i % 2 === 0 ? 0x94a3b8 : 0x7c8ea3);
      rockInst.setColorAt(i, _tempColor);
    }
    rockInst.computeBoundingSphere();
    scene.add(rockInst);

    // Lily pads & lotus flowers
    const lilyPads: { mesh: THREE.Group; phase: number }[] = [];
    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.48 });
    const lilyCoords: [number, number][] = [
      [4.5, 3.2],
      [-5.2, 4.1],
      [6.2, -4.5],
      [-4.8, -5.8],
      [1.5, -7.8],
      [-8.0, 0.5],
      [8.2, 1.2]
    ];
    lilyCoords.forEach(([x, z], idx) => {
      const group = new THREE.Group();
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.9, 0.06, 16, 1, false, 0.3, Math.PI * 1.85),
        lilyMat
      );
      pad.receiveShadow = true;
      group.add(pad);
      if (idx % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.3, 6), lotusMat);
        flower.position.y = 0.18;
        flower.rotation.x = Math.PI;
        group.add(flower);
      }
      group.position.set(x, 0, z);
      group.rotation.y = idx * 1.1;
      scene.add(group);
      lilyPads.push({ mesh: group, phase: idx * 0.9 });
    });

    // Reeds around pond
    const reedStemMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });
    const reedTopMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      if (Math.abs(angle - Math.PI * 0.5) < 0.35) continue;
      const r = POND_RADIUS + 0.9 + (i % 3) * 0.45;
      const reedGroup = new THREE.Group();
      const h = 1.2 + (i % 4) * 0.24;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, h, 5), reedStemMat);
      stem.position.y = h / 2;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.35, 6), reedTopMat);
      top.position.y = h - 0.15;
      reedGroup.add(stem, top);
      reedGroup.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      reedGroup.rotation.z = ((i % 5) - 2) * 0.05;
      scene.add(reedGroup);
    }

    // Stylized Trees (natural grove perimeter beyond playable zone)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.92 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8, flatShading: true });
    const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.72, flatShading: true });

    const treePositions: [number, number][] = [
      [-19, -8], [-22, 4], [-18, 16], [-9, 21], [8, 22], [19, 17],
      [23, 3], [21, -11], [14, -20], [2, -23], [-10, -22], [-24, -18],
      [26, -2], [-26, 11], [12, 26], [-15, 25], [-31, -5], [31, 9],
      [-28, 24], [27, -23], [0, -32], [18, -30], [-19, -30], [32, -14]
    ];
    treePositions.forEach(([x, z], idx) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 2.8, 7), trunkMat);
      trunk.position.y = 1.4;
      trunk.castShadow = true;
      tree.add(trunk);

      const isBlossom = idx % 3 === 0;
      const mat = isBlossom ? blossomMat : foliageMat;
      const crown1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.2, 7), mat);
      crown1.position.y = 3.5;
      crown1.castShadow = true;
      const crown2 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 7), mat);
      crown2.position.y = 5.2;
      crown2.castShadow = true;
      tree.add(crown1, crown2);

      const scale = 0.85 + (idx % 4) * 0.15;
      tree.scale.setScalar(scale);
      tree.position.set(x, 0, z);
      scene.add(tree);
    });

    // Clouds
    const clouds: THREE.Group[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      transparent: true,
      opacity: 0.9
    });
    for (let i = 0; i < 8; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.4 + ((i + j) % 3) * 0.3, 10, 8), cloudMat);
        puff.position.set((j - 1.5) * 1.3, ((j % 2) - 0.5) * 0.4, ((i % 2) - 0.5) * 0.6);
        cloud.add(puff);
      }
      cloud.position.set((i - 4) * 9, 18 + (i % 3) * 2.5, ((i * 13) % 50) - 25);
      scene.add(cloud);
      clouds.push(cloud);
    }

    // Farmyard Props (Chapter 2)
    const farmGroup = new THREE.Group();
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.88 });
    for (let i = 0; i < 6; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.5, 0.25), fenceMat);
      post.position.set(12 + i * 2.2, 0.75, -13);
      post.castShadow = true;
      farmGroup.add(post);
    }
    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.18, 0.14), fenceMat);
    rail1.position.set(17.5, 1.15, -13);
    const rail2 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.18, 0.14), fenceMat);
    rail2.position.set(17.5, 0.55, -13);
    farmGroup.add(rail1, rail2);

    const hayMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.95 });
    const hay = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.5, 14), hayMat);
    hay.rotation.z = Math.PI / 2;
    hay.position.set(19.5, 1.1, -10.5);
    hay.castShadow = true;
    farmGroup.add(hay);
    scene.add(farmGroup);

    // Cozy Winter Shelter Cabin (Chapter 3)
    const shelterGroup = new THREE.Group();
    const cabinWall = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.8, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
    );
    cabinWall.position.y = 1.4;
    cabinWall.castShadow = true;
    const cabinRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 2.2, 4),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 })
    );
    cabinRoof.position.y = 3.8;
    cabinRoof.rotation.y = Math.PI / 4;
    cabinRoof.castShadow = true;
    const cabinDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.8, 0.15),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.7,
        roughness: 0.4
      })
    );
    cabinDoor.position.set(0, 0.9, 1.8);
    shelterGroup.add(cabinWall, cabinRoof, cabinDoor);
    shelterGroup.position.set(-16, 0, -14);
    shelterGroup.rotation.y = Math.PI * 0.25;
    shelterGroup.visible = false;
    scene.add(shelterGroup);

    // Nest & Eggs (Chapter 1)
    const nestGroup = new THREE.Group();
    const nestBase = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.45, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.95 })
    );
    nestBase.rotation.x = Math.PI / 2;
    nestBase.position.y = 0.25;
    nestBase.castShadow = true;
    nestGroup.add(nestBase);

    const eggs: THREE.Mesh[] = [];
    const eggCoords: [number, number][] = [
      [-0.45, 0.35],
      [0.45, 0.35],
      [0, -0.45],
      [0.1, 0.15]
    ];
    eggCoords.forEach(([ex, ez], idx) => {
      const isBigGrey = idx === 3;
      const eggMat = new THREE.MeshStandardMaterial({
        color: isBigGrey ? 0xd1d5db : 0xfef3c7,
        roughness: 0.38
      });
      const egg = new THREE.Mesh(new THREE.SphereGeometry(isBigGrey ? 0.38 : 0.28, 14, 14), eggMat);
      egg.scale.set(1, 1.35, 1);
      egg.position.set(ex, 0.45, ez);
      egg.castShadow = true;
      nestGroup.add(egg);
      eggs.push(egg);
    });
    nestGroup.position.set(0, 0, 14.5);
    scene.add(nestGroup);

    // =========================================================================
    // CHARACTERS & NPCS
    // =========================================================================
    const shadowTex = createContactShadowTexture();

    const playerGroup = new THREE.Group();
    const ducklingMesh = createDucklingModel(0x9ca3af, 1.0, shadowTex);
    const swanMesh = createSwanModel(1.0, shadowTex);
    swanMesh.visible = false;
    playerGroup.add(ducklingMesh, swanMesh);
    playerGroup.position.set(0, 0, 17.5);
    scene.add(playerGroup);

    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const rippleRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.85, 24), rippleMat);
    rippleRing.rotation.x = -Math.PI / 2;
    rippleRing.position.y = 0.03;
    rippleRing.visible = false;
    scene.add(rippleRing);

    const motherDuck = createDucklingModel(0xd97706, 1.35, shadowTex);
    motherDuck.position.set(-2.6, 0, 14.5);
    motherDuck.rotation.y = Math.PI * 0.4;
    scene.add(motherDuck);

    const yellowDucklings: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const yd = createDucklingModel(0xfacc15, 0.65, shadowTex);
      yd.position.set(-3.8 + i * 1.1, 0, 13.0 - (i % 2) * 0.8);
      yd.visible = false;
      scene.add(yd);
      yellowDucklings.push(yd);
    }

    const teasingRooster = createRoosterModel(shadowTex);
    teasingRooster.position.set(14.5, 0, -9.5);
    teasingRooster.rotation.y = -Math.PI * 0.65;
    teasingRooster.visible = false;
    scene.add(teasingRooster);

    const teasingGoose = createDucklingModel(0xfef08a, 1.25, shadowTex);
    teasingGoose.position.set(16.8, 0, -8.2);
    teasingGoose.rotation.y = -Math.PI * 0.75;
    teasingGoose.visible = false;
    scene.add(teasingGoose);

    const oldSwan = createSwanModel(1.15, shadowTex);
    oldSwan.position.set(-5.5, -0.1, -4.5);
    oldSwan.rotation.y = Math.PI * 0.25;
    oldSwan.visible = false;
    scene.add(oldSwan);

    // =========================================================================
    // PARTICLES & OBJECTIVE BEACONS
    // =========================================================================
    const PARTICLE_COUNT = 260;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 60;
      particlePos[i * 3 + 1] = Math.random() * 20;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffb7c5,
      size: 0.35,
      transparent: true,
      opacity: 0.85
    });
    const weatherParticles = new THREE.Points(particleGeo, particleMat);
    scene.add(weatherParticles);

    const MAGIC_COUNT = 80;
    const magicGeo = new THREE.BufferGeometry();
    const magicPos = new Float32Array(MAGIC_COUNT * 3);
    magicGeo.setAttribute('position', new THREE.BufferAttribute(magicPos, 3));
    const magicMat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.45,
      transparent: true,
      opacity: 0.95
    });
    const magicParticles = new THREE.Points(magicGeo, magicMat);
    magicParticles.visible = false;
    scene.add(magicParticles);

    const mainBeacon = createObjectiveBeacon(0xf59e0b);
    scene.add(mainBeacon);

    const collectiblesGroup = new THREE.Group();
    scene.add(collectiblesGroup);
    let activeCollectibles: CollectibleItem[] = [];

    function clearCollectibles() {
      while (collectiblesGroup.children.length > 0) {
        collectiblesGroup.remove(collectiblesGroup.children[0]);
      }
      activeCollectibles = [];
    }

    function spawnStarCollectibles() {
      clearCollectibles();
      const coords: [number, number, number][] = [
        [6.5, 0.8, 3.5],
        [-6.8, 0.8, 1.5],
        [0.5, 0.8, -6.5]
      ];
      coords.forEach(([x, y, z], idx) => {
        const g = new THREE.Group();
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xd97706,
            emissiveIntensity: 0.45,
            roughness: 0.25,
            metalness: 0.6
          })
        );
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.8, 1.05, 20),
          new THREE.MeshBasicMaterial({
            color: 0xfde047,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.75,
            depthWrite: false
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = -0.6;
        g.add(star, halo);
        g.position.set(x, y, z);
        collectiblesGroup.add(g);
        activeCollectibles.push({ mesh: g, collected: false, type: 'star', index: idx });
      });
    }

    function spawnWinterCollectibles() {
      clearCollectibles();
      const coords: [number, number, number][] = [
        [14.5, 0.7, 7.5],
        [-15.5, 0.7, 8.5],
        [5.0, 0.7, -15.5]
      ];
      coords.forEach(([x, y, z], idx) => {
        const g = new THREE.Group();
        const twig = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
        );
        twig.rotation.z = Math.PI / 3;
        const berryMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0x991b1b,
          emissiveIntensity: 0.45,
          roughness: 0.3
        });
        const berry1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), berryMat);
        berry1.position.set(0.25, 0.2, 0.1);
        const berry2 = berry1.clone();
        berry2.position.set(-0.2, 0.15, -0.15);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.8, 1.05, 18),
          new THREE.MeshBasicMaterial({
            color: 0xfb923c,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = -0.55;
        g.add(twig, berry1, berry2, ring);
        g.position.set(x, y, z);
        collectiblesGroup.add(g);
        activeCollectibles.push({ mesh: g, collected: false, type: 'winter', index: idx });
      });
    }

    // =========================================================================
    // MUTABLE SIMULATION STATE (isolated from React re-renders)
    // =========================================================================
    const sim = {
      chapter: 1 as ChapterId,
      isSwan: false,
      transforming: false,
      transformTimer: 0,
      ch1EggsHatched: false,
      ch1StarsCollected: 0,
      ch2DialogDone: false,
      ch3ItemsCollected: 0,
      ch3ShelterReached: false,
      ch4Transformed: false,
      ch4OldSwanMet: false,
      keys: { up: false, down: false, left: false, right: false },
      camYaw: 0,
      camPitch: 0.42,
      camDist: 10.5,
      isDragging: false,
      lastPointerX: 0,
      lastPointerY: 0,
      activeTarget: null as InteractTarget,
      lastPromptText: null as string | null,
      playerVelY: 0,
      wingFlapBoost: 0,
      wasInWater: false
    };

    function applySeasonVisuals(chapter: ChapterId) {
      const fog = scene.fog as THREE.FogExp2;
      const bg = scene.background as THREE.Color;
      if (chapter === 1) {
        bg.setHex(0x8fd3fe);
        fog.color.setHex(0x8fd3fe);
        fog.density = 0.011;
        groundMat.color.setHex(0x6abf69);
        waterMat.color.setHex(0x38bdf8);
        waterMat.opacity = 0.82;
        foliageMat.color.setHex(0x2e7d32);
        blossomMat.color.setHex(0xf9a8d4);
        particleMat.color.setHex(0xffb7c5);
        particleMat.size = 0.34;
        shelterLight.intensity = 0;
        dirLight.color.setHex(0xfff5d6);
        dirLight.intensity = 1.15;
        sound.bgmMode = 'spring';
      } else if (chapter === 2) {
        bg.setHex(0xbae6fd);
        fog.color.setHex(0xdbeafe);
        fog.density = 0.01;
        groundMat.color.setHex(0x84cc16);
        waterMat.color.setHex(0x38bdf8);
        waterMat.opacity = 0.84;
        foliageMat.color.setHex(0x4d7c0f);
        blossomMat.color.setHex(0xfde047);
        particleMat.color.setHex(0xfef08a);
        particleMat.size = 0.28;
        shelterLight.intensity = 0;
        dirLight.color.setHex(0xffe8a3);
        dirLight.intensity = 1.2;
        sound.bgmMode = 'spring';
      } else if (chapter === 3) {
        bg.setHex(0xcbd5e1);
        fog.color.setHex(0xdbeafe);
        fog.density = 0.018;
        groundMat.color.setHex(0xf1f5f9);
        waterMat.color.setHex(0x93c5fd);
        waterMat.opacity = 0.92;
        foliageMat.color.setHex(0x64748b);
        blossomMat.color.setHex(0xe2e8f0);
        particleMat.color.setHex(0xffffff);
        particleMat.size = 0.42;
        shelterLight.intensity = 3.2;
        dirLight.color.setHex(0xe0f2fe);
        dirLight.intensity = 0.95;
        sound.bgmMode = 'winter';
      } else {
        bg.setHex(0xfde68a);
        fog.color.setHex(0xfef3c7);
        fog.density = 0.009;
        groundMat.color.setHex(0x4ade80);
        waterMat.color.setHex(0x22d3ee);
        waterMat.opacity = 0.82;
        foliageMat.color.setHex(0x16a34a);
        blossomMat.color.setHex(0xf472b6);
        particleMat.color.setHex(0xfbcfe8);
        particleMat.size = 0.4;
        shelterLight.intensity = 0;
        dirLight.color.setHex(0xffedd5);
        dirLight.intensity = 1.22;
        sound.bgmMode = 'magic';
      }
    }

    function setPlayerForm(isSwan: boolean) {
      sim.isSwan = isSwan;
      ducklingMesh.visible = !isSwan;
      swanMesh.visible = isSwan;
    }

    function loadChapter(chNum: ChapterId, showIntro = true) {
      sim.chapter = chNum;
      sim.activeTarget = null;
      sim.lastPromptText = null;
      callbacksRef.current.onInteractPromptChange(null);
      clearCollectibles();
      applySeasonVisuals(chNum);

      nestGroup.visible = chNum === 1;
      motherDuck.visible = chNum === 1;
      yellowDucklings.forEach((yd) => {
        yd.visible = chNum === 1 && sim.ch1EggsHatched;
      });
      farmGroup.visible = chNum === 2;
      teasingRooster.visible = chNum === 2;
      teasingGoose.visible = chNum === 2;
      shelterGroup.visible = chNum === 3;
      oldSwan.visible = chNum >= 4;

      if (chNum === 1) {
        setPlayerForm(false);
        playerGroup.position.set(0, 0, 17.8);
        playerGroup.rotation.y = Math.PI;
        if (!sim.ch1EggsHatched) {
          eggs.forEach((e) => {
            e.visible = true;
          });
          mainBeacon.visible = true;
          mainBeacon.position.set(0, 0, 14.5);
          callbacksRef.current.onChapterChanged(
            1,
            'Dekati sarang bercahaya & tekan E untuk menetaskan telur!',
            'Musim semi tiba di tepi kolam! Dekati sarang Ibu Bebek untuk memulai cerita.'
          );
        } else if (sim.ch1StarsCollected < 3) {
          eggs.forEach((e) => {
            e.visible = false;
          });
          spawnStarCollectibles();
          mainBeacon.visible = false;
          callbacksRef.current.onChapterChanged(
            1,
            `Berenang & kumpulkan Bintang Pengetahuan (${sim.ch1StarsCollected}/3)`,
            'Ayo berenang ke kolam dan kumpulkan 3 Bintang Pengetahuan!'
          );
        } else {
          mainBeacon.visible = false;
          callbacksRef.current.onChapterChanged(
            1,
            'Bab 1 Selesai! Lanjut ke Bab 2 melalui Peta Storyboard.',
            'Hebat! Kamu telah menyelesaikan Bab 1.'
          );
        }
        if (showIntro) {
          narrator.speak(
            'Bab satu: Penetasan di Tepi Kolam. Dekati sarang bercahaya dan tekan tombol Aksi untuk menetaskan telur.'
          );
        }
      } else if (chNum === 2) {
        setPlayerForm(false);
        playerGroup.position.set(5, 0, -14.5);
        playerGroup.rotation.y = Math.PI * 0.4;
        mainBeacon.visible = !sim.ch2DialogDone;
        mainBeacon.position.set(15.2, 0, -9.0);
        callbacksRef.current.onChapterChanged(
          2,
          'Temui hewan peternakan di dekat pagar kayu & tekan E.',
          'Si Itik berjalan ke peternakan. Namun, Ayam Jago dan Angsa Peternakan tampak menatapnya heran...'
        );
        if (showIntro) {
          narrator.speak(
            'Bab dua: Ujian di Peternakan. Temui Ayam Jago di dekat pagar kayu untuk belajar tentang empati dan anti perundungan.'
          );
        }
      } else if (chNum === 3) {
        setPlayerForm(false);
        playerGroup.position.set(0, 0, 16.5);
        playerGroup.rotation.y = Math.PI;
        if (sim.ch3ItemsCollected < 3) {
          spawnWinterCollectibles();
          mainBeacon.visible = false;
          callbacksRef.current.onChapterChanged(
            3,
            `Kumpulkan ranting & beri hangat di salju (${sim.ch3ItemsCollected}/3)`,
            'Musim dingin yang membeku telah tiba! Kumpulkan 3 ranting beri hangat sebelum menuju pondok.'
          );
        } else {
          mainBeacon.visible = true;
          mainBeacon.position.set(-14.5, 0, -12.5);
          callbacksRef.current.onChapterChanged(
            3,
            'Menuju Pondok Hangat bercahaya & tekan E!',
            'Semua ranting terkumpul! Cepat menuju pondok kayu hangat yang bercahaya.'
          );
        }
        if (showIntro) {
          narrator.speak(
            'Bab tiga: Bertahan di Musim Dingin. Kumpulkan tiga ranting beri hangat di salju lalu capai pondok hangat.'
          );
        }
      } else if (chNum === 4) {
        setPlayerForm(sim.ch4Transformed);
        playerGroup.position.set(0, 0, 14.2);
        playerGroup.rotation.y = Math.PI;
        mainBeacon.visible = true;
        if (!sim.ch4Transformed) {
          mainBeacon.position.set(0, 0, 0);
          callbacksRef.current.onChapterChanged(
            4,
            'Berenang ke tengah danau bercahaya untuk melihat bayanganmu!',
            'Musim semi kembali mekar! Berenanglah ke titik cermin air berkilau di tengah danau.'
          );
          if (showIntro) {
            narrator.speak(
              'Bab empat: Keajaiban Musim Semi. Berenanglah ke tengah danau bercahaya untuk melihat bayanganmu di air.'
            );
          }
        } else {
          mainBeacon.position.set(-5.5, 0, -4.5);
          callbacksRef.current.onChapterChanged(
            4,
            'Temui Angsa Tua Bijaksana & tekan E untuk lanjut ke Kuis!',
            'Kamu telah berubah menjadi Angsa Putih yang anggun! Temui Angsa Tua Bijaksana.'
          );
        }
      } else if (chNum === 5) {
        setPlayerForm(true);
        playerGroup.position.set(2.5, 0, 2.5);
        mainBeacon.visible = false;
        callbacksRef.current.onChapterChanged(
          5,
          `Selesaikan ${CHAPTERS[4].title} (5 Pertanyaan)`,
          'Saatnya menguji pemahamanmu tentang kisah, empati, dan fakta alam bebek serta angsa!'
        );
        callbacksRef.current.onOpenQuiz();
      }
    }

    // Story Interactions
    function triggerHatchEggs() {
      sound.playEggCrack();
      sim.ch1EggsHatched = true;
      eggs.forEach((e) => {
        e.visible = false;
      });
      yellowDucklings.forEach((yd) => {
        yd.visible = true;
      });
      callbacksRef.current.onAddReward(50, 10);
      spawnStarCollectibles();
      mainBeacon.visible = false;

      callbacksRef.current.onOpenStoryModal({
        icon: '🐣',
        tag: 'Bab 1 · Penetasan',
        title: 'Telur-Telur Menetas!',
        body: 'Tiga anak bebek kuning yang mungil menetas lebih dulu. Lalu, telur terbesar retak dan keluarlah Si Itik Kelabu yang lebih besar! Ibu Bebek tersenyum hangat: "Walau bulumu kelabu, kamu tetap anak yang istimewa."',
        lesson: 'Menghargai Perbedaan: Setiap makhluk hidup lahir dengan keunikan masing-masing.',
        actions: [
          {
            label: 'Ayo Berenang & Kumpulkan 3 Bintang Pengetahuan!',
            variant: 'amber',
            onClick: () => {
              callbacksRef.current.onHudUpdate(
                'Berenang di kolam & kumpulkan Bintang Pengetahuan (0/3)',
                'Arahkan Si Itik ke dalam kolam untuk mengambil 3 Bintang Pengetahuan bercahaya!'
              );
            }
          }
        ]
      });
    }

    function triggerFarmDialogueStep2(wasEmpathetic: boolean) {
      callbacksRef.current.onOpenStoryModal({
        icon: '🤝',
        tag: 'Bab 2 · Refleksi Anti-Perundungan (2/2)',
        title: wasEmpathetic ? 'Respon Penuh Percaya Diri!' : 'Mari Berpikir Sejenak...',
        body: wasEmpathetic
          ? 'Luar biasa! Membalas ejekan dengan kata-kata tenang dan tegas menunjukkan keberanian tanpa menyakiti orang lain. Meski hewan peternakan belum mengerti, Si Itik memilih pergi mencari tempat yang lebih ramah.'
          : 'Membalas ejekan dengan amarah justru membuat pertengkaran makin besar. Ingat ya, kita bisa menolak perundungan dengan tegas namun tetap sopan, lalu mencari teman yang saling menghargai.',
        lesson: 'Anti-Perundungan & Empati: Tolak ejekan dengan tenang, jangan ikut merundung, dan jaga perasaan sesama.',
        actions: [
          {
            label: 'Lanjut ke Bab 3: Bertahan di Musim Dingin',
            variant: 'sky',
            onClick: () => {
              sim.ch2DialogDone = true;
              callbacksRef.current.onCompleteChapter(2);
              loadChapter(3, true);
            }
          }
        ]
      });
    }

    function triggerFarmDialogueStep1() {
      sound.playQuack(false);
      callbacksRef.current.onOpenStoryModal({
        icon: '🐓',
        tag: 'Bab 2 · Dialog Interaktif (1/2)',
        title: 'Ejekan di Peternakan',
        body: 'Ayam Jago berkokok keras: "Haha! Lihat itik abu-abu aneh itu! Lehernya panjang dan bulunya tidak kuning seperti bebek lain. Pergi sana!" Bagaimana respon terbaik Si Itik?',
        actions: [
          {
            label: 'A. Menjawab dengan tenang: "Berbeda itu tidak salah. Semua makhluk punya keunikan."',
            variant: 'emerald',
            onClick: () => {
              sound.playChime();
              callbacksRef.current.onAddReward(60, 20);
              triggerFarmDialogueStep2(true);
            }
          },
          {
            label: 'B. Membalas mengejek Ayam Jago agar ia merasa kesal juga.',
            variant: 'amber',
            onClick: () => {
              sound.playQuizTone(false);
              callbacksRef.current.onAddReward(20, 5);
              triggerFarmDialogueStep2(false);
            }
          }
        ]
      });
    }

    function triggerShelterReached() {
      sound.playChime();
      sim.ch3ShelterReached = true;
      callbacksRef.current.onCompleteChapter(3);
      callbacksRef.current.onAddReward(80, 20);

      callbacksRef.current.onOpenStoryModal({
        icon: '🏡',
        tag: 'Bab 3 · Ketangguhan',
        title: 'Berhasil Melewati Musim Dingin!',
        body: 'Dengan ranting dan buah beri hangat yang kamu kumpulkan, Si Itik akhirnya tiba di pondok kayu yang hangat. Meski badai salju terasa berat, ia tidak pernah menyerah hingga fajar musim semi datang.',
        lesson: 'Ketangguhan (Resilience): Kesabaran dan usaha pantang menyerah akan membawamu melewati masa-masa sulit.',
        actions: [
          {
            label: 'Lanjut ke Bab 4: Keajaiban Musim Semi',
            variant: 'pink',
            onClick: () => loadChapter(4, true)
          }
        ]
      });
    }

    function triggerSwanTransformation() {
      if (sim.transforming || sim.ch4Transformed) return;
      sim.transforming = true;
      sim.transformTimer = 0;
      sound.playTransformFanfare();
      magicParticles.visible = true;
      callbacksRef.current.onShowToast('✨ Keajaiban Musim Semi! Si Itik sedang bertransformasi...');
      narrator.speak('Lihatlah bayangan di air danau! Bulu kelabu itu berubah menjadi sayap putih berkilau!');
    }

    function finishSwanTransformation() {
      sim.transforming = false;
      sim.ch4Transformed = true;
      magicParticles.visible = false;
      setPlayerForm(true);
      callbacksRef.current.onAddReward(100, 20);
      mainBeacon.position.set(-5.5, 0, -4.5);

      callbacksRef.current.onOpenStoryModal({
        icon: '🦢',
        tag: 'Bab 4 · Transformasi Ajaib',
        title: 'Ternyata Aku Seekor Angsa Putih!',
        body: 'Di permukaan danau yang bening, Si Itik melihat sosok Angsa Putih berleher panjang yang sangat anggun! Ia bukan "itik buruk rupa", melainkan anak angsa yang baru saja mekar dewasa.',
        lesson: 'Percaya Diri: Jangan pernah meremehkan dirimu sendiri. Setiap anak memiliki waktu bersinarnya masing-masing.',
        actions: [
          {
            label: 'Temui Angsa Tua Bijaksana di Danau',
            variant: 'amber',
            onClick: () => {
              callbacksRef.current.onHudUpdate(
                'Berenang menemui Angsa Tua Bijaksana & tekan E!',
                'Angsa Tua Bijaksana melambaikan sayap menyambutmu di danau!'
              );
            }
          }
        ]
      });
    }

    function triggerOldSwanGreeting() {
      sound.playQuack(true);
      sim.ch4OldSwanMet = true;
      callbacksRef.current.onCompleteChapter(4);
      callbacksRef.current.onAddReward(50, 10);

      callbacksRef.current.onOpenStoryModal({
        icon: '👑',
        tag: 'Bab 4 · Sambutan Kawanan Angsa',
        title: 'Selamat Datang di Rumahmu, Angsa Muda!',
        body: 'Angsa Tua Bijaksana berkata: "Kebaikan hatimu saat menghadapi ejekan dan ketangguhanmu di musim dingin membuatmu jauh lebih indah daripada sekadar bulu putihmu. Sekarang, mari uji pengetahuanmu di Bab 5!"',
        lesson: 'Keindahan sejati terpancar dari hati yang rendah hati, ramah, dan penuh empati.',
        actions: [
          {
            label: 'Mulai Bab 5: Kuis & Lencana Penyelesaian',
            variant: 'purple',
            onClick: () => loadChapter(5, false)
          }
        ]
      });
    }

    function doQuackJump() {
      if (!startedRef.current || modalOpenRef.current) return;
      sound.playQuack(sim.isSwan);
      sim.wingFlapBoost = 1.0;
      if (playerGroup.position.y <= 0.08) {
        sim.playerVelY = 0.22;
        const distFromCenter = Math.hypot(playerGroup.position.x, playerGroup.position.z);
        if (distFromCenter < POND_RADIUS) sound.playSplash();
      }
    }

    function doInteract() {
      if (!startedRef.current || modalOpenRef.current || sim.transforming) return;
      if (!sim.activeTarget) {
        doQuackJump();
        return;
      }
      sound.playButtonClick();
      if (sim.activeTarget === 'nest') triggerHatchEggs();
      else if (sim.activeTarget === 'farm') triggerFarmDialogueStep1();
      else if (sim.activeTarget === 'shelter') triggerShelterReached();
      else if (sim.activeTarget === 'reflect') triggerSwanTransformation();
      else if (sim.activeTarget === 'oldSwan') triggerOldSwanGreeting();
    }

    function resetAll() {
      sim.ch1EggsHatched = false;
      sim.ch1StarsCollected = 0;
      sim.ch2DialogDone = false;
      sim.ch3ItemsCollected = 0;
      sim.ch3ShelterReached = false;
      sim.ch4Transformed = false;
      sim.ch4OldSwanMet = false;
      sim.transforming = false;
      loadChapter(1, true);
    }

    callbacksRef.current.onControllerReady({
      loadChapter,
      setMoveKey: (dir, pressed) => {
        sim.keys[dir] = pressed;
      },
      doQuackJump,
      doInteract,
      resetAll
    });

    // =========================================================================
    // INPUT LISTENERS (Keyboard, Mouse Orbit, Touch Orbit)
    // =========================================================================
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') sim.keys.up = true;
      if (k === 's' || k === 'arrowdown') sim.keys.down = true;
      if (k === 'a' || k === 'arrowleft') sim.keys.left = true;
      if (k === 'd' || k === 'arrowright') sim.keys.right = true;
      if (k === ' ') {
        e.preventDefault();
        doQuackJump();
      }
      if (k === 'e') {
        e.preventDefault();
        doInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') sim.keys.up = false;
      if (k === 's' || k === 'arrowdown') sim.keys.down = false;
      if (k === 'a' || k === 'arrowleft') sim.keys.left = false;
      if (k === 'd' || k === 'arrowright') sim.keys.right = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      sim.isDragging = true;
      sim.lastPointerX = e.clientX;
      sim.lastPointerY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onMouseUp = () => {
      sim.isDragging = false;
      canvas.style.cursor = 'grab';
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!sim.isDragging) return;
      const dx = e.clientX - sim.lastPointerX;
      const dy = e.clientY - sim.lastPointerY;
      sim.lastPointerX = e.clientX;
      sim.lastPointerY = e.clientY;
      sim.camYaw -= dx * 0.0065;
      sim.camPitch = Math.max(0.18, Math.min(1.05, sim.camPitch + dy * 0.005));
    };

    const onWheel = (e: WheelEvent) => {
      sim.camDist = Math.max(6.5, Math.min(18, sim.camDist + e.deltaY * 0.008));
    };

    let touchOrbitId: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchOrbitId = e.touches[0].identifier;
        sim.lastPointerX = e.touches[0].clientX;
        sim.lastPointerY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === touchOrbitId) {
          const dx = t.clientX - sim.lastPointerX;
          const dy = t.clientY - sim.lastPointerY;
          sim.lastPointerX = t.clientX;
          sim.lastPointerY = t.clientY;
          sim.camYaw -= dx * 0.0065;
          sim.camPitch = Math.max(0.18, Math.min(1.05, sim.camPitch + dy * 0.005));
        }
      }
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize);

    // =========================================================================
    // PROXIMITY CHECKS & 60FPS ANIMATION LOOP
    // =========================================================================
    function checkProximityObjectives() {
      if (!startedRef.current || modalOpenRef.current || sim.transforming) {
        if (sim.lastPromptText !== null) {
          sim.lastPromptText = null;
          callbacksRef.current.onInteractPromptChange(null);
        }
        return;
      }

      const px = playerGroup.position.x;
      const pz = playerGroup.position.z;
      let target: InteractTarget = null;
      let promptMsg: string | null = null;

      if (sim.chapter === 1 && !sim.ch1EggsHatched) {
        if (Math.hypot(px, pz - 14.5) < 3.6) {
          target = 'nest';
          promptMsg = '🥚 Tekan [E] atau Klik untuk Menetaskan Telur!';
        }
      } else if (sim.chapter === 2 && !sim.ch2DialogDone) {
        if (Math.hypot(px - 15.2, pz - -9.0) < 4.5) {
          target = 'farm';
          promptMsg = '🐓 Tekan [E] atau Klik untuk Bicara dengan Hewan Peternakan!';
        }
      } else if (sim.chapter === 3 && sim.ch3ItemsCollected >= 3 && !sim.ch3ShelterReached) {
        if (Math.hypot(px - -14.5, pz - -12.5) < 4.5) {
          target = 'shelter';
          promptMsg = '🏡 Tekan [E] atau Klik untuk Masuk Pondok Hangat!';
        }
      } else if (sim.chapter === 4 && !sim.ch4Transformed) {
        if (Math.hypot(px, pz) < 3.4) {
          target = 'reflect';
          promptMsg = '✨ Tekan [E] atau Klik untuk Melihat Bayangan di Air!';
        }
      } else if (sim.chapter === 4 && sim.ch4Transformed && !sim.ch4OldSwanMet) {
        if (Math.hypot(px - -5.5, pz - -4.5) < 4.2) {
          target = 'oldSwan';
          promptMsg = '🦢 Tekan [E] atau Klik untuk Menyapa Angsa Tua Bijaksana!';
        }
      }

      sim.activeTarget = target;
      if (promptMsg !== sim.lastPromptText) {
        sim.lastPromptText = promptMsg;
        callbacksRef.current.onInteractPromptChange(promptMsg);
      }

      // Collectibles
      activeCollectibles.forEach((item) => {
        if (item.collected) return;
        const dist = Math.hypot(px - item.mesh.position.x, pz - item.mesh.position.z);
        if (dist < 1.85) {
          item.collected = true;
          item.mesh.visible = false;
          sound.playChime();
          callbacksRef.current.onAddReward(40, 10);

          if (item.type === 'star') {
            sim.ch1StarsCollected++;
            const info = KNOWLEDGE_STARS_DATA[item.index];
            const isDone = sim.ch1StarsCollected >= 3;
            if (isDone) callbacksRef.current.onCompleteChapter(1);

            callbacksRef.current.onOpenStoryModal({
              icon: '⭐',
              tag: `Bintang Pengetahuan ${sim.ch1StarsCollected}/3`,
              title: info.title,
              body: info.text,
              lesson: info.lesson,
              actions: [
                {
                  label: isDone ? 'Lanjut ke Bab 2: Ujian di Peternakan' : 'Lanjutkan Berenang',
                  variant: isDone ? 'emerald' : 'amber',
                  onClick: () => {
                    if (isDone) loadChapter(2, true);
                    else {
                      callbacksRef.current.onHudUpdate(
                        `Berenang & kumpulkan Bintang Pengetahuan (${sim.ch1StarsCollected}/3)`
                      );
                    }
                  }
                }
              ]
            });
          } else if (item.type === 'winter') {
            sim.ch3ItemsCollected++;
            callbacksRef.current.onShowToast(`🔥 Ranting & Beri Hangat terkumpul (${sim.ch3ItemsCollected}/3)!`);
            if (sim.ch3ItemsCollected >= 3) {
              mainBeacon.visible = true;
              mainBeacon.position.set(-14.5, 0, -12.5);
              callbacksRef.current.onHudUpdate(
                'Menuju Pondok Hangat bercahaya & tekan E!',
                'Semua ranting terkumpul! Cepat menuju pondok kayu hangat di sisi kiri danau.'
              );
              narrator.speak(
                'Hebat! Semua ranting hangat telah terkumpul. Sekarang bergegaslah menuju pondok kayu bercahaya.'
              );
            } else {
              callbacksRef.current.onHudUpdate(
                `Kumpulkan ranting & beri hangat di salju (${sim.ch3ItemsCollected}/3)`
              );
            }
          }
        }
      });
    }

    // Initialize season visuals and pre-warm shaders
    applySeasonVisuals(1);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // 1. Player Movement
      let moving = false;
      if (startedRef.current && !modalOpenRef.current && !sim.transforming) {
        const moveSpeed = sim.isSwan ? 8.2 : 6.8;
        let moveX = 0;
        let moveZ = 0;
        if (sim.keys.up) moveZ -= 1;
        if (sim.keys.down) moveZ += 1;
        if (sim.keys.left) moveX -= 1;
        if (sim.keys.right) moveX += 1;

        if (moveX !== 0 || moveZ !== 0) {
          moving = true;
          const len = Math.hypot(moveX, moveZ);
          moveX /= len;
          moveZ /= len;

          const sinY = Math.sin(sim.camYaw);
          const cosY = Math.cos(sim.camYaw);
          const worldDX = moveX * cosY + moveZ * sinY;
          const worldDZ = -moveX * sinY + moveZ * cosY;

          playerGroup.position.x += worldDX * moveSpeed * dt;
          playerGroup.position.z += worldDZ * moveSpeed * dt;

          const distFromOrigin = Math.hypot(playerGroup.position.x, playerGroup.position.z);
          if (distFromOrigin > WORLD_LIMIT) {
            playerGroup.position.x *= WORLD_LIMIT / distFromOrigin;
            playerGroup.position.z *= WORLD_LIMIT / distFromOrigin;
          }

          const targetAngle = Math.atan2(worldDX, worldDZ);
          let diff = targetAngle - playerGroup.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerGroup.rotation.y += diff * Math.min(1, dt * 10);
        }
      }

      // Jump & Swimming State
      const distCenter = Math.hypot(playerGroup.position.x, playerGroup.position.z);
      const inWater = distCenter < POND_RADIUS;

      if (inWater !== sim.wasInWater && startedRef.current) {
        sound.playSplash();
        sim.wasInWater = inWater;
      }

      const baseY = inWater ? -0.18 + Math.sin(t * 4.2) * 0.05 : 0;
      if (playerGroup.position.y > baseY || sim.playerVelY > 0) {
        playerGroup.position.y += sim.playerVelY;
        sim.playerVelY -= 0.72 * dt;
        if (playerGroup.position.y < baseY) {
          playerGroup.position.y = baseY;
          sim.playerVelY = 0;
        }
      } else {
        playerGroup.position.y = baseY;
      }

      const activeModel = sim.isSwan ? swanMesh : ducklingMesh;
      const rig = activeModel.userData as BirdRig;
      sim.wingFlapBoost = Math.max(0, sim.wingFlapBoost - dt * 2.2);
      const flap =
        Math.sin(t * (moving ? 14 : 5)) * (moving ? 0.22 : 0.06) +
        Math.sin(t * 28) * sim.wingFlapBoost * 0.55;
      if (rig.leftWing) {
        rig.leftWing.rotation.z = (sim.isSwan ? 0.25 : 0) + flap;
        rig.rightWing.rotation.z = (sim.isSwan ? -0.25 : 0) - flap;
      }
      activeModel.rotation.z = moving && !inWater ? Math.sin(t * 13) * 0.09 : 0;

      if (inWater && startedRef.current) {
        rippleRing.visible = true;
        rippleRing.position.set(playerGroup.position.x, 0.01, playerGroup.position.z);
        const s = 1 + ((t * (moving ? 1.8 : 0.8)) % 1.2);
        rippleRing.scale.set(s, s, 1);
        rippleMat.opacity = Math.max(0, 0.65 * (1 - (s - 1) / 1.2));
      } else {
        rippleRing.visible = false;
      }

      // 2. Magical Transformation Animation (Chapter 4)
      if (sim.transforming) {
        sim.transformTimer += dt;
        playerGroup.rotation.y += dt * 7.5;
        const pArr = magicGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < MAGIC_COUNT; i++) {
          const ang = (i / MAGIC_COUNT) * Math.PI * 2 + sim.transformTimer * 4;
          const rad = 1.2 + Math.sin(sim.transformTimer * 3 + i) * 1.1;
          pArr[i * 3] = playerGroup.position.x + Math.cos(ang) * rad;
          pArr[i * 3 + 1] = (sim.transformTimer * 2.2 + i * 0.12) % 4.0;
          pArr[i * 3 + 2] = playerGroup.position.z + Math.sin(ang) * rad;
        }
        magicGeo.attributes.position.needsUpdate = true;

        if (sim.transformTimer > 1.3 && !sim.isSwan) {
          setPlayerForm(true);
        }
        if (sim.transformTimer >= 2.6) {
          finishSwanTransformation();
        }
      }

      // 3. World Props & NPCs
      waterMesh.position.y = -0.05 + Math.sin(t * 2.0) * 0.025;
      lilyPads.forEach((lp) => {
        lp.mesh.position.y = Math.sin(t * 2.2 + lp.phase) * 0.035;
      });
      clouds.forEach((c) => {
        c.position.x += dt * 0.45;
        if (c.position.x > 38) c.position.x = -38;
      });

      motherDuck.position.y = Math.abs(Math.sin(t * 2.4)) * 0.06;
      yellowDucklings.forEach((yd, i) => {
        if (yd.visible) yd.position.y = Math.abs(Math.sin(t * 4.5 + i)) * 0.12;
      });
      if (teasingRooster.visible) teasingRooster.position.y = Math.abs(Math.sin(t * 5.0)) * 0.12;
      if (oldSwan.visible) oldSwan.position.y = -0.15 + Math.sin(t * 2.2) * 0.06;

      if (mainBeacon.visible) {
        const beaconRig = mainBeacon.userData as BeaconRig;
        const pulse = 1 + Math.sin(t * 4) * 0.15;
        beaconRig.ring.scale.set(pulse, pulse, 1);
        beaconRig.arrow.position.y = 3.2 + Math.sin(t * 4.5) * 0.35;
        beaconRig.arrow.rotation.y = t * 2;
      }

      activeCollectibles.forEach((item, idx) => {
        if (!item.collected) {
          item.mesh.rotation.y = t * 1.8 + idx;
          item.mesh.position.y = 0.8 + Math.sin(t * 3 + idx) * 0.18;
        }
      });

      const posArr = particleGeo.attributes.position.array as Float32Array;
      const fallSpeed = sim.chapter === 3 ? 2.4 : 1.1;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        posArr[i * 3 + 1] -= fallSpeed * dt;
        posArr[i * 3] += Math.sin(t + i) * 0.4 * dt;
        if (posArr[i * 3 + 1] < 0) {
          posArr[i * 3 + 1] = 18 + (i % 4);
          posArr[i * 3] = ((i * 7) % 60) - 30;
          posArr[i * 3 + 2] = ((i * 11) % 60) - 30;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // 4. Smooth Camera Damping
      if (!startedRef.current) {
        const scenicAngle = t * 0.18;
        camera.position.set(Math.sin(scenicAngle) * 19, 9.5, Math.cos(scenicAngle) * 19);
        camera.lookAt(0, 1.2, 2);
      } else {
        const targetCamX =
          playerGroup.position.x + Math.sin(sim.camYaw) * Math.cos(sim.camPitch) * sim.camDist;
        const targetCamY = playerGroup.position.y + Math.sin(sim.camPitch) * sim.camDist + 1.8;
        const targetCamZ =
          playerGroup.position.z + Math.cos(sim.camYaw) * Math.cos(sim.camPitch) * sim.camDist;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 6, dt);
        camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.1, playerGroup.position.z);
      }

      // 5. Proximity Triggers
      checkProximityObjectives();

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      envTex.dispose();
      shadowTex.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [sound, narrator]);

  return (
    <>
      <div ref={mountRef} className="fixed inset-0 w-full h-full z-0" />
      {contextLost && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-sky-900/80 text-white p-6 text-center">
          <div className="story-panel text-slate-800 rounded-3xl p-6 max-w-md">
            <h2 className="text-xl font-bold mb-2">Grafis 3D Sedang Memuat Ulang</h2>
            <p className="text-sm font-semibold text-slate-600">
              Konteks WebGL sedang dipulihkan secara otomatis. Silakan tunggu sejenak.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
