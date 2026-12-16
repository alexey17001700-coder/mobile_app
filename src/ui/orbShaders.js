// GLSL для объёмного ядра JARVIS.
// Пишем на GLSL ES 1.00 (attribute/varying/gl_FragColor) — такой код принимают
// И WebGL2, И WebGL1. Это осознанный выбор: на старых WebView (Android 7-9)
// WebGL2 часто нет, а падать в чёрный экран нельзя.
// Новых hex здесь нет: цвета приходят юниформами из токенов tokens.css.

export const ORB_VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

export const ORB_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform float uState;    // 0 слушаю, 1 обработка, 2 отвечаю
uniform float uPulse;    // 0..1 импульс по тапу
uniform float uQuality;  // 1 low, 2 medium, 3 high
uniform float uMotion;   // 0/1 (prefers-reduced-motion)
uniform vec3 uAccent;
uniform vec3 uAccent2;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float r = length(uv);

  float t = uTime * mix(0.26, 1.0, uMotion);
  float speed = 1.0 + uState * 0.6;
  float heat = uState * 0.45;
  float q = clamp(uQuality / 3.0, 0.34, 1.0);

  vec3 col = vec3(0.0);
  vec3 tint = mix(uAccent, uAccent2, clamp(heat + 0.12, 0.0, 1.0));

  // --- ядро: плазма с domain warp (живая энергия, а не плоский градиент)
  vec2 p = uv * 3.4;
  vec2 q1 = vec2(fbm(p + t * 0.16), fbm(p + vec2(5.2, 1.3) - t * 0.13));
  float plasma = fbm(p + 1.7 * q1 + t * 0.24 * speed);
  float core = exp(-r * (7.4 - 1.4 * uState));
  float energy = smoothstep(0.22, 0.96, plasma);
  col += tint * core * (0.5 + 1.05 * energy);

  // --- хроматическая аберрация у края ядра
  float ca = smoothstep(0.10, 0.46, r) * 0.02;
  float pr = fbm(p + 1.7 * q1 + t * 0.24 * speed + vec2(ca, 0.0));
  float pb = fbm(p + 1.7 * q1 + t * 0.24 * speed - vec2(ca, 0.0));
  col.r += pr * core * 0.22;
  col.b += pb * core * 0.22;

  // --- fresnel-ободок
  float rim = smoothstep(0.36, 0.30, r) * smoothstep(0.22, 0.30, r);
  col += tint * rim * (0.55 + 0.45 * q);

  // --- три наклонных орбиты с тикающими дугами
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float squash = 0.34 + fi * 0.20;
    vec2 rp = vec2(uv.x, uv.y / squash);
    float rr = length(rp);
    float R = 0.30 + fi * 0.072;
    float band = smoothstep(0.0075, 0.0, abs(rr - R));
    float aa = atan(rp.y, rp.x) + t * (0.45 + fi * 0.30) * (1.0 + uState * 0.85);
    float arcs = 0.35 + 0.65 * smoothstep(0.25, 1.0, sin(aa * 3.0 + fi * 2.1));
    col += mix(uAccent, uAccent2, fi * 0.45) * band * arcs * (0.35 + 0.5 * q);
  }

  // --- искры на орбитах (на low выключены множителем, а не ветвлением:
  //     цикл с постоянной границей безопаснее для старых драйверов)
  float sparksOn = step(1.5, uQuality);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 2.399 + t * (0.22 + mod(fi, 3.0) * 0.11);
    float rad = 0.20 + 0.17 * fract(sin(fi * 12.9898) * 43758.5453);
    vec2 sp = vec2(cos(a), sin(a)) * rad;
    float d = length(uv - sp);
    float tw = 0.45 + 0.55 * sin(t * 3.1 + fi * 1.7);
    col += mix(uAccent, uAccent2, fract(fi * 0.37)) * exp(-d * 95.0) * tw * 0.9 * sparksOn;
  }

  // --- импульс по тапу: волна расходится по кольцам
  float wave = uPulse * exp(-abs(r - (1.0 - uPulse) * 0.42) * 24.0);
  col += uAccent * wave * 1.3;

  // --- зерно и виньетка (кинематографичность без пост-обработки)
  float grain = (hash(gl_FragCoord.xy + fract(t) * 137.0) - 0.5) * 0.055;
  col += grain * q;
  float vig = smoothstep(0.66, 0.16, r);
  col *= mix(0.30, 1.0, vig);

  float alpha = clamp(max(max(col.r, col.g), col.b) * 1.5 + core * 0.45, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`
