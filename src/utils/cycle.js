/**
 * Day/night cycle math.
 *
 * A single normalised time value `t` (0 → 1) describes one full
 * Sunrise → Morning → Day → Afternoon → Sunset → Evening → Night → Pre-dawn loop.
 *
 * Linear light color mixing (sRGB decoding) + smootherstep keyframe interpolation.
 */

const lerp = (a, b, p) => a + (b - a) * p;
const ease = (p) => p * p * p * (p * (p * 6 - 15) + 10);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v) {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(clamp01(c) * 255);
}

const rgbCache = new Map();

function toLinear(hex) {
  const cached = rgbCache.get(hex);
  if (cached) return cached;
  const h = hex.replace('#', '');
  const value = [
    SRGB_TO_LINEAR[parseInt(h.slice(0, 2), 16)],
    SRGB_TO_LINEAR[parseInt(h.slice(2, 4), 16)],
    SRGB_TO_LINEAR[parseInt(h.slice(4, 6), 16)]
  ];
  rgbCache.set(hex, value);
  return value;
}

function segment(frames, t) {
  for (let i = 0; i < frames.length - 1; i += 1) {
    if (t >= frames[i][0] && t <= frames[i + 1][0]) return i;
  }
  return frames.length - 2;
}

function sampleNumber(frames, t) {
  const i = segment(frames, t);
  const [t0, v0] = frames[i];
  const [t1, v1] = frames[i + 1];
  return lerp(v0, v1, t1 === t0 ? 0 : ease(clamp01((t - t0) / (t1 - t0))));
}

function sampleColor(frames, t) {
  const i = segment(frames, t);
  const [t0, c0] = frames[i];
  const [t1, c1] = frames[i + 1];
  const p = t1 === t0 ? 0 : ease(clamp01((t - t0) / (t1 - t0)));
  const a = toLinear(c0);
  const b = toLinear(c1);
  return `rgb(${linearToSrgb(lerp(a[0], b[0], p))}, ${linearToSrgb(
    lerp(a[1], b[1], p)
  )}, ${linearToSrgb(lerp(a[2], b[2], p))})`;
}

const ZENITH = [
  [0.0, '#05070f'],
  [0.05, '#0b1531'],
  [0.1, '#1d3f74'],
  [0.18, '#1c5fae'],
  [0.3, '#0f5fc8'],
  [0.42, '#1563c4'],
  [0.52, '#1e69bd'],
  [0.6, '#2a5ea6'],
  [0.67, '#34477f'],
  [0.73, '#1e2a5a'],
  [0.8, '#0d1738'],
  [0.88, '#060b1e'],
  [0.95, '#03050e'],
  [1.0, '#05070f']
];

const SKY_UPPER = [
  [0.0, '#0a0f22'],
  [0.05, '#1b2a52'],
  [0.1, '#3a6497'],
  [0.18, '#3f86c8'],
  [0.3, '#2f80dd'],
  [0.42, '#3684d8'],
  [0.52, '#4a8ccb'],
  [0.6, '#5a7bad'],
  [0.67, '#6a4c74'],
  [0.73, '#3a3363'],
  [0.8, '#182147'],
  [0.88, '#0b1129'],
  [0.95, '#060a1b'],
  [1.0, '#0a0f22']
];

const SKY_MID = [
  [0.0, '#141a36'],
  [0.05, '#4a4a78'],
  [0.1, '#7c8fb5'],
  [0.18, '#79b0dd'],
  [0.3, '#64a8ec'],
  [0.42, '#6da9e6'],
  [0.52, '#8ab3d9'],
  [0.6, '#b58a86'],
  [0.67, '#c05f5f'],
  [0.73, '#6e3f63'],
  [0.8, '#2c2a55'],
  [0.88, '#131a38'],
  [0.95, '#0b1128'],
  [1.0, '#141a36']
];

const SKY_LOWER = [
  [0.0, '#2a2247'],
  [0.05, '#a5627a'],
  [0.1, '#f0a882'],
  [0.18, '#b9d9f2'],
  [0.3, '#a5cef6'],
  [0.42, '#b3d2f0'],
  [0.52, '#d3d9e2'],
  [0.6, '#f0a86e'],
  [0.67, '#f57a4f'],
  [0.73, '#b54f58'],
  [0.8, '#4a3257'],
  [0.88, '#1e2547'],
  [0.95, '#121a35'],
  [1.0, '#2a2247']
];

const SKY_HORIZON = [
  [0.0, '#4a2c41'],
  [0.05, '#ff9b63'],
  [0.1, '#ffc48f'],
  [0.18, '#e6f2fb'],
  [0.3, '#d8ecfd'],
  [0.42, '#e2edf7'],
  [0.52, '#ffe9c4'],
  [0.6, '#ffcf94'],
  [0.67, '#ffb073'],
  [0.73, '#e07a54'],
  [0.8, '#7a4457'],
  [0.88, '#33355a'],
  [0.95, '#1c2442'],
  [1.0, '#4a2c41']
];

const BLOOM_OPACITY = [
  [0.0, 0.1],
  [0.06, 0.85],
  [0.14, 0.55],
  [0.3, 0.3],
  [0.45, 0.32],
  [0.58, 0.6],
  [0.67, 0.92],
  [0.75, 0.45],
  [0.85, 0.1],
  [1.0, 0.1]
];

const BLOOM_COLOR = [
  [0.0, '#8c4f86'],
  [0.06, '#ff7a3c'],
  [0.16, '#ffd9a8'],
  [0.36, '#ffffff'],
  [0.5, '#fff3d6'],
  [0.6, '#ffb15e'],
  [0.67, '#ff5c3d'],
  [0.76, '#8e4a76'],
  [0.9, '#4b6ea8'],
  [1.0, '#8c4f86']
];

const HAZE_OPACITY = [
  [0.0, 0.2],
  [0.08, 0.6],
  [0.2, 0.42],
  [0.45, 0.4],
  [0.62, 0.62],
  [0.7, 0.7],
  [0.82, 0.4],
  [0.95, 0.24],
  [1.0, 0.2]
];

const STAR_OPACITY = [
  [0.0, 0.9],
  [0.04, 0.45],
  [0.09, 0.0],
  [0.71, 0.0],
  [0.78, 0.35],
  [0.86, 0.8],
  [0.94, 1.0],
  [1.0, 0.9]
];

const NIGHT_LEVEL = [
  [0.0, 0.85],
  [0.07, 0.15],
  [0.2, 0.0],
  [0.72, 0.0],
  [0.84, 0.7],
  [0.94, 1.0],
  [1.0, 0.85]
];

const CLOUD_OPACITY = [
  [0.0, 0.16],
  [0.08, 0.45],
  [0.2, 0.8],
  [0.45, 0.88],
  [0.62, 0.9],
  [0.72, 0.62],
  [0.84, 0.3],
  [0.94, 0.18],
  [1.0, 0.16]
];

const CLOUD_LIT = [
  [0.0, '#4a4166'],
  [0.06, '#ffb187'],
  [0.14, '#fff0e0'],
  [0.3, '#ffffff'],
  [0.5, '#fffaf2'],
  [0.6, '#ffdcae'],
  [0.67, '#ff9f7a'],
  [0.75, '#a86a82'],
  [0.88, '#3f4a74'],
  [1.0, '#4a4166']
];

const CLOUD_SHADE = [
  [0.0, '#221d3a'],
  [0.06, '#8a5a72'],
  [0.14, '#b9c6d8'],
  [0.3, '#a8bfd6'],
  [0.5, '#b3bfcf'],
  [0.6, '#b07a6a'],
  [0.67, '#7e4356'],
  [0.75, '#4a2f4f'],
  [0.88, '#1b2140'],
  [1.0, '#221d3a']
];

const BIRD_OPACITY = [
  [0.0, 0.0],
  [0.13, 0.0],
  [0.2, 0.5],
  [0.5, 0.45],
  [0.6, 0.0],
  [1.0, 0.0]
];

const RIDGE_FAR = [
  [0.0, '#171d33'],
  [0.08, '#4a566e'],
  [0.2, '#6d90ac'],
  [0.45, '#7699b2'],
  [0.6, '#a9829a'],
  [0.67, '#8e5b6e'],
  [0.8, '#343a5c'],
  [0.94, '#101627'],
  [1.0, '#171d33']
];

const RIDGE_NEAR = [
  [0.0, '#080b16'],
  [0.08, '#1e2637'],
  [0.2, '#2a3c4e'],
  [0.45, '#2d4356'],
  [0.6, '#33293c'],
  [0.67, '#2a1f2f'],
  [0.8, '#131728'],
  [0.94, '#070a12'],
  [1.0, '#080b16']
];

const WATER = [
  [0.0, '#0a0f20'],
  [0.06, '#4a3350'],
  [0.14, '#6e93b4'],
  [0.35, '#4e8cc4'],
  [0.52, '#7a9fc0'],
  [0.62, '#9a7a80'],
  [0.67, '#8d5560'],
  [0.78, '#2c2c4c'],
  [0.92, '#080c1c'],
  [1.0, '#0a0f20']
];

const SCRIM_OPACITY = [
  [0.0, 0.44],
  [0.2, 0.32],
  [0.45, 0.3],
  [0.67, 0.36],
  [0.9, 0.5],
  [1.0, 0.44]
];

const SUN_CORE = [
  [0.0, '#ff6a2a'],
  [0.06, '#ff9440'],
  [0.14, '#ffd68f'],
  [0.3, '#fff8e2'],
  [0.5, '#fffdf6'],
  [0.6, '#ffdc94'],
  [0.68, '#ff7f43'],
  [0.76, '#f04e2c'],
  [1.0, '#ff6a2a']
];

const SUN_START = 0.0;
const SUN_END = 0.67;
const MOON_START = 0.64;
const MOON_SPAN = 0.38;

function arc(u, size, lift) {
  const x = -0.1 * size.w + 1.2 * size.w * u;
  const y = size.h * 0.96 - size.h * lift * Math.sin(Math.PI * u);
  return { x, y, altitude: Math.sin(Math.PI * u) };
}

const edgeFade = (u, fade) =>
  clamp01(Math.min(u / fade, (1 - u) / fade));

export function computeCycleState(t, size) {
  const time = ((t % 1) + 1) % 1;

  const sunU = (time - SUN_START) / (SUN_END - SUN_START);
  const sunVisible = sunU >= 0 && sunU <= 1;
  const sun = arc(clamp01(sunU), size, 0.88);

  const moonRaw = ((time - MOON_START + 1) % 1);
  const moonU = moonRaw / MOON_SPAN;
  const moonVisible = moonU <= 1;
  const moon = arc(clamp01(moonU), size, 0.74);

  const sunOpacity = sunVisible ? edgeFade(clamp01(sunU), 0.05) : 0;
  const moonOpacity = moonVisible ? edgeFade(clamp01(moonU), 0.1) : 0;

  const lowness = 1 - sun.altitude;
  const lightX = sunOpacity > moonOpacity ? sun.x : moon.x;
  const reflection =
    sunOpacity * (0.35 + 0.65 * lowness) * 0.9 + moonOpacity * (0.3 + 0.4 * (1 - moon.altitude));

  return {
    '--sky-0': sampleColor(ZENITH, time),
    '--sky-1': sampleColor(SKY_UPPER, time),
    '--sky-2': sampleColor(SKY_MID, time),
    '--sky-3': sampleColor(SKY_LOWER, time),
    '--sky-4': sampleColor(SKY_HORIZON, time),

    '--sun-x': `${sun.x.toFixed(1)}px`,
    '--sun-y': `${sun.y.toFixed(1)}px`,
    '--sun-op': sunOpacity.toFixed(3),
    '--sun-core': sampleColor(SUN_CORE, time),
    '--sun-scale': (1 + 0.22 * lowness * lowness).toFixed(3),
    '--sun-squash': (1 - 0.1 * lowness * lowness).toFixed(3),

    '--moon-x': `${moon.x.toFixed(1)}px`,
    '--moon-y': `${moon.y.toFixed(1)}px`,
    '--moon-op': moonOpacity.toFixed(3),

    '--bloom-x': `${lightX.toFixed(1)}px`,
    '--bloom-op': sampleNumber(BLOOM_OPACITY, time).toFixed(3),
    '--bloom-color': sampleColor(BLOOM_COLOR, time),
    '--haze-op': sampleNumber(HAZE_OPACITY, time).toFixed(3),

    '--star-op': sampleNumber(STAR_OPACITY, time).toFixed(3),
    '--night-op': sampleNumber(NIGHT_LEVEL, time).toFixed(3),

    '--cloud-op': sampleNumber(CLOUD_OPACITY, time).toFixed(3),
    '--cloud-lit': sampleColor(CLOUD_LIT, time),
    '--cloud-shade': sampleColor(CLOUD_SHADE, time),
    '--bird-op': sampleNumber(BIRD_OPACITY, time).toFixed(3),

    '--ridge-far': sampleColor(RIDGE_FAR, time),
    '--ridge-near': sampleColor(RIDGE_NEAR, time),
    '--water': sampleColor(WATER, time),
    '--refl-op': clamp01(reflection).toFixed(3),
    '--scrim-op': sampleNumber(SCRIM_OPACITY, time).toFixed(3)
  };
}

export const STATIC_TIME = 0.63;
