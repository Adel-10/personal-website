uniform float reveal;
varying vec3 vNormal;
varying vec3 localPoint;
varying vec2 grid;
varying float depth;

float wireframe() {
  vec2 cell = abs(fract(grid - .5) - .5) / max(fwidth(grid), vec2(.001));
  float d = min(cell.x, cell.y);
  return .52 * exp(-d * d * .85) + .28 * exp(-d * .28);
}

void main() {
  vec3 n = normalize(vNormal);
  // Two low, raking lights pick out opposite edges of each flute.
  float sun = max(dot(n, normalize(vec3(-1., .38, .11))), 0.);
  float sky = max(dot(n, normalize(vec3(1., .22, .08))), 0.);
  vec3 stone = vec3(.303, .298, .296) + .035 * n.y;
  stone += vec3(.36, .234, .10) * pow(sun, 3.5);
  stone += vec3(.19, .157, .337) * pow(sky, 3.);
  if (localPoint.y < .001) {
    vec2 base = abs(vec2(abs(localPoint.x) - 3.15, mod(localPoint.z + 2.2, 4.4) - 2.2));
    float shade = exp(-2. * length(max(base - .78, 0.)));
    stone = vec3(.32, .303, .304) - .11 * shade;
    stone += vec3(.085, .065, .096) * smoothstep(0., 4., abs(localPoint.x));
  }

  float fog = 1. - exp(-.013 * pow(max(0., depth - 2.), 2.));
  vec3 haze = vec3(.68, .69, .636);
  vec3 color = mix(stone, haze, fog);
  float line = wireframe();
  float light = 1. - smoothstep(-.15, .15, reveal - localPoint.y * .06);
  vec3 sketch = mix(color, haze, .68) + vec3(1., .97, .87) * line * (.59 - .52 * fog);
  gl_FragColor = vec4(mix(color, sketch, light), 1.);
}
