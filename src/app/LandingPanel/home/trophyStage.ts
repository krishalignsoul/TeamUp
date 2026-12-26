import * as THREE from "three";

export interface TrophyStage {
  /** Turns the cup. 0 has the engraving facing you. */
  turn: (angle: number) => void;
  dispose: () => void;
}

/** Outline of the cup from its foot up over the lip and back down inside: radius, height. */
const OUTLINE: [number, number][] = [
  [0, 18], [14.6, 18], [15.6, 18.6], [15.4, 20], [13.4, 21.2], [8.4, 23.6], [4.6, 27.4], [3, 32], [2.7, 36.4], [4.6, 38.2], [5.9, 40.4],
  [4.6, 42.6], [2.9, 44.4], [3.4, 47], [8, 49.4], [13.6, 53.2], [18, 59], [20.6, 66.6], [21.4, 75], [21.2, 83.4], [21.9, 89.4], [23.9, 94.4],
  [25.2, 96.4], [24.8, 97.4], [23.6, 96.8], [20.9, 89], [19.8, 78], [17.4, 64], [9, 55], [0, 53.4],
];

const HANDLE: [number, number][] = [[20.6, 86.4], [25, 91.4], [31, 94], [37, 90.4], [38.6, 82.6], [35.6, 74.6], [29.4, 68], [23.6, 64.6], [19.2, 63]];

/** Floodlit night for the metal to reflect: a dark ground, banks of lamps and a pale sky strip. */
export function createSurroundings(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const parts: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  const add = (geometry: THREE.BufferGeometry, color: string, power: number, x = 0, y = 0, z = 0) => {
    const part = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    part.position.set(x, y, z);
    if (x || y || z) part.lookAt(0, 0, 0);
    room.add(part);
    parts.push(part);
  };
  add(new THREE.SphereGeometry(60, 32, 16), "#5a5340", 1);
  add(new THREE.PlaneGeometry(12, 30), "#fff3dc", 7, -24, 8, 12);
  add(new THREE.PlaneGeometry(5, 34), "#eaf2ff", 8, 21, 6, 17);
  add(new THREE.PlaneGeometry(9, 26), "#ffe2b0", 3, 27, 2, -10);
  add(new THREE.PlaneGeometry(22, 7), "#ffffff", 9, 2, 28, 10);
  add(new THREE.PlaneGeometry(26, 22), "#ffeccb", 1.5, -5, 4, 32);
  add(new THREE.PlaneGeometry(60, 40), "#5d6b3a", 0.8, 0, -24, 8);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.012);
  generator.dispose();
  parts.forEach((part) => {
    part.geometry.dispose();
    part.material.dispose();
  });
  return target;
}

/** Lettering cut into metal: a dark cut with a bright lower edge. */
function createEngraving(lines: string[], width: number, height: number, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (pen) {
    const family = getComputedStyle(document.body).fontFamily;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `600 ${size}px ${family}`;
    const widest = Math.max(...lines.map((line) => pen.measureText(line).width));
    const fitted = Math.min(size, (size * width * 0.94) / widest);
    pen.font = `600 ${fitted}px ${family}`;
    lines.forEach((line, idx) => {
      const y = height / 2 + (idx - (lines.length - 1) / 2) * fitted * 1.02;
      pen.fillStyle = "rgba(255,250,232,.95)";
      pen.fillText(line, width / 2, y + fitted * 0.035);
      pen.fillStyle = "rgba(38,20,0,.97)";
      pen.fillText(line, width / 2, y);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Splits a title over two lines of about the same length. */
function splitTitle(title: string) {
  const words = title.split(" ");
  if (words.length < 2) return [title];
  const cuts = words.slice(1).map((_, idx) => [words.slice(0, idx + 1).join(" "), words.slice(idx + 1).join(" ")]);
  return cuts.reduce((best, cut) => (Math.max(cut[0].length, cut[1].length) < Math.max(best[0].length, best[1].length) ? cut : best));
}

/** The cup itself, standing on 0, 0, 0 and about 100 units tall. */
export function createCup(title: string, plate: string) {
  const cup = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: "#f2b645", metalness: 1, roughness: 0.13, side: THREE.DoubleSide });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: "#0b0d0c", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 });
  const silver = new THREE.MeshPhysicalMaterial({ color: "#e6eae8", metalness: 1, roughness: 0.24 });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const part = new THREE.Mesh(geometry, material);
    cup.add(part);
    return part;
  };

  // The seam of every turned part sits under a handle, out of sight
  const outline = new THREE.CatmullRomCurve3(OUTLINE.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal")
    .getPoints(300)
    .map((point) => new THREE.Vector2(Math.max(point.x, 0), point.y));
  const body = new THREE.LatheGeometry(outline, 240, Math.PI / 2);
  // Petals pressed into the bottom of the bowl
  const position = body.getAttribute("position");
  for (let idx = 0; idx < position.count; idx += 1) {
    const y = position.getY(idx);
    const isInside = idx % outline.length > outline.length * 0.8;
    if (y < 48 || y > 64 || isInside) continue;
    const fade = Math.sin(((y - 48) / 16) * Math.PI);
    const angle = Math.atan2(position.getX(idx), position.getZ(idx));
    const push = 1 + fade * 0.045 * (Math.abs(Math.cos(angle * 10)) - 0.6);
    position.setX(idx, position.getX(idx) * push);
    position.setZ(idx, position.getZ(idx) * push);
  }
  body.computeVertexNormals();
  add(body, gold);

  for (const side of [1, -1]) {
    const path = new THREE.CatmullRomCurve3(HANDLE.map(([x, y]) => new THREE.Vector3(x * side, y, 0)), false, "centripetal");
    add(new THREE.TubeGeometry(path, 120, 1.45, 24), gold);
    add(new THREE.SphereGeometry(2.3, 32, 20), gold).position.set(31.6 * side, 95.4, 0);
  }

  // A row of beads above the petals and another below the lip
  const bead = new THREE.SphereGeometry(0.72, 14, 10);
  const beads = new THREE.InstancedMesh(bead, gold, 192);
  const place = new THREE.Matrix4();
  for (let idx = 0; idx < 192; idx += 1) {
    const angle = ((idx % 96) / 96) * Math.PI * 2;
    const [radius, y] = idx < 96 ? [20.3, 65.4] : [22.1, 89.6];
    beads.setMatrixAt(idx, place.makeTranslation(Math.sin(angle) * radius, y, Math.cos(angle) * radius));
  }
  cup.add(beads);

  const turned = (points: [number, number][], material: THREE.Material) =>
    add(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 160, Math.PI / 2), material);
  turned([[0, 0], [24, 0], [24.6, 0.5], [24.6, 2.4], [23.4, 3.4], [22.6, 3.6], [22.6, 12], [21.8, 13], [18, 13.6], [17.6, 14], [17.6, 17.2], [17, 18], [0, 18]], lacquer);
  turned([[22.7, 4.6], [23, 4.8], [23, 11], [22.7, 11.2]], silver);

  // Lettering follows the curve of the metal
  const letter = (texture: THREE.Texture, points: THREE.Vector2[], arc: number) =>
    add(
      new THREE.LatheGeometry(points, 80, -arc / 2, arc),
      new THREE.MeshStandardMaterial({ map: texture, transparent: true, metalness: 0.35, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -4 }),
    );
  const front = outline.slice(0, Math.floor(outline.length * 0.75)).filter((point) => point.y > 67.4 && point.y < 88);
  const titleTexture = createEngraving(splitTitle(title), 1024, 512, 210);
  const plateTexture = createEngraving([plate], 1024, 128, 92);
  letter(titleTexture, front.map((point) => new THREE.Vector2(point.x + 0.06, point.y)), 1.95);
  letter(plateTexture, [new THREE.Vector2(23.06, 4.9), new THREE.Vector2(23.06, 10.9)], 1.9);

  return {
    cup,
    dispose: () => {
      cup.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.geometry.dispose();
        (part.material as THREE.Material).dispose();
      });
      beads.dispose();
      titleTexture.dispose();
      plateTexture.dispose();
    },
  };
}

export function createTrophyStage(holder: HTMLElement, title: string, plate: string): TrophyStage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const surroundings = createSurroundings(renderer);
  scene.environment = surroundings.texture;
  const camera = new THREE.PerspectiveCamera(20, 1, 10, 1000);
  const { cup, dispose: disposeCup } = createCup(title, plate);
  scene.add(cup);

  let angle = 0;
  const draw = () => {
    cup.rotation.y = angle;
    renderer.render(scene, camera);
  };
  const fit = () => {
    const { clientWidth, clientHeight } = holder;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.position.set(0, 74, 318);
    camera.lookAt(0, 48.6, 0);
    camera.updateProjectionMatrix();
    draw();
  };
  const observer = new ResizeObserver(fit);
  observer.observe(holder);
  fit();

  return {
    turn: (next) => {
      angle = next;
      draw();
    },
    dispose: () => {
      observer.disconnect();
      disposeCup();
      surroundings.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
