// the drawing half of the lily repo (src/render), moved to the graphics card

const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;

export const VERTEX = `${HEAD}
layout(location = 0) in vec4 place; // xyz, seed
layout(location = 1) in uint ink;
layout(location = 2) in vec4 face; // xyz, tone
layout(location = 3) in vec2 kind; // flower, finish
layout(location = 4) in float scale;

uniform vec4 head[6];
uniform vec4 flowers[36]; // three per flower: base + fold, axis + 1/size, dress
uniform vec2 size;
uniform sampler2D paints;
out vec4 color;

const float CAMERA_Z = 6.0;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.9 + t * 0.55) + 0.6 * sin(p.z * 3.1 + p.x * 1.3 + t * 0.37),
    sin(p.x * 2.2 + t * 0.47 + 1.7) + 0.6 * sin(p.z * 2.7 - t * 0.41 + p.y * 0.9),
    sin(p.x * 2.9 + p.y * 1.1 + t * 0.43) + 0.6 * sin(p.y * 2.5 - t * 0.52)
  );
}

vec3 jiggle(float seed, float t, vec3 speed, vec3 spread) {
  return sin(t * speed + vec3(0.0, 1.5707963, 0.0) + seed * spread);
}

vec3 drift(vec3 at, float seed, float t) {
  vec3 p = at + flow(at, t) * 0.045;
  return p + flow(p * 3.7 + 4.0, t * 1.9) * 0.012
    + jiggle(seed, t, vec3(2.3, 2.9, 1.7), vec3(90.0, 70.0, 50.0)) * 0.0012;
}

vec3 folded(vec3 at, vec4 base, vec4 axis) {
  vec3 from = at - base.xyz;
  float far = sqrt(dot(from, from) + 1e-7);
  float turn = base.w * (0.5 + 0.3 * min(far * axis.w, 1.0));
  vec3 mixed = from * (1.0 - turn) / far + axis.xyz * turn;
  return base.xyz + mixed * far / sqrt(dot(mixed, mixed) + 1e-7);
}

vec3 foldedFace(vec3 n, vec3 a, vec3 b) {
  float per = 1.0 / sqrt(dot(a, a) + 1e-7);
  vec3 sum = (a + b) * per;
  return n - sum * 2.0 * dot(sum, n) / max(dot(sum, sum), 0.01) + b * 2.0 * dot(a, n) * per * per;
}

vec3 turned(vec3 p) {
  vec4 c = head[1]; // cos y, sin y, cos x, sin x
  float depth = p.z * c.x - p.x * c.y;
  return vec3(p.x * c.x + p.z * c.y, p.y * c.z - depth * c.w, p.y * c.w + depth * c.z);
}

float bump(float x2) {
  float k = max(1.0 - x2, 0.0);
  return k * k;
}

vec3 stirred(vec3 p) {
  vec3 q = p;
  float lift = head[0].z;
  float away = CAMERA_Z - p.z;
  vec4 gust = head[2];
  vec2 d = p.xy + vec2(0.0, lift) - gust.xy * away;
  float near = bump(dot(d, d) / 0.36);
  float force = head[5].x;
  q.xy += near * gust.zw + d * near * force * 1.2;
  q.z -= near * force * 0.4;
  vec4 ripple = head[3];
  d = p.xy + vec2(0.0, lift) - ripple.xy * away;
  float far = sqrt(dot(d, d) + 0.0001);
  float off = (far - ripple.z) / 0.3;
  float push = bump(off * off) * ripple.w;
  q.xy += d / far * push;
  q.z += push * 1.5;
  return q;
}

vec3 bytes(uint c) {
  return vec3(c & 255u, (c >> 8) & 255u, (c >> 16) & 255u) / 255.0;
}

vec3 paint(vec4 dress, int cell) {
  float along = float(ink) * (0.85 / 4096.0) + place.w * 0.15;
  int at = int(along <= dress.z ? dress.x : dress.y) * 12288 + cell;
  return texelFetch(paints, ivec2(at % 1024, at / 1024), 0).rgb;
}

void main() {
  float t = head[0].x;
  float zoom = head[0].w;
  int f = int(kind.x) * 3;
  int finish = int(kind.y);
  vec4 base = flowers[f];
  vec4 axis = flowers[f + 1];
  vec4 dress = flowers[f + 2];

  vec3 at = place.xyz;
  if (base.w != 0.0) at = folded(at, base, axis);
  vec3 p = drift(at, place.w, t);

  vec3 q = stirred(turned(p + vec3(0.0, 0.0, 0.3)));
  float near = 1.0 / max(CAMERA_Z - q.z, 0.1);
  vec2 slope = vec2(q.x, q.y + head[0].z) * near;
  float depth = clamp(q.z * -0.15, -1.0, 0.9999);
  gl_Position = vec4(slope * zoom * 2.0 / size, depth, 1.0);

  gl_PointSize = head[4].w * CAMERA_Z * min(near, finish == 0 ? 1.0 / CAMERA_Z : 1.0);
  gl_PointSize *= scale;
  bool hidden = near > 1.0 / 1.2;
  if (finish == 0) {
    color = vec4(bytes(ink), 1.0);
  } else {
    vec3 n = (face.xyz - 128.0) / 127.0;
    if (base.w != 0.0) n = foldedFace(n, place.xyz - base.xyz, at - base.xyz);
    n = turned(n);
    float front = n.z - dot(n.xy, slope);
    float side = front < 0.0 ? -1.0 : 1.0;
    // the lamp stays at the upper left of the camera
    float lamp = max(dot(n, vec3(-0.344, 0.541, 0.767)) * side, 0.0);
    float shine = max(dot(n, vec3(-0.183, 0.288, 0.94)) * side, 0.0);
    float rim = 1.0 - min(abs(front), 1.0);
    float k = face.w * 0.01 * clamp(0.86 + q.z * 0.26, 0.32, 1.12);
    vec3 light = vec3(0.37, 0.345, 0.395) + lamp * vec3(0.8, 0.775, 0.72) + rim * rim * rim * 0.35;
    vec3 c = finish < 3 ? bytes(ink)
      : paint(dress, (front < 0.0 ? 8192 : finish == 4 ? 4096 : 0) + int(ink));
    color = vec4(k * (c * light + pow(shine, 16.0) * 34.0 / 255.0), 1.0);
    hidden = hidden || (finish == 2 && front < -0.05);
  }
  if (hidden) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const FRAGMENT = `${HEAD}
in vec4 color;
out vec4 pixel;
void main() { pixel = color; }`;

export const GLOW_VERTEX = `${HEAD}
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 1.0, 1.0);
}`;

export const GLOW_FRAGMENT = `${HEAD}
uniform vec2 size;
uniform vec3 glow;
out vec4 pixel;
void main() {
  vec2 d = (gl_FragCoord.xy - size * vec2(0.5, 0.54)) / (min(size.x, size.y) * 0.75);
  float k = max(1.0 - dot(d, d), 0.0);
  // such dark shades would show as rings, so the rounding is random
  float grit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  pixel = vec4(k * k * glow + grit / 255.0, 1.0);
}`;

export const LIGHT_VERTEX = `${HEAD}
layout(location = 0) in vec3 place; // in pixels, then depth
layout(location = 1) in vec2 light; // radius, power
uniform vec2 size;
uniform float zoom;
out vec2 off;
out float power;
void main() {
  off = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  power = light.y;
  vec2 at = (place.xy + off * light.x - size * 0.5) * zoom * 2.0 / size;
  gl_Position = vec4(at.x, -at.y, place.z, 1.0);
}`;

export const LIGHT_FRAGMENT = `${HEAD}
in vec2 off;
in float power;
out vec4 pixel;
void main() {
  float k = max(1.0 - length(off), 0.0);
  float k3 = k * k * k;
  pixel = vec4(1.0, 0.902, 0.431, power * min(0.34 * k3 + 1.5 * k3 * k3 * k3, 0.96));
}`;
