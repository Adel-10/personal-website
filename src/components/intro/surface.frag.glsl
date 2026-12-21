uniform float time;
uniform float dive;
uniform float landing;

varying vec3 world;
varying vec3 surfaceNormal;
varying vec2 coord;
varying float wave;
varying vec3 palette;

// Only the pigments change. All three schemes share the same moving currents.
vec3 pigment(vec3 upwell, vec3 lagoon, vec3 sunset) {
  return mat3(upwell, lagoon, sunset) * palette;
}

float glow(float v) {
  return exp(-v * v);
}

// A fine, antialiased chart of the surface. Fade crowded cells at distance.
float grid(vec2 uv) {
  vec2 pixel = max(fwidth(uv), vec2(.0001));
  vec2 edge = abs(fract(uv + .5) - .5) / pixel;
  vec2 line = (1. - smoothstep(vec2(.08), vec2(.96), edge)) * (1. - smoothstep(vec2(.12), vec2(.65), pixel));
  return max(line.x, line.y);
}

void main() {
  float a = coord.x;
  float s = coord.y;
  float t = time * .45;
  vec3 eye = normalize(cameraPosition - world);
  float facing = abs(dot(normalize(surfaceNormal), eye));
  float depth = max(0., -s - .45);

  // Currents spiral inward. Keep the glowing foreground lip separate from
  // the much slower shifting bands on the far wall.
  float theta = a + .26 * sin(t * .47) + .48 * depth;
  float x = sin(theta), z = cos(theta);
  float left = .5 - .5 * x;
  float front = smoothstep(-.65, .67, z);
  float flow = s + .075 * sin(3. * theta + 1.6 * s + t)
                 + .055 * sin(2. * theta - s - t * .63);
  float curl = sin(theta * 2. + s * 4. + t * .77) * .075;
  float drift = .55 * sin(s * 2.2 + theta + t * .6);
  float blue = glow((flow - .34 + .34 * x + curl) * 3.);
  float stream = glow((x - .42 - .51 * flow + drift * .38) * 3.4);
  float light = glow((flow + .02 - .48 * x) * 2.15);

  vec3 color = pigment(vec3(.035, .032, .116), vec3(.014, .065, .135), vec3(.15, .027, .104));
  vec3 farRight = pigment(vec3(.215, .103, .23), vec3(.02, .26, .25), vec3(.39, .09, .103));
  vec3 farLeft = pigment(vec3(.028, .21, .24), vec3(.13, .12, .44), vec3(.32, .105, .29));
  color += mix(farRight, farLeft, left) * smoothstep(-.2, 1.15, flow);
  color += pigment(vec3(.19, .36, .41), vec3(.17, .35, .75), vec3(.69, .24, .37)) * blue * left * (1. - front);
  color += vec3(.89, .93, 1.) * glow((flow - .24 + .3 * x + curl) * 7.) * .46 * left * (1. - front);

  // A broad ribbon narrows into the mouth of the well.
  float ribbon = (light * (.14 + .65 * (1. - left)) + .53 * stream * glow((s + .52) * 1.16)) * (1. - front);
  const vec3 lavender = vec3(.7, .46, .93);
  color += pigment(lavender, lavender, vec3(1., .65, .18)) * ribbon;
  color += pigment(vec3(.17, .21, .48), vec3(.25, .35, .46), vec3(.56, .24, .15)) * stream * light * (1. - front);
  float pool = smoothstep(-.42, .81, z + x * .44 + .21 * sin(2. * flow - t));
  vec3 nearRight = pigment(vec3(.31, .082, .09), vec3(.05, .16, .49), vec3(.59, .19, .035));
  vec3 nearLeft = pigment(vec3(.79, .29, .18), vec3(240., 115., 185.) / 255., vec3(252., 117., 28.) / 255.);
  color += mix(nearRight, nearLeft, left) * pool;
  color += pigment(vec3(.21, .12, .12), vec3(.02, .23, .26), vec3(.31, .13, .04)) * (1. - left) * glow((s + .6) * 1.6);

  // The rim is defined by the grazing angle, so the highlights track the
  // camera as it tilts down and crosses into the funnel.
  float lip = glow((s + .37) * 1.12);
  float rim = exp(-facing * 4.6) * lip;
  float edge = exp(-facing * 35.) * lip;
  vec3 fire = mix(vec3(.48, .51, 1.), vec3(1., .49, .21), smoothstep(-.55, .5, -x));
  color += rim * (vec3(.83) + fire * .91) + edge * 1.1;
  float throat = glow((s + 2.1) * 1.06);
  vec3 sheen = mix(vec3(.62, .71, 1.), vec3(1., .67, .47), smoothstep(-.35, .55, x));
  color += throat * (.42 + .66 * pow(abs(x), 2.)) * sheen;
  color += pigment(vec3(.24, .55, .79), vec3(.09, .83, .75), vec3(.94, .49, .14)) * glow((s + 2.21) * 2.4);

  // Below the rim the same meridians and currents run down the tunnel.
  float bands = .5 + .5 * sin(theta * 3. - depth * 1.82 + t + sin(theta * 2. + t));
  vec3 shaft = mix(vec3(.05, .045, .215), vec3(.52, .095, .28), .5 + .5 * sin(theta + t * .3));
  shaft += mix(vec3(.17, .55, .92), vec3(.77, .35, .75), left) * bands * .78;
  shaft += vec3(.46, .36, .63) * glow(4. * sin(1.37 * flow + curl + t * .65)) * .63;
  shaft = pigment(shaft, shaft.bgr * vec3(.23, 1.2, .64) + vec3(0., .16, .25),
                  shaft.rbg * vec3(1.28, .63, .78) + vec3(.25, .025, .025));
  color = mix(color, shaft, smoothstep(1.5, 2.9, depth) * dive);
  float portal = smoothstep(3.0, 6.4, depth);

  color += .041 * grid(vec2(a * 10.185916, s * 5.85 + max(s, 0.) * max(s, 0.) * 1.7));
  // Tint the crest and shade the trough to preserve contrast on the bright rim.
  vec3 crest = pigment(vec3(.52, .37, .97), vec3(.09, .94, .81), vec3(1., .48, .13));
  color *= 1. + .46 * wave;
  color += crest * .36 * max(wave, 0.);
  // Roll the bright currents off gently so their colour survives the glow.
  vec3 excess = max(color - .62, 0.);
  color = min(color, vec3(.62)) + .38 * (1. - exp(-excess / .38));
  // These colours are authored in display space, including the cake background.
  vec3 cake = vec3(250., 246., 239.) / 255.;
  color = mix(color, cake, max(landing, portal));
  float dither = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584))));
  gl_FragColor = vec4(color + (dither - .5) / 255., 1.);
}
