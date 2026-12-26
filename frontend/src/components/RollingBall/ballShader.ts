/**
 * A real ball in one small shader: leather panels, raised seams, pebbled grip, floodlight and its own shadow.
 * It is drawn on a square canvas 4.6 ball-radiuses wide, and only when it moves.
 */
export type BallKind = "football" | "basketball";

/** How wide the canvas is, counted in ball radiuses. */
export const BALL_SPAN = 4.6;
const TILT = 0.22;

const VERTEX = `#version 300 es
void main() { vec2 p = vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1.; gl_Position = vec4(p, 0, 1); }`;

/** Leather, seams and grip for a point on the ball. Needs a SIZE uniform: how many pixels 4.6 radiuses cover. */
export const BALL_SURFACE = `
float hash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*noise(p)+.27*noise(p*2.1+7.)+.15*noise(p*4.3+3.)+.08*noise(p*8.7);}
float cell(vec3 p){vec3 i=floor(p),f=fract(p);float m=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),q=i+g;vec3 o=vec3(hash(q),hash(q+17.),hash(q+41.))*.8+.1;m=min(m,length(g+o-f));}return m;}
const float PH=1.618034;
// distance to the nearest seam (x), is it a pentagon (y), position along the seam (z), panel id (w)
vec4 panels(vec3 d){vec3 s=sign(d+1e-6);d=abs(d);float a=-9.,b=-9.;vec3 na=vec3(0),nb=vec3(0);float pa=0.;
 for(int i=0;i<13;i++){vec3 n;float h;
  if(i<6){float g=i<3?1.:-1.;int k=i%3;n=k==0?vec3(0,g,PH):k==1?vec3(g,PH,0):vec3(PH,0,g);h=2.32744;}
  else if(i==6){n=vec3(1);h=2.26728;}
  else {float g=i<10?1.:-1.;int k=(i-7)%3;n=k==0?vec3(g/PH,0,PH):k==1?vec3(PH,g/PH,0):vec3(0,PH,g/PH);h=2.26728;}
  n=normalize(n)/h;float v=dot(d,n);if(v>a){b=a;nb=na;a=v;na=n;pa=i<6?1.:0.;}else if(v>b){b=v;nb=n;}}
 vec3 e=na-nb;return vec4((a-b)/length(e),pa,dot(d,normalize(cross(na,nb))),dot(na*s,vec3(3.1,7.7,13.3)));}
// each surface: colour, roughness and height for a direction on the unit sphere
struct Skin{vec3 c;float r;float h;};
Skin football(vec3 d){vec4 p=panels(d);float e=p.x;Skin s;
 float groove=exp(-e*e*5200.);
 float puff=1.-exp(-e*17.);
 float stitch=smoothstep(.35,.8,cos(p.z*150.))*smoothstep(.034,.012,e);
 float grain=noise(d*150.)*.5+noise(d*75.)*.5;
 s.h=.036*puff-.012*groove-.0035*stitch+.0011*grain;
 float wear=smoothstep(.5,.72,fbm(d*3.2+5.)),scuff=smoothstep(.60,.80,fbm(d*vec3(9,26,9)+2.));
 vec3 white=vec3(.80,.80,.765)*(1.+.05*sin(p.w*9.));white=mix(white,vec3(.50,.50,.38),wear*.30);white=mix(white,vec3(.33,.36,.20),scuff*.32);
 vec3 black=vec3(.017,.018,.021);black=mix(black,vec3(.10,.10,.09),scuff*.22+wear*.10);
 s.c=mix(white,black,p.y);s.c*=1.-.78*groove;s.c*=1.-.25*stitch;s.r=mix(.40,.33,p.y)+.16*wear+.12*scuff;return s;}
Skin basketball(vec3 d){Skin s;float l=min(abs(d.x),abs(d.y));vec2 q=vec2(d.y,d.z);float o=abs(length(vec2(d.y*.86,d.z*1.0))-.66)*1.25;if(abs(d.x)<.3)o=1.;l=min(l,o);
 float g=smoothstep(.034,.022,l);float c=cell(d*27.);float peb=mix(.55,1.-smoothstep(.18,.52,c),smoothstep(140.,420.,SIZE));
 s.h=-.020*g+.0062*peb*(1.-g);float w=fbm(d*4.);s.c=mix(vec3(.56,.185,.052),vec3(.42,.12,.035),smoothstep(.35,.7,w));s.c*=.72+.34*peb;s.c=mix(s.c,vec3(.014),g);s.r=.52+.1*w;return s;}
Skin skin(int t, vec3 d) { if (t == 0) return football(d); return basketball(d); }
vec3 bumped(int t,vec3 d,float h0){vec3 u=normalize(abs(d.y)<.9?cross(d,vec3(0,1,0)):cross(d,vec3(1,0,0))),v=cross(d,u);float e=.0022;
 float a=skin(t,normalize(d+u*e)).h-h0,b=skin(t,normalize(d+v*e)).h-h0;return normalize(d-(u*a+v*b)/e);}
`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform float SIZE;
uniform int KIND;
uniform mat3 TURN;
uniform vec3 GROUND;
out vec4 color;
${BALL_SURFACE}
vec3 sky(vec3 d) {
  vec3 c = mix(vec3(.50, .60, .66), vec3(.26, .38, .56), clamp(d.y, 0., 1.));
  c += vec3(1., .97, .9) * 5. * smoothstep(.93, .99, dot(d, normalize(vec3(-.75, .62, -.25))));
  c += vec3(1., .95, .85) * 2.2 * smoothstep(.9, .99, dot(d, normalize(vec3(.1, .9, .55))));
  return c * .85;
}
float ggx(vec3 n, vec3 v, vec3 l, float r) {
  vec3 h = normalize(v + l);
  float a2 = r * r * r * r, nh = max(dot(n, h), 0.), nl = max(dot(n, l), 1e-3), nv = max(dot(n, v), 1e-3), k = (r + 1.) * (r + 1.) / 8.;
  float d = a2 / (3.14159 * pow(nh * nh * (a2 - 1.) + 1., 2.));
  float g = nl / (nl * (1. - k) + k) * nv / (nv * (1. - k) + k);
  return d * g * (.04 + .96 * pow(1. - max(dot(h, v), 0.), 5.)) / (4. * nl * nv);
}
vec3 film(vec3 x) {
  x *= .92;
  x = clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.);
  return mix(12.92 * x, 1.055 * pow(x, vec3(1. / 2.4)) - .055, step(.0031308, x));
}
void main() {
  const float ST = ${Math.sin(TILT)}, CT = ${Math.cos(TILT)};
  vec2 uv = (gl_FragCoord.xy / SIZE - .5) * ${BALL_SPAN.toFixed(1)};
  vec3 up = vec3(0, ST, -CT), view = vec3(0, CT, ST), light = normalize(vec3(.62, .78, -.5));
  // The shadow on the ground
  vec3 g = vec3(uv.x, .05, -uv.y / CT), c = vec3(0, 1, 0) - g;
  float along = dot(c, light), miss = length(c - light * along), far = length(c);
  float sun = 2.6 * light.y * smoothstep(.93, 1.09, miss), fill = .55 * (1. - clamp(c.y / (far * far * far), 0., .95));
  float shade = min(.74, max(0., 1. - (sun + fill) / (2.6 * light.y + .55) - .015)) * smoothstep(2.3, 1.9, max(abs(uv.x), abs(uv.y)));
  color = vec4(0, 0, 0, shade);
  vec2 q = uv - vec2(0, ST);
  float edge = length(q), aa = 1.5 * ${BALL_SPAN.toFixed(1)} / SIZE;
  if (edge > 1. + aa) return;
  float flat2 = min(edge, .9995);
  q *= flat2 / max(edge, 1e-4);
  vec3 n0 = q.x * vec3(1, 0, 0) + q.y * up + sqrt(1. - flat2 * flat2) * view;
  vec3 d = n0 * TURN;
  Skin s = skin(KIND, d);
  vec3 n = TURN * bumped(KIND, d, s.h);
  if (dot(n, view) < .02) n = normalize(n + view * .05);
  float nl = max(dot(n, light), 0.) * smoothstep(-.05, .1, dot(n0, light));
  float open = .5 + .5 * n.y;
  vec3 fillLight = mix(GROUND * (1.1 + 1.2 * smoothstep(-.3, .6, dot(n0, normalize(vec3(.8, -.4, -.4))))), vec3(.60, .64, .68), open * open);
  fillLight += vec3(1., .97, .9) * .34 * max(dot(n, normalize(vec3(-.75, .62, -.25))), 0.);
  vec3 r = reflect(-view, n);
  float f = .04 + .96 * pow(1. - max(dot(n, view), 0.), 5.) * (1. - s.r * .75);
  vec3 mirror = r.y > 0. ? mix(sky(r), vec3(.55, .6, .64), s.r) : GROUND * 1.6;
  vec3 lit = vec3(1., .93, .8) * 2.6 * nl * (s.c + ggx(n, view, light, max(s.r, .12)) * 2.8) + fillLight * s.c + mirror * f * .8;
  float cover = 1. - smoothstep(1. - aa, 1. + aa, edge);
  float alpha = cover + shade * (1. - cover);
  color = vec4(film(lit) * cover, alpha);
}`;

const GROUNDS: Record<BallKind, [number, number, number]> = {
  football: [0.045, 0.135, 0.045],
  basketball: [0.3, 0.15, 0.06],
};

export interface BallHandle {
  /** Rolls the ball to a point, in pixels of its positioned parent, without slipping. */
  moveTo: (x: number, y: number) => void;
}

/** Returns null when WebGL is not available, so the still picture underneath stays. */
export function createRollingBall(canvas: HTMLCanvasElement, kind: BallKind): BallHandle | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const turnAt = uniform("TURN");
  const sizeAt = uniform("SIZE");
  gl.uniform1i(uniform("KIND"), kind === "football" ? 0 : 1);
  gl.uniform3fv(uniform("GROUND"), GROUNDS[kind]);

  // Column-major rotation from the ball to the world
  let turn = [0.9, 0.2, -0.38, -0.1, 0.96, 0.27, 0.42, -0.2, 0.88];
  let last: { x: number; y: number } | null = null;

  return {
    moveTo(x, y) {
      const width = canvas.clientWidth;
      if (!width) return;
      const radius = width / BALL_SPAN;
      const pixels = Math.round(width * Math.min(window.devicePixelRatio || 1, 2));
      if (canvas.width !== pixels) canvas.width = canvas.height = pixels;

      const dx = last ? x - last.x : 0;
      const dz = last ? (y - last.y) / Math.cos(TILT) : 0;
      const distance = Math.hypot(dx, dz);
      last = { x, y };
      if (distance > 0) turn = roll(turn, dz / distance, -dx / distance, distance / radius);

      gl.viewport(0, 0, pixels, pixels);
      gl.uniform1f(sizeAt, pixels);
      gl.uniformMatrix3fv(turnAt, false, turn);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

/** Turns a rotation by an angle around a level axis (x, 0, z), then squares it up again. */
function roll(turn: number[], x: number, z: number, angle: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const spin = (v: number[]) => {
    const along = (x * v[0] + z * v[2]) * (1 - cos);
    return [v[0] * cos - z * v[1] * sin + x * along, v[1] * cos + (z * v[0] - x * v[2]) * sin, v[2] * cos + x * v[1] * sin + z * along];
  };
  const unit = (v: number[]) => v.map((n) => n / Math.hypot(...v));
  const a = unit(spin(turn.slice(0, 3)));
  const rough = spin(turn.slice(3, 6));
  const overlap = a[0] * rough[0] + a[1] * rough[1] + a[2] * rough[2];
  const b = unit(rough.map((n, idx) => n - a[idx] * overlap));
  return [...a, ...b, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
