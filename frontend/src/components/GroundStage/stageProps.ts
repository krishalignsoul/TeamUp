import * as THREE from "three";
import type { StagePlace } from "./liveGround";

const DISC_PIXELS = 256;

const COLORS: Record<StagePlace["state"], { face: string; ink: string }> = {
  open: { face: "#a3e635", ink: "#0b1f14" },
  chosen: { face: "#a3e635", ink: "#0b1f14" },
  you: { face: "#a3e635", ink: "#0b1f14" },
  taken: { face: "#f7f8f3", ink: "#0b1f14" },
  guest: { face: "#ffd166", ink: "#3a2500" },
  waiting: { face: "#ff9f43", ink: "#3a1d00" },
};

function paintFace(text: string, face: string, ink: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DISC_PIXELS;
  const pen = canvas.getContext("2d");
  if (pen) {
    pen.fillStyle = face;
    pen.fillRect(0, 0, DISC_PIXELS, DISC_PIXELS);
    pen.strokeStyle = ink;
    pen.globalAlpha = 0.2;
    pen.lineWidth = 7;
    pen.beginPath();
    pen.arc(DISC_PIXELS / 2, DISC_PIXELS / 2, DISC_PIXELS * 0.42, 0, Math.PI * 2);
    pen.stroke();
    pen.globalAlpha = 1;
    pen.fillStyle = ink;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `700 ${text.length > 2 ? 84 : 116}px ${getComputedStyle(document.body).fontFamily}`;
    pen.fillText(text, DISC_PIXELS / 2, DISC_PIXELS / 2 + 8);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** One place in the game: an enamel disc from a coach's board, or a chalk ring where nobody stands yet. */
export function createPlace(place: StagePlace, radius: number) {
  const group = new THREE.Group();
  const { face, ink } = COLORS[place.state];
  const parts: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];

  if (place.state === "open") {
    const chalk = new THREE.MeshBasicMaterial({ color: "#f4ffe0", transparent: true, opacity: 0.92, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.8, radius, 48), chalk);
    const across = new THREE.Mesh(new THREE.PlaneGeometry(radius * 0.8, radius * 0.17), chalk);
    const down = new THREE.Mesh(new THREE.PlaneGeometry(radius * 0.17, radius * 0.8), chalk);
    for (const part of [ring, across, down]) {
      part.rotation.x = -Math.PI / 2;
      part.position.y = 0.4;
      part.renderOrder = 2;
      group.add(part);
      parts.push(part.geometry);
    }
    // Something solid to press
    const target = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.25, 24), new THREE.MeshBasicMaterial({ visible: false }));
    target.rotation.x = -Math.PI / 2;
    group.add(target);
    parts.push(chalk, target.geometry, target.material);
  } else {
    const outline = [[0, 0], [0.96, 0], [1, 0.06], [1, 0.26], [0.95, 0.34], [0.86, 0.37], [0, 0.37]].map(([x, y]) => new THREE.Vector2(x * radius, y * radius));
    const body = new THREE.Mesh(new THREE.LatheGeometry(outline, 56), new THREE.MeshStandardMaterial({ color: face, roughness: 0.28, emissive: face, emissiveIntensity: 0.16 }));
    const texture = paintFace(place.label, face, ink);
    const top = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.86, 48), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.28, emissive: "#ffffff", emissiveMap: texture, emissiveIntensity: 0.22 }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = radius * 0.375;
    body.castShadow = true;
    body.receiveShadow = top.receiveShadow = true;
    group.add(body, top);
    parts.push(body.geometry, body.material, texture, top.geometry, top.material);
    if (place.state === "you" || place.state === "chosen") {
      const halo = new THREE.Mesh(new THREE.RingGeometry(radius * 1.18, radius * 1.34, 56), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.95, depthWrite: false }));
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.4;
      group.add(halo);
      parts.push(halo.geometry, halo.material);
    }
  }

  return { group, dispose: () => parts.forEach((part) => part.dispose()) };
}

export const COIN_RADIUS = 17;
export const COIN_HEIGHT = 4.4;

/** Relief for the face of a coin: a raised rim, a beaded edge and the TeamUp letters. */
function createCoinRelief() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d");
  if (pen) {
    pen.fillStyle = "#777";
    pen.fillRect(0, 0, size, size);
    pen.strokeStyle = "#fff";
    pen.lineWidth = 34;
    pen.beginPath();
    pen.arc(size / 2, size / 2, size * 0.455, 0, Math.PI * 2);
    pen.stroke();
    pen.fillStyle = "#e6e6e6";
    for (let idx = 0; idx < 60; idx += 1) {
      const angle = (idx / 60) * Math.PI * 2;
      pen.beginPath();
      pen.arc(size / 2 + Math.cos(angle) * size * 0.392, size / 2 + Math.sin(angle) * size * 0.392, 6.5, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#fff";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `800 230px ${getComputedStyle(document.body).fontFamily}`;
    pen.fillText("TU", size / 2, size / 2 + 14);
    pen.filter = "blur(1.5px)";
    pen.drawImage(canvas, 0, 0);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

/** Struck coins with a milled edge. */
export function createCoinMint() {
  const relief = createCoinRelief();
  const edge = new THREE.CylinderGeometry(COIN_RADIUS, COIN_RADIUS, COIN_HEIGHT, 180, 1, true);
  const { position } = edge.attributes;
  for (let idx = 0; idx < position.count; idx += 1) {
    const notch = idx % 2 ? 0.982 : 1;
    position.setX(idx, position.getX(idx) * notch);
    position.setZ(idx, position.getZ(idx) * notch);
  }
  edge.computeVertexNormals();
  const face = new THREE.CircleGeometry(COIN_RADIUS * 0.992, 90);
  const metals = {
    gold: { color: "#ffc64a", roughness: 0.26 },
    silver: { color: "#dfe4e2", roughness: 0.24 },
  };
  const material = (kind: keyof typeof metals, isFace: boolean) =>
    new THREE.MeshStandardMaterial({ ...metals[kind], metalness: 1, flatShading: false, ...(isFace ? { bumpMap: relief, bumpScale: 5 } : {}) });
  const kinds = {
    gold: { edge: material("gold", false), face: material("gold", true) },
    silver: { edge: material("silver", false), face: material("silver", true) },
  };

  return {
    strike: (kind: keyof typeof kinds) => {
      const coin = new THREE.Group();
      const side = new THREE.Mesh(edge, kinds[kind].edge);
      const top = new THREE.Mesh(face, kinds[kind].face);
      const bottom = new THREE.Mesh(face, kinds[kind].face);
      top.rotation.x = -Math.PI / 2;
      top.position.y = COIN_HEIGHT / 2;
      bottom.rotation.x = Math.PI / 2;
      bottom.position.y = -COIN_HEIGHT / 2;
      coin.add(side, top, bottom);
      coin.children.forEach((part) => {
        part.castShadow = part.receiveShadow = true;
      });
      return coin;
    },
    dispose: () => {
      for (const item of [relief, edge, face, ...Object.values(kinds).flatMap((kind) => [kind.edge, kind.face])]) item.dispose();
    },
  };
}
