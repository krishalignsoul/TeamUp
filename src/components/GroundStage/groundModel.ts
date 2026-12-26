import * as THREE from "three";
import { ASSETS } from "@/constants/assets";
import type { SportCategoryId } from "@/content/LandingPanel/landing.types";

/*
 * A whole ground, built from real parts: painted surface, nets made of threads, rows of seats and floodlights.
 * It lies flat around 0, 0. On a football pitch one unit is about 23 cm.
 */
type Point = [number, number, number];
type Side = "n" | "e" | "s" | "w";
type Grain = "grass" | "wood" | "acrylic";

interface GroundPlan {
  art: { width: number; height: number; lines: string; stroke: number };
  width: number;
  surface: string;
  grain: Grain;
  apron: string;
  apronGrain?: Grain;
  isRound?: boolean;
  /** Space between the playing area and the rail. */
  margin: number;
  corner: number;
  rows: Record<Side, number>;
  seats: [string, string];
  accent?: string;
  /** Spelled out in white seats on the far stand. */
  word?: string;
}

const PLANS: Record<SportCategoryId, GroundPlan> = {
  football: {
    art: {
      width: 1050,
      height: 680,
      lines: `${[0, 2, 4, 6, 8].map((stripe) => `<rect x="${stripe * 105}" width="105" height="680" stroke="none" fill="#fff" fill-opacity=".08"/>`).join("")}<rect x="35" y="35" width="980" height="610"/><path d="M525 35V645"/><circle cx="525" cy="340" r="86"/><path d="M35 150H190V530H35M35 250H87V430H35M190 272A86 86 0 0 1 190 408M1015 150H860V530H1015M1015 250H963V430H1015M860 272A86 86 0 0 0 860 408"/>`,
      stroke: 5,
    },
    width: 460, surface: "#2a7a36", grain: "grass", apron: "#24602f", margin: 20, corner: 46,
    rows: { n: 9, s: 3, e: 7, w: 7 }, seats: ["#12813c", "#0e6b31"], word: "TEAMUP",
  },
  cricket: {
    art: {
      width: 700,
      height: 700,
      lines: `<rect x="190" y="165" width="320" height="370" rx="160" stroke-dasharray="14 12"/><rect x="312" y="215" width="76" height="270" fill="#cdb27e" stroke="none"/><path d="M312 245H388M312 455H388"/>`,
      stroke: 4,
    },
    width: 330, isRound: true, surface: "#3f8233", grain: "grass", apron: "#3a7a31", margin: 14, corner: 999,
    rows: { n: 8, s: 3, e: 6, w: 6 }, seats: ["#1d5fa8", "#174f8f"], accent: "#f2f4ee",
  },
  badminton: {
    art: {
      width: 305,
      height: 670,
      lines: `<rect x="24" y="24" width="257" height="622"/><path d="M43 24V646M262 24V646M24 58H281M24 612H281M24 243H281M24 427H281M152 24V243M152 427V646"/>`,
      stroke: 4,
    },
    width: 142, surface: "#0f6b5c", grain: "acrylic", apron: "#8c5a2c", apronGrain: "wood", margin: 24, corner: 14,
    rows: { n: 6, s: 2, e: 5, w: 5 }, seats: ["#e9ece6", "#d9ddd5"], accent: "#16a34a",
  },
  basketball: {
    art: {
      width: 560,
      height: 300,
      lines: `<path d="M15 101H131V199H15ZM545 101H429V199H545Z" fill="#0b4a35"/><rect x="15" y="15" width="530" height="270"/><path d="M280 15V285M131 114A36 36 0 0 1 131 186M429 114A36 36 0 0 0 429 186"/><circle cx="280" cy="150" r="36"/><path d="M15 33H75A135 135 0 0 1 75 267H15M545 33H485A135 135 0 0 0 485 267H545"/>`,
      stroke: 4,
    },
    width: 350, surface: "#c58a4e", grain: "wood", apron: "#0b4a35", apronGrain: "acrylic", margin: 26, corner: 18,
    rows: { n: 7, s: 2, e: 5, w: 5 }, seats: ["#e2631d", "#c9540f"], accent: "#f4f1e8",
  },
  volleyball: {
    art: {
      width: 600,
      height: 300,
      lines: `<rect x="60" y="30" width="480" height="240" fill="#d9793f"/><path d="M220 30V270M380 30V270M300 30V270"/>`,
      stroke: 4,
    },
    width: 350, surface: "#1f5f8b", grain: "acrylic", apron: "#194f75", margin: 18, corner: 18,
    rows: { n: 7, s: 2, e: 5, w: 5 }, seats: ["#f0c419", "#dcb010"], accent: "#1f5f8b",
  },
  other: {
    art: { width: 600, height: 300, lines: `<rect x="14" y="14" width="572" height="272"/><path d="M91 14V286M509 14V286M91 150H509"/>`, stroke: 4 },
    width: 350, surface: "#1d3fa8", grain: "acrylic", apron: "#1c6a45", margin: 22, corner: 18,
    rows: { n: 7, s: 2, e: 5, w: 5 }, seats: ["#8fd12b", "#7dbb20"], accent: "#f4f6ef",
  },
};

const LETTERS: Record<string, string[]> = {
  T: ["11111", "00100", "00100", "00100", "00100"],
  E: ["1111", "1000", "1110", "1000", "1111"],
  A: ["01110", "10001", "11111", "10001", "10001"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  U: ["10001", "10001", "10001", "10001", "01110"],
  P: ["1110", "1001", "1110", "1000", "1000"],
};

const SEAT_WIDTH = 7.2;
const ROW_DEPTH = 9.4;
const ROW_RISE = 5.4;
const STAND_BASE = 6;

export interface GroundModel {
  group: THREE.Group;
  /** Half the length and half the width of the playing area. */
  halfX: number;
  halfZ: number;
  /** How far the stands reach. */
  reach: { x: number; north: number; south: number };
  /** Where the four floodlights hang. */
  lamps: THREE.Vector3[];
  /** The masts they hang on, in the same order. */
  masts: THREE.Group[];
  setFloodlight: (level: number) => void;
  dispose: () => void;
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

function roundedRect(x: number, z: number, corner: number) {
  const r = Math.min(corner, x, z);
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -z);
  shape.lineTo(x - r, -z);
  shape.absarc(x - r, -z + r, r, -Math.PI / 2, 0);
  shape.lineTo(x, z - r);
  shape.absarc(x - r, z - r, r, 0, Math.PI / 2);
  shape.lineTo(-x + r, z);
  shape.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -z + r);
  shape.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5);
  return shape;
}

export async function createGroundModel(sport: SportCategoryId, detail: number): Promise<GroundModel> {
  const plan = PLANS[sport];
  const { art } = plan;
  const unit = plan.width / art.width;
  const halfX = plan.width / 2;
  const halfZ = (art.height * unit) / 2;
  const railX = halfX + plan.margin;
  const railZ = halfZ + plan.margin;
  const railCorner = plan.isRound ? railX : plan.corner;

  const [grass, wood, lines] = await Promise.all([
    loadImage(ASSETS.TEXTURES.GRASS),
    loadImage(ASSETS.TEXTURES.WOOD),
    loadImage(
      `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${art.width * 2}" height="${art.height * 2}" viewBox="0 0 ${art.width} ${art.height}"><g fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="${art.stroke * 1.15}">${art.lines}</g></svg>`,
      )}`,
    ),
  ]);

  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const box = new THREE.BoxGeometry(1, 1, 1);
  const up = new THREE.Vector3(0, 1, 0);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const matt = (color: string, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...more });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, position: Point = [0, 0, 0], rotation?: Point) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(...position);
    if (rotation) part.rotation.set(...rotation);
    part.castShadow = part.receiveShadow = true;
    group.add(part);
    return part;
  };
  const block = (material: THREE.Material, position: Point, size: Point) => {
    const part = add(box, material, position);
    part.scale.set(...size);
    return part;
  };
  const pole = (from: THREE.Vector3, to: THREE.Vector3, radius: number, material: THREE.Material) => {
    const along = to.clone().sub(from);
    const part = add(new THREE.CylinderGeometry(radius, radius, along.length(), 14), material, from.clone().add(to).multiplyScalar(0.5).toArray() as Point);
    part.quaternion.setFromUnitVectors(up, along.normalize());
    return part;
  };
  const many = <T,>(geometry: THREE.BufferGeometry, material: THREE.Material, list: T[], place: (dummy: THREE.Object3D, item: T, mesh: THREE.InstancedMesh, idx: number) => void) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    list.forEach((item, idx) => {
      const dummy = new THREE.Object3D();
      place(dummy, item, mesh, idx);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  };

  // Painted surfaces, with the project's own grass and wood grain worked in
  const paint = (width: number, height: number, base: string, grain: Grain, hasLines: boolean) => {
    const canvas = document.createElement("canvas");
    canvas.width = width * detail;
    canvas.height = height * detail;
    const pen = canvas.getContext("2d");
    if (pen) {
      pen.fillStyle = base;
      pen.fillRect(0, 0, canvas.width, canvas.height);
      if (hasLines) pen.drawImage(lines, 0, 0, canvas.width, canvas.height);
      const image = grain === "wood" ? wood : grass;
      const scale = ((grain === "wood" ? 230 : 120) * detail) / image.width;
      pen.globalCompositeOperation = grain === "wood" ? "hard-light" : "overlay";
      pen.globalAlpha = { wood: 0.6, grass: 0.9, acrylic: 0.35 }[grain];
      pen.scale(scale, scale);
      pen.fillStyle = pen.createPattern(image, "repeat") ?? base;
      pen.fillRect(0, 0, canvas.width / scale, canvas.height / scale);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    textures.push(texture);
    return texture;
  };
  const lay = (x: number, z: number, corner: number, y: number, base: string, grain: Grain, hasLines: boolean) => {
    const geometry = new THREE.ShapeGeometry(roundedRect(x, z, corner), 48);
    const { position, uv } = geometry.attributes;
    for (let idx = 0; idx < position.count; idx += 1) uv.setXY(idx, position.getX(idx) / (2 * x) + 0.5, position.getY(idx) / (2 * z) + 0.5);
    const material = new THREE.MeshStandardMaterial({ map: paint(2 * x, 2 * z, base, grain, hasLines), roughness: grain === "wood" ? 0.42 : 0.85 });
    add(geometry, material, [0, y, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  };
  lay(halfX, halfZ, plan.isRound ? halfX : 2, 0.6, plan.surface, plan.grain, true);
  lay(railX + 3, railZ + 3, railCorner + 3, 0.2, plan.apron, plan.apronGrain ?? plan.grain, false);

  // Rows of seats that follow the ground round
  const steps: { x: number; y: number; z: number; turn: number; size: Point }[] = [];
  const stairs: typeof steps = [];
  const seats: { x: number; y: number; z: number; turn: number; color: string }[] = [];
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const letters: { at: number; dots: string[] }[] = [];
  let wordLength = 0;
  for (const letter of plan.word ?? "") {
    letters.push({ at: wordLength, dots: LETTERS[letter] });
    wordLength += LETTERS[letter][0].length + 1;
  }
  const seatColor = (row: number, idx: number, count: number, side: Side | "corner", total: number) => {
    if (plan.word && side === "n") {
      const column = idx - Math.floor((count - wordLength + 1) / 2);
      if (letters.some(({ at, dots }) => dots[6 - row]?.[column - at] === "1")) return "#f7f8f3";
    }
    if (plan.accent && (row === total - 1 || row === Math.floor(total / 2))) return plan.accent;
    return plan.seats[random() > 0.5 ? 0 : 1];
  };
  const placeSeat = (x: number, z: number, nx: number, nz: number, row: number, isAisle: boolean, color: string, width: number) => {
    const out = 6 + row * ROW_DEPTH + ROW_DEPTH / 2;
    const y = STAND_BASE + row * ROW_RISE;
    const spot = { x: x + nx * out, z: z + nz * out, turn: Math.atan2(-nx, -nz) };
    steps.push({ ...spot, y: y / 2, size: [width, y, ROW_DEPTH + 0.3] });
    if (isAisle) {
      stairs.push({ x: spot.x - nx * ROW_DEPTH * 0.25, y: y + ROW_RISE * 0.25, z: spot.z - nz * ROW_DEPTH * 0.25, turn: spot.turn, size: [width * 0.9, ROW_RISE * 0.5, ROW_DEPTH * 0.5] });
    } else {
      seats.push({ ...spot, y, color });
    }
  };

  const straightX = plan.isRound ? 0 : railX - plan.corner;
  const straightZ = plan.isRound ? 0 : railZ - plan.corner;
  const sides: [Side, number, number][] = [["n", 0, -1], ["e", 1, 0], ["s", 0, 1], ["w", -1, 0]];
  if (!plan.isRound) {
    for (const [side, nx, nz] of sides) {
      const length = 2 * (nx ? straightZ : straightX);
      const count = Math.floor(length / SEAT_WIDTH);
      const width = length / count;
      const gap = plan.word && side === "n" ? 0 : Math.max(9, Math.round(count / Math.max(1, Math.round(count / 14))));
      for (let row = 0; row < plan.rows[side]; row += 1) {
        for (let idx = 0; idx < count; idx += 1) {
          const along = (idx - (count - 1) / 2) * width;
          const isAisle = gap ? count > 12 && idx % gap === Math.floor(gap / 2) : idx === 0 || idx === count - 1 || (row < 2 && idx === Math.floor(count / 2));
          placeSeat(nx ? nx * railX : along, nz ? nz * railZ : along, nx, nz, row, isAisle, seatColor(row, idx, count, side, plan.rows[side]), width * 1.02);
        }
      }
    }
  }
  const mostRows = Math.max(...Object.values(plan.rows));
  sides.forEach(([side], quarter) => {
    const next = sides[(quarter + 1) % 4][0];
    const centreX = [1, 1, -1, -1][quarter] * straightX;
    const centreZ = [-1, 1, 1, -1][quarter] * straightZ;
    for (let row = 0; row < mostRows; row += 1) {
      const radius = railCorner + 6 + row * ROW_DEPTH;
      const count = Math.max(2, Math.floor((radius * Math.PI) / 2 / SEAT_WIDTH));
      for (let idx = 0; idx < count; idx += 1) {
        const share = (idx + 0.5) / count;
        const total = Math.round(plan.rows[side] * (1 - share) + plan.rows[next] * share);
        if (row >= total) continue;
        const angle = (quarter - 1 + share) * (Math.PI / 2);
        const nx = Math.cos(angle);
        const nz = Math.sin(angle);
        const isAisle = plan.isRound
          ? [0.16, 0.5, 0.84].some((mark) => ((Math.abs(share - mark) * Math.PI) / 2) * radius < SEAT_WIDTH * 0.55)
          : idx === 0 || idx === count - 1;
        placeSeat(centreX + nx * railCorner, centreZ + nz * railCorner, nx, nz, row, isAisle, seatColor(row, idx, count, "corner", total), (((radius + ROW_DEPTH) * Math.PI) / 2 / count) * 1.03);
      }
    }
  });
  const placeBlock = (dummy: THREE.Object3D, item: (typeof steps)[number]) => {
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.y = item.turn;
    dummy.scale.set(...item.size);
  };
  many(box, matt("#8d938f", { roughness: 0.95 }), steps, placeBlock);
  many(box, matt("#c4c8c2", { roughness: 0.95 }), stairs, placeBlock);
  const plastic = matt("#ffffff", { roughness: 0.42 });
  many(box, plastic, seats, (dummy, seat, mesh, idx) => {
    dummy.position.set(seat.x, seat.y + 2.1, seat.z);
    dummy.rotation.y = seat.turn;
    dummy.scale.set(5.6, 0.9, 4.4);
    mesh.setColorAt(idx, new THREE.Color(seat.color));
  });
  many(box, plastic, seats, (dummy, seat, mesh, idx) => {
    dummy.position.set(seat.x - Math.sin(seat.turn) * 2.4, seat.y + 4.4, seat.z - Math.cos(seat.turn) * 2.4);
    dummy.rotation.set(-0.16, seat.turn, 0, "YXZ");
    dummy.scale.set(5.6, 4.8, 0.9);
    mesh.setColorAt(idx, new THREE.Color(seat.color));
  });

  // Rail and lit edge around the playing area
  const ring = (offset: number, y: number, height: number, thickness: number, material: THREE.Material) => {
    const points = roundedRect(railX + offset, railZ + offset, railCorner + offset).getPoints(40);
    const pieces = points
      .map((from, idx) => ({ from, to: points[(idx + 1) % points.length] }))
      .filter(({ from, to }) => from.distanceTo(to) > 0.01);
    many(box, material, pieces, (dummy, { from, to }) => {
      dummy.position.set((from.x + to.x) / 2, y + height / 2, (from.y + to.y) / 2);
      dummy.rotation.y = -Math.atan2(to.y - from.y, to.x - from.x);
      dummy.scale.set(from.distanceTo(to) + thickness * 0.4, height, thickness);
    });
  };
  ring(2, 0, 7, 1.4, matt("#0d1f16", { roughness: 0.4 }));
  const edge = matt("#a3e635", { emissive: "#a3e635", emissiveIntensity: 0.4 });
  ring(2, 7, 1, 1.6, edge);

  const standDepth = (rows: number) => 15 + rows * ROW_DEPTH;
  const reach = { x: railX + standDepth(Math.max(plan.rows.e, plan.rows.w)), north: railZ + standDepth(plan.rows.n), south: railZ + standDepth(plan.rows.s) };
  add(
    new THREE.ExtrudeGeometry(roundedRect(reach.x, (reach.north + reach.south) / 2, plan.isRound ? reach.x : railCorner + 30), {
      depth: 9, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 48,
    }),
    matt("#5b665f", { roughness: 0.95 }),
    [0, -10.6, (reach.south - reach.north) / 2],
    [-Math.PI / 2, 0, 0],
  );

  // Goals, nets and hoops. Every thread is a thin rod
  const threads = new Map<string, [THREE.Vector3, THREE.Vector3][]>();
  const thread = (from: THREE.Vector3, to: THREE.Vector3, width: number, color: string) => {
    const key = `${color}|${width}`;
    threads.set(key, [...(threads.get(key) ?? []), [from, to]]);
  };
  const net = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, across: number, down: number, width = 0.55, color = "#f2f4f0") => {
    for (let idx = 0; idx <= across; idx += 1) thread(a.clone().lerp(b, idx / across), d.clone().lerp(c, idx / across), width, color);
    for (let idx = 0; idx <= down; idx += 1) thread(a.clone().lerp(d, idx / down), b.clone().lerp(c, idx / down), width, color);
  };
  const white = matt("#f6f7f3", { roughness: 0.35 });
  const steel = matt("#aeb6b2", { roughness: 0.35, metalness: 0.5 });
  const rubber = matt("#1d2622");
  const post = (x: number, z: number, height: number) => {
    pole(v(x, 0, z), v(x, height, z), 1.25, steel);
    add(new THREE.CylinderGeometry(4, 4.6, 1.6, 20), rubber, [x, 1, z]);
  };
  const courtNet = (height: number, low: number, reachZ: number) => {
    for (const z of [-reachZ, reachZ]) post(0, z, height + 1.5);
    net(v(0, low, -reachZ), v(0, low, reachZ), v(0, height, reachZ), v(0, height, -reachZ), Math.round((2 * reachZ) / 3.4), Math.max(4, Math.round((height - low) / 3.2)), 0.5, "#e9ece7");
    block(white, [0, height, 0], [1.1, 2.6, 2 * reachZ]);
    block(white, [0, low, 0], [0.8, 1.1, 2 * reachZ]);
  };

  if (sport === "football") {
    for (const side of [-1, 1]) {
      const x = side * (halfX - 35 * unit);
      const depth = side * 19;
      const wide = 33;
      const high = 25;
      const [a, b, c, d] = [v(x, 0, -wide), v(x, 0, wide), v(x, high, wide), v(x, high, -wide)];
      const [e, f, g, h] = [v(x + depth * 0.45, high, -wide), v(x + depth * 0.45, high, wide), v(x + depth, 0, -wide), v(x + depth, 0, wide)];
      for (const [from, to] of [[a, d], [b, c], [d, c]]) pole(from, to, 1.1, white);
      for (const [from, to] of [[d, e], [c, f], [e, g], [f, h], [g, h], [e, f]]) pole(from, to, 0.5, white);
      net(d, c, f, e, 20, 3);
      net(e, f, h, g, 20, 9);
      for (const z of [-wide, wide]) {
        for (let idx = 1; idx < 9; idx += 1) {
          const y = (high * idx) / 9;
          thread(v(x, y, z), v(x + depth * (1 - 0.55 * (y / high)), y, z), 0.55, "#f2f4f0");
        }
        for (let idx = 1; idx < 5; idx += 1) {
          thread(v(x + (depth * idx) / 5, 0, z), v(x + (depth * idx) / 5, Math.min(high, high * (1 - (idx / 5 - 0.45) / 0.55)), z), 0.55, "#f2f4f0");
        }
      }
      for (const end of [-1, 1]) {
        const z = end * (halfZ - 35 * unit);
        pole(v(x, 0, z), v(x, 15, z), 0.4, white);
        block(matt("#ffd400"), [x - side * 3, 12.5, z], [6, 4, 0.4]);
      }
    }
  }
  if (sport === "volleyball") {
    courtNet(40, 22, 120 * unit + 8);
    for (const z of [-120 * unit, 120 * unit]) pole(v(0, 22, z), v(0, 54, z), 0.55, white);
  }
  if (sport === "other") courtNet(17, 1, 136 * unit + 7);
  if (sport === "badminton") {
    const wide = 128.5 * unit + 5;
    for (const side of [-1, 1]) post(side * wide, 0, 35);
    net(v(-wide, 17, 0), v(wide, 17, 0), v(wide, 34, 0), v(-wide, 34, 0), 44, 6, 0.45, "#4a2c1c");
    block(white, [0, 34, 0], [2 * wide, 2.4, 1]);
  }
  if (sport === "basketball") {
    const dark = matt("#1c2723");
    const glass = new THREE.MeshStandardMaterial({ color: "#dfeaf0", roughness: 0.15, transparent: true, opacity: 0.42 });
    for (const side of [-1, 1]) {
      const x = side * (halfX - 15 * unit);
      const board = x - side * 10;
      const rim = board - side * 8.5;
      block(matt("#0d5b38"), [x + side * 19, 13, 0], [9, 26, 11]);
      pole(v(x + side * 19, 22, 0), v(x + side * 19, 46, 0), 2, dark);
      pole(v(x + side * 19, 46, 0), v(x - side * 9, 50, 0), 1.5, dark);
      block(glass, [board, 54, 0], [0.8, 20, 34]).castShadow = false;
      for (const [y, z, high, wide] of [[64, 0, 1.7, 35], [44, 0, 1.7, 35], [54, 17, 20, 1.7], [54, -17, 20, 1.7], [54, 0, 1, 12], [48, 0, 1, 12], [51, 6, 7, 1], [51, -6, 7, 1]]) {
        block(white, [board - side * 0.6, y, z], [1.2, high, wide]);
      }
      add(new THREE.TorusGeometry(6.2, 0.75, 10, 36), matt("#ff5a1c", { roughness: 0.4 }), [rim, 47, 0], [Math.PI / 2, 0, 0]);
      for (let idx = 0; idx < 12; idx += 1) {
        for (const lean of [-1, 1]) {
          const knot = (level: number) => {
            const angle = ((idx + lean * level * 0.5) * Math.PI) / 6;
            const radius = 6.2 - level * 0.62;
            return v(rim + Math.cos(angle) * radius, 47 - level * 2.7, Math.sin(angle) * radius);
          };
          for (let level = 0; level < 4; level += 1) thread(knot(level), knot(level + 1), 0.5, "#f6f6f0");
        }
      }
    }
  }
  if (sport === "cricket") {
    const stump = matt("#f3c73b", { roughness: 0.45 });
    for (const side of [-1, 1]) {
      const z = side * 105 * unit;
      for (const x of [-3, 0, 3]) pole(v(x, 0, z), v(x, 17, z), 0.75, stump);
      pole(v(-3.4, 17.4, z), v(3.4, 17.4, z), 0.6, stump);
    }
    add(new THREE.TorusGeometry(halfX - 7, 1.5, 10, 160), white, [0, 1.4, 0], [Math.PI / 2, 0, 0]);
  }
  for (const [key, list] of threads) {
    const [color, width] = key.split("|");
    many(new THREE.CylinderGeometry(1, 1, 1, 5), matt(color, { roughness: 0.6 }), list, (dummy, [from, to]) => {
      const along = to.clone().sub(from);
      dummy.position.copy(from).add(to).multiplyScalar(0.5);
      dummy.scale.set(Number(width) / 2, along.length(), Number(width) / 2);
      dummy.quaternion.setFromUnitVectors(up, along.normalize());
    });
  }

  // Floodlights
  const height = sport === "football" || sport === "cricket" ? 150 : 122;
  const lampX = plan.isRound ? reach.x * 0.74 : reach.x - 10;
  const lampNorth = plan.isRound ? reach.north * 0.74 : reach.north - 10;
  const lampSouth = plan.isRound ? reach.south * 0.74 : reach.south - 8;
  const bulb = new THREE.MeshBasicMaterial();
  const lamps = [v(lampX, height + 5, -lampNorth), v(-lampX, height + 5, -lampNorth), v(lampX, height + 5, lampSouth), v(-lampX, height + 5, lampSouth)];
  const mast = matt("#59645e", { roughness: 0.5, metalness: 0.4 });
  const masts = lamps.map((lamp) => {
    const whole = new THREE.Group();
    whole.add(pole(v(lamp.x, 0, lamp.z), v(lamp.x, height, lamp.z), 1.7, mast));
    group.add(whole);
    const head = new THREE.Group();
    head.position.copy(lamp);
    head.lookAt(0, 20, 0);
    whole.add(head);
    const frame = new THREE.Mesh(box, rubber);
    frame.scale.set(27, 15, 2.5);
    head.add(frame);
    for (let idx = 0; idx < 8; idx += 1) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1, 20), bulb);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(-9.6 + (idx % 4) * 6.4, idx < 4 ? -3.3 : 3.3, 1.8);
      head.add(lens);
    }
    return whole;
  });

  return {
    group,
    halfX,
    halfZ,
    reach,
    lamps,
    masts,
    setFloodlight: (level) => {
      bulb.color.setRGB(0.35 + level * 8.6, 0.37 + level * 8.2, 0.36 + level * 7);
      edge.emissiveIntensity = 0.12 + level * 0.5;
    },
    dispose: () => {
      group.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.geometry.dispose();
        (part.material as THREE.Material).dispose();
        if (part instanceof THREE.InstancedMesh) part.dispose();
      });
      textures.forEach((texture) => texture.dispose());
    },
  };
}
