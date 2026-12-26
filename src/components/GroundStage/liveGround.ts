import * as THREE from "three";
import { createCup, createSurroundings } from "@/app/LandingPanel/home/trophyStage";
import { createBall } from "@/components/RollingBall/ballMesh";
import { BALL_SPAN } from "@/components/RollingBall/ballShader";
import type { SportCategoryId } from "@/content/LandingPanel/landing.types";
import { createGroundModel, type GroundModel } from "./groundModel";
import { createParkland } from "./parkland";
import { COIN_HEIGHT, COIN_RADIUS, createCoinMint, createPlace } from "./stageProps";

export interface StagePlace {
  id: string;
  /** One to three letters on the disc. */
  label: string;
  name: string;
  state: "open" | "chosen" | "you" | "taken" | "guest" | "waiting";
}

/** Where the camera stands. */
export type StageView = "aerial" | "stand" | "goal" | "board" | "cup" | "coins";

export interface StageShot {
  view: StageView;
  sport: SportCategoryId;
  /** 24-hour clock. It sets the sun, the sky and the floodlights. */
  hour: number;
  places?: StagePlace[];
  cup?: { title: string; plate: string };
  /** The amounts. One coin lands on the pile for every 150. */
  coins?: { gold: number; silver: number };
}

export interface GroundStage {
  show: (shot: StageShot) => void;
  dispose: () => void;
}

interface StageEvents {
  onReady: () => void;
  onPick: (placeId: string) => void;
  onPoint: (place: StagePlace | null, x: number, y: number) => void;
}

interface Pose {
  target: THREE.Vector3;
  turn: number;
  lift: number;
  distance: number;
}

const FOV = 32;
const SKY_RADIUS = 5200;
const MOST_COINS = 18;
const COIN_VALUE = 150;

/** Sun and sky through the day, for a city that sees the sun from about 6:30 to 18:00. */
const DAY = [
  { hour: 0, top: "#050a14", low: "#101c2a", sun: "#8fa9d6", power: 0.25, fill: 0.3, lamps: 1 },
  { hour: 5.4, top: "#0a1526", low: "#22334a", sun: "#8fa9d6", power: 0.25, fill: 0.34, lamps: 1 },
  { hour: 6.4, top: "#33557f", low: "#f0a876", sun: "#ffb074", power: 2.2, fill: 0.6, lamps: 0.5 },
  { hour: 7.6, top: "#4f86bd", low: "#f3d9b8", sun: "#ffd7a3", power: 3.7, fill: 0.85, lamps: 0 },
  { hour: 10, top: "#2f7fd0", low: "#c4e2f5", sun: "#fff1dc", power: 4.6, fill: 1, lamps: 0 },
  { hour: 14, top: "#2f7fd0", low: "#c9e4f4", sun: "#fff4e2", power: 4.7, fill: 1, lamps: 0 },
  { hour: 16.4, top: "#4a80b5", low: "#f2dcb6", sun: "#ffdba6", power: 4, fill: 0.85, lamps: 0 },
  { hour: 17.6, top: "#3d5784", low: "#f2955c", sun: "#ff9d5c", power: 2.6, fill: 0.6, lamps: 0.45 },
  { hour: 18.6, top: "#131d3a", low: "#74506a", sun: "#7f8fc4", power: 0.4, fill: 0.4, lamps: 1 },
  { hour: 20, top: "#060c18", low: "#15243a", sun: "#8fa9d6", power: 0.25, fill: 0.32, lamps: 1 },
  { hour: 24, top: "#050a14", low: "#101c2a", sun: "#8fa9d6", power: 0.25, fill: 0.3, lamps: 1 },
].map((key) => ({ ...key, top: new THREE.Color(key.top), low: new THREE.Color(key.low), sun: new THREE.Color(key.sun) }));

/** Cups and coins stand on the centre spot, or beside the net where there is one. */
const PROP_SPOTS: Partial<Record<SportCategoryId, { x: number; z: number }>> = { badminton: { x: 0, z: 78 }, volleyball: { x: 84, z: 0 }, other: { x: 84, z: 0 } };
const getPropSpot = (sport: SportCategoryId) => PROP_SPOTS[sport] ?? { x: 0, z: 0 };

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = THREE.MathUtils.lerp;

/** Spreads players over the ground the way teams line up for that sport. */
export function getPlaceSpots(sport: SportCategoryId, count: number, halfX: number, halfZ: number) {
  if (sport === "cricket") {
    return Array.from({ length: count }, (_, idx) => {
      const isInner = idx % 3 === 2;
      const angle = (idx / count) * Math.PI * 2 + 0.3;
      return { x: Math.cos(angle) * halfX * (isInner ? 0.42 : 0.74), z: Math.sin(angle) * halfZ * (isInner ? 0.46 : 0.74) };
    });
  }
  // Badminton is played up and down the court, everything else from side to side
  const isUpright = sport === "badminton";
  const long = (isUpright ? halfZ : halfX) * 0.88;
  const wide = (isUpright ? halfX : halfZ) * 0.82;
  const teams = [Math.ceil(count / 2), Math.floor(count / 2)];
  return teams.flatMap((size, team) => {
    const hasKeeper = sport === "football" && size > 3;
    const field = size - (hasKeeper ? 1 : 0);
    const lines = Math.max(1, Math.round(Math.sqrt(field * (sport === "football" ? 0.95 : 0.6))));
    const spots = hasKeeper ? [{ along: 0.93, across: 0 }] : [];
    for (let line = 0, left = field; line < lines; line += 1) {
      const here = Math.ceil(left / (lines - line));
      left -= here;
      for (let idx = 0; idx < here; idx += 1) {
        spots.push({
          along: lines === 1 ? 0.5 : mix(hasKeeper ? 0.68 : 0.76, 0.17, line / (lines - 1)),
          across: here === 1 ? 0 : mix(-0.76, 0.76, idx / (here - 1)) * (line % 2 && here > 2 ? 0.8 : 1),
        });
      }
    }
    const side = team === 0 ? -1 : 1;
    return spots.map(({ along, across }) => (isUpright ? { x: across * wide, z: -side * along * long } : { x: side * along * long, z: across * wide }));
  });
}

function createSky() {
  const uniforms = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: "varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 top; uniform vec3 low; uniform vec3 glow; uniform vec3 sun; varying vec3 vWay;
      void main() {
        vec3 way = normalize(vWay);
        vec3 color = mix(low, top, pow(clamp(way.y * 1.7, 0.0, 1.0), 0.62));
        float near = max(dot(way, sun), 0.0);
        color += glow * (pow(near, 6.0) * 0.16 + pow(near, 900.0) * 2.0);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  return { mesh: new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS, 32, 20), material), uniforms, material };
}

function createHalo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d");
  if (pen) {
    const fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(255,250,232,.9)");
    fade.addColorStop(0.14, "rgba(255,247,220,.36)");
    fade.addColorStop(0.45, "rgba(255,244,214,.08)");
    fade.addColorStop(1, "rgba(255,244,214,0)");
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  return { texture, material };
}

/** Returns null when WebGL is not available, so the still picture underneath stays. */
export function createGroundStage(holder: HTMLElement, isStill: boolean, events: StageEvents): GroundStage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const isSmall = window.matchMedia("(max-width: 767px)").matches;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.domElement.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%";
  holder.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 8, SKY_RADIUS * 2.2);
  const sky = createSky();
  scene.add(sky.mesh);
  scene.fog = new THREE.Fog("#ffffff", 900, 3600);
  const metalRoom = createSurroundings(renderer);
  const fill = new THREE.HemisphereLight("#dcebf7", "#3c4f38", 1);
  const sun = new THREE.DirectionalLight("#ffffff", 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isSmall ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.8;
  scene.add(fill, sun, sun.target);
  const land = new THREE.Mesh(new THREE.CircleGeometry(SKY_RADIUS * 0.98, 64), new THREE.MeshStandardMaterial({ roughness: 1 }));
  land.rotation.x = -Math.PI / 2;
  land.position.y = -12;
  land.material.color.set("#4f7a3d");
  scene.add(land);
  const halo = createHalo();
  const park = createParkland(isSmall, halo.texture);
  park.group.position.y = -11;
  scene.add(park.group);
  const floods = [0, 1, 2, 3].map((idx) => {
    const light = new THREE.SpotLight("#fff1d6", 0, 0, 0.95, 0.4, 0);
    light.castShadow = idx < 2 && !isSmall;
    light.shadow.mapSize.setScalar(1024);
    light.shadow.camera.near = 40;
    light.shadow.camera.far = 1400;
    light.shadow.bias = -0.0008;
    light.shadow.normalBias = 0.8;
    const glare = new THREE.Sprite(halo.material);
    glare.scale.setScalar(150);
    scene.add(light, light.target, glare);
    return { light, glare };
  });
  const ballSize = { value: 60 };
  const balls = { football: createBall("football", ballSize), basketball: createBall("basketball", ballSize) };
  Object.values(balls).forEach((ball) => {
    ball.scale.setScalar(5.2);
    ball.position.y = 5.8;
    ball.visible = false;
    scene.add(ball);
  });

  const models = new Map<SportCategoryId, GroundModel>();
  const mint = createCoinMint();
  const raycaster = new THREE.Raycaster();
  let model: GroundModel | null = null;
  let shot: StageShot | null = null;
  let places: { place: StagePlace; group: THREE.Group; dispose: () => void; from: number; delay: number }[] = [];
  let coins: { coin: THREE.Group; rest: number; from: number; delay: number; tilt: number }[] = [];
  let cup: (ReturnType<typeof createCup> & { key: string }) | null = null;
  let pose: Pose = { target: new THREE.Vector3(), turn: 0.36, lift: 1, distance: 1200 };
  let flight: { from: Pose; start: number; time: number } | null = null;
  let hour = 14;
  let drag = 0;
  let dragSpeed = 0;
  let lean = { x: 0, y: 0 };
  let leanTo = { x: 0, y: 0 };
  let settleFrom = 0;
  let frame = 0;
  let last = 0;
  let isVisible = true;
  let isGone = false;
  let request = 0;

  // The same point where the page moves its title from the side to below the scene
  const isWide = () => window.matchMedia("(min-width: 1136px)").matches;

  const getPose = (view: StageView): Pose => {
    if (!model) return pose;
    const aspect = holder.clientWidth / Math.max(holder.clientHeight, 1);
    const half = Math.tan((FOV * Math.PI) / 360);
    // Titles sit on the left of a wide stage, so the scene gets the rest
    const room = isWide() ? 0.68 : 1;
    const fit = (x: number, y: number) => Math.max(x / (half * aspect * room), y / half);
    const spot = getPropSpot(shot?.sport ?? "football");
    const middle = (model.reach.south - model.reach.north) / 2;
    if (view === "board") {
      const lift = 0.98;
      return { target: new THREE.Vector3(0, 0, 0), turn: 0, lift, distance: fit(model.halfX + 34, (model.halfZ + 22) * Math.sin(lift)) * (isWide() ? 1.1 : 1.16) };
    }
    if (view === "stand") return { target: new THREE.Vector3(0, 14, -10), turn: shot?.sport === "cricket" ? 0 : -0.62, lift: 0.3, distance: fit(model.halfX * 0.86, 88) };
    if (view === "goal") return { target: new THREE.Vector3(model.halfX * 0.2, 12, 0), turn: 1.18, lift: 0.27, distance: fit(model.halfZ * 1.05, 80) };
    if (view === "cup") return { target: new THREE.Vector3(spot.x, isWide() ? 47 : 62, spot.z), turn: 0.3, lift: 0.13, distance: fit(58, isWide() ? 66 : 92) };
    if (view === "coins") return { target: new THREE.Vector3(spot.x, isWide() ? 30 : 44, spot.z), turn: 0.22, lift: 0.36, distance: fit(74, isWide() ? 58 : 82) };
    return { target: new THREE.Vector3(0, 10, middle), turn: 0.36, lift: 0.62, distance: fit(model.reach.x + 30, 215) };
  };

  const light = () => {
    if (!model) return;
    const clock = ((hour % 24) + 24) % 24;
    const next = Math.max(DAY.findIndex((key) => key.hour > clock), 1);
    const [a, b] = [DAY[next - 1], DAY[next]];
    const t = (clock - a.hour) / (b.hour - a.hour);
    const lamps = mix(a.lamps, b.lamps, t);
    // Up in the east at 6:30, highest at 12:15, down in the west at 18:00. After that it is the moon
    const isDay = clock > 6 && clock < 18.3;
    const angle = isDay ? ((clock - 6) / 12.3) * Math.PI : 2.1;
    sun.position.set(Math.cos(angle) * 900, Math.max(Math.sin(angle) * 780, 60), 430);
    sun.color.lerpColors(a.sun, b.sun, t);
    sun.intensity = mix(a.power, b.power, t);
    sun.shadow.radius = 3;
    fill.intensity = mix(a.fill, b.fill, t) * 2;
    renderer.toneMappingExposure = mix(1.12, 0.92, lamps);
    park.setLamps(lamps);
    sky.uniforms.top.value.lerpColors(a.top, b.top, t);
    sky.uniforms.low.value.lerpColors(a.low, b.low, t);
    sky.uniforms.sun.value.copy(sun.position).normalize();
    sky.uniforms.glow.value.copy(sun.color).multiplyScalar(isDay ? 1 : 0);
    (scene.fog as THREE.Fog).color.copy(sky.uniforms.low.value);
    scene.environmentIntensity = 0.16 + 0.1 * (1 - lamps);
    model.setFloodlight(lamps);
    halo.material.opacity = lamps * 0.85;
    floods.forEach((flood, idx) => {
      flood.light.intensity = lamps * [3.3, 2, 1.6, 1.4][idx];
    });
    renderer.shadowMap.needsUpdate = true;
  };

  const draw = () => {
    const across = 0.055 * lean.x;
    const up = 0.035 * lean.y;
    const turn = pose.turn + drag + across;
    const lift = THREE.MathUtils.clamp(pose.lift + up, 0.06, 1.45);
    camera.position.set(
      pose.target.x + Math.sin(turn) * Math.cos(lift) * pose.distance,
      pose.target.y + Math.sin(lift) * pose.distance,
      pose.target.z + Math.cos(turn) * Math.cos(lift) * pose.distance,
    );
    camera.lookAt(pose.target);
    // A mast between you and the pitch would block the view
    model?.masts.forEach((mast, idx) => {
      const isClear = camera.position.distanceTo((model as GroundModel).lamps[idx]) > pose.distance * 0.62;
      mast.visible = isClear;
      floods[idx].glare.visible = isClear && halo.material.opacity > 0.02;
    });
    Object.assign(scene.fog as THREE.Fog, { near: pose.distance * 1.5, far: pose.distance * 1.5 + 2600 });
    const perUnit = holder.clientHeight / (2 * Math.tan((FOV * Math.PI) / 360) * pose.distance);
    ballSize.value = 5.2 * perUnit * BALL_SPAN * renderer.getPixelRatio();
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = holder;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.75 : 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    if (isWide()) camera.setViewOffset(clientWidth, clientHeight, -clientWidth * 0.15, 0, clientWidth, clientHeight);
    else camera.setViewOffset(clientWidth, clientHeight, 0, clientHeight * 0.13, clientWidth, clientHeight);
    camera.updateProjectionMatrix();
    if (shot && !flight) pose = getPose(shot.view);
    if (model) draw();
  };

  const step = (now: number) => {
    frame = 0;
    if (isGone || !shot || !model) return;
    const time = Math.min((now - last) / 1000, 0.05);
    last = now;
    let isMoving = false;

    if (flight) {
      const t = Math.min((now - flight.start) / flight.time, 1);
      const to = getPose(shot.view);
      const e = ease(t);
      pose = {
        target: flight.from.target.clone().lerp(to.target, e),
        turn: mix(flight.from.turn, to.turn, e),
        lift: mix(flight.from.lift, to.lift, e) + Math.sin(e * Math.PI) * 0.1,
        distance: mix(flight.from.distance, to.distance, e) * (1 + Math.sin(e * Math.PI) * 0.12),
      };
      if (t < 1) isMoving = true;
      else flight = null;
    }

    const hourGap = shot.hour - hour;
    if (Math.abs(hourGap) > 0.004) {
      hour = isStill ? shot.hour : hour + hourGap * Math.min(time * 3.4, 1);
      if (Math.abs(shot.hour - hour) <= 0.004) hour = shot.hour;
      light();
      isMoving = true;
    }

    // Discs and coins fall into place one after another
    for (const item of places) {
      const fall = Math.min(Math.max((now - item.from - item.delay) / 420, 0), 1);
      const isOpen = item.place.state === "open";
      item.group.position.y = 0.7 + (isOpen ? 0 : (1 - fall * fall) * 90);
      item.group.scale.setScalar(isOpen ? 0.4 + 0.6 * fall : 1);
      item.group.visible = fall > 0;
      if (fall < 1) isMoving = renderer.shadowMap.needsUpdate = true;
    }
    for (const item of coins) {
      const t = Math.max((now - item.from - item.delay) / 1000, 0);
      const fallTime = 0.42;
      const bounce = t < fallTime ? 1 - (t / fallTime) ** 2 : t < fallTime + 0.2 ? Math.sin(((t - fallTime) / 0.2) * Math.PI) * 0.035 : 0;
      item.coin.position.y = item.rest + bounce * 170;
      item.coin.rotation.x = item.tilt * Math.min(bounce * 2, 1);
      item.coin.visible = t > 0;
      if (t < fallTime + 0.2) isMoving = renderer.shadowMap.needsUpdate = true;
    }

    if (cup && !isStill) {
      const age = (now - settleFrom) / 1000;
      cup.cup.rotation.y = 0.3 - 2.9 * Math.exp(-age * 0.9) + drag * 0.4;
      if (age < 6) isMoving = renderer.shadowMap.needsUpdate = true;
    }

    lean = { x: mix(lean.x, leanTo.x, Math.min(time * 5, 1)), y: mix(lean.y, leanTo.y, Math.min(time * 5, 1)) };
    if (Math.abs(lean.x - leanTo.x) + Math.abs(lean.y - leanTo.y) > 0.004) isMoving = true;
    if (Math.abs(dragSpeed) > 0.0002 && !isHeld) {
      drag += dragSpeed;
      dragSpeed *= 0.94;
      isMoving = true;
    }

    draw();
    if (isMoving && isVisible) frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame || !isVisible || !model) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const setPlaces = (list: StagePlace[]) => {
    if (!model || !shot) return;
    const spots = getPlaceSpots(shot.sport, list.length, model.halfX, model.halfZ);
    const radius = shot.sport === "football" ? 13.5 : shot.sport === "badminton" ? 13 : 12;
    const now = performance.now();
    const isFirst = places.length === 0;
    const before = new Map(places.map((item) => [item.place.id, item]));
    const next = list.map((place, idx) => {
      const old = before.get(place.id);
      if (old && old.place.state === place.state && old.place.label === place.label) {
        before.delete(place.id);
        old.place = place;
        old.group.position.x = spots[idx].x;
        old.group.position.z = spots[idx].z;
        return old;
      }
      const made = createPlace(place, radius);
      made.group.position.set(spots[idx].x, 0.7, spots[idx].z);
      made.group.userData.placeId = place.id;
      scene.add(made.group);
      return { ...made, place, from: isStill ? now - 10000 : now, delay: isFirst ? 700 + idx * 55 : 0 };
    });
    before.forEach((item) => {
      scene.remove(item.group);
      item.dispose();
    });
    places = next;
  };

  const setCoins = (count?: StageShot["coins"]) => {
    coins.forEach(({ coin }) => scene.remove(coin));
    coins = [];
    if (!count) return;
    const now = isStill ? performance.now() - 20000 : performance.now();
    const pile = (kind: "gold" | "silver", amount: number, stacks: [number, number][], wait: number) => {
      const total = Math.min(Math.ceil(amount / COIN_VALUE), MOST_COINS);
      const height = Math.ceil(total / stacks.length);
      for (let idx = 0; idx < total; idx += 1) {
        const [x, z] = stacks[idx % stacks.length];
        const level = Math.floor(idx / stacks.length);
        const wobble = Math.sin(idx * 12.9898) * 1.1;
        const coin = mint.strike(kind);
        coin.position.set(x + wobble, 0, z + Math.cos(idx * 7.3) * 1.1);
        coin.rotation.y = 0.22 + Math.sin(idx * 5.3) * 0.5;
        coin.visible = isStill;
        scene.add(coin);
        coins.push({ coin, rest: 0.9 + COIN_HEIGHT / 2 + level * COIN_HEIGHT, from: now, delay: wait + idx * Math.min(60, 1500 / (height * stacks.length)), tilt: Math.sin(idx * 3.1) * 0.7 });
      }
    };
    const gap = COIN_RADIUS * 2.35;
    pile("gold", count.gold, [[-gap * 0.9, 4], [-gap * 0.05, -14], [-gap * 0.35, 30]], 900);
    pile("silver", count.silver, [[gap * 0.95, 0], [gap * 0.55, 34], [gap * 1.2, -36]], 1500);
  };

  const setCup = (wanted?: StageShot["cup"]) => {
    const key = wanted ? `${shot?.sport}|${wanted.title}|${wanted.plate}` : "";
    if (cup && cup.key !== key) {
      scene.remove(cup.cup);
      cup.dispose();
      cup = null;
    }
    if (!wanted || cup) return;
    cup = { ...createCup(wanted.title, wanted.plate), key };
    cup.cup.traverse((part) => {
      if (part instanceof THREE.Mesh) part.castShadow = part.receiveShadow = true;
    });
    const spot = getPropSpot(shot?.sport ?? "football");
    cup.cup.position.set(spot.x, 0.7, spot.z);
    cup.cup.rotation.y = 0.3;
    scene.add(cup.cup);
  };

  /** Metal reflects lamps and sky; everything else is lit by the sun and the floodlights. */
  const shine = () => {
    for (const root of [cup?.cup, ...coins.map(({ coin }) => coin)]) {
      root?.traverse((part) => {
        if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial)) return;
        part.material.envMap = metalRoom.texture;
        part.material.envMapIntensity = root === cup?.cup ? 0.95 : 1.5;
      });
    }
  };

  const show = async (next: StageShot) => {
    const mine = (request += 1);
    if (!models.has(next.sport)) {
      const made = await createGroundModel(next.sport, isSmall ? 3 : 5);
      if (isGone) return made.dispose();
      if (models.has(next.sport)) made.dispose();
      else {
        models.set(next.sport, made);
        made.group.visible = false;
        scene.add(made.group);
      }
    }
    if (mine !== request) return;
    const isFirst = !shot;
    const isNewGround = shot?.sport !== next.sport;
    const isNewView = isNewGround || shot?.view !== next.view;
    const coinKey = (item: StageShot | null) => (item?.coins ? `${item.coins.gold}|${item.coins.silver}` : "");
    const hasNewCoins = coinKey(shot) !== coinKey(next);
    shot = next;
    model = models.get(next.sport) ?? null;
    if (!model) return;
    models.forEach((item, sport) => {
      item.group.visible = sport === next.sport;
    });
    if (isNewGround) {
      const reach = Math.max(model.reach.x, model.reach.north, model.reach.south) + 30;
      park.group.scale.setScalar(Math.max(reach / 361, 0.62));
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 2400 });
      sun.shadow.camera.updateProjectionMatrix();
      floods.forEach((flood, idx) => {
        const lamp = (model as GroundModel).lamps[idx];
        flood.light.position.copy(lamp).setY(lamp.y + 40);
        flood.glare.position.copy(lamp).multiplyScalar(0.985);
      });
      places.forEach((item) => {
        scene.remove(item.group);
        item.dispose();
      });
      places = [];
    }
    setPlaces(next.places ?? []);
    if (hasNewCoins) setCoins(next.coins);
    setCup(next.cup);
    shine();
    const hasProp = Boolean(next.cup || next.coins);
    balls.football.visible = next.sport === "football" && !hasProp && !next.places;
    balls.basketball.visible = next.sport === "basketball" && !hasProp && !next.places;
    renderer.domElement.style.cursor = "grab";

    const now = performance.now();
    if (isFirst) {
      hour = isStill ? next.hour : next.hour - 1.4;
      const end = getPose(next.view);
      pose = isStill ? end : { ...end, turn: end.turn - 0.5, lift: Math.min(end.lift + 0.3, 1.3), distance: end.distance * 1.5 };
      light();
      resize();
      if (!isStill) pose = { ...end, turn: end.turn - 0.5, lift: Math.min(end.lift + 0.3, 1.3), distance: end.distance * 1.5 };
    }
    if (isNewView || isFirst) {
      drag = dragSpeed = 0;
      settleFrom = now;
      if (isStill) pose = getPose(next.view);
      else flight = { from: { ...pose, target: pose.target.clone() }, start: now, time: isFirst ? 2400 : 1700 };
    }
    if (isStill) hour = next.hour;
    light();
    wake();
    if (isFirst) events.onReady();
  };

  // Drag to look around, press a place to pick it
  let isHeld = false;
  let heldAt = { x: 0, y: 0 };
  let moved = 0;
  const findPlace = (e: PointerEvent) => {
    if (!places.length) return null;
    const area = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((e.clientX - area.left) / area.width) * 2 - 1, 1 - ((e.clientY - area.top) / area.height) * 2), camera);
    const [hit] = raycaster.intersectObjects(places.map((item) => item.group), true);
    let part: THREE.Object3D | null = hit?.object ?? null;
    while (part && !part.userData.placeId) part = part.parent;
    return places.find((item) => item.place.id === part?.userData.placeId)?.place ?? null;
  };
  const handleDown = (e: PointerEvent) => {
    isHeld = true;
    moved = 0;
    dragSpeed = 0;
    heldAt = { x: e.clientX, y: e.clientY };
  };
  const handleMove = (e: PointerEvent) => {
    const area = holder.getBoundingClientRect();
    if (isHeld) {
      const by = e.clientX - heldAt.x;
      moved += Math.abs(by) + Math.abs(e.clientY - heldAt.y);
      heldAt = { x: e.clientX, y: e.clientY };
      if (moved > 5) {
        dragSpeed = isStill ? 0 : -by * 0.0035;
        drag -= by * 0.0035;
        if (e.pointerType !== "touch") renderer.domElement.style.cursor = "grabbing";
        wake();
      }
      return;
    }
    if (e.pointerType === "touch" || e.target !== renderer.domElement) return;
    const place = findPlace(e);
    renderer.domElement.style.cursor = place?.state === "open" ? "pointer" : "grab";
    events.onPoint(place, e.clientX - area.left, e.clientY - area.top);
    if (!isStill) {
      leanTo = { x: ((e.clientX - area.left) / area.width) * 2 - 1, y: 1 - ((e.clientY - area.top) / area.height) * 2 };
      wake();
    }
  };
  const handleUp = (e: PointerEvent) => {
    if (!isHeld) return;
    isHeld = false;
    renderer.domElement.style.cursor = "grab";
    const place = moved <= 5 ? findPlace(e) : null;
    if (place) events.onPick(place.id);
    wake();
  };
  const handleLeave = () => {
    leanTo = { x: 0, y: 0 };
    events.onPoint(null, 0, 0);
    wake();
  };
  const canvas = renderer.domElement;
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", handleDown);
  window.addEventListener("pointermove", handleMove);
  window.addEventListener("pointerup", handleUp);
  window.addEventListener("pointercancel", handleUp);
  canvas.addEventListener("pointerleave", handleLeave);
  const observer = new ResizeObserver(resize);
  observer.observe(holder);
  const watcher = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    wake();
  });
  watcher.observe(holder);

  return {
    show: (next) => void show(next).catch(() => undefined),
    dispose: () => {
      isGone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      places.forEach((item) => item.dispose());
      cup?.dispose();
      mint.dispose();
      models.forEach((item) => item.dispose());
      Object.values(balls).forEach((ball) => {
        ball.geometry.dispose();
        ball.material.dispose();
      });
      sky.mesh.geometry.dispose();
      sky.material.dispose();
      land.geometry.dispose();
      land.material.dispose();
      park.dispose();
      halo.texture.dispose();
      halo.material.dispose();
      metalRoom.dispose();
      sun.dispose();
      floods.forEach(({ light: lamp }) => lamp.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
