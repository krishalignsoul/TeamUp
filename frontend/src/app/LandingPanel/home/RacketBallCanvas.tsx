"use client";

import gsap from "gsap";
import { aerialSize, courts } from "./courtGeometry";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface RacketBallCanvasProps {
  landing: React.RefObject<{ seconds: number }>;
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onWebGLError?: () => void;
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

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createCarbonWeaveTextures(bag: DisposableBag) {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const cImg = cCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // 3K diagonal twill carbon weave
        const cellX = Math.floor(x / 6);
        const cellY = Math.floor(y / 6);
        const diag = (cellX + cellY) % 4;
        const isWarp = diag < 2;
        const subX = (x % 6) / 6;
        const subY = (y % 6) / 6;
        const shade = isWarp
          ? 24 + Math.sin(subX * Math.PI) * 26
          : 14 + Math.sin(subY * Math.PI) * 20;

        const micro = hash2D(x, y) * 6;
        const val = Math.min(255, Math.max(0, Math.floor(shade + micro + 14 + 20 * Math.cos(y * Math.PI / 8))));
        const bump = isWarp ? 190 : 120;

        const idx = (y * size + x) * 4;
        cImg.data[idx] = val;
        cImg.data[idx + 1] = val + 1;
        cImg.data[idx + 2] = val + 2;
        cImg.data[idx + 3] = 255;

        bImg.data[idx] = bump;
        bImg.data[idx + 1] = bump;
        bImg.data[idx + 2] = bump;
        bImg.data[idx + 3] = 255;
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const map = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 1.1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = trackTex(bag, new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.5, 3.5);

  return { map, bumpMap };
}

function createGripTexture(bag: DisposableBag) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#141514";
    ctx.fillRect(0, 0, 128, 256);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 4;
    for (let y = -128; y < 384; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y + 64);
      ctx.stroke();
    }
  }
  const tex = trackTex(bag, new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPadelBallTextures(bag: DisposableBag) {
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

  if (cCtx && bCtx) {
    // Compute the seam latitude and local slope once per longitude.
    const seam = Array.from({ length: width }, (_, x) => {
      const angle = ((x + 0.5) / width) * 4 * Math.PI;
      const latitude = 0.68 * Math.cos(angle);
      const slope = 1.36 * Math.sin(angle) / Math.cos(latitude);
      return { latitude, scale: 1 / Math.hypot(1, slope) };
    });
    const cImg = cCtx.createImageData(width, height);
    const bImg = bCtx.createImageData(width, height);

    for (let py = 0; py < height; py++) {
      const latitude = (0.5 - (py + 0.5) / height) * Math.PI;
      for (let px = 0; px < width; px++) {
        const dist = Math.abs(latitude - seam[px].latitude) * seam[px].scale;
        const fuzz = hash2D(px * 1.1, py * 1.1);

        // High-visibility neon chartreuse felt (#D9E83A)
        let r = 212 + Math.floor(fuzz * 24);
        let g = 228 + Math.floor(fuzz * 22);
        let b = 44 + Math.floor(fuzz * 24);
        let bump = 160 + Math.floor(fuzz * 90);

        // Classic white rubber seam
        if (dist < 0.036) {
          r = 244;
          g = 244;
          b = 238;
          bump = 90;
        } else if (dist < 0.048) {
          r = 168;
          g = 180;
          b = 42;
          bump = 115;
        }

        const idx = (py * width + px) * 4;
        cImg.data[idx] = r;
        cImg.data[idx + 1] = g;
        cImg.data[idx + 2] = b;
        cImg.data[idx + 3] = 255;

        bImg.data[idx] = bump;
        bImg.data[idx + 1] = bump;
        bImg.data[idx + 2] = bump;
        bImg.data[idx + 3] = 255;
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const map = trackTex(bag, new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = trackTex(bag, new THREE.CanvasTexture(bumpCanvas));
  return { map, bumpMap };
}

function buildPadelRacket(bag: DisposableBag): THREE.Group {
  const racket = new THREE.Group();

  // Teardrop / hybrid padel head silhouette centered at (0, 0.42)
  const headShape = new THREE.Shape();
  const rx = 0.72;
  const ry = 0.84;
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    // Slight teardrop taper at bottom
    const taper = Math.sin(a) < 0 ? 1 + Math.sin(a) * 0.1 : 1;
    const x = Math.cos(a) * rx * taper;
    const y = Math.sin(a) * ry + 0.44;
    if (i === 0) headShape.moveTo(x, y);
    else headShape.lineTo(x, y);
  }

  // Real drilled circular perforations across the carbon face
  const holeRows: [number, number[]][] = [
    [1.04, [-0.26, -0.09, 0.09, 0.26]],
    [0.88, [-0.42, -0.25, -0.08, 0.08, 0.25, 0.42]],
    [0.72, [-0.48, -0.32, -0.16, 0.0, 0.16, 0.32, 0.48]],
    [0.56, [-0.5, -0.34, -0.17, 0.0, 0.17, 0.34, 0.5]],
    [0.4, [-0.48, -0.32, -0.16, 0.0, 0.16, 0.32, 0.48]],
    [0.24, [-0.44, -0.28, -0.12, 0.12, 0.28, 0.44]],
    [0.08, [-0.36, -0.2, 0.2, 0.36]],
    [-0.08, [-0.26, 0.26]],
  ];

  for (const [hy, xs] of holeRows) {
    for (const hx of xs) {
      const hole = new THREE.Path();
      hole.absarc(hx, hy, 0.045, 0, Math.PI * 2, true);
      headShape.holes.push(hole);
    }
  }

  const headGeo = trackGeo(
    bag,
    new THREE.ExtrudeGeometry(headShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 10,
    })
  );
  headGeo.translate(0, 0, -0.055);

  const carbonTextures = createCarbonWeaveTextures(bag);
  const carbonMat = trackMat(
    bag,
    new THREE.MeshPhysicalMaterial({
      map: carbonTextures.map,
      bumpMap: carbonTextures.bumpMap,
      bumpScale: 0.015,
      roughness: 0.55,
      metalness: 0.28,
      clearcoat: 0.24,
      clearcoatRoughness: 0.22,
    })
  );

  const headMesh = new THREE.Mesh(headGeo, carbonMat);
  racket.add(headMesh);

  // Glossy carbon outer frame rim collar
  const rimShape = new THREE.Shape();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const taper = Math.sin(a) < 0 ? 1 + Math.sin(a) * 0.1 : 1;
    const x = Math.cos(a) * (rx + 0.045) * taper;
    const y = Math.sin(a) * (ry + 0.045) + 0.44;
    if (i === 0) rimShape.moveTo(x, y);
    else rimShape.lineTo(x, y);
  }
  const innerRim = new THREE.Path();
  for (let i = steps; i >= 0; i--) {
    const a = (i / steps) * Math.PI * 2;
    const taper = Math.sin(a) < 0 ? 1 + Math.sin(a) * 0.1 : 1;
    const x = Math.cos(a) * (rx - 0.03) * taper;
    const y = Math.sin(a) * (ry - 0.03) + 0.44;
    if (i === steps) innerRim.moveTo(x, y);
    else innerRim.lineTo(x, y);
  }
  rimShape.holes.push(innerRim);

  const rimGeo = trackGeo(
    bag,
    new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 4,
    })
  );
  rimGeo.translate(0, 0, -0.075);

  const rimMat = trackMat(
    bag,
    new THREE.MeshPhysicalMaterial({
      color: 0x15181b,
      roughness: 0.22,
      metalness: 0.45,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    })
  );
  racket.add(new THREE.Mesh(rimGeo, rimMat));

  // Open Y-throat bridge struts connecting head to handle
  const strutGeo = trackGeo(bag, new THREE.CylinderGeometry(0.055, 0.068, 0.56, 16));
  const leftStrut = new THREE.Mesh(strutGeo, rimMat);
  leftStrut.position.set(-0.2, -0.42, 0);
  leftStrut.rotation.z = 0.56;
  racket.add(leftStrut);

  const rightStrut = new THREE.Mesh(strutGeo, rimMat);
  rightStrut.position.set(0.2, -0.42, 0);
  rightStrut.rotation.z = -0.56;
  racket.add(rightStrut);

  const collarGeo = trackGeo(bag, new THREE.CylinderGeometry(0.11, 0.095, 0.16, 16));
  const collar = new THREE.Mesh(collarGeo, rimMat);
  collar.position.set(0, -0.66, 0);
  racket.add(collar);

  // Wrapped octagonal handle grip
  const gripTex = createGripTexture(bag);
  const gripGeo = trackGeo(bag, new THREE.CylinderGeometry(0.088, 0.098, 0.78, 8));
  const gripMat = trackMat(
    bag,
    new THREE.MeshStandardMaterial({
      map: gripTex,
      roughness: 0.85,
      metalness: 0.05,
    })
  );
  const grip = new THREE.Mesh(gripGeo, gripMat);
  grip.position.set(0, -1.08, 0);
  racket.add(grip);

  // Butt cap with subtle accent ring
  const capGeo = trackGeo(bag, new THREE.CylinderGeometry(0.112, 0.118, 0.07, 16));
  const cap = new THREE.Mesh(capGeo, rimMat);
  cap.position.set(0, -1.49, 0);
  racket.add(cap);

  return racket;
}

export default function RacketBallCanvas({
  landing,
  progressRef,
  pointerRef,
  onWebGLError,
}: RacketBallCanvasProps) {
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0.05, 5.2);

    // Studio rim & key lighting matching COURT / 01
    const ambient = new THREE.AmbientLight(0xd4d4d8, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight(0xffffff, 85, 30, Math.PI / 4, 0.55, 1.2);
    keyLight.position.set(-3.2, 4.4, 5.6);
    scene.add(keyLight);

    const topRim = new THREE.DirectionalLight(0xf5f5f0, 2.8);
    topRim.position.set(2.4, 4.2, -3.5);
    scene.add(topRim);

    const limeBounce = new THREE.PointLight(0xd9e83a, 5.5, 10);
    limeBounce.position.set(1.2, 0.2, 1.8);
    scene.add(limeBounce);

    const racket = buildPadelRacket(bag);
    scene.add(racket);

    // Padel Ball
    const ballTextures = createPadelBallTextures(bag);
    const ballRadius = 0.22;
    const ballGeo = trackGeo(bag, new THREE.SphereGeometry(ballRadius, 48, 48));
    const ballMat = trackMat(
      bag,
      new THREE.MeshStandardMaterial({
        color: 0xd0e932,
        map: ballTextures.map,
        bumpMap: ballTextures.bumpMap,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.02,
        transparent: true,
        opacity: 1,
      })
    );
    const ball = new THREE.Mesh(ballGeo, ballMat);
    scene.add(ball);

    // Rig state driven by GSAP timeline
    const rig = {
      racketX: 0.57,
      racketY: -0.39,
      racketZ: 0.2,
      racketRotX: 0.14,
      racketRotY: -0.46,
      racketRotZ: 0.36,
      racketScale: 1.16,
      ballX: 0.08,
      ballY: -0.18,
      ballZ: 1.14,
      ballRotX: 0.2,
      ballRotY: 0.4,
      ballScale: 1.03,

    };

    const rigTl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    rigTl.set({}, {}, 1);

    // The swing and flight share one impact time, even when scrubbing backwards.
    const impact = 0.28;
    const strike = { x: 1.02, y: -0.33, z: 0.34, yaw: -0.91, roll: -0.19 };
    rigTl.to(rig, {
      racketX: 1.16, racketY: -0.4, racketZ: -0.12,
      racketRotZ: -0.08, racketRotY: -0.33,
      duration: 0.15, ease: "sine.inOut",
    }, 0.085)
      .to(rig, {
        racketX: strike.x, racketY: strike.y, racketZ: strike.z,
        racketRotZ: strike.roll, racketRotY: strike.yaw,
        duration: impact - 0.235, ease: "power1.in",
      }, 0.235)
      .to(rig, {
        racketX: 0.96, racketY: -0.31, racketRotZ: -0.25,
        racketRotY: -1.19, racketZ: 0.53,
        duration: 0.02, ease: "power1.out",
      }, impact)
      .to(rig, {
        racketX: 2.15, racketY: -1.03, racketRotZ: -0.56,
        racketRotY: -1.37, racketZ: 0.51,
        duration: 0.045, ease: "power1.in",
      }, 0.30)
      .to(rig, {
        racketX: 3.7, racketY: -3.5, racketRotZ: -0.95,
        duration: 0.055, ease: "none",
      }, 0.345)
      .to(rig, { ballRotX: 1.6, ballRotY: 2.9, duration: impact, ease: "none" }, 0)
      .to(rig, {
        ballRotX: -6.2, ballRotY: 12, duration: 0.465, ease: "none",
      }, impact)
      .to(rig, { ballRotX: -7.5, ballRotY: 14, duration: 0.095, ease: "none" }, 0.745);

    // Screen fractions sampled from the aerial shot. Position and apparent size
    // are projected back into the perspective camera so the same mesh spins throughout.
    const arc = { x: 0.46, y: 0.665, diameter: 0.033, opacity: 1 };
    const arcTl = gsap.timeline({ paused: true })
      .to(arc, { x: 0.648, duration: 1.02, ease: "sine.inOut" }, 0)
      .to(arc, { y: 0.264, duration: 0.68, ease: "sine.out" }, 0)
      .to(arc, { diameter: 0.069, duration: 0.58, ease: "sine.inOut" }, 0)
      .to(arc, { y: courts.padel.y, duration: 0.34, ease: "power1.in" }, 0.68)
      .to(arc, { diameter: 0.038, duration: 0.44, ease: "sine.inOut" }, 0.58)
      .to(arc, { x: courts.padel.x, duration: 0.4, ease: "sine.out" }, 1.02)
      .to(arc, { y: 0.304, duration: 0.17, ease: "power1.out" }, 1.02)
      .to(arc, { y: courts.padel.y, duration: 0.2, ease: "power1.in" }, 1.19)
      .to(arc, { diameter: 0.026, duration: 0.43 }, 1.02)
      .to(arc, { opacity: 0, duration: 0.16 }, 1.54);

    const contact = new THREE.Vector3();
    const faceNormal = new THREE.Vector3();
    const strikeRotation = new THREE.Euler();
    const separation = new THREE.Vector3();
    const arrival = new THREE.Vector3();
    const exit = new THREE.Vector3();
    const pointerSmooth = { x: 0, y: 0 };
    const smoothPointerX = gsap.quickTo(pointerSmooth, "x", {
      duration: 0.7,
      ease: "power3.out",
    });
    const smoothPointerY = gsap.quickTo(pointerSmooth, "y", {
      duration: 0.7,
      ease: "power3.out",
    });

    const idle = { floatY: 0, rotZ: 0 };
    // A short independent clock carries the stroke through contact. Stopping the
    // scroll on the strike frame must not leave the ball attached to the face.
    const windup = 0.225;
    const finish = 0.348;
    let committed = false;
    let stroke = 0;
    const toss = { remaining: 1 };
    const tossTween = gsap.to(toss, { remaining: 0, duration: 1.25, ease: "power2.out" });
    const idleTween = gsap.to(idle, {
      floatY: 0.025,
      rotZ: 0.018,
      duration: 2.6,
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
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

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

    const bounceOffset = new THREE.Vector3(0.2, 0.2, 0.4);
    let cleared = false;
    const renderTick = (_time: number, deltaMs: number) => {
      if (!isVisible || !renderer) return;

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      if (px !== lastPx) {
        smoothPointerX(px);
        lastPx = px;
      }
      if (py !== lastPy) {
        smoothPointerY(py);
        lastPy = py;
      }

      const scroll = THREE.MathUtils.clamp(progressRef.current, 0, 1);
      // Separate forward and reverse thresholds avoid retriggering on trackpad jitter.
      if (scroll >= windup) committed = true;
      if (scroll < windup - 0.018) committed = false;
      const step = (finish - windup) * Math.min(deltaMs, 50) / 510;
      if (committed) {
        stroke = Math.max(scroll, Math.min(finish, Math.max(windup, stroke) + step));
      } else if (stroke > scroll) {
        // Catch up continuously when the user reverses beyond the start of the swing.
        stroke = Math.max(scroll, Math.min(stroke, finish) - step * 1.6);
      } else {
        stroke = scroll;
      }
      const p = stroke;
      const seconds = landing.current.seconds;
      if (seconds >= 1.7) {
        if (!cleared) renderer.clear();
        cleared = true;
        return;
      }
      cleared = false;
      rigTl.progress(p);
      arcTl.time(seconds);

      // Responsive scale & framing adjustment for narrow mobile portrait viewports
      const portrait = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.2);
      const mobileScale = 1 - portrait * 0.58;
      const horizontal = 1 - portrait * 0.52;
      const beat1Dip = portrait * 0.12 * (1 - THREE.MathUtils.smoothstep(p, 0.06, 0.2));
      const lift = portrait * THREE.MathUtils.smoothstep(p, 0.12, 0.25)
        * (1 - THREE.MathUtils.smoothstep(p, 0.30, 0.39));
      const free = THREE.MathUtils.smoothstep(Math.abs(p - impact), 0, 0.065);
      const tilt = pointerSmooth.y * 0.06 * free;
      const pan = pointerSmooth.x * 0.08 * free;
      racket.visible = p < 0.4;
      if (racket.visible) {
        racket.position.set(
          rig.racketX * horizontal + portrait * THREE.MathUtils.smoothstep(p, 0.28, 0.38) + pan,
          rig.racketY * mobileScale - beat1Dip + lift * 0.78 + idle.floatY * free - tilt,
          rig.racketZ
        );
        racket.rotation.set(
          rig.racketRotX + tilt,
          rig.racketRotY + pan,
          rig.racketRotZ + idle.rotZ * free
        );
        racket.scale.setScalar(rig.racketScale * mobileScale);
      }

      ball.visible = arc.opacity > 0.01;
      if (ball.visible) {
        const size = rig.ballScale * mobileScale;
        ball.scale.setScalar(size);
        const radius = ballRadius * size;
        // Strike the middle of the face, accounting for the bevel and sphere radius.
        const faceDepth = (0.055 + 0.009) * rig.racketScale * mobileScale;
        if (p < 0.405) {
          strikeRotation.set(rig.racketRotX, strike.yaw, strike.roll);
          contact.set(0, 0.44 * rig.racketScale * mobileScale, faceDepth + radius)
            .applyEuler(strikeRotation);
          contact.x += strike.x * horizontal;
          contact.y += strike.y * mobileScale + portrait * 0.78;
          contact.z += strike.z;
          if (p <= impact) {
            const t = p / impact;
            const startX = -Math.min(0.84, camera.aspect * 1.22 - radius);
            const entry = toss.remaining * (1 - t);
            arrival.set(startX - 0.38 * entry, 0.43 + portrait * 0.18 + 1.1 * entry, 0.78);
            // The slow-motion lead-in accelerates into a descending volley.
            const flight = t * (0.27 + 0.73 * t);
            ball.position.lerpVectors(arrival, contact, flight);
            ball.position.x -= portrait * 0.16 * Math.sin(Math.PI * flight);
            ball.position.y += (1.46 - portrait * 0.5) * flight * (1 - flight);
          } else {
            const t = (p - impact) / (0.405 - impact);
            exit.set(rig.ballX * horizontal, rig.ballY + portrait * 0.51, rig.ballZ);
            // Leave the face quickly, then let gravity bring the ball down.
            const flight = 1 - Math.pow(1 - t, 2.6);
            ball.position.lerpVectors(contact, exit, flight);
            ball.position.y += 0.98 * flight * (1 - flight);
          }
          // Keep the incoming ball outside the rotating paddle, including during pointer tilt.
          if (racket.visible) {
            faceNormal.set(0, 0, 1).applyQuaternion(racket.quaternion);
            const distance = separation.subVectors(ball.position, racket.position).dot(faceNormal);
            if (distance < faceDepth + radius) {
              ball.position.addScaledVector(faceNormal, faceDepth + radius - distance);
            }
          }
        } else {
          const approach = THREE.MathUtils.smoothstep(p, 0.405, 0.84);
          const viewHeight = 2 * (camera.position.z - rig.ballZ) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          // Mobile shows the entire image at 32% vertical alignment (see CourtSpots).
          const mapHeight = window.innerWidth < 768 ? Math.min(1, camera.aspect * aerialSize.height / aerialSize.width) : 1;
          const mapY = (1 - mapHeight) * 0.32 + mapHeight * courts.padel.y;
          const align = THREE.MathUtils.smoothstep(seconds, 0, 0.68);
          const y = arc.y + (mapY - courts.padel.y) * align;
          const diameter = arc.diameter * Math.max(0.6, mapHeight);
          ball.position.set(
            THREE.MathUtils.lerp(rig.ballX * horizontal, (arc.x - 0.5) * viewHeight * camera.aspect, approach),
            THREE.MathUtils.lerp(rig.ballY + portrait * 0.51, camera.position.y + (0.5 - y) * viewHeight, approach),
            rig.ballZ
          );
          ball.scale.setScalar(THREE.MathUtils.lerp(size, diameter * viewHeight / (2 * ballRadius), approach));
        }
        ball.rotation.set(rig.ballRotX - 2.8 * toss.remaining * (1 - p), rig.ballRotY + seconds * 8, 0.25);
        ballMat.opacity = arc.opacity;
        limeBounce.position.copy(ball.position).add(bounceOffset);
        limeBounce.intensity = 0.48 * arc.opacity;
      }

      renderer.render(scene, camera);
    };

    gsap.ticker.add(renderTick);

    return () => {
      gsap.ticker.remove(renderTick);
      idleTween.kill();
      tossTween.kill();
      smoothPointerX.tween.kill();
      smoothPointerY.tween.kill();
      arcTl.kill();
      rigTl.kill();
      observer.disconnect();
      resizeObserver.disconnect();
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
  }, [landing, onWebGLError, pointerRef, progressRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
      style={{ position: "absolute" }}
    />
  );
}
