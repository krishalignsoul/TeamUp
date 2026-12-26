import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBall } from "@/components/RollingBall/ballMesh";
import { BALL_SPAN } from "@/components/RollingBall/ballShader";
import { ASSETS } from "@/constants/assets";

/*
 * The 3D world is measured in page pixels: at z = 0, the depth of the form, one unit is one CSS pixel,
 * x runs right from the scene's left edge and y runs up from its top edge. That is how a real goal or
 * hoop can be built around the form, whatever its size.
 *
 * Two canvases are used. One sits behind the form (ground, goal, net) and one in front of it (ball, rim).
 */
export type Ground = "grass" | "court";

const EYE = 1500;
const GRAVITY = 2700;
const LIGHT = new THREE.Vector3(0.42, 0.78, 0.5).normalize();

interface Frame {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  floor: number;
  horizon: number;
  radius: number;
  home: THREE.Vector3;
  isWide: boolean;
}

export interface AuthStage {
  /** One touch of the ball: a kick-up on grass, a dribble on the court. */
  touch: () => void;
  /** Sends the ball at the goal or hoop. */
  shoot: (isGood: boolean) => void;
  layout: () => void;
  dispose: () => void;
}

type Segments = number[];

const push = (list: Segments, a: THREE.Vector3, b: THREE.Vector3) => list.push(a.x, a.y, a.z, b.x, b.y, b.z);

function threads(width: number, color: string) {
  const material = new LineMaterial({ color, linewidth: width, worldUnits: true });
  const lines = new LineSegments2(new LineSegmentsGeometry(), material);
  lines.frustumCulled = false;
  return lines;
}

function setThreads(lines: LineSegments2, points: Segments) {
  lines.geometry.dispose();
  lines.geometry = new LineSegmentsGeometry().setPositions(points);
}

function createLayer(holder: HTMLElement, isOpaque: boolean) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%";
  holder.append(renderer.domElement);

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = generator.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.42;
  room.dispose();
  generator.dispose();

  const sun = new THREE.DirectionalLight("#fff0d2", 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = isOpaque ? 5 : 7;
  sun.shadow.normalBias = 1.2;
  scene.add(sun, sun.target);
  return { renderer, scene, sun };
}

const loadTexture = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Paints a repeating tile of turf or floorboards in the project's own textures. */
async function createGroundTexture(ground: Ground) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = ground === "grass" ? "#2b5a18" : "#b87a3e";
  context.fillRect(0, 0, 1024, 1024);
  context.globalCompositeOperation = ground === "grass" ? "overlay" : "hard-light";
  context.globalAlpha = ground === "grass" ? 1 : 0.6;
  const image = await loadTexture(ground === "grass" ? ASSETS.TEXTURES.GRASS : ASSETS.TEXTURES.WOOD);
  context.drawImage(image, 0, 0, 1024, 1024);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 16;
  return texture;
}

/** Returns null when WebGL is not available; the form then stands on its still backdrop. */
export async function createAuthStage(
  ground: Ground,
  section: HTMLElement,
  panel: HTMLElement,
  backHolder: HTMLElement,
  frontHolder: HTMLElement,
  isStill: boolean,
): Promise<AuthStage | null> {
  const isGrass = ground === "grass";
  const texture = await createGroundTexture(ground);
  let back: ReturnType<typeof createLayer>;
  let front: ReturnType<typeof createLayer>;
  try {
    back = createLayer(backHolder, true);
    front = createLayer(frontHolder, false);
  } catch {
    backHolder.replaceChildren();
    return null;
  }
  const layers = [back, front];
  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = false;

  const size = { value: 200 };
  const ball = createBall(ground === "grass" ? "football" : "basketball", size);
  const ballInBack = createBall(ground === "grass" ? "football" : "basketball", size);
  back.scene.add(ballInBack);
  front.scene.add(ball);

  // Things that depend on the size of the form are rebuilt into these groups
  const backSet = new THREE.Group();
  const frontSet = new THREE.Group();
  back.scene.add(backSet);
  front.scene.add(frontSet);
  const white = new THREE.MeshStandardMaterial({ color: "#f7f8f5", roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: "#1a2320", roughness: 0.45, metalness: 0.4 });
  const lime = new THREE.MeshStandardMaterial({ color: "#a3e635", roughness: 0.6 });
  const orange = new THREE.MeshStandardMaterial({ color: "#f4511e", roughness: 0.35, metalness: 0.2 });
  const paint = new THREE.MeshStandardMaterial({ color: "#f2f1ea", roughness: 0.5 });
  const turf = new THREE.MeshStandardMaterial({ map: texture, roughness: isGrass ? 0.95 : 0.34 });
  const blade = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true });
  const hidden = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const catcher = new THREE.ShadowMaterial({ opacity: 0.34 });
  const net = threads(isGrass ? 2.1 : 3.4, "#eef1ea");
  const sideNet = threads(2.1, "#dfe4dc");
  (isGrass ? back : front).scene.add(net);
  if (isGrass) back.scene.add(sideNet);

  const rod = (from: THREE.Vector3, to: THREE.Vector3, radius: number, material: THREE.Material, group = backSet) => {
    const along = to.clone().sub(from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, along.length(), 20), material);
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, group = backSet) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const measure = (): Frame => {
    const box = section.getBoundingClientRect();
    const isWide = box.width >= 1024;
    const left = panel.offsetLeft;
    const right = left + panel.offsetWidth;
    const top = -panel.offsetTop;
    const bottom = top - panel.offsetHeight;
    const radius = isWide ? 46 : 31;
    if (isGrass) {
      const gap = isWide ? Math.min(88, (box.width - right) * 0.72) : 15;
      const floor = bottom - (isWide ? 46 : 26);
      const goal = { left: left - gap, right: right + gap, top: top + (isWide ? 62 : 50) };
      return { width: box.width, height: box.height, ...goal, bottom, floor, horizon: floor + (isWide ? 300 : 210), radius, isWide, home: v(isWide ? goal.left - 170 : box.width * 0.26, floor + radius, isWide ? 210 : 230) };
    }
    const floor = bottom - (isWide ? 262 : 200);
    return { width: box.width, height: box.height, left, right, top, bottom, floor, horizon: floor + (isWide ? 330 : 240), radius, isWide, home: v(isWide ? left - 120 : box.width * 0.2, floor + radius, isWide ? 120 : 90) };
  };

  let frame = measure();

  // The dark spot where the ball meets the ground
  const spotCanvas = document.createElement("canvas");
  spotCanvas.width = spotCanvas.height = 128;
  const spotContext = spotCanvas.getContext("2d");
  if (spotContext) {
    const fade = spotContext.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(0,0,0,.95)");
    fade.addColorStop(0.4, "rgba(0,0,0,.7)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    spotContext.fillStyle = fade;
    spotContext.fillRect(0, 0, 128, 128);
  }
  const spotTexture = new THREE.CanvasTexture(spotCanvas);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: spotTexture, transparent: true, depthTest: false, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.renderOrder = 5;
  back.scene.add(contact);

  // --- The goal net is a sheet of points that swings around its resting shape
  let cols = 0;
  let rows = 0;
  let rest: THREE.Vector3[] = [];
  let sway: Float32Array;
  let speed: Float32Array;
  let isNetMoving = false;
  // --- The hoop net only needs to stretch and flick
  let swish = 0;
  let swishSpeed = 0;
  const rim = { x: 0, y: 0, z: 0, radius: 0 };

  const getNetDepth = (t: number) => {
    // t: 0 at the crossbar, then back along the top, then down to the ground
    const { top, floor, isWide } = frame;
    const deep = isWide ? 270 : 150;
    if (t < 0.18) return { y: top - (t / 0.18) * 12, z: -(t / 0.18) * deep * 0.42 };
    const k = (t - 0.18) / 0.82;
    return { y: top - 12 - k * (top - 12 - floor), z: -deep * (0.42 + 0.58 * Math.pow(k, 1.5)) };
  };

  const drawNet = () => {
    const points: Segments = [];
    if (isGrass) {
      const at = (c: number, r: number) => {
        const p = rest[r * cols + c];
        const push2 = sway[r * cols + c];
        return v(p.x, p.y + push2 * 0.12, p.z - push2);
      };
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (c + 1 < cols) push(points, at(c, r), at(c + 1, r));
          if (r + 1 < rows) push(points, at(c, r), at(c, r + 1));
        }
    } else {
      const strands = 12;
      const rings = 5;
      const long = rim.radius * 1.65 * (1 + swish * 0.5);
      const at = (k: number, ring: number) => {
        const a = (k * Math.PI * 2) / strands;
        const pinch = rim.radius * (1 - ring * 0.105 - Math.max(0, swish) * 0.05 * ring);
        const flick = swish < 0 ? -swish * ring * rim.radius * 0.12 : 0;
        return v(rim.x + Math.cos(a) * (pinch + flick), rim.y - (ring / rings) * long, rim.z + Math.sin(a) * (pinch + flick));
      };
      for (let k = 0; k < strands; k++)
        for (let ring = 0; ring < rings; ring++) {
          push(points, at(k + ring * 0.5, ring), at(k + ring * 0.5 + 0.5, ring + 1));
          push(points, at(k + ring * 0.5, ring), at(k + ring * 0.5 - 0.5, ring + 1));
        }
    }
    setThreads(net, points);
  };

  const buildGoal = () => {
    const { left, right, top, floor, isWide } = frame;
    const post = isWide ? 10 : 7;
    rod(v(left, floor, 0), v(left, top + post, 0), post, white);
    rod(v(right, floor, 0), v(right, top + post, 0), post, white);
    rod(v(left - post, top, 0), v(right + post, top, 0), post, white);

    const cell = isWide ? 27 : 21;
    const deep = getNetDepth(1).z;
    cols = Math.round((right - left) / cell) + 1;
    rows = Math.round((top - floor - deep * 0.6) / cell) + 1;
    rest = [];
    for (let r = 0; r < rows; r++) {
      const { y, z } = getNetDepth(r / (rows - 1));
      for (let c = 0; c < cols; c++) rest.push(v(left + ((right - left) * c) / (cols - 1), y, z));
    }
    sway = new Float32Array(cols * rows);
    speed = new Float32Array(cols * rows);

    const sides: Segments = [];
    for (const x of [left, right]) {
      for (let r = 1; r < rows; r++) {
        const from = getNetDepth(r / (rows - 1));
        push(sides, v(x, from.y, 0), v(x, from.y, from.z));
      }
      for (let z = -cell; z > deep; z -= cell) {
        let t = 0;
        while (t < 1 && getNetDepth(t).z > z) t += 0.01;
        push(sides, v(x, getNetDepth(Math.min(t, 1)).y, z), v(x, floor, z));
      }
      rod(v(x, floor + 3, 0), v(x, floor + 3, deep), 3, white);
    }
    setThreads(sideNet, sides);
    rod(v(left, floor + 3, deep), v(right, floor + 3, deep), 3, white);

    // Elastic ties that hold the target sheet in the goal
    const sheet = { left: panel.offsetLeft, right: panel.offsetLeft + panel.offsetWidth, top: -panel.offsetTop, bottom: frame.bottom };
    for (const k of [0.3, 0.52, 0.74, 0.96]) {
      const y = sheet.top + (sheet.bottom - sheet.top) * k;
      rod(v(left, y + 7, 0), v(sheet.left + 6, y, 0), 2, lime);
      rod(v(right, y + 7, 0), v(sheet.right - 6, y, 0), 2, lime);
    }
    for (const k of [0.32, 0.68]) {
      const x = sheet.left + (sheet.right - sheet.left) * k;
      rod(v(x, top, 0), v(x, sheet.top - 6, 0), 2, lime);
    }
  };

  const isLine = (x: number, z: number) => {
    const { left, right, isWide } = frame;
    const line = isWide ? 13 : 9;
    const box = isWide ? 118 : 60;
    const deep = isWide ? 330 : 230;
    if (Math.abs(z) < line) return true;
    if (Math.abs(z - deep) < line && x > left - box && x < right + box) return true;
    return z > 0 && z < deep && (Math.abs(x - left + box) < line || Math.abs(x - right - box) < line);
  };

  const buildGrass = () => {
    const { width, floor, isWide } = frame;
    const count = isWide ? 90000 : 34000;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1.5, 0, 0, 1.5, 0, 0, 0.9, 1, 0.3], 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0.25, 0, 1, 0.25, 0, 1, 0.25], 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute([0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 1.25, 1.25, 1.1], 3));
    const blades = new THREE.InstancedMesh(geometry, blade, count);
    const near: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
    const holder = new THREE.Object3D();
    const color = new THREE.Color();
    let seed = 11;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let idx = 0; idx < count; idx++) {
      const z = 720 - Math.pow(random(), 0.72) * 1300;
      const spread = (width * 0.62 * (EYE - z)) / EYE + 40;
      const x = width / 2 + (random() * 2 - 1) * spread;
      holder.position.set(x, floor, z);
      holder.rotation.set((random() - 0.5) * 0.7, random() * Math.PI, (random() - 0.5) * 0.9);
      // Shorter and shorter towards the far side, until it is one flat green
      holder.scale.set(1, (9 + random() * 8) * Math.min(1, Math.max(0.08, (z + 580) / 420)), 1);
      holder.updateMatrix();
      blades.setMatrixAt(idx, holder.matrix);
      if (isLine(x, z)) color.setRGB(0.78, 0.8, 0.74);
      else {
        const stripe = Math.floor(z / 165) % 2 === 0 ? 1.16 : 0.86;
        const dry = random();
        color.setRGB((0.075 + dry * 0.06) * stripe, (0.24 + dry * 0.1) * stripe, (0.045 + dry * 0.02) * stripe);
      }
      blades.setColorAt(idx, color);
      const { home, radius } = frame;
      if (Math.abs(x - home.x) < radius * 1.5 && z > home.z + radius * 0.2 && z < home.z + radius * 1.5) near.push({ matrix: holder.matrix.clone(), color: color.clone() });
    }
    blades.receiveShadow = true;
    blades.frustumCulled = false;
    backSet.add(blades);

    // The few blades that stand in front of the resting ball
    const tuft = new THREE.InstancedMesh(geometry.clone(), blade, near.length);
    near.forEach((item, idx) => {
      tuft.setMatrixAt(idx, item.matrix);
      tuft.setColorAt(idx, item.color);
    });
    tuft.frustumCulled = false;
    frontSet.add(tuft);
  };

  const buildHoop = () => {
    const { left, right, top, bottom, floor, isWide } = frame;
    const x = (left + right) / 2;
    const middle = (top + bottom) / 2;
    Object.assign(rim, { x, radius: frame.radius * 1.72, y: bottom - (isWide ? 26 : 18) });
    rim.z = rim.radius + 16;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(rim.radius, isWide ? 5.5 : 4, 14, 64), orange);
    ring.position.set(x, rim.y, rim.z);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    frontSet.add(ring);
    block(x, rim.y + 4, 9, rim.radius * 0.9, isWide ? 36 : 26, 14, orange, frontSet);
    rod(v(x - rim.radius * 0.36, rim.y - 12, 12), v(x - rim.radius * 0.5, rim.y, rim.z * 0.55), 3, orange, frontSet);
    rod(v(x + rim.radius * 0.36, rim.y - 12, 12), v(x + rim.radius * 0.5, rim.y, rim.z * 0.55), 3, orange, frontSet);

    // The stand that carries the board
    block((left + right) / 2, middle, -14, right - left - 8, top - bottom - 8, 12, dark);
    rod(v(x, floor, -330), v(x, middle, -330), isWide ? 24 : 16, dark);
    rod(v(x, middle, -330), v(x, middle, -20), isWide ? 17 : 12, dark);
    block(x, floor + 8, -330, isWide ? 210 : 140, 16, 150, dark);
    block(x, floor + (isWide ? 92 : 70), -300, isWide ? 78 : 54, isWide ? 170 : 126, 34, new THREE.MeshStandardMaterial({ color: "#0d5b38", roughness: 0.55 }));

    // Painted key and three-point line
    const flat = (shape: THREE.BufferGeometry, material: THREE.Material, px: number, pz: number, lift: number) => {
      const mesh = new THREE.Mesh(shape, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(px, floor + lift, pz);
      mesh.receiveShadow = true;
      backSet.add(mesh);
    };
    const wide = isWide ? 250 : 150;
    const key = new THREE.MeshStandardMaterial({ color: "#0b4a35", roughness: 0.36 });
    flat(new THREE.PlaneGeometry(wide * 2, 760), key, x, 150, 0.6);
    for (const side of [-1, 1]) flat(new THREE.PlaneGeometry(11, 760), paint, x + side * wide, 150, 1.2);
    flat(new THREE.PlaneGeometry(6000, 11), paint, x, -230, 1.2);
    flat(new THREE.RingGeometry(wide * 2.05, wide * 2.05 + 11, 96), paint, x, 0, 1.2);
  };

  const place = () => {
    ball.scale.setScalar(frame.radius);
    ballInBack.scale.setScalar(frame.radius);
  };

  const layout = () => {
    frame = measure();
    const { width, height, floor, horizon, left, right, top } = frame;
    for (const group of [backSet, frontSet]) {
      group.traverse((item) => {
        if (item instanceof THREE.InstancedMesh) item.dispose();
        if (item instanceof THREE.Mesh) item.geometry.dispose();
      });
      group.clear();
    }

    // The eye looks straight ahead from the height of the horizon, so upright things stay upright
    const eye = v(width / 2, horizon, EYE);
    camera.matrixWorld.setPosition(eye);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    camera.matrixWorldAutoUpdate = false;
    const near = 60;
    const k = near / EYE;
    camera.near = near;
    camera.far = 9000;
    camera.projectionMatrix.makePerspective((0 - eye.x) * k, (width - eye.x) * k, (0 - eye.y) * k, (-height - eye.y) * k, near, 9000);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const middle = v((left + right) / 2 - (frame.isWide ? 160 : 0), (top + floor) / 2, 0);
    const reach = Math.max(right - left, top - floor) * 0.72 + (frame.isWide ? 330 : 160);
    for (const { renderer, sun } of layers) {
      renderer.setSize(width, height, false);
      sun.target.position.copy(middle);
      sun.position.copy(middle).addScaledVector(LIGHT, 2000);
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 400, far: 3800 });
      sun.shadow.camera.updateProjectionMatrix();
    }
    size.value = frame.radius * BALL_SPAN * back.renderer.getPixelRatio();

    const field = new THREE.Mesh(new THREE.PlaneGeometry(9000, 3400), turf);
    const tile = isGrass ? 420 : 620;
    texture?.repeat.set(9000 / tile, 3400 / tile);
    field.rotation.x = -Math.PI / 2;
    field.position.set(width / 2, floor, -500);
    field.receiveShadow = true;
    backSet.add(field);

    const shape = new THREE.PlaneGeometry(panel.offsetWidth, panel.offsetHeight);
    const at = v(panel.offsetLeft + panel.offsetWidth / 2, -panel.offsetTop - panel.offsetHeight / 2, 0);
    const blocker = new THREE.Mesh(shape, hidden);
    blocker.position.copy(at);
    blocker.castShadow = true;
    backSet.add(blocker);
    const shade = new THREE.Mesh(shape.clone(), catcher);
    shade.position.copy(at);
    shade.receiveShadow = true;
    frontSet.add(shade);

    if (isGrass) {
      buildGoal();
      buildGrass();
    } else buildHoop();
    place();
    drawNet();
    if (!isPlaced || isAtHome) ball.position.copy(frame.home);
    isPlaced = true;
    wake();
  };

  // --- Movement
  const velocity = v(0, 0, 0);
  const spin = v(0, 0, 0);
  const turn = new THREE.Quaternion();
  let isPlaced = false;
  let isAtHome = true;
  let isInNet = false;
  let wantsTouch = false;
  let shot: { isGood: boolean; isOver: boolean } | null = null;
  let animation = 0;
  let last = 0;
  let lights = isStill ? 1 : 0;

  const hitNet = (x: number, y: number, power: number) => {
    const reach = frame.radius * 2.6;
    rest.forEach((p, idx) => {
      const near = Math.exp(-((p.x - x) ** 2 + (p.y - y) ** 2) / (reach * reach));
      speed[idx] += near * power;
    });
    isNetMoving = true;
  };

  const moveNet = (dt: number) => {
    if (!isGrass) {
      swishSpeed += (-swish * 210 - swishSpeed * 7) * dt;
      swish += swishSpeed * dt;
      isNetMoving = Math.abs(swish) > 0.004 || Math.abs(swishSpeed) > 0.05;
      if (!isNetMoving) swish = 0;
      drawNet();
      return;
    }
    let energy = 0;
    for (let r = 1; r < rows - 1; r++)
      for (let c = 1; c < cols - 1; c++) {
        const idx = r * cols + c;
        const pull = sway[idx - 1] + sway[idx + 1] + sway[idx - cols] + sway[idx + cols] - 4 * sway[idx];
        speed[idx] += (pull * 1500 - sway[idx] * 26 - speed[idx] * 2.6) * dt;
      }
    for (let idx = 0; idx < sway.length; idx++) {
      const isEdge = idx < cols || idx >= sway.length - cols || idx % cols === 0 || idx % cols === cols - 1;
      if (isEdge) sway[idx] = speed[idx] = 0;
      else sway[idx] += speed[idx] * dt;
      energy = Math.max(energy, Math.abs(speed[idx]), Math.abs(sway[idx]) * 4);
    }
    isNetMoving = energy > 2;
    drawNet();
  };

  const aim = (target: THREE.Vector3, time: number) => {
    velocity.copy(target).sub(ball.position).divideScalar(time);
    velocity.y += 0.5 * GRAVITY * time;
  };

  const step = (dt: number) => {
    const { radius, home, floor, left, right, top, isWide } = frame;
    const p = ball.position;
    const before = p.clone();
    velocity.y -= GRAVITY * dt;
    p.addScaledVector(velocity, dt);
    const ground2 = floor + radius;

    if (shot && !shot.isOver) {
      if (isGrass && before.z > 0 && p.z <= 0) {
        shot.isOver = true;
        if (shot.isGood) isInNet = true;
        else {
          // Off the bar and back out
          velocity.set(-velocity.x * 0.25 - 120, 420, 620);
          p.z = 1;
          hitNet((left + right) / 2, top - 60, 260);
        }
      }
      if (!isGrass && velocity.y < 0 && before.y > rim.y && p.y <= rim.y) {
        shot.isOver = true;
        if (shot.isGood) {
          velocity.multiply(v(0.06, 0.5, 0.06));
          swishSpeed = 13;
          isNetMoving = true;
        } else {
          velocity.set(isWide ? -330 : -150, 560, 170);
          swishSpeed = 3;
          isNetMoving = true;
        }
      }
    }

    if (isInNet) {
      const depth = getNetDepth(Math.min(1, Math.max(0.2, 0.18 + (0.82 * (top - p.y)) / (top - floor)))).z + radius * 0.7;
      if (p.z < depth) {
        if (velocity.z < -200) hitNet(p.x, p.y, Math.min(1500, -velocity.z * 0.95));
        p.z = depth;
        velocity.x *= 0.25;
        velocity.z = Math.max(0, -velocity.z * 0.06);
      }
      p.x = Math.min(right - radius, Math.max(left + radius, p.x));
      p.z = Math.min(-radius, p.z);
    }

    const isDown = p.y <= ground2;
    if (isDown) {
      p.y = ground2;
      if (wantsTouch) {
        velocity.y = isGrass ? 640 : 820;
        wantsTouch = false;
        if (isGrass) spin.set(-6 + Math.random() * 3, 0, Math.random() * 4 - 2);
      } else if (velocity.y < -90) velocity.y *= isGrass ? -0.52 : -0.7;
      else velocity.y = 0;
      const isFree = !isInNet && (!shot || shot.isOver);
      if (isFree) {
        const pull = 1 - Math.exp(-dt * 3.4);
        velocity.x += ((home.x - p.x) * 1.9 - velocity.x) * pull;
        velocity.z += ((home.z - p.z) * 1.9 - velocity.z) * pull;
      } else {
        velocity.x *= 1 - 2.5 * dt;
        velocity.z *= 1 - 2.5 * dt;
      }
      if (velocity.y < 60) spin.set(velocity.z / radius, 0, -velocity.x / radius);
    }

    const angle = spin.length() * dt;
    if (angle > 0) ball.quaternion.premultiply(turn.setFromAxisAngle(spin.clone().normalize(), angle)).normalize();
    const isStillNow = isDown && !wantsTouch && velocity.length() < 5;
    isAtHome = isStillNow && !isInNet && p.distanceTo(home) < 4;
    if (isAtHome) shot = null;
    return !(isAtHome || (isInNet && isStillNow));
  };

  const render = () => {
    const isBehind = isInNet && ball.position.z < 0;
    ball.visible = !isBehind;
    ballInBack.position.copy(ball.position);
    ballInBack.quaternion.copy(ball.quaternion);
    // In front of the form, the copy behind it only throws the shadow on the ground
    (ballInBack.material as THREE.MeshStandardMaterial).colorWrite = isBehind;
    (ballInBack.material as THREE.MeshStandardMaterial).depthWrite = isBehind;
    const lift = Math.max(0, ball.position.y - frame.floor - frame.radius) / frame.radius;
    contact.position.set(ball.position.x, frame.floor + (isGrass ? 7 : 1.5), ball.position.z);
    contact.scale.setScalar(frame.radius * (2.7 + lift * 0.8));
    contact.material.opacity = 0.8 / (1 + lift * 2.4);
    // Floodlights strike twice before they hold
    const glow = lights < 0.12 ? 0.15 + lights * 6 : lights < 0.26 ? 0.22 : Math.min(1, 0.3 + (lights - 0.26) * 1.4);
    for (const { renderer, scene } of layers) {
      renderer.toneMappingExposure = (isGrass ? 0.95 : 0.9) * glow;
      renderer.render(scene, camera);
    }
  };

  const tick = (now: number) => {
    animation = 0;
    let left = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    lights = Math.min(1, lights + left / 1.1);
    let isMoving = false;
    while (left > 0) {
      const dt = Math.min(1 / 120, left);
      isMoving = step(dt);
      if (isNetMoving) moveNet(dt);
      left -= dt;
    }
    render();
    if (isMoving || isNetMoving || lights < 1) wake();
  };

  function wake() {
    if (animation) return;
    if (isStill) {
      render();
      return;
    }
    if (!last || performance.now() - last > 100) last = performance.now();
    animation = requestAnimationFrame(tick);
  }

  layout();
  if (!isStill) {
    // Dropped in from above as the lights come on
    ball.position.y += frame.isWide ? 520 : 300;
    isAtHome = false;
    if (isGrass) hitNet((frame.left + frame.right) / 2, (frame.top + frame.floor) / 2, 160);
  }
  wake();

  const returnBall = () => {
    if (!isInNet) return;
    isInNet = false;
    shot = null;
    ball.position.copy(frame.home).add(v(-260, 120, 60));
    velocity.set(260, 0, 0);
  };

  return {
    touch() {
      if (isStill) return;
      returnBall();
      if (shot && !shot.isOver) return;
      if (ball.position.distanceTo(frame.home) < frame.radius * 5) wantsTouch = true;
      wake();
    },
    shoot(isGood) {
      if (isStill) return;
      returnBall();
      wantsTouch = false;
      shot = { isGood, isOver: false };
      isAtHome = false;
      const { left, right, top, radius, isWide } = frame;
      if (isGrass) {
        const corner = v(left + (isWide ? 74 : 40), top - (isWide ? 80 : 58), 0);
        const bar = v(left + (right - left) * 0.36, top + radius * 0.5, 0);
        aim(isGood ? corner : bar, 0.62);
        spin.set(-14, 9, 3);
      } else {
        aim(v(rim.x + (isGood ? 0 : -rim.radius), rim.y, isGood ? rim.z : rim.z + rim.radius * 0.5), isWide ? 1.12 : 1);
        spin.set(-7, 0, 0);
      }
      wake();
    },
    layout,
    dispose() {
      cancelAnimationFrame(animation);
      for (const { renderer, scene } of layers) {
        scene.environment?.dispose();
        scene.traverse((item) => {
          if (item instanceof THREE.Mesh) item.geometry.dispose();
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
      texture?.dispose();
      spotTexture.dispose();
    },
  };
}
