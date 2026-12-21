uniform float time;
uniform vec4 ripples[MAX_RIPPLES];
uniform int rippleCount;
uniform vec3 basePalette;

varying vec3 world;
varying vec3 surfaceNormal;
varying vec2 coord;
varying float wave;
varying vec3 palette;

// Map the long outer surface and the deep shaft inside a unit sphere.
// A radius of two reaches every vertex, regardless of the click position.
vec3 waveSpace(vec3 p) {
  return p * inversesqrt(36. + dot(p, p));
}

void main() {
  coord = uv;
  palette = basePalette;
  vec3 next = basePalette;
  vec3 here = waveSpace(position);
  float displacement = 0.;
  for (int i = 0; i < rippleCount; i++) {
    float age = (time - ripples[i].w) / RIPPLE_SECONDS;
    float radius = age * (1.2 + age);
    float d = distance(here, waveSpace(ripples[i].xyz)) - radius;

    // The crest and colour front share the same distance on the 3D mesh.
    next = next.zxy;
    palette = mix(palette, next, 1. - smoothstep(-.074, .026, d));
    float envelope = exp(-1.75 * age - 115. * d * d) * smoothstep(0., .06, radius);
    displacement += cos(48. * d) * envelope;
  }
  wave = clamp(displacement, -1., 1.);
  surfaceNormal = normal;
  world = position + normal * wave * .095;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
}
