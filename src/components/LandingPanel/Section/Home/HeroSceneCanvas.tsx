"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface HeroSceneCanvasProps {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onWebGLError?: () => void;
}

const PHI = (1 + Math.sqrt(5)) / 2;

const ICOSAHEDRON_VERTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 1, PHI),
  new THREE.Vector3(0, -1, PHI),
  new THREE.Vector3(0, 1, -PHI),
  new THREE.Vector3(0, -1, -PHI),
  new THREE.Vector3(1, PHI, 0),
  new THREE.Vector3(-1, PHI, 0),
  new THREE.Vector3(1, -PHI, 0),
  new THREE.Vector3(-1, -PHI, 0),
  new THREE.Vector3(PHI, 0, 1),
  new THREE.Vector3(-PHI, 0, 1),
  new THREE.Vector3(PHI, 0, -1),
  new THREE.Vector3(-PHI, 0, -1),
].map((v) => v.normalize());

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

interface DisposableBag {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function trackGeo<T extends THREE.BufferGeometry>(bag: DisposableBag, g: T): T {
  bag.geometries.push(g);
  return g;
}

function trackMat<T extends THREE.Material>(bag: DisposableBag, m: T): T {
  bag.materials.push(m);
  return m;
}

function trackTex<T extends THREE.Texture>(bag: DisposableBag, t: T): T {
  bag.textures.push(t);
  return t;
}

function createSoccerTextures(bag: DisposableBag) {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");

  if (!cCtx || !bCtx) {
    const fallback = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
    return { map: fallback, bumpMap: fallback };
  }

  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const cData = cImg.data;
  const bData = bImg.data;
  const point = new THREE.Vector3();

  for (let py = 0; py < height; py++) {
    const v = (py + 0.5) / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let px = 0; px < width; px++) {
      const u = (px + 0.5) / width;
      const theta = u * Math.PI * 2;
      point.set(-sinPhi * Math.cos(theta), cosPhi, sinPhi * Math.sin(theta));

      let maxDot1 = -2;
      let maxDot2 = -2;
      for (let i = 0; i < ICOSAHEDRON_VERTS.length; i++) {
        const d = point.dot(ICOSAHEDRON_VERTS[i]);
        if (d > maxDot1) {
          maxDot2 = maxDot1;
          maxDot1 = d;
        } else if (d > maxDot2) {
          maxDot2 = d;
        }
      }

      const noise = hash2D(px * 0.7, py * 0.7);
      const scuff = hash2D(Math.floor(px / 3), Math.floor(py / 3));

      let r = 232;
      let g = 236;
      let b = 230;
      let bump = 215 + Math.floor(noise * 18);

      if (maxDot1 > 0.916) {
        r = 16;
        g = 24;
        b = 32;
        bump = 195 + Math.floor(noise * 24);
      } else if (maxDot1 > 0.903) {
        r = 38;
        g = 46;
        b = 50;
        bump = 90;
      } else if (Math.abs(maxDot1 - maxDot2) < 0.017) {
        r = 132;
        g = 140;
        b = 135;
        bump = 110;
      }

      // Mud & turf scuffs on panels
      if (scuff > 0.91 && noise > 0.45) {
        r = Math.floor(r * 0.45 + 38 * 0.55);
        g = Math.floor(g * 0.45 + 32 * 0.55);
        b = Math.floor(b * 0.45 + 22 * 0.55);
      }

      const idx = (py * width + px) * 4;
      cData[idx] = r;
      cData[idx + 1] = g;
      cData[idx + 2] = b;
      cData[idx + 3] = 255;

      bData[idx] = bump;
      bData[idx + 1] = bump;
      bData[idx + 2] = bump;
      bData[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = trackTex(bag, new THREE.CanvasTexture(bumpCanvas));
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createMatchBallTextures(bag: DisposableBag) {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");

  if (!cCtx || !bCtx) {
    const fallback = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
    return { map: fallback, bumpMap: fallback };
  }

  const seamSamples = 200;
  const seamPts: THREE.Vector3[] = [];
  for (let i = 0; i < seamSamples; i++) {
    const t = (i / seamSamples) * Math.PI * 2;
    const lat = 0.68 * Math.cos(2 * t);
    const cosLat = Math.cos(lat);
    seamPts.push(
      new THREE.Vector3(cosLat * Math.cos(t), Math.sin(lat), cosLat * Math.sin(t)).normalize()
    );
  }

  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const cData = cImg.data;
  const bData = bImg.data;
  const point = new THREE.Vector3();

  for (let py = 0; py < height; py++) {
    const v = (py + 0.5) / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let px = 0; px < width; px++) {
      const u = (px + 0.5) / width;
      const theta = u * Math.PI * 2;
      point.set(-sinPhi * Math.cos(theta), cosPhi, sinPhi * Math.sin(theta));

      let minDistSq = 999;
      let nearestIdx = 0;
      for (let i = 0; i < seamSamples; i++) {
        const sp = seamPts[i];
        const dx = point.x - sp.x;
        const dy = point.y - sp.y;
        const dz = point.z - sp.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < minDistSq) {
          minDistSq = dSq;
          nearestIdx = i;
        }
      }

      const dist = Math.sqrt(minDistSq);
      const grain = hash2D(px * 0.9, py * 0.9);

      let r = 232 - Math.floor(grain * 12);
      let g = 224 - Math.floor(grain * 12);
      let b = 212 - Math.floor(grain * 14);
      let bump = 175 + Math.floor(grain * 20);

      if (dist < 0.016) {
        r = 165;
        g = 148;
        b = 136;
        bump = 95;
      }

      if (dist >= 0.015 && dist < 0.056) {
        const stitchPhase = (nearestIdx % 6) / 6;
        const offsetFromCenter = Math.abs(dist - 0.034);
        if (stitchPhase < 0.45 && offsetFromCenter < 0.015) {
          r = 192;
          g = 26;
          b = 26;
          bump = 248;
        }
      }

      const idx = (py * width + px) * 4;
      cData[idx] = r;
      cData[idx + 1] = g;
      cData[idx + 2] = b;
      cData[idx + 3] = 255;

      bData[idx] = bump;
      bData[idx + 1] = bump;
      bData[idx + 2] = bump;
      bData[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = trackTex(bag, new THREE.CanvasTexture(bumpCanvas));
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createSockTexture(
  bag: DisposableBag,
  baseHex: string,
  stripeHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 256);

    // Knit vertical ribs
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.16)";
      ctx.fillRect(x, 0, 2, 256);
    }

    // Athletic top cuff stripes
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 14, 128, 10);
    ctx.fillRect(0, 32, 128, 6);

    // Subtle mud speckles near ankle
    for (let i = 0; i < 65; i++) {
      const mx = hash2D(i, 2.1) * 128;
      const my = 185 + hash2D(i, 5.4) * 70;
      const mr = 1.5 + hash2D(i, 8.2) * 3.5;
      ctx.fillStyle = "rgba(24, 18, 12, 0.45)";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = trackTex(bag, new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPitchTexture(bag: DisposableBag, isDirt: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isDirt ? "#4d2211" : "#0b2410";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const x = hash2D(i, 1.1) * 512;
      const y = hash2D(i, 4.7) * 512;
      const r = 0.8 + hash2D(i, 9.3) * 2.4;
      if (isDirt) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(180,92,44,0.34)" : "rgba(38,16,8,0.42)";
      } else {
        ctx.fillStyle = i % 3 === 0 ? "rgba(120,196,42,0.22)" : "rgba(6,20,10,0.45)";
      }
      ctx.fillRect(x, y, r, r * (isDirt ? 1 : 2.2));
    }

    if (!isDirt) {
      // Crisp pitch chalk stripe
      ctx.fillStyle = "rgba(235, 248, 238, 0.32)";
      ctx.fillRect(250, 0, 12, 512);
    } else {
      // Batter's box chalk line
      ctx.strokeStyle = "rgba(255, 248, 240, 0.42)";
      ctx.lineWidth = 6;
      ctx.strokeRect(120, 140, 272, 232);
    }
  }
  const tex = trackTex(bag, new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface ArticulatedLeg {
  root: THREE.Group;
  thighPivot: THREE.Group;
  kneePivot: THREE.Group;
  anklePivot: THREE.Group;
}

function buildSoccerLeg(
  bag: DisposableBag,
  options: {
    sockColor: string;
    stripeColor: string;
    cleatHex: number;
    accentHex: number;
    skinHex: number;
    facingSign: 1 | -1;
  }
): ArticulatedLeg {
  const root = new THREE.Group();
  const thighPivot = new THREE.Group();
  thighPivot.position.set(0, 1.95, 0);
  root.add(thighPivot);

  const skinMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: options.skinHex,
      roughness: 0.62,
      metalness: 0.04,
    })
  );

  // Thigh
  const thighGeo = trackGeo(bag, new THREE.CylinderGeometry(0.22, 0.175, 0.92, 20));
  const thighMesh = new THREE.Mesh(thighGeo, skinMat);
  thighMesh.position.set(0, -0.45, 0);
  thighPivot.add(thighMesh);

  // Knee joint
  const kneePivot = new THREE.Group();
  kneePivot.position.set(0, -0.9, 0);
  thighPivot.add(kneePivot);

  const kneeCapGeo = trackGeo(bag, new THREE.SphereGeometry(0.17, 16, 16));
  const kneeCap = new THREE.Mesh(kneeCapGeo, skinMat);
  kneePivot.add(kneeCap);

  // Anatomical sculpted shin + ribbed soccer sock via LatheGeometry
  const sockProfile = [
    new THREE.Vector2(0.088, 0.0),   // ankle
    new THREE.Vector2(0.095, 0.18),  // lower tendon
    new THREE.Vector2(0.148, 0.48),  // calf swell
    new THREE.Vector2(0.162, 0.68),  // upper calf / shin guard
    new THREE.Vector2(0.146, 0.88),  // sock cuff
  ];
  const shinGeo = trackGeo(bag, new THREE.LatheGeometry(sockProfile, 24));
  const sockTex = createSockTexture(bag, options.sockColor, options.stripeColor);
  const shinMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      map: sockTex,
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const shinMesh = new THREE.Mesh(shinGeo, shinMat);
  shinMesh.position.set(0, -0.9, 0);
  kneePivot.add(shinMesh);

  // Ankle + sculpted football cleat
  const anklePivot = new THREE.Group();
  anklePivot.position.set(0, -0.92, 0);
  kneePivot.add(anklePivot);

  const cleatGroup = new THREE.Group();
  // Orient toe toward center (+X for left player, -X for right player)
  cleatGroup.rotation.y = options.facingSign === 1 ? Math.PI / 2 : -Math.PI / 2;
  anklePivot.add(cleatGroup);

  const bootMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: options.cleatHex,
      roughness: 0.38,
      metalness: 0.16,
    })
  );
  const accentMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: options.accentHex,
      roughness: 0.3,
      metalness: 0.25,
      emissive: options.accentHex,
      emissiveIntensity: 0.08,
    })
  );

  // Heel cup
  const heelGeo = trackGeo(bag, new THREE.CylinderGeometry(0.105, 0.115, 0.19, 16));
  const heel = new THREE.Mesh(heelGeo, bootMat);
  heel.position.set(0, 0.04, -0.04);
  cleatGroup.add(heel);

  // Midfoot / instep bridge
  const midGeo = trackGeo(bag, new THREE.BoxGeometry(0.195, 0.14, 0.32));
  const mid = new THREE.Mesh(midGeo, bootMat);
  mid.position.set(0, 0.02, 0.1);
  mid.rotation.x = 0.12;
  cleatGroup.add(mid);

  // Tapered curved toe-box
  const toeGeo = trackGeo(bag, new THREE.SphereGeometry(0.105, 18, 14));
  const toe = new THREE.Mesh(toeGeo, bootMat);
  toe.scale.set(0.95, 0.68, 1.55);
  toe.position.set(0, -0.005, 0.28);
  cleatGroup.add(toe);

  // Accent racing stripe & laces ridge
  const stripeGeo = trackGeo(bag, new THREE.BoxGeometry(0.202, 0.028, 0.34));
  const stripe = new THREE.Mesh(stripeGeo, accentMat);
  stripe.position.set(0, 0.015, 0.12);
  cleatGroup.add(stripe);

  const lacesGeo = trackGeo(bag, new THREE.BoxGeometry(0.08, 0.022, 0.18));
  const laces = new THREE.Mesh(lacesGeo, accentMat);
  laces.position.set(0, 0.092, 0.13);
  laces.rotation.x = 0.18;
  cleatGroup.add(laces);

  // Soleplate
  const soleGeo = trackGeo(bag, new THREE.BoxGeometry(0.19, 0.032, 0.5));
  const sole = new THREE.Mesh(soleGeo, accentMat);
  sole.position.set(0, -0.055, 0.13);
  cleatGroup.add(sole);

  // 8 conical cleat studs underneath
  const studGeo = trackGeo(bag, new THREE.CylinderGeometry(0.018, 0.011, 0.045, 8));
  const studCoords: [number, number][] = [
    [-0.06, -0.06],
    [0.06, -0.06],
    [-0.065, 0.08],
    [0.065, 0.08],
    [-0.06, 0.22],
    [0.06, 0.22],
    [-0.04, 0.33],
    [0.04, 0.33],
  ];
  for (const [sx, sz] of studCoords) {
    const stud = new THREE.Mesh(studGeo, accentMat);
    stud.position.set(sx, -0.085, sz);
    cleatGroup.add(stud);
  }

  return { root, thighPivot, kneePivot, anklePivot };
}

function buildWoodenBat(bag: DisposableBag): THREE.Group {
  const batGroup = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.045, 0.0),   // knob
    new THREE.Vector2(0.026, 0.04),  // handle bottom
    new THREE.Vector2(0.025, 0.52),  // grip
    new THREE.Vector2(0.044, 0.92),  // taper
    new THREE.Vector2(0.062, 1.38),  // sweet spot barrel
    new THREE.Vector2(0.055, 1.56),  // end cap
    new THREE.Vector2(0.001, 1.58),
  ];
  const batGeo = trackGeo(bag, new THREE.LatheGeometry(profile, 22));
  const woodMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: 0xb97a46,
      roughness: 0.45,
      metalness: 0.08,
    })
  );
  const gripMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: 0x181c20,
      roughness: 0.85,
      metalness: 0.05,
    })
  );

  const batMesh = new THREE.Mesh(batGeo, woodMat);
  batGroup.add(batMesh);

  const gripGeo = trackGeo(bag, new THREE.CylinderGeometry(0.028, 0.028, 0.45, 16));
  const gripMesh = new THREE.Mesh(gripGeo, gripMat);
  gripMesh.position.y = 0.27;
  batGroup.add(gripMesh);

  return batGroup;
}

function buildPitcherSilhouette(bag: DisposableBag): THREE.Group {
  const pitcher = new THREE.Group();
  const uniformMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.55,
      metalness: 0.1,
    })
  );
  const capMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.6,
    })
  );

  // Torso leaning forward
  const torso = new THREE.Mesh(
    trackGeo(bag, new THREE.CylinderGeometry(0.16, 0.14, 0.56, 12)),
    uniformMat
  );
  torso.position.set(0, 0.82, 0);
  torso.rotation.x = 0.35;
  pitcher.add(torso);

  // Head + cap
  const head = new THREE.Mesh(trackGeo(bag, new THREE.SphereGeometry(0.11, 14, 14)), uniformMat);
  head.position.set(0, 1.18, 0.12);
  pitcher.add(head);

  const visor = new THREE.Mesh(trackGeo(bag, new THREE.BoxGeometry(0.15, 0.03, 0.14)), capMat);
  visor.position.set(0, 1.23, 0.22);
  pitcher.add(visor);

  // Throwing arm extended
  const arm = new THREE.Mesh(
    trackGeo(bag, new THREE.CylinderGeometry(0.045, 0.038, 0.52, 10)),
    uniformMat
  );
  arm.position.set(0.24, 1.06, 0.22);
  arm.rotation.z = -0.65;
  arm.rotation.x = 0.6;
  pitcher.add(arm);

  // Stride legs
  const legL = new THREE.Mesh(
    trackGeo(bag, new THREE.CylinderGeometry(0.068, 0.052, 0.62, 10)),
    uniformMat
  );
  legL.position.set(-0.12, 0.3, 0.22);
  legL.rotation.x = -0.45;
  pitcher.add(legL);

  const legR = new THREE.Mesh(
    trackGeo(bag, new THREE.CylinderGeometry(0.068, 0.052, 0.62, 10)),
    uniformMat
  );
  legR.position.set(0.12, 0.3, -0.18);
  legR.rotation.x = 0.5;
  pitcher.add(legR);

  return pitcher;
}

export default function HeroSceneCanvas({
  progressRef,
  pointerRef,
  onWebGLError,
}: HeroSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const bag: DisposableBag = { geometries: [], materials: [], textures: [] };

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLError?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040b0e, 0.055);

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      70
    );
    camera.position.set(0, 0.08, 4.75);

    // Night stadium lighting
    const ambientLight = new THREE.AmbientLight(0x93b8cc, 0.85);
    scene.add(ambientLight);

    const leftFlood = new THREE.SpotLight(0x60a5fa, 55, 28, Math.PI / 4, 0.65, 1.3);
    leftFlood.position.set(-5.2, 5.8, 3.6);
    scene.add(leftFlood);

    const rightFlood = new THREE.SpotLight(0xa3e635, 44, 28, Math.PI / 4, 0.65, 1.3);
    rightFlood.position.set(5.2, 5.4, 3.4);
    scene.add(rightFlood);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 2.8);
    rimLight.position.set(0.5, 3.5, -6.0);
    scene.add(rimLight);

    const warmInfieldLight = new THREE.PointLight(0xf97316, 0, 22, 1.3);
    warmInfieldLight.position.set(-1.5, 1.6, 2.5);
    scene.add(warmInfieldLight);

    // Stadium floodlight towers & volumetric beams in deep background
    const stadiumGroup = new THREE.Group();
    scene.add(stadiumGroup);

    const lightCardGeo = trackGeo(bag, new THREE.PlaneGeometry(1.4, 0.65));
    const leftCardMat = trackMat(
      bag,
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.85,
      })
    );
    const rightCardMat = trackMat(
      bag,
      new THREE.MeshBasicMaterial({
        color: 0xd9f99d,
        transparent: true,
        opacity: 0.78,
      })
    );

    const beamGeo = trackGeo(bag, new THREE.ConeGeometry(4.2, 16, 24, 1, true));
    const beamMatL = trackMat(
      bag,
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const beamMatR = trackMat(
      bag,
      new THREE.MeshBasicMaterial({
        color: 0xa3e635,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

    const towerPositions: [number, number, number, boolean][] = [
      [-6.5, 5.2, -13.5, true],
      [6.5, 5.2, -13.5, false],
      [-10.5, 4.4, -9.0, true],
      [10.5, 4.4, -9.0, false],
    ];
    for (const [tx, ty, tz, isBlue] of towerPositions) {
      const card = new THREE.Mesh(lightCardGeo, isBlue ? leftCardMat : rightCardMat);
      card.position.set(tx, ty, tz);
      card.lookAt(0, -0.5, 0);
      stadiumGroup.add(card);

      const beam = new THREE.Mesh(beamGeo, isBlue ? beamMatL : beamMatR);
      beam.position.set(tx * 0.55, ty * 0.25, tz * 0.55);
      beam.lookAt(0, -1, 0);
      beam.rotateX(Math.PI / 2);
      stadiumGroup.add(beam);
    }

    // Stadium horizon light bokeh dots
    const crowdCount = 140;
    const crowdPos = new Float32Array(crowdCount * 3);
    for (let i = 0; i < crowdCount; i++) {
      const ang = -Math.PI * 0.95 + (i / crowdCount) * Math.PI * 1.9;
      const rad = 12 + hash2D(i, 3.1) * 4;
      crowdPos[i * 3] = Math.cos(ang) * rad;
      crowdPos[i * 3 + 1] = 0.2 + hash2D(i, 6.4) * 2.8;
      crowdPos[i * 3 + 2] = Math.sin(ang) * rad - 4;
    }
    const crowdGeo = trackGeo(bag, new THREE.BufferGeometry());
    crowdGeo.setAttribute("position", new THREE.BufferAttribute(crowdPos, 3));
    const crowdMat = trackMat(
      bag,
      new THREE.PointsMaterial({
        size: 0.16,
        color: 0xbfe6ff,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    stadiumGroup.add(new THREE.Points(crowdGeo, crowdMat));

    // Pitch ground (turf -> dirt infield transition)
    const turfTex = createPitchTexture(bag, false);
    const dirtTex = createPitchTexture(bag, true);

    const groundGeo = trackGeo(bag, new THREE.CircleGeometry(14, 64));
    const turfGroundMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        map: turfTex,
        roughness: 0.72,
        metalness: 0.12,
        transparent: true,
        opacity: 1,
      })
    );
    const turfFloor = new THREE.Mesh(groundGeo, turfGroundMat);
    turfFloor.rotation.x = -Math.PI / 2;
    turfFloor.position.y = -1.0;
    scene.add(turfFloor);

    const dirtGroundMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        map: dirtTex,
        roughness: 0.88,
        metalness: 0.04,
        transparent: true,
        opacity: 0,
      })
    );
    const dirtFloor = new THREE.Mesh(groundGeo, dirtGroundMat);
    dirtFloor.rotation.x = -Math.PI / 2;
    dirtFloor.position.y = -0.995;
    scene.add(dirtFloor);

    // 3D Instanced Foreground Stadium Grass Blades
    const bladeCount = 950;
    const bladeGeo = trackGeo(bag, new THREE.ConeGeometry(0.02, 0.16, 4));
    bladeGeo.translate(0, 0.08, 0);
    const bladeMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        color: 0x4d8c18,
        roughness: 0.52,
        metalness: 0.15,
      })
    );
    const grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bladeCount; i++) {
      const angle = hash2D(i, 1.7) * Math.PI * 2;
      const r = 0.25 + Math.pow(hash2D(i, 2.9), 0.75) * 4.4;
      dummy.position.set(Math.cos(angle) * r, -1.0, Math.sin(angle) * r);
      dummy.rotation.set(
        (hash2D(i, 4.1) - 0.5) * 0.45,
        hash2D(i, 5.3) * Math.PI * 2,
        (hash2D(i, 6.8) - 0.5) * 0.45
      );
      const scaleY = 0.65 + hash2D(i, 7.2) * 0.9;
      dummy.scale.set(1, scaleY, 1);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
    }
    grassMesh.instanceMatrix.needsUpdate = true;
    scene.add(grassMesh);

    // 3D Soccer Ball
    const soccerTextures = createSoccerTextures(bag);
    const ballGeo = trackGeo(bag, new THREE.SphereGeometry(0.58, 48, 48));
    const soccerMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        map: soccerTextures.map,
        bumpMap: soccerTextures.bumpMap,
        bumpScale: 0.032,
        roughness: 0.42,
        metalness: 0.08,
      })
    );
    const soccerBall = new THREE.Mesh(ballGeo, soccerMat);
    soccerBall.position.set(0, -0.42, 0);
    scene.add(soccerBall);

    // Two Articulated Soccer Players (4 legs total facing off around the ball)
    const soccerPlayersGroup = new THREE.Group();
    scene.add(soccerPlayersGroup);

    const leftActiveLeg = buildSoccerLeg(bag, {
      sockColor: "#63e617",
      stripeColor: "#0a160c",
      cleatHex: 0x11181c,
      accentHex: 0x84cc16,
      skinHex: 0xc68a63,
      facingSign: 1,
    });
    leftActiveLeg.root.position.set(-0.78, -0.9, 0.16);
    soccerPlayersGroup.add(leftActiveLeg.root);

    const leftPlantLeg = buildSoccerLeg(bag, {
      sockColor: "#63e617",
      stripeColor: "#0a160c",
      cleatHex: 0x11181c,
      accentHex: 0x84cc16,
      skinHex: 0xc68a63,
      facingSign: 1,
    });
    leftPlantLeg.root.position.set(-1.32, -0.9, -0.48);
    leftPlantLeg.root.rotation.y = 0.25;
    soccerPlayersGroup.add(leftPlantLeg.root);

    const rightActiveLeg = buildSoccerLeg(bag, {
      sockColor: "#1a4fd6",
      stripeColor: "#f8fafc",
      cleatHex: 0xe6eae8,
      accentHex: 0x1e293b,
      skinHex: 0xd9a788,
      facingSign: -1,
    });
    rightActiveLeg.root.position.set(0.78, -0.9, 0.16);
    soccerPlayersGroup.add(rightActiveLeg.root);

    const rightPlantLeg = buildSoccerLeg(bag, {
      sockColor: "#1a4fd6",
      stripeColor: "#f8fafc",
      cleatHex: 0xe6eae8,
      accentHex: 0x1e293b,
      skinHex: 0xd9a788,
      facingSign: -1,
    });
    rightPlantLeg.root.position.set(1.36, -0.9, -0.48);
    rightPlantLeg.root.rotation.y = -0.25;
    soccerPlayersGroup.add(rightPlantLeg.root);

    // Act 4: Batter + Wooden Bat + Mound + Distant Pitcher
    const baseballSceneGroup = new THREE.Group();
    baseballSceneGroup.visible = false;
    scene.add(baseballSceneGroup);

    const batterLeg = buildSoccerLeg(bag, {
      sockColor: "#1d356e",
      stripeColor: "#f8fafc",
      cleatHex: 0x1e1916,
      accentHex: 0x78350f,
      skinHex: 0xc68a63,
      facingSign: 1,
    });
    batterLeg.root.position.set(-1.05, -0.88, 0.85);
    batterLeg.root.rotation.y = 0.35;
    baseballSceneGroup.add(batterLeg.root);

    const batPivot = new THREE.Group();
    batPivot.position.set(-0.75, 0.48, 0.72);
    const woodenBat = buildWoodenBat(bag);
    woodenBat.rotation.set(0.45, 0.2, -1.12);
    batPivot.add(woodenBat);
    baseballSceneGroup.add(batPivot);

    // Pitcher's mound & pitcher silhouette in background
    const moundGeo = trackGeo(bag, new THREE.CylinderGeometry(0.95, 1.85, 0.22, 32));
    const moundMesh = new THREE.Mesh(moundGeo, dirtGroundMat);
    moundMesh.position.set(0.65, -0.9, -5.2);
    baseballSceneGroup.add(moundMesh);

    const pitcher = buildPitcherSilhouette(bag);
    pitcher.position.set(0.65, -0.82, -5.2);
    pitcher.scale.setScalar(0.92);
    baseballSceneGroup.add(pitcher);

    // 3D Stitched Match Ball (Act 4 -> Rocket Projectile at Camera in Act 5)
    const matchTextures = createMatchBallTextures(bag);
    const matchGeo = trackGeo(bag, new THREE.SphereGeometry(0.24, 48, 48));
    const matchMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        map: matchTextures.map,
        bumpMap: matchTextures.bumpMap,
        bumpScale: 0.04,
        roughness: 0.35,
        metalness: 0.05,
      })
    );
    const matchBall = new THREE.Mesh(matchGeo, matchMat);
    matchBall.visible = false;
    scene.add(matchBall);

    // Mud, turf & stadium spark particles
    const particleCount = 300;
    const baseDirs = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const limeCol = new THREE.Color(0xa3e635);
    const whiteCol = new THREE.Color(0xe2f8ea);
    const mudCol = new THREE.Color(0x854d0e);

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 * 9;
      const radius = 0.25 + hash2D(i, 1.3) * 3.4;
      const y = -0.95 + hash2D(i, 7.9) * 2.4;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      baseDirs[i * 3] = x;
      baseDirs[i * 3 + 1] = y;
      baseDirs[i * 3 + 2] = z;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const pick = hash2D(i, 3.7);
      const col = pick > 0.72 ? limeCol : pick > 0.32 ? whiteCol : mudCol;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const particleGeo = trackGeo(bag, new THREE.BufferGeometry());
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = trackMat(
      bag,
      new THREE.PointsMaterial({
        size: 0.068,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // GSAP-choreographed scene rig
    const rig = {
      camOrbit: 0,
      camRadius: 4.75,
      camY: 0.08,
      lookY: -0.22,
      // Left player active leg (neon green sock / black-lime cleat)
      leftX: -0.78,
      leftZ: 0.16,
      leftThighX: 0.06,
      leftThighZ: -0.06,
      leftKneeX: -0.1,
      leftAnkleX: 0,
      // Right player active leg (blue sock / white cleat)
      rightX: 0.78,
      rightZ: 0.16,
      rightThighX: -0.04,
      rightThighZ: 0.06,
      rightKneeX: -0.08,
      rightAnkleX: 0,
      // Planted support legs
      plantScale: 1,
      // Soccer ball
      soccerScale: 1,
      soccerX: 0,
      soccerY: -0.42,
      soccerZ: 0,
      soccerRotY: 0,
      soccerRotX: 0.15,
      // Scene switch & baseball/cricket act
      soccerMix: 1,
      infieldMix: 0,
      batSwingY: 0.2,
      batSwingZ: -1.12,
      pitcherZ: -5.2,
      matchRush: 0,
      matchScale: 1,
      matchRotY: 0,
      matchRotX: 0.35,
      matchRotZ: 0,
      matchOpacity: 1,
      burst: 0,
      postImpact: 0,
    };

    const pointerSmooth = { x: 0, y: 0 };
    const camDir = new THREE.Vector3();
    const startBallPos = new THREE.Vector3(0.45, 0.15, -4.4);
    const impactBallPos = new THREE.Vector3();

    const rigTl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    rigTl.set({}, {}, 1);

    // Act 1 -> 2 (0.00 -> 0.22): Camera drops & orbits as white cleat swings across foreground
    rigTl.to(
      rig,
      {
        camOrbit: 0.95,
        camRadius: 3.15,
        camY: -0.35,
        lookY: -0.42,
        rightX: 0.48,
        rightZ: 0.32,
        rightThighX: 0.36,
        rightKneeX: -0.38,
        leftX: -0.58,
        leftThighX: -0.22,
        leftKneeX: 0.16,
        soccerRotY: Math.PI * 1.6,
        soccerRotX: Math.PI * 0.5,
        duration: 0.22,
      },
      0
    );

    // Act 2 Clash (0.22 -> 0.42): Low ground-level trap—both cleats converge tightly on the muddy ball!
    rigTl.to(
      rig,
      {
        camOrbit: 1.55,
        camRadius: 2.05,
        camY: -0.62,
        lookY: -0.52,
        leftX: -0.44,
        leftZ: 0.08,
        leftThighX: -0.18,
        leftKneeX: 0.22,
        leftAnkleX: -0.16,
        rightX: 0.44,
        rightZ: 0.08,
        rightThighX: 0.14,
        rightKneeX: -0.18,
        rightAnkleX: 0.12,
        soccerRotY: Math.PI * 3.4,
        soccerRotX: Math.PI * 1.25,
        burst: 1.25,
        duration: 0.2,
        ease: "sine.inOut",
      },
      0.21
    );

    // Act 3 Goalmouth Stride (0.42 -> 0.63): Left green-sock leg strides/leaps OVER the ball, turf bursts out!
    rigTl.to(
      rig,
      {
        camOrbit: 2.65,
        camRadius: 2.85,
        camY: -0.18,
        lookY: -0.34,
        leftX: -0.08,
        leftZ: 0.35,
        leftThighX: -0.78,
        leftKneeX: 0.88,
        leftAnkleX: 0.28,
        rightX: 0.96,
        rightZ: -0.22,
        rightThighX: 0.42,
        rightKneeX: -0.55,
        soccerRotY: Math.PI * 6.0,
        soccerRotX: Math.PI * 2.2,
        burst: 1.9,
        duration: 0.2,
        ease: "power2.inOut",
      },
      0.41
    );

    // Transition to Act 4 Baseball/Infield Scene (0.60 -> 0.72)
    rigTl.to(
      rig,
      {
        soccerMix: 0,
        infieldMix: 1,
        camOrbit: 0.08,
        camRadius: 4.5,
        camY: -0.05,
        lookY: -0.15,
        burst: 0.25,
        duration: 0.14,
        ease: "power2.inOut",
      },
      0.6
    );

    // Act 4 Batter Swing & Pitch Release (0.72 -> 0.82)
    rigTl.to(
      rig,
      {
        batSwingY: -1.65,
        batSwingZ: -0.35,
        duration: 0.11,
        ease: "power3.inOut",
      },
      0.72
    );

    // Act 5 Projectile Ball Rockets Straight at Camera Lens (0.79 -> 0.915)
    rigTl.to(
      rig,
      {
        matchRush: 1,
        matchScale: 4.1,
        matchRotY: Math.PI * 11,
        matchRotX: Math.PI * 7,
        matchRotZ: Math.PI * 3,
        burst: 2.1,
        duration: 0.125,
        ease: "expo.in",
      },
      0.79
    );

    // Post-Impact Fade for CTA Reveal (0.915 -> 0.975)
    rigTl.to(
      rig,
      {
        postImpact: 1,
        matchOpacity: 0,
        infieldMix: 0.25,
        duration: 0.06,
        ease: "power3.out",
      },
      0.915
    );

    const smoothPointerXTo = gsap.quickTo(pointerSmooth, "x", {
      duration: 0.75,
      ease: "power3.out",
    });
    const smoothPointerYTo = gsap.quickTo(pointerSmooth, "y", {
      duration: 0.75,
      ease: "power3.out",
    });

    const idleFloat = { y: 0, spin: 0 };
    const idleTween = gsap.to(idleFloat, {
      y: 0.02,
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    let lastPx = 0;
    let lastPy = 0;

    const renderTick = (time: number, deltaTime: number) => {
      if (!isVisible || !renderer) return;

      const nextPx = pointerRef.current.x;
      const nextPy = pointerRef.current.y;
      if (nextPx !== lastPx) {
        smoothPointerXTo(nextPx);
        lastPx = nextPx;
      }
      if (nextPy !== lastPy) {
        smoothPointerYTo(nextPy);
        lastPy = nextPy;
      }

      const p = Math.max(0, Math.min(1, progressRef.current));
      rigTl.progress(p);

      idleFloat.spin += Math.min(deltaTime / 1000, 0.05) * 0.25;

      // Update camera
      camera.position.x =
        Math.sin(rig.camOrbit) * rig.camRadius + pointerSmooth.x * 0.28;
      camera.position.y = rig.camY - pointerSmooth.y * 0.15;
      camera.position.z = Math.cos(rig.camOrbit) * rig.camRadius;
      camera.lookAt(0, rig.lookY, 0);

      // Update soccer players + soccer ball visibility & articulation
      const showSoccer = rig.soccerMix > 0.02;
      soccerPlayersGroup.visible = showSoccer;
      soccerBall.visible = showSoccer;
      grassMesh.visible = showSoccer;
      turfFloor.visible = showSoccer;
      turfGroundMat.opacity = rig.soccerMix;

      if (showSoccer) {
        leftActiveLeg.root.position.set(rig.leftX, -0.9, rig.leftZ);
        leftActiveLeg.thighPivot.rotation.set(rig.leftThighX, 0, rig.leftThighZ);
        leftActiveLeg.kneePivot.rotation.set(rig.leftKneeX, 0, 0);
        leftActiveLeg.anklePivot.rotation.set(rig.leftAnkleX, 0, 0);

        rightActiveLeg.root.position.set(rig.rightX, -0.9, rig.rightZ);
        rightActiveLeg.thighPivot.rotation.set(rig.rightThighX, 0, rig.rightThighZ);
        rightActiveLeg.kneePivot.rotation.set(rig.rightKneeX, 0, 0);
        rightActiveLeg.anklePivot.rotation.set(rig.rightAnkleX, 0, 0);

        soccerPlayersGroup.scale.setScalar(0.85 + 0.15 * rig.soccerMix);
        soccerBall.scale.setScalar(rig.soccerScale * rig.soccerMix);
        soccerBall.position.set(
          rig.soccerX,
          rig.soccerY + idleFloat.y * 0.5,
          rig.soccerZ
        );
        soccerBall.rotation.y = rig.soccerRotY + idleFloat.spin;
        soccerBall.rotation.x = rig.soccerRotX;
      }

      // Update baseball/cricket infield scene
      const showInfield = rig.infieldMix > 0.02;
      baseballSceneGroup.visible = showInfield;
      dirtFloor.visible = showInfield;
      dirtGroundMat.opacity = rig.infieldMix;

      if (showInfield) {
        batPivot.rotation.set(0, rig.batSwingY, rig.batSwingZ);
        baseballSceneGroup.position.y = -(1 - rig.infieldMix) * 0.35;
      }

      // Stadium floodlight mood shift
      rightFlood.intensity = 44 - 26 * rig.infieldMix;
      warmInfieldLight.intensity = 48 * rig.infieldMix * (1 - rig.postImpact);
      stadiumGroup.visible = rig.postImpact < 0.96;

      // Update projectile match ball
      matchBall.visible = p >= 0.62 && rig.postImpact < 0.98;
      if (matchBall.visible) {
        camera.getWorldDirection(camDir);
        impactBallPos.copy(camera.position).addScaledVector(camDir, 0.72);

        matchBall.position.lerpVectors(startBallPos, impactBallPos, rig.matchRush);
        matchBall.scale.setScalar(rig.matchScale * (1 - rig.postImpact * 0.2));
        matchBall.rotation.set(
          rig.matchRotX,
          rig.matchRotY + idleFloat.spin * 2,
          rig.matchRotZ
        );

        matchMat.transparent = rig.matchOpacity < 0.99;
        matchMat.opacity = rig.matchOpacity;
      }

      // Update turf / mud / stadium sparks
      const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const bx = baseDirs[i * 3];
        const by = baseDirs[i * 3 + 1];
        const bz = baseDirs[i * 3 + 2];
        const drift = Math.sin(time * 0.8 + i * 0.4) * 0.08;
        const radial = 1 + rig.burst * 0.6;
        arr[i * 3] = bx * radial + drift;
        arr[i * 3 + 1] = by + Math.abs(drift) * 0.65 + rig.burst * 0.22;
        arr[i * 3 + 2] = bz * radial;
      }
      posAttr.needsUpdate = true;
      particleMat.opacity = (0.45 + rig.burst * 0.28) * (1 - rig.postImpact * 0.85);

      renderer.render(scene, camera);
    };

    gsap.ticker.add(renderTick);

    return () => {
      gsap.ticker.remove(renderTick);
      idleTween.kill();
      rigTl.kill();
      observer.disconnect();
      window.removeEventListener("resize", handleResize);

      for (const g of bag.geometries) g.dispose();
      for (const m of bag.materials) m.dispose();
      for (const t of bag.textures) t.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [onWebGLError, pointerRef, progressRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
    />
  );
}
