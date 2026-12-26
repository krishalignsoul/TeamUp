import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const SPAN = 3000;
const ROAD = 428;
const TREES = 260;

/** The same numbers every time, so the park never changes between visits. */
function createDice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function paint(geometry: THREE.BufferGeometry, getShade: (x: number, y: number, z: number) => THREE.Color) {
  const spots = geometry.getAttribute("position");
  const colors = new Float32Array(spots.count * 3);
  for (let idx = 0; idx < spots.count; idx += 1) getShade(spots.getX(idx), spots.getY(idx), spots.getZ(idx)).toArray(colors, idx * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** A trunk and a few uneven clumps of leaves, darker underneath. */
function createTreeShape(detail: number) {
  const clumps = [[0, 27, 0, 15], [9, 21, 4, 11], [-8, 22, 6, 11.5], [1, 20, -10, 11], [-2, 36, -1, 10]].map(([x, y, z, size]) => {
    const clump = new THREE.IcosahedronGeometry(size, detail);
    const spots = clump.getAttribute("position");
    for (let idx = 0; idx < spots.count; idx += 1) {
      const [a, b, c] = [spots.getX(idx), spots.getY(idx), spots.getZ(idx)];
      const push = 1 + 0.13 * Math.sin(a * 0.9 + x) * Math.sin(b * 1.1 + 2) + 0.1 * Math.sin(c * 1.7 + a * 0.6 + y);
      spots.setXYZ(idx, a * push + x, b * push * 0.88 + y, c * push + z);
    }
    clump.computeVertexNormals();
    return paint(clump, (a, b) => new THREE.Color().setScalar(THREE.MathUtils.clamp(0.42 + (b - 12) / 44 + 0.08 * Math.sin(a * 2.3 + b), 0.3, 1.1)));
  });
  const trunk = paint(new THREE.CylinderGeometry(1.4, 2.4, 20, 6).translate(0, 8, 0).toNonIndexed(), () => new THREE.Color(0.75, 0.42, 0.3));
  return mergeGeometries([...clumps, trunk]);
}

function createCarShape() {
  const parts = [
    paint(new THREE.BoxGeometry(17, 4, 7.6).translate(0, 3.6, 0), () => new THREE.Color(1, 1, 1)),
    paint(new THREE.CylinderGeometry(4.6, 6.4, 3.4, 4, 1).rotateY(Math.PI / 4).scale(1.3, 1, 0.78).translate(-0.6, 7.2, 0), () => new THREE.Color(0.1, 0.13, 0.16)),
  ];
  return mergeGeometries(parts);
}

/** The park around the stadium: lawns, a ring road, a car park, trees and street lamps. */
export function createParkland(isSmall: boolean, halo: THREE.Texture) {
  const dice = createDice(4711);
  const group = new THREE.Group();
  const size = isSmall ? 1024 : 2048;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d") as CanvasRenderingContext2D;
  const unit = size / SPAN;
  pen.scale(unit, unit);
  pen.translate(SPAN / 2, SPAN / 2);
  pen.fillStyle = "#4f7a3d";
  pen.fillRect(-SPAN / 2, -SPAN / 2, SPAN, SPAN);

  // Lawns of slightly different green
  const patch = (x: number, y: number, radius: number, color: string) => {
    const fade = pen.createRadialGradient(x, y, 0, x, y, radius);
    fade.addColorStop(0, color);
    fade.addColorStop(1, "rgba(79,122,61,0)");
    pen.fillStyle = fade;
    pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  for (let idx = 0; idx < 150; idx += 1) {
    patch((dice() - 0.5) * SPAN * 0.86, (dice() - 0.5) * SPAN * 0.86, 60 + dice() * 190, idx % 2 ? "rgba(104,146,72,.5)" : "rgba(50,92,44,.5)");
  }

  // Paths out of the ring road
  const line = (width: number, color: string, draw: () => void) => {
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.beginPath();
    draw();
    pen.stroke();
  };
  const ways = [0.5, 1.72, 2.75, 3.9, 5.3];
  const drawWays = () =>
    ways.forEach((angle) => {
      pen.moveTo(Math.cos(angle) * ROAD, Math.sin(angle) * ROAD);
      pen.quadraticCurveTo(Math.cos(angle + 0.12) * 900, Math.sin(angle + 0.12) * 900, Math.cos(angle + 0.34) * 1600, Math.sin(angle + 0.34) * 1600);
    });
  line(30, "#a9a493", drawWays);
  line(24, "#6d706c", drawWays);

  // Paving up to the stands, laid in rings
  pen.fillStyle = "#96958a";
  pen.beginPath();
  pen.arc(0, 0, ROAD - 14, 0, Math.PI * 2);
  pen.fill();
  for (let radius = 250; radius < ROAD - 14; radius += 11) line(1, "rgba(66,68,62,.34)", () => pen.arc(0, 0, radius, 0, Math.PI * 2));
  for (let idx = 0; idx < 72; idx += 1) {
    const angle = (idx / 72) * Math.PI * 2;
    line(idx % 6 ? 1 : 4, idx % 6 ? "rgba(66,68,62,.3)" : "rgba(226,224,210,.5)", () => {
      pen.moveTo(Math.cos(angle) * 250, Math.sin(angle) * 250);
      pen.lineTo(Math.cos(angle) * (ROAD - 14), Math.sin(angle) * (ROAD - 14));
    });
  }
  line(38, "#c4bfae", () => pen.arc(0, 0, ROAD, 0, Math.PI * 2));
  line(31, "#4c504f", () => pen.arc(0, 0, ROAD, 0, Math.PI * 2));
  pen.setLineDash([13, 13]);
  line(1.6, "#e9e7da", () => pen.arc(0, 0, ROAD, 0, Math.PI * 2));
  pen.setLineDash([]);

  // Car park, west of the ground
  const lot = { x: -790, y: -170, width: 300, height: 300 };
  pen.fillStyle = "#c4bfae";
  pen.fillRect(lot.x - 5, lot.y - 5, lot.width + 10, lot.height + 10);
  pen.fillStyle = "#565a59";
  pen.fillRect(lot.x, lot.y, lot.width, lot.height);
  pen.fillRect(lot.x + lot.width - 4, lot.y + 132, 90, 30);
  const bays: { x: number; z: number }[] = [];
  for (const column of [30, 118, 182, 270]) {
    for (let row = 0; row < 20; row += 1) {
      const y = lot.y + 12 + row * 14.4;
      line(1.1, "#dedccf", () => {
        pen.moveTo(lot.x + column - 15, y - 7.2);
        pen.lineTo(lot.x + column + 15, y - 7.2);
      });
      if (dice() < 0.62) bays.push({ x: lot.x + column, z: y });
    }
  }

  // Trees stand on the lawns, each on its own shade
  const trees: { x: number; z: number; size: number }[] = [];
  for (let tries = 0; trees.length < (isSmall ? TREES / 2 : TREES) && tries < 4000; tries += 1) {
    const angle = dice() * Math.PI * 2;
    const far = 468 + dice() ** 1.5 * 900;
    const [x, z] = [Math.cos(angle) * far, Math.sin(angle) * far];
    const isOnLot = x > lot.x - 26 && x < lot.x + lot.width + 90 && z > lot.y - 26 && z < lot.y + lot.height + 26;
    const isOnWay = ways.some((way) => {
      const bend = way + 0.34 * THREE.MathUtils.clamp((far - ROAD) / 1100, 0, 1);
      return Math.abs(Math.sin((angle - bend) / 2)) * 2 * far < 44;
    });
    if (isOnLot || isOnWay || trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 25)) continue;
    trees.push({ x, z, size: 0.85 + dice() * 0.75 });
    const radius = 29 * trees[trees.length - 1].size;
    const shade = pen.createRadialGradient(x + 6, z - 4, radius * 0.2, x + 6, z - 4, radius);
    shade.addColorStop(0, "rgba(14,30,14,.72)");
    shade.addColorStop(1, "rgba(14,30,14,0)");
    pen.fillStyle = shade;
    pen.fillRect(x - radius * 1.4, z - radius * 1.4, radius * 3, radius * 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), new THREE.MeshStandardMaterial({ map: texture, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  group.add(lawn);

  const matt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const paintwork = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1 });
  const spot = new THREE.Object3D();
  const color = new THREE.Color();
  const treeShape = createTreeShape(isSmall ? 1 : 2);
  const forest = new THREE.InstancedMesh(treeShape, matt, trees.length);
  trees.forEach((tree, idx) => {
    spot.position.set(tree.x, 0, tree.z);
    spot.rotation.set(0, dice() * 6.28, 0);
    spot.scale.set(tree.size, tree.size * (0.9 + dice() * 0.35), tree.size);
    spot.updateMatrix();
    forest.setMatrixAt(idx, spot.matrix);
    forest.setColorAt(idx, color.setHSL(0.24 + dice() * 0.08, 0.4 + dice() * 0.16, 0.24 + dice() * 0.12));
  });
  const carShape = createCarShape();
  const cars = new THREE.InstancedMesh(carShape, paintwork, bays.length);
  const coats = ["#e8e9e6", "#1d2326", "#9aa1a3", "#a32a22", "#24497c", "#d9d6cc", "#4b5254"];
  bays.forEach((bay, idx) => {
    spot.position.set(bay.x, 0, bay.z);
    spot.rotation.set(0, dice() < 0.5 ? 0 : Math.PI, 0);
    spot.scale.setScalar(1);
    spot.updateMatrix();
    cars.setMatrixAt(idx, spot.matrix);
    cars.setColorAt(idx, color.set(coats[Math.floor(dice() * coats.length)]));
  });
  group.add(forest, cars);

  // Street lamps, only seen after dark
  const lamps = Array.from({ length: 30 }, (_, idx) => {
    const angle = (idx / 30) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * (ROAD + 24), 17, Math.sin(angle) * (ROAD + 24));
  });
  const glow = new THREE.PointsMaterial({ map: halo, size: 62, color: "#ffc98a", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const lights = new THREE.Points(new THREE.BufferGeometry().setFromPoints(lamps), glow);
  group.add(lights);

  return {
    group,
    setLamps: (power: number) => {
      lights.visible = power > 0.02;
      glow.opacity = power * 0.9;
      lawn.receiveShadow = power < 0.5;
    },
    dispose: () => {
      [lawn.geometry, treeShape, carShape, lights.geometry].forEach((item) => item.dispose());
      [lawn.material, matt, paintwork, glow].forEach((item) => item.dispose());
      texture.dispose();
      forest.dispose();
      cars.dispose();
    },
  };
}
