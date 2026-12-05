/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   TOKYO PULSE — NEON WHIRL INTRO  (v25)
   ────────────────────────────────────────────────────────────────────
   Raw WebGL, no libraries, no CDN. Cached by the service worker, so it
   still plays with no signal.

   THE SEQUENCE
     1. WHIRL     ~2 s. Tens of thousands of particles sweep in and spin
                  up into a 3D whirlpool, seen from above as the camera
                  orbits. Every particle is a light: its colour rides hue
                  waves that run along the spiral arms, so the whole
                  whirl cycles through neon pink, cyan, violet, lime and
                  amber. A few are white-hot emitters. Light trails swirl
                  behind them and everything glows (real bloom).
     2. REFORM    ~2.4 s. The whirl flattens and, little by little, its
                  particles peel off and spiral into TOKYO PULSE /
                  東京パルス — left to right, letter by letter — while
                  the camera swings round to face it. The word keeps a
                  slow rainbow shimmer.
     3. CHARGE    The word hums, then contracts as energy is sucked in.
     4. DETONATE  A deep-space explosion: white-hot core, light rays, a
                  chromatic shockwave, a tilted debris ring and a nebula.
                  The dark falls away and the app is right there behind
                  the debris, which streaks over it and fades.

   HOW IT'S DRAWN
   Particle motion and colour are analytic (the vertex shader works them
   out from the clock). Each frame the particles are drawn offscreen, laid
   over last frame's image (slightly rotated, zoomed and hue-shifted: the
   swirling trails), then a quarter-size blurred copy is added on top: the
   glow. Slow devices drop half the particles and one blur pass.

   WHEN IT PLAYS
   Every time the app opens: the full sequence the first time each (local)
   day, the short cut after that. Reduced-motion devices get the short cut.
   Never without WebGL. ?intro=0 turns it off. Skip button always.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
window.I18N_INTRO = {
  en: { tag: "Tokyo, up close", skip: "Skip" },
  es: { tag: "Tokio, de cerca", skip: "Saltar" },
  fr: { tag: "Tokyo, de tout près", skip: "Passer" },
  it: { tag: "Tokyo, da vicino", skip: "Salta" },
  ko: { tag: "도쿄, 가까이에서", skip: "건너뛰기" },
  zh: { tag: "近看东京", skip: "跳过" }
};

(function () {
  "use strict";

  var KEY = "tp_intro_day", KEY_SEEN = "tp_intro_seen", KEY_AT = "tp_intro_at";

  /* Durations in seconds. vortex is the whirl the brief asked for: 2 s. */
  var LONG  = { vortex: 2.00, collapse: 2.40, hold: 0.85, boom: 2.00 };   // collapse = the word assembling
  var SHORT = { vortex: 1.20, collapse: 1.50, hold: 0.50, boom: 1.60 };
  var SQUEEZE = 0.30;          // the last part of "hold": energy sucked in

  var PAL = {
    pink:   [1.00, 0.20, 0.40],
    rose:   [1.00, 0.48, 0.66],
    violet: [0.62, 0.34, 1.00],
    cyan:   [0.00, 0.82, 1.00],
    ice:    [0.72, 0.95, 1.00],
    white:  [1.00, 0.97, 1.00],
    amber:  [1.00, 0.72, 0.25]
  };

  // ───────────────────────── helpers ─────────────────────────
  var clamp01 = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var easeOut = function (t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); };
  var easeIO  = function (t) { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth  = function (t) { t = clamp01(t); return t * t * (3 - 2 * t); };
  var lerp    = function (a, b, t) { return a + (b - a) * t; };
  var rnd     = Math.random;
  var gauss   = function () { return (rnd() + rnd() + rnd() - 1.5) / 1.5; };

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  /* The visitor's own calendar day. (toISOString() is UTC, which in Tokyo
     made "a new day" start at 9 am.) */
  function localDay() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  /* 4x4 column-major matrices. */
  function perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function lookAt(e, c, up) {
    var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
    var l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
  }
  function mul(a, b) {          // a*b, column-major
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function xform(m, x, y, z, out) {
    out[0] = m[0] * x + m[4] * y + m[8] * z + m[12];
    out[1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    out[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    out[3] = m[3] * x + m[7] * y + m[11] * z + m[15];
    return out;
  }

  // ───────────────────────── shaders ─────────────────────────
  var HEAD = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";

  /* Light-emitting particles. aV = vortex orbit (radius, phase, height,
     spin); aT = title target; aS = seeds; aCT = title colour.
     uCol = morph 0..1 (the word assembles left to right), uSq = charge
     0..1, uEx = seconds since detonation (negative before). Every mote is
     its own light: its hue rides waves that travel along the spiral, so
     the whirlwind cycles through neon colours. */
  var VS_P = [
    "attribute vec4 aV; attribute vec3 aT; attribute vec4 aS; attribute vec3 aCT;",
    "uniform mat4 uProj, uView;",
    "uniform float uTime, uCol, uSq, uEx, uSize, uFocus, uHalfW;",
    "varying vec3 vCol; varying float vA; varying float vHot;",
    "float sm(float x){ x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }",
    "vec3 hsv(float h, float s, float v){ vec3 p = abs(fract(vec3(h) + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0); return v * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), s); }",
    "vec3 vortex(float t){",
    "  float open = 1.0 + 1.3 * exp(-t * 2.2);",                   // sweep in from wide
    "  float r = aV.x * open * (1.0 - 0.05 * t);",
    "  float w = aV.w * 2.5 / (0.5 + 0.30 * r);",                   // faster near the eye
    "  float th = aV.y + w * t + (open - 1.0) * 1.9;",
    "  float y = aV.z * (0.55 + 0.45 * open) + sin(th * 3.0 + aS.x * 6.2831) * 0.06 * r;",
    "  vec3 q = vec3(cos(th) * r, y, sin(th) * r);",
    "  q += vec3(sin(t * 1.7 + aS.y * 40.0), sin(t * 1.3 + aS.z * 33.0), cos(t * 1.5 + aS.w * 29.0)) * (0.10 + 0.02 * r);",
    "  return q;",
    "}",
    "void main(){",
    "  vec3 V = vortex(uTime);",
    "  V.y *= 1.0 - 0.55 * sm(uCol * 1.5);",                         // the whirl flattens as the word forms
    // the word assembles gradually, left to right, each mote on its own beat
    "  float xn = clamp(aT.x / max(uHalfW, 0.1) * 0.5 + 0.5, 0.0, 1.0);",
    "  float e = sm((uCol - (xn * 0.52 + aS.x * 0.22)) / 0.26);",
    "  vec3 d = (V - aT) * (1.0 - e);",
    "  float ang = e * (3.0 + aS.y * 3.0);",
    "  float ca = cos(ang), sa = sin(ang);",
    "  d = vec3(ca * d.x - sa * d.z, d.y, sa * d.x + ca * d.z);",
    "  vec3 p = aT + d;",
    "  p.z += sin(e * 3.14159) * (aS.z - 0.5) * 3.0;",               // swoop in from depth
    "  p += vec3(sin(aS.y * 80.0 + uTime * 3.1), cos(aS.z * 70.0 + uTime * 2.7), sin(aS.w * 60.0 + uTime * 2.3)) * 0.02 * e;",
    // charge: contract and vibrate
    "  p.xy *= 1.0 - 0.20 * uSq * (0.6 + 0.4 * aS.z);",
    "  p += vec3(sin(aS.x * 99.0 + uTime * 47.0), cos(aS.y * 77.0 + uTime * 41.0), 0.0) * 0.035 * uSq;",
    // detonation (unchanged: blast, then coast — no air, no gravity)
    "  float boom = step(0.0, uEx);",
    "  float ex = max(uEx, 0.0);",
    "  float ring = step(aS.w, 0.14) * boom;",
    "  vec3 rn = vec3(aS.y, aS.z, fract(aS.w * 7.31)) * 2.0 - 1.0;",
    "  float ph = aS.y * 6.2831853;",
    "  vec3 rdir = vec3(cos(ph), sin(ph) * 0.40, sin(ph) * 0.92);",
    "  vec3 sdir = normalize(aT * vec3(0.14, 0.22, 1.0) + rn * vec3(1.0, 1.0, 1.3) + vec3(0.0, 0.0, 0.001));",
    "  vec3 dir = mix(sdir, normalize(rdir), ring);",
    "  float sp = mix(1.6 + pow(aS.z, 1.7) * 16.0, 17.0 + aS.z * 1.2, ring);",
    "  float dist = sp * ((1.0 - exp(-ex * 3.2)) / 3.2 * 2.3 + ex * 0.32);",
    "  p = mix(p, vec3(0.0), ring);",
    "  p += dir * dist * boom;",
    "  vec4 mv = uView * vec4(p, 1.0);",
    "  gl_Position = uProj * mv;",
    "  float free = (1.0 - e) * (1.0 - boom);",
    "  float blur = clamp(abs(-mv.z - uFocus) / uFocus * 2.0, 0.0, 2.2) * free;",
    "  float hot = step(0.93, aS.w);",                                // ~7% are bright emitters
    "  float ehot = boom * exp(-ex * 2.4);",
    // psychedelic colour: hue waves running along the spiral arms
    "  float th = atan(V.z, V.x), r = length(V.xz);",
    "  float hue = fract(aS.x * 0.10 + th * 0.159 + r * 0.05 - uTime * 0.23 + V.y * 0.035);",
    "  float tw = 0.62 + 0.38 * sin(uTime * (3.0 + aS.y * 5.0) + aS.z * 40.0);",
    "  vec3 neon = hsv(hue, 0.80 - 0.35 * hot, 1.0) * tw;",
    "  float hueT = fract(aT.x * 0.04 + aT.y * 0.03 - uTime * 0.28);",
    "  vec3 colT = mix(aCT, hsv(hueT, 0.75, 1.0), 0.46);",           // the word keeps a slow rainbow shimmer
    "  vec3 col = mix(neon, colT, e);",
    "  vec3 fire = mix(vec3(1.0, 0.45, 0.32), vec3(0.42, 0.52, 1.0), clamp(ex * 0.9, 0.0, 1.0));",
    "  fire = mix(vec3(1.0, 0.96, 0.9), fire, clamp(ex * 2.6, 0.0, 1.0));",
    "  col = mix(col, mix(fire, vec3(0.62, 0.95, 1.0), ring * 0.75), boom * 0.85);",
    "  col = min(col + uSq * 0.30, vec3(1.0));",
    "  float sz = uSize * (0.5 + aS.x * 0.9) * (1.0 + hot * 1.7 * free) * (1.0 + blur * 1.5) * (1.0 - 0.22 * e * (1.0 - boom)) * (1.0 + 0.6 * sin(e * 3.14159) * (1.0 - boom)) * (1.0 + 0.8 * ehot + ring * 0.4) * (1.0 + uSq * 0.35);",
    "  gl_PointSize = clamp(sz / max(0.35, -mv.z), 0.6, 160.0);",
    "  float a = (0.5 + 0.5 * aS.y) * sm(uTime * 2.4 - aS.x * 0.7);",
    "  a *= mix(1.0, 0.95, e) * (1.0 + 1.3 * sin(e * 3.14159) * (1.0 - boom)) / (1.0 + blur * 1.3);",
    "  a *= mix(1.0, exp(-ex * mix(1.05, 1.5, ring)) * mix(1.0, 0.5, ehot * (1.0 - ring)), boom);",
    "  a *= mix(1.0, smoothstep(0.0, 3.0, dist), boom * step(0.3, ex));",
    "  vCol = col; vA = a; vHot = hot * free;",
    "}"
  ].join("\n");
  var FS_P = HEAD + [
    "varying vec3 vCol; varying float vA; varying float vHot;",
    "void main(){",
    "  float r = length(gl_PointCoord - 0.5);",
    "  if (r > 0.5) discard;",
    "  float glow = pow(smoothstep(0.5, 0.0, r), 1.7);",
    "  float core = smoothstep(0.16, 0.0, r);",
    "  vec3 c = vCol * glow + vec3(1.0) * core * (0.35 + 0.65 * vHot);",   // white-hot centre, coloured glow
    "  float a = vA;",
    "  gl_FragColor = vec4(min(c * a, vec3(1.0)), min(glow * a, 1.0));",
    "}"
  ].join("\n");

  /* ── Post-processing: light trails + bloom ──
     FEED  blends this frame's light over last frame's, slightly rotated,
           zoomed and hue-shifted: swirling neon trails.
     DOWN/BLUR  a quarter-size, twice-blurred copy: the glow that makes
           every mote look like it really emits light.
     COMP  trails + glow, onto the screen. */
  var FS_FEED = HEAD + [
    "varying vec2 vUV;",
    "uniform sampler2D uPrev, uCur; uniform float uDecay, uRot, uZoom, uAsp, uHue, uGain; uniform vec2 uC;",
    "vec3 hueRot(vec3 c, float a){",
    "  const vec3 k = vec3(0.57735);",
    "  float cs = cos(a);",
    "  return c * cs + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - cs);",
    "}",
    "void main(){",
    "  vec2 uv = vUV * 0.5 + 0.5, c = uC * 0.5 + 0.5;",
    "  vec2 d = uv - c; d.x *= uAsp;",
    "  float cs = cos(uRot), sn = sin(uRot);",
    "  d = vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y) * uZoom; d.x /= uAsp;",
    "  vec4 prev = texture2D(uPrev, c + d);",
    "  prev.rgb = hueRot(prev.rgb, uHue);",
    "  prev = max(prev * uDecay - 1.5 / 255.0, 0.0);",
    "  gl_FragColor = min(prev + texture2D(uCur, uv) * uGain, vec4(1.0));",
    "}"
  ].join("\n");
  var FS_DOWN = HEAD + [
    "varying vec2 vUV; uniform sampler2D uSrc; uniform vec2 uTexel;",
    "void main(){",
    "  vec2 uv = vUV * 0.5 + 0.5;",
    "  vec4 s = texture2D(uSrc, uv + uTexel * vec2(-1.0, -1.0)) + texture2D(uSrc, uv + uTexel * vec2(1.0, -1.0))",
    "         + texture2D(uSrc, uv + uTexel * vec2(-1.0, 1.0)) + texture2D(uSrc, uv + uTexel * vec2(1.0, 1.0));",
    "  gl_FragColor = s * 0.25;",
    "}"
  ].join("\n");
  var FS_BLUR = HEAD + [
    "varying vec2 vUV; uniform sampler2D uSrc; uniform vec2 uStep;",
    "void main(){",
    "  vec2 uv = vUV * 0.5 + 0.5;",
    "  vec4 s = texture2D(uSrc, uv) * 0.227027;",
    "  s += (texture2D(uSrc, uv + uStep) + texture2D(uSrc, uv - uStep)) * 0.1945946;",
    "  s += (texture2D(uSrc, uv + uStep * 2.0) + texture2D(uSrc, uv - uStep * 2.0)) * 0.1216216;",
    "  s += (texture2D(uSrc, uv + uStep * 3.0) + texture2D(uSrc, uv - uStep * 3.0)) * 0.054054;",
    "  s += (texture2D(uSrc, uv + uStep * 4.0) + texture2D(uSrc, uv - uStep * 4.0)) * 0.016216;",
    "  gl_FragColor = s;",
    "}"
  ].join("\n");
  var FS_COMP = HEAD + [
    "varying vec2 vUV; uniform sampler2D uA, uB; uniform float uBloom, uFade;",
    "void main(){",
    "  vec2 uv = vUV * 0.5 + 0.5;",
    "  vec4 a = texture2D(uA, uv), b = texture2D(uB, uv);",
    "  vec3 c = (a.rgb + b.rgb * uBloom) * uFade;",
    "  float al = max(a.a * uFade, max(c.r, max(c.g, c.b)));",
    "  gl_FragColor = vec4(min(c, vec3(1.0)), min(al, 1.0));",
    "}"
  ].join("\n");

  /* Stars: a far shell of points that twinkle. */
  var VS_S = [
    "attribute vec3 aPos; attribute float aSeed;",
    "uniform mat4 uProj, uView; uniform float uTime, uFade, uDpr;",
    "varying float vA; varying float vT;",
    "void main(){",
    "  vec4 mv = uView * vec4(aPos, 1.0);",
    "  gl_Position = uProj * mv;",
    "  gl_PointSize = (1.0 + aSeed * 2.2) * uDpr;",
    "  vA = uFade * (0.25 + 0.75 * aSeed) * (0.55 + 0.45 * sin(uTime * (2.0 + aSeed * 4.0) + aSeed * 60.0));",
    "  vT = fract(aSeed * 13.7);",
    "}"
  ].join("\n");
  var FS_S = HEAD + [
    "varying float vA; varying float vT;",
    "void main(){",
    "  float r = length(gl_PointCoord - 0.5);",
    "  if (r > 0.5) discard;",
    "  float a = smoothstep(0.5, 0.0, r) * vA;",
    "  vec3 c = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.8, 0.9), vT);",
    "  gl_FragColor = vec4(c * a, a);",
    "}"
  ].join("\n");

  /* Full-screen effects: the vortex eye, the implosion ring, and the
     explosion itself (core flash, chromatic shockwave, nebula). */
  var VS_Q = "attribute vec2 aXY; varying vec2 vUV; void main(){ vUV = aXY; gl_Position = vec4(aXY, 0.0, 1.0); }";
  var FS_Q = HEAD + [
    "varying vec2 vUV;",
    "uniform vec2 uC; uniform float uAsp, uEye, uIn, uEx, uSeed;",
    "float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }",
    "float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }",
    "void main(){",
    "  vec2 p = vec2((vUV.x - uC.x) * uAsp, vUV.y - uC.y);",
    "  float d = length(p);",
    "  vec3 col = vec3(0.0);",
    // the eye of the vortex
    "  col += vec3(0.50, 0.62, 1.0) * exp(-d * d / 0.010) * uEye * 0.55;",
    "  col += vec3(0.55, 0.28, 1.0) * exp(-d * d / 0.110) * uEye * 0.20;",
    // implosion: a ring falling inward and a core charging up
    "  if (uIn > 0.0) {",
    "    float R = (1.0 - uIn) * 1.4;",
    "    col += vec3(0.65, 0.9, 1.0) * exp(-pow((d - R) / 0.022, 2.0)) * uIn * 0.85;",
    "    col += vec3(1.0, 0.85, 1.0) * exp(-d * d / (0.0015 + 0.02 * uIn)) * uIn * 1.2;",
    "  }",
    "  if (uEx > 0.0) {",
    "    float t = uEx;",
    "    float R = 0.04 + 2.3 * (1.0 - exp(-t * 2.3));",
    "    float W = 0.008 + t * 0.036;",
    "    float I = exp(-t * 1.45);",
    "    float rr = exp(-pow((d - R * 0.972) / W, 2.0));",
    "    float gg = exp(-pow((d - R) / W, 2.0));",
    "    float bb = exp(-pow((d - R * 1.03) / W, 2.0));",
    "    col += (vec3(1.0, 0.30, 0.55) * rr + vec3(1.0) * gg * 0.9 + vec3(0.2, 0.8, 1.0) * bb) * I * 0.75;",
    "    float R2 = 1.15 * (1.0 - exp(-t * 1.5));",
    "    col += vec3(0.62, 0.34, 1.0) * exp(-pow((d - R2) / (0.03 + t * 0.09), 2.0)) * exp(-t * 1.7) * 0.55;",
    "    col += vec3(1.0, 0.95, 0.9) * exp(-d * d / (0.004 + t * 0.28)) * exp(-t * 5.5) * 1.8;",
    "    float an = atan(p.y, p.x);",
    "    float ry = pow(abs(sin(an * 11.0 + uSeed)), 46.0) + 0.8 * pow(abs(sin(an * 7.0 - uSeed * 1.3)), 70.0);",
    "    vec3 rc = mix(vec3(0.3, 0.9, 1.0), vec3(1.0, 0.35, 0.6), 0.5 + 0.5 * sin(an * 3.0 + uSeed));",
    "    col += rc * ry * exp(-d / (0.15 + t * 1.6)) * exp(-t * 2.6) * smoothstep(0.0, 0.04, t) * 1.3;",
    "    vec2 q = p / (0.22 + t * 0.95) * 2.6 + vec2(uSeed, uSeed * 1.7);",
    "    float n = fbm(q + vec2(t * 0.25, -t * 0.18));",
    "    float n2 = fbm(q * 1.9 - vec2(t * 0.4, 0.0) + 7.3);",
    "    float mask = smoothstep(1.0, 0.0, d / (0.25 + t * 1.15));",
    "    vec3 neb = mix(vec3(1.0, 0.18, 0.42), vec3(0.38, 0.28, 1.0), smoothstep(0.3, 0.7, n2));",
    "    neb = mix(neb, vec3(0.0, 0.8, 1.0), smoothstep(0.62, 0.9, n));",
    "    col += neb * mask * pow(n, 2.2) * 2.0 * smoothstep(0.0, 0.12, t) * exp(-t * 1.25);",
    "  }",
    "  col = min(col, vec3(1.0));",
    "  float a = max(col.r, max(col.g, col.b));",
    "  gl_FragColor = vec4(col, a);",
    "}"
  ].join("\n");

  // ───────────────────────── GL plumbing ─────────────────────────
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  }
  function program(gl, vs, fs) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, (fs.indexOf("precision") < 0 ? HEAD : "") + fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
    var o = { p: p, a: {}, u: {} }, i, n;
    n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
    for (i = 0; i < n; i++) { var an = gl.getActiveAttrib(p, i).name; o.a[an] = gl.getAttribLocation(p, an); }
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (i = 0; i < n; i++) { var un = gl.getActiveUniform(p, i).name; o.u[un] = gl.getUniformLocation(p, un); }
    return o;
  }
  function buffer(gl, data, usage) {
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
    return b;
  }
  function attr(gl, prog, name, buf, size, stride, offset) {
    var loc = prog.a[name];
    if (loc === undefined || loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, (stride || 0) * 4, (offset || 0) * 4);
  }
  function off(gl, prog) { for (var k in prog.a) if (prog.a[k] >= 0) gl.disableVertexAttribArray(prog.a[k]); }

  // ───────────────────────── the title ─────────────────────────
  /* The words are rasterised offscreen and their lit pixels become the
     particles' targets, in the app's own display face (Bebas Neue). */
  function titlePoints(worldW) {
    var W = 1400, H = 520, c = document.createElement("canvas");
    c.width = W; c.height = H;
    var g = c.getContext("2d");
    g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle";
    var size = 230, face = function (px) { return "400 " + px + "px 'Bebas Neue','Oswald','Arial Narrow',sans-serif"; };
    g.font = face(size);
    var wAll = g.measureText("TOKYO PULSE").width;
    if (wAll > W * 0.94) { size = Math.floor(size * (W * 0.94) / wAll); g.font = face(size); wAll = g.measureText("TOKYO PULSE").width; }
    var x0 = (W - wAll) / 2, wTok = g.measureText("TOKYO ").width;
    g.fillText("TOKYO PULSE", x0, H * 0.37);
    var splitPx = x0 + wTok - g.measureText(" ").width * 0.5;
    g.font = "700 " + Math.round(size * 0.30) + "px 'Hiragino Sans','Yu Gothic','Noto Sans JP','Meiryo',sans-serif";
    g.textAlign = "center";
    g.fillText("東 京 パ ル ス", W / 2, H * 0.74);
    var d = g.getImageData(0, 0, W, H).data, pts = [], k = worldW / W, step = 3;
    for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) {
      if (d[(y * W + x) * 4 + 3] < 140) continue;
      pts.push([(x - W / 2) * k, (H * 0.5 - y) * k, y > H * 0.55 ? 2 : (x < splitPx ? 0 : 1)]);
    }
    return pts.length ? pts : [[0, 0, 0]];
  }

  // ───────────────────────── the intro ─────────────────────────
  function Intro(host, mode, done) {
    this.host = host; this.mode = mode; this.done = done; this.finished = false;
    var T = this.T = mode === "short" ? SHORT : LONG;
    var K = this.K = {};
    K.vortex = T.vortex;
    K.collapse = K.vortex + T.collapse;
    K.det = K.collapse + T.hold;
    K.end = K.det + T.boom;
    this.total = K.end;
  }

  Intro.prototype.build = function () {
    var self = this;
    var wrap = document.createElement("div");
    wrap.className = "tpi";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML =
      '<div class="tpi-bg"></div>' +
      '<canvas class="tpi-c"></canvas>' +
      '<div class="tpi-flash"></div>' +
      '<div class="tpi-tag"></div>' +
      '<button class="tpi-skip" type="button"></button>';
    this.wrap = wrap;
    this.host.appendChild(wrap);
    this.canvas = wrap.querySelector(".tpi-c");
    this.flashEl = wrap.querySelector(".tpi-flash");
    this.tagEl = wrap.querySelector(".tpi-tag");
    this.skipEl = wrap.querySelector(".tpi-skip");

    var Lg = (window.I18N_INTRO && window.I18N_INTRO[Intro.lang]) || null;
    this.tagEl.textContent = (Lg && Lg.tag) || "Tokyo, up close";
    this.skipEl.textContent = (Lg && Lg.skip) || "Skip";
    this.skipEl.addEventListener("click", function () { self.finish(); });

    var gl = null;
    try {
      var o = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false };
      gl = this.canvas.getContext("webgl", o) || this.canvas.getContext("experimental-webgl", o);
    } catch (e) { gl = null; }
    if (!gl) return false;
    this.gl = gl;

    this.progP = program(gl, VS_P, FS_P);
    this.progS = program(gl, VS_S, FS_S);
    this.progQ = program(gl, VS_Q, FS_Q);
    this.progFeed = program(gl, VS_Q, FS_FEED);
    this.progDown = program(gl, VS_Q, FS_DOWN);
    this.progBlur = program(gl, VS_Q, FS_BLUR);
    this.progComp = program(gl, VS_Q, FS_COMP);

    this.quad = buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
    this.resize();
    this.makeParticles();
    this.makeStars();
    this.seed = rnd() * 50;

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);

    this.onResize = function () { self.resize(); };
    window.addEventListener("resize", this.onResize);

    this.t0 = performance.now();
    this.last = this.t0;
    this.slow = 0; this.frames = 0; this.lite = false;

    // A hidden tab gets no frames: hold the clock while away, resume on return.
    this.hiddenAt = 0;
    this.onVis = function () {
      if (document.hidden) self.hiddenAt = performance.now();
      else if (self.hiddenAt) { self.t0 += performance.now() - self.hiddenAt; self.hiddenAt = 0; }
    };
    document.addEventListener("visibilitychange", this.onVis);

    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
    return true;
  };

  /* An offscreen colour buffer we can draw into and read back as a texture. */
  function target(gl, w, h) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: tex, fb: fb, w: w, h: h };
  }
  function freeTarget(gl, t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); } }

  Intro.prototype.makeTargets = function () {
    var gl = this.gl, W = this.canvas.width, H = this.canvas.height;
    // Trails at up to ~1.4 MP, glow at a quarter of that per side.
    var k = Math.min(1, Math.sqrt(1400000 / (W * H)));
    var tw = Math.max(2, Math.round(W * k)), th = Math.max(2, Math.round(H * k));
    var bw = Math.max(2, Math.round(tw / 4)), bh = Math.max(2, Math.round(th / 4));
    ["scene", "trailA", "trailB", "blurA", "blurB"].forEach(function (n) { freeTarget(gl, this[n]); }, this);
    this.scene = target(gl, tw, th);
    this.trailA = target(gl, tw, th);
    this.trailB = target(gl, tw, th);
    this.blurA = target(gl, bw, bh);
    this.blurB = target(gl, bw, bh);
  };

  Intro.prototype.resize = function () {
    var gl = this.gl, w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    var dpr = this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.aspect = w / h;
    this.fov = this.aspect < 0.9 ? 1.0 : 0.78;
    this.pix = this.canvas.height / (2 * Math.tan(this.fov / 2));
    this.makeTargets();
  };

  Intro.prototype.makeParticles = function () {
    var gl = this.gl;
    var small = Math.min(window.innerWidth, window.innerHeight) < 700;
    var N = this.N = small ? 18000 : 34000;
    var V = new Float32Array(N * 4), Tt = new Float32Array(N * 3), S = new Float32Array(N * 4), CT = new Float32Array(N * 3);

    // title sized so it always fits the viewport at the final camera distance
    this.zFinal = 13;
    var visW = 2 * this.zFinal * Math.tan(this.fov / 2) * this.aspect;
    var tw = Math.min(15, visW * 0.86);
    this.titleHalfW = tw / 2;
    var tp = titlePoints(tw);

    for (var i = 0; i < N; i++) {
      var o4 = i * 4, o3 = i * 3, r, th, y, spin;
      if (i % 20 < 12) {
        // spiral whirl: four arms winding into the eye
        r = 0.3 + Math.pow(rnd(), 0.8) * 11;
        th = ((i % 4) * Math.PI / 2) + r * 0.55 + gauss() * (0.22 + r * 0.02);
        y = gauss() * 0.6 * Math.exp(-r / 5.5);
        spin = 0.92 + rnd() * 0.16;
      } else {
        // the funnel rising out of the eye, flaring as it climbs
        var h = Math.pow(rnd(), 0.8), up = rnd() < 0.8;
        y = up ? h * 7.0 : -h * 2.6;
        var fr = 0.3 + Math.pow(Math.abs(y) / 7.0, 1.6) * (up ? 4.8 : 2.2);
        r = fr * (0.82 + rnd() * 0.36);
        th = rnd() * Math.PI * 2;
        spin = 1.15 + rnd() * 0.2;
      }
      V[o4] = r; V[o4 + 1] = th; V[o4 + 2] = y; V[o4 + 3] = spin;

      var t = tp[(rnd() * tp.length) | 0];
      Tt[o3] = t[0] + (rnd() - 0.5) * 0.04;
      Tt[o3 + 1] = t[1] + (rnd() - 0.5) * 0.04;
      Tt[o3 + 2] = (rnd() - 0.5) * 0.25;
      // TOKYO white, PULSE pink, 東京パルス violet: the home screen's colours
      var tc = t[2] === 1 ? [1.0, 0.22, 0.42] : t[2] === 2 ? [0.70, 0.60, 1.0] : [0.92, 0.97, 1.0];
      CT[o3] = tc[0]; CT[o3 + 1] = tc[1]; CT[o3 + 2] = tc[2];

      S[o4] = rnd(); S[o4 + 1] = rnd(); S[o4 + 2] = rnd(); S[o4 + 3] = rnd();
    }
    this.pbuf = { aV: [buffer(gl, V), 4], aT: [buffer(gl, Tt), 3], aS: [buffer(gl, S), 4], aCT: [buffer(gl, CT), 3] };
  };

  Intro.prototype.makeStars = function () {
    var n = this.nStars = 1600, pos = new Float32Array(n * 3), sd = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), R = 70 + rnd() * 40;
      pos[i * 3] = s * Math.cos(a) * R; pos[i * 3 + 1] = u * R; pos[i * 3 + 2] = s * Math.sin(a) * R;
      sd[i] = Math.pow(rnd(), 2.2);
    }
    this.starPos = buffer(this.gl, pos);
    this.starSeed = buffer(this.gl, sd);
  };

  /* Where the camera is: high over the whirlpool, orbiting, then swinging
     round to face the word as it assembles, then pushed back by the blast. */
  Intro.prototype.camera = function (T) {
    var K = this.K, Tm = this.T, az, el, R, ty;
    var azV = function (u) { return -0.9 + 1.2 * u; }, elV = function (u) { return lerp(0.88, 0.58, u); };
    var Rv = function (u) { return lerp(23, 18, easeOut(u)); };
    if (T < K.vortex) {
      var u = T / Tm.vortex;
      az = azV(u); el = elV(u); R = Rv(u); ty = 0.8;
    } else if (T < K.collapse) {
      var u2 = easeIO((T - K.vortex) / (Tm.collapse * 0.8));
      az = lerp(azV(1), 0, u2); el = lerp(elV(1), 0, u2); R = lerp(Rv(1), this.zFinal, u2); ty = lerp(0.8, 0, u2);
    } else if (T < K.det) {
      az = 0; el = 0; ty = 0; R = this.zFinal - 0.6 * easeOut((T - K.collapse) / Tm.hold);
    } else {
      az = 0; el = 0; ty = 0; R = this.zFinal - 0.6 + 2.6 * easeOut((T - K.det) / Tm.boom);
    }
    var eye = [R * Math.cos(el) * Math.sin(az), ty + R * Math.sin(el), R * Math.cos(el) * Math.cos(az)];
    if (T > K.det) {                         // the blast shakes the camera
      var k = 0.22 * Math.exp(-(T - K.det) * 5);
      eye[0] += Math.sin(T * 93) * k; eye[1] += Math.cos(T * 71) * k;
    }
    return { eye: eye, tgt: [0, ty, 0] };
  };

  Intro.prototype.quadPass = function (prog, dst) {
    var gl = this.gl;
    if (dst) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); }
    attr(gl, prog, "aXY", this.quad, 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    off(gl, prog);
  };
  function bindTex(gl, prog, name, unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(prog.u[name], unit);
  }

  Intro.prototype.frame = function () {
    if (this.finished) return;
    var gl = this.gl, K = this.K, Tm = this.T;
    var now = performance.now(), gap = now - this.last;
    if (gap <= 0 && this.frames > 0) { this.raf = requestAnimationFrame(this.frame); return; }   // same instant: nothing new to draw
    this.last = now;
    var f60 = Math.min(3, Math.max(0.25, gap / 16.67));      // frame length in 60 fps frames

    // Can't keep up? Halve the swarm and the glow work, once, early.
    if (!this.lite && this.frames < 70) {
      this.frames++;
      if (this.frames > 8 && gap > 34) this.slow++;
      if (this.slow > 14) { this.lite = true; this.N = Math.round(this.N * 0.5); }
    }

    var T = (now - this.t0) / 1000;
    if (!this.rendered) { this.rendered = true; mark(); }
    if (T >= this.total) { this.finish(); return; }

    var cam = this.camera(T);
    var proj = perspective(this.fov, this.aspect, 0.1, 300);
    var view = lookAt(cam.eye, cam.tgt, [0, 1, 0]);
    var P32 = new Float32Array(proj), V32 = new Float32Array(view), PV = mul(proj, view);

    var COL = clamp01((T - K.vortex) / Tm.collapse);
    var SQ = clamp01((T - (K.det - SQUEEZE)) / SQUEEZE); SQ = SQ * SQ;
    var EX = T - K.det;
    var clearing = clamp01((T - K.det - 0.3) / 0.9);
    var c0 = xform(PV, 0, 0, 0, [0, 0, 0, 0]);
    var cx = c0[3] > 0 ? c0[0] / c0[3] : 0, cy = c0[3] > 0 ? c0[1] / c0[3] : 0;

    // ── 1. this frame's light, offscreen ──
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb);
    gl.viewport(0, 0, this.scene.w, this.scene.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);           // light adds up, like neon
    var p = this.progP;
    gl.useProgram(p.p);
    gl.uniformMatrix4fv(p.u.uProj, false, P32);
    gl.uniformMatrix4fv(p.u.uView, false, V32);
    gl.uniform1f(p.u.uTime, T);
    gl.uniform1f(p.u.uCol, COL);
    gl.uniform1f(p.u.uSq, SQ);
    gl.uniform1f(p.u.uEx, EX);
    gl.uniform1f(p.u.uHalfW, this.titleHalfW);
    gl.uniform1f(p.u.uFocus, Math.hypot(cam.eye[0], cam.eye[1] - cam.tgt[1], cam.eye[2]));
    gl.uniform1f(p.u.uSize, 21 * this.scene.h / 800);
    for (var name in this.pbuf) attr(gl, p, name, this.pbuf[name][0], this.pbuf[name][1]);
    gl.drawArrays(gl.POINTS, 0, this.N);
    off(gl, p);

    // ── 2. trails: last frame, swirled, faded and hue-shifted, plus this one ──
    var swirl = (1 - smooth(COL * 1.3)) * (EX < 0 ? 1 : 0);
    var decay, rot, zoom, hue, bloom;
    if (EX < 0) {
      decay = lerp(0.9, 0.74, smooth(COL / 0.6));
      if (T > K.collapse) decay = 0.5;
      rot = 0.016 * swirl; zoom = 1 - 0.006 * swirl; hue = 0.05 * swirl;
      bloom = lerp(1.55, 1.3, smooth(COL)) + SQ * 0.6;
    } else {
      decay = 0.86; rot = 0; zoom = 1 + 0.012 * Math.exp(-EX * 1.5); hue = 0.02; bloom = 1.25;
    }
    gl.disable(gl.BLEND);
    var fd = this.progFeed, src = this.trailA, dst = this.trailB;
    gl.useProgram(fd.p);
    bindTex(gl, fd, "uPrev", 0, src.tex);
    bindTex(gl, fd, "uCur", 1, this.scene.tex);
    // Same trail brightness at any frame rate: a 30 fps phone sums fewer
    // frames into its trails than a 120 Hz screen, so scale this frame's light.
    var dF = Math.pow(decay, f60);
    gl.uniform1f(fd.u.uDecay, dF);
    gl.uniform1f(fd.u.uGain, Math.min(3, (1 - dF) / (1 - decay)));
    gl.uniform1f(fd.u.uRot, rot * f60);
    gl.uniform1f(fd.u.uZoom, Math.pow(zoom, f60));
    gl.uniform1f(fd.u.uHue, hue * f60);
    gl.uniform1f(fd.u.uAsp, this.aspect);
    gl.uniform2f(fd.u.uC, cx, cy);
    this.quadPass(fd, dst);
    this.trailA = dst; this.trailB = src;

    // ── 3. glow: shrink, then blur wide (twice unless the device is struggling) ──
    var dn = this.progDown;
    gl.useProgram(dn.p);
    bindTex(gl, dn, "uSrc", 0, this.trailA.tex);
    gl.uniform2f(dn.u.uTexel, 1 / this.trailA.w, 1 / this.trailA.h);
    this.quadPass(dn, this.blurA);
    var bl = this.progBlur, passes = this.lite ? 1 : 2;
    gl.useProgram(bl.p);
    for (var i = 0; i < passes; i++) {
      var spread = 1 + i * 1.5;
      bindTex(gl, bl, "uSrc", 0, this.blurA.tex);
      gl.uniform2f(bl.u.uStep, spread / this.blurA.w, 0);
      this.quadPass(bl, this.blurB);
      bindTex(gl, bl, "uSrc", 0, this.blurB.tex);
      gl.uniform2f(bl.u.uStep, 0, spread / this.blurA.h);
      this.quadPass(bl, this.blurA);
    }

    // ── 4. onto the screen: stars, eye glow, trails + glow, explosion ──
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    var s = this.progS;
    gl.useProgram(s.p);
    gl.uniformMatrix4fv(s.u.uProj, false, P32);
    gl.uniformMatrix4fv(s.u.uView, false, V32);
    gl.uniform1f(s.u.uTime, T);
    gl.uniform1f(s.u.uFade, clamp01(T * 1.5) * (1 - clearing));
    gl.uniform1f(s.u.uDpr, this.dpr);
    attr(gl, s, "aPos", this.starPos, 3);
    attr(gl, s, "aSeed", this.starSeed, 1);
    gl.drawArrays(gl.POINTS, 0, this.nStars);
    off(gl, s);

    var cEye = xform(PV, 0, 0.2, 0, [0, 0, 0, 0]);
    var eyeVis = clamp01(T * 2) * (1 - smooth(COL * 1.4)) * 0.7;
    var charge = EX < 0 ? SQ : 0;               // the charge glow ends at detonation
    if (eyeVis > 0.01 || charge > 0) this.drawFx(cEye[3] > 0 ? cEye[0] / cEye[3] : 0, cEye[3] > 0 ? cEye[1] / cEye[3] : 0, eyeVis, charge, -1);

    var cp = this.progComp;
    gl.useProgram(cp.p);
    bindTex(gl, cp, "uA", 0, this.trailA.tex);
    bindTex(gl, cp, "uB", 1, this.blurA.tex);
    gl.uniform1f(cp.u.uBloom, bloom);
    gl.uniform1f(cp.u.uFade, 1);
    this.quadPass(cp, null);

    if (EX > 0) this.drawFx(cx, cy, 0, 0, EX);

    // ── DOM choreography ──
    if (!this.tagShown && T > K.collapse + 0.1) { this.tagShown = true; this.tagEl.classList.add("on"); }
    if (!this.boomed && EX >= 0) {
      this.boomed = true;
      this.tagEl.classList.remove("on");
      this.flashEl.classList.add("on");
      this.wrap.classList.add("tpi-boom");
    }
    if (!this.cleared && EX > 0.3) {
      this.cleared = true;
      this.wrap.classList.add("tpi-clear");                  // the dark falls away
      if (this.done) { this.done(); this.done = null; }      // app fades up under the debris
    }
    if (!this.fading && T > this.total - 0.55) { this.fading = true; this.wrap.classList.add("tpi-out"); }

    this.raf = requestAnimationFrame(this.frame);
  };

  Intro.prototype.drawFx = function (cx, cy, eye, inward, ex) {
    var gl = this.gl, q = this.progQ;
    gl.useProgram(q.p);
    attr(gl, q, "aXY", this.quad, 2);
    gl.uniform2f(q.u.uC, cx, cy);
    gl.uniform1f(q.u.uAsp, this.aspect);
    gl.uniform1f(q.u.uEye, eye);
    gl.uniform1f(q.u.uIn, inward);
    gl.uniform1f(q.u.uEx, ex);
    gl.uniform1f(q.u.uSeed, this.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    off(gl, q);
  };

  Intro.prototype.finish = function () {
    if (this.finished) return;
    this.finished = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    if (this.onVis) document.removeEventListener("visibilitychange", this.onVis);
    if (this.done) { this.done(); this.done = null; }
    var w = this.wrap, gl = this.gl;
    w.classList.add("tpi-clear", "tpi-out");
    setTimeout(function () {
      w.remove();
      try { var e = gl && gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); } catch (err) {}
    }, 650);
  };

  // ───────────────────────── styles ─────────────────────────
  var CSS = [
    ".tpi{position:absolute;inset:0;z-index:9000;overflow:hidden;transition:opacity .55s ease}",
    ".tpi-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#0b0820 0%,#04040b 55%,#010104 100%);transition:opacity .9s ease}",
    ".tpi-c{position:absolute;inset:0;display:block;pointer-events:none}",
    ".tpi-clear{pointer-events:none}",
    ".tpi-clear .tpi-bg{opacity:0}",
    ".tpi-out{opacity:0}",
    ".tpi-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,1),rgba(255,190,220,.55) 22%,rgba(150,80,255,.18) 48%,transparent 72%);opacity:0;pointer-events:none;mix-blend-mode:screen}",
    ".tpi-flash.on{animation:tpiFlash .7s cubic-bezier(.1,.7,.3,1) forwards}",
    "@keyframes tpiFlash{0%{opacity:0;transform:scale(.4)}10%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.6)}}",
    ".tpi-boom .tpi-c{animation:tpiShake .45s linear}",
    "@keyframes tpiShake{0%,100%{transform:none}20%{transform:translate(3px,-2px)}40%{transform:translate(-3px,2px)}60%{transform:translate(2px,1px)}80%{transform:translate(-1px,-1px)}}",
    ".tpi-tag{position:absolute;left:0;right:0;bottom:22%;text-align:center;font-family:'DM Sans',system-ui,sans-serif;",
    "  font-size:12px;letter-spacing:.42em;text-transform:uppercase;color:rgba(190,235,255,.9);",
    "  text-shadow:0 0 14px rgba(0,210,255,.55);opacity:0;transform:translateY(6px);",
    "  transition:opacity .5s ease,transform .5s ease;padding:0 24px;pointer-events:none}",
    ".tpi-tag.on{opacity:1;transform:translateY(0)}",
    ".tpi-skip{position:absolute;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2;",
    "  font:600 11px/1 'DM Sans',system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;",
    "  color:rgba(255,255,255,.72);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);",
    "  border-radius:999px;padding:9px 16px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);",
    "  opacity:0;animation:tpiFade .6s .8s forwards}",
    ".tpi-skip:active{transform:scale(.95)}",
    ".tpi-boom .tpi-skip{visibility:hidden}",
    "@keyframes tpiFade{to{opacity:1}}",
    "@media (prefers-reduced-motion:reduce){.tpi-boom .tpi-c{animation:none}}"
  ].join("");

  // ───────────────────────── boot ─────────────────────────
  function shouldPlay() {
    try {
      if (location.search.indexOf("intro=1") >= 0) return "long";
      if (location.search.indexOf("intro=0") >= 0) return null;
      // Every time the app opens: the full cut the first time each day, the
      // short cut after that (reloads included). It used to stay silent on a
      // reload or within 20 minutes, which read as "the intro is broken".
      // Devices asking for reduced motion get the short cut, never nothing:
      // Windows "animation effects off" and Android "remove animations" are
      // common defaults, and they made the intro vanish entirely.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "short";
      if (store(KEY) !== localDay()) return "long";               // first open today
      return "short";
    } catch (e) { return "long"; }
  }
  function mark() {
    store(KEY, localDay());
    store(KEY_SEEN, "1");
    store(KEY_AT, String(Date.now()));
  }

  /* Replay on demand: anything with [data-tp-intro] (the home title). */
  function replay() {
    if (document.querySelector(".tpi")) return;
    var host = document.getElementById("app");
    if (host) launch(host, "long");
  }
  window.TokyoPulseIntro = { play: replay };
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-tp-intro]");
    if (t) { e.preventDefault(); replay(); }
  });

  function ensureStyle() {
    if (document.getElementById("tpi-style")) return;
    var style = document.createElement("style");
    style.id = "tpi-style";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function launch(host, mode) {
    var root = document.documentElement;
    ensureStyle();
    var kids = [], i;
    for (i = 0; i < host.children.length; i++) kids.push(host.children[i]);
    kids.forEach(function (k) { k.style.transition = "opacity .9s ease"; k.style.opacity = "0"; });
    root.classList.remove("tp-intro");
    var reveal = function () { kids.forEach(function (k) { k.style.opacity = ""; }); };

    Intro.lang = (window.TP_LANG || document.documentElement.lang || "en").slice(0, 2);

    var live = null;
    var run = function () {
      var it = new Intro(host, mode, reveal);
      var ok = false;
      try { ok = it.build(); } catch (e) { ok = false; try { console.warn("[Tokyo Pulse intro] WebGL setup failed:", e && e.message); } catch (e2) {} }
      if (ok) live = it;
      else { if (it.wrap) it.wrap.remove(); reveal(); }            // no WebGL: straight in
    };

    var go = function () { requestAnimationFrame(run); };
    if (document.fonts && document.fonts.load) {
      Promise.race([
        Promise.all([document.fonts.load("400 230px 'Bebas Neue'"), document.fonts.ready]),
        new Promise(function (r) { setTimeout(r, 900); })
      ]).then(go, go);
    } else setTimeout(go, 60);

    // Safety net if the sequence never gets going at all.
    setTimeout(function () {
      if (live && live.rendered && !live.finished) return;
      var w = document.querySelector(".tpi");
      if (w) w.remove();
      root.classList.remove("tp-intro");
      reveal();
    }, 12000);
  }

  function start() {
    var host = document.getElementById("app");
    if (!host) return;
    var mode = shouldPlay();
    if (!mode) { document.documentElement.classList.remove("tp-intro"); return; }
    launch(host, mode);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
