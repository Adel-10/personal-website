uniform sampler2D sceneTexture;
varying vec2 vUv;

void main() {
  // Downsample the supersampled architecture before adding the soft light.
  vec4 surface = textureLod(sceneTexture, vUv, 1.);
  vec3 color = surface.rgb + vec3(.68, .69, .636) * (1. - surface.a);
  vec2 centered = vUv - .5;
  float falloff = dot(centered, centered);
  color += vec3(.098, .094, .086) * exp(-10. * falloff) - .173 * falloff;
  gl_FragColor = vec4(color, 1.);
}
