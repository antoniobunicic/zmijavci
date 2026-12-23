/** Nebo je isto u pozadini i u magli, pa se daleke slike u njemu gube bez ruba. */
const sky = `
uniform vec3 u_top, u_bottom, u_glow;
uniform vec2 u_resolution;
uniform vec2 u_horizon;
vec3 skyColour() {
  vec2 p = gl_FragCoord.xy / u_resolution;
  vec3 colour = mix(u_bottom, u_top, smoothstep(0., 1., p.y));
  vec2 d = (p - u_horizon) * vec2(u_resolution.x / u_resolution.y, 1.15);
  return colour + u_glow * (.34 * exp(-dot(d, d) * 7.) + .16 * exp(-dot(d, d) * 1.6));
}
vec3 toScreen(vec3 colour) {
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
  return pow(max(colour, 0.), vec3(1. / 2.2)) + grain / 255.;
}
`;
const head = `#version 300 es
precision highp float;
`;

export const skyShader = {
  vertex: `${head}
in vec2 a_uv;
void main() { gl_Position = vec4(a_uv * 2. - 1., 0., 1.); }`,
  fragment: `${head}${sky}
out vec4 colour;
void main() { colour = vec4(toScreen(skyColour()), 1.); }`,
};

export const pictureShader = {
  vertex: `${head}
in vec2 a_uv;
uniform mat4 u_viewProjection;
uniform vec3 u_position;
uniform vec2 u_size, u_turn;
uniform float u_bend;
out vec2 v_uv;
out float v_depth;
const float MARGIN = .08;
void main() {
  v_uv = a_uv * (1. + 2. * MARGIN) - MARGIN;
  vec3 p = vec3((v_uv.x - .5) * u_size.x, (.5 - v_uv.y) * u_size.y, 0.);
  p.z += u_bend * (p.x * p.x / u_size.x);
  float c = cos(u_turn.y), s = sin(u_turn.y);
  p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  c = cos(u_turn.x); s = sin(u_turn.x);
  p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  gl_Position = u_viewProjection * vec4(p + u_position, 1.);
  v_depth = gl_Position.w;
}`,
  fragment: `${head}${sky}
uniform sampler2D u_picture;
uniform vec2 u_size, u_texels, u_feather;
uniform float u_focus, u_alpha, u_ink;
uniform vec4 u_mark;
in vec2 v_uv;
in float v_depth;
out vec4 colour;

vec4 tap(vec2 uv, float lod) {
  vec2 edge = max(vec2(exp2(lod)) / u_texels, fwidth(v_uv));
  vec2 inside = smoothstep(-edge * .5, edge * .5, uv) * smoothstep(-edge * .5, edge * .5, 1. - uv);
  return textureLod(u_picture, clamp(uv, 0., 1.), lod) * inside.x * inside.y;
}

void main() {
  vec2 pixel = fwidth(v_uv) * u_texels;
  float base = max(log2(max(pixel.x, pixel.y)), 0.);
  // Sve izvan žarišta omekša, kao kroz objektiv.
  float blur = clamp(abs(v_depth - u_focus) - 2.2, 0., 14.) / v_depth * .02;
  vec2 radius = blur * vec2(1., u_size.x / u_size.y);
  float lod = max(base, log2(max(blur * u_texels.x * .6, 1.)));
  vec4 c = tap(v_uv, lod);
  if (blur > .001) {
    for (int i = 0; i < 8; i++) {
      float angle = float(i) * 2.399963;
      c += tap(v_uv + radius * sqrt((float(i) + .5) / 8.) * vec2(cos(angle), sin(angle)), lod);
    }
    c /= 9.;
  }
  if (u_feather.y > 0.) {
    float side = u_feather.x > 0. ? smoothstep(0., u_feather.x, min(v_uv.x, 1. - v_uv.x)) : 1.;
    c *= side * smoothstep(0., u_feather.y, 1. - v_uv.y);
  }
  if (u_ink > 0.) c = vec4(vec3(1.), 1.) * c.a;
  c.rgb = pow(c.rgb / max(c.a, .001), vec3(2.2)) * c.a;

  // Prsten koji na karti pokaže mjesto.
  if (u_mark.w > 0.) {
    vec2 d = (v_uv - u_mark.xy) * vec2(u_size.x / u_size.y, 1.);
    float distance = length(d), width = fwidth(distance);
    float ring = 1. - smoothstep(.004, .004 + width * 1.5, abs(distance - u_mark.z));
    float turn = fract(atan(d.x, d.y) / 6.2831853 + 1.);
    c.rgb = mix(c.rgb, vec3(.62, .05, .03), ring * step(turn, u_mark.w));
  }

  float fog = 1. - exp(-pow(max(v_depth - 6., 0.) / 15., 1.6));
  vec3 back = skyColour();
  vec3 lit = mix(c.rgb, back * c.a, fog);
  if (u_ink > 0.) lit = mix(back, back * 1.5 + u_glow * .5 + .02, 1. - fog) * c.a;
  float a = c.a * u_alpha;
  colour = vec4(toScreen(lit / max(c.a, .001)) * a, a);
}`,
};

export const threadShader = {
  vertex: `${head}
in vec4 a_point; // x, z, poprečno, uzduž
uniform mat4 u_viewProjection;
out vec2 v_line;
out float v_depth;
void main() {
  gl_Position = u_viewProjection * vec4(a_point.x, 0., a_point.y, 1.);
  v_line = a_point.zw;
  v_depth = gl_Position.w;
}`,
  fragment: `${head}
uniform float u_time, u_spacing, u_reach, u_drawn;
in vec2 v_line;
in float v_depth;
out vec4 colour;
float mark(float distance, float half_) { float w = fwidth(distance); return 1. - smoothstep(half_, half_ + w * 1.4, abs(distance)); }
void main() {
  float along = v_line.y;
  float across = abs(v_line.x);
  float core = mark(v_line.x, .035);
  float step_ = abs(fract(along + .5) - .5);
  float station = abs(fract(along / u_spacing + .5) - .5) * u_spacing;
  float ticks = mark(step_, .012) * step(across, .34) * .55 + mark(station, .03) * .95;
  float wave = fract(along / u_spacing * .5 - u_time * .12);
  float pulse = exp(-pow(wave * 9., 2.)) + exp(-pow((1. - wave) * 30., 2.)) + exp(-max(u_drawn - along, 0.) * .35); // vrh crte koja se povlači svijetli
  float light = clamp(core * (.75 + pulse) + ticks, 0., 1.6) * step(along, u_drawn);
  float fade = exp(-pow(v_depth / u_reach, 2.)) * smoothstep(.5, 2.5, v_depth);
  vec3 gold = mix(vec3(.91, .71, .35), vec3(1., .93, .74), pulse * core);
  float a = min(light, 1.) * fade;
  colour = vec4(gold * a, a);
}`,
};

export const dustShader = {
  vertex: `${head}
in vec4 a_seed;
uniform mat4 u_viewProjection;
uniform vec3 u_camera;
uniform float u_time, u_scale, u_amount;
out float v_light;
void main() {
  vec3 box = vec3(16., 9., 26.);
  vec3 p = a_seed.xyz * box;
  p.x += sin(u_time * .13 + a_seed.w * 40.) * .5;
  p.y += u_time * .05 * (.4 + a_seed.w);
  // Čestice stalno okružuju kameru, pa ih treba malo.
  p = mod(p - u_camera + box * vec3(.5, .5, 1.), box) - box * vec3(.5, .5, 1.) + u_camera;
  gl_Position = u_viewProjection * vec4(p, 1.);
  float depth = gl_Position.w;
  gl_PointSize = clamp(u_scale * (.012 + .02 * a_seed.w * a_seed.w) / depth, 1., 26.);
  v_light = smoothstep(.4, 2., depth) * smoothstep(26., 12., depth) * (.25 + .5 * a_seed.w) * u_amount;
}`,
  fragment: `${head}
in float v_light;
out vec4 colour;
void main() {
  float a = smoothstep(.5, .05, length(gl_PointCoord - .5)) * v_light;
  colour = vec4(vec3(1., .9, .74) * a, a);
}`,
};
