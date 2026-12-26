import * as THREE from "three";
import { BALL_SURFACE, type BallKind } from "./ballShader";

/** The same leather ball as a solid object. `size` is how many screen pixels 4.6 radiuses cover. */
export function createBall(ballKind: BallKind, size: { value: number }) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.SIZE = size;
    shader.vertexShader = `varying vec3 vSpot;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;");
    const kind = ballKind === "football" ? 0 : 1;
    shader.fragmentShader = `varying vec3 vSpot;\nuniform float SIZE;\nuniform mat3 normalMatrix;\n${BALL_SURFACE}\n${shader.fragmentShader}`
      .replace("#include <color_fragment>", `vec3 spot = normalize(vSpot); Skin cover = skin(${kind}, spot); diffuseColor.rgb = cover.c;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = cover.r;")
      .replace("#include <normal_fragment_maps>", `normal = normalize(normalMatrix * bumped(${kind}, spot, cover.h));`);
  };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), material);
  ball.castShadow = true;
  ball.quaternion.setFromEuler(new THREE.Euler(0.5, 0.7, 0.3));
  return ball;
}
