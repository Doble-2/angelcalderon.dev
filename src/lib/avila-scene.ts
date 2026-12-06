// El Ávila en 3D: relieve real (public/hero/avila-dem.png, ver scripts/build-avila-dem.mjs),
// visto desde Caracas hacia el norte. Todo depende de la hora de Caracas (UTC−4), que el
// visitante puede cambiar:
//   · cielo (shader propio): pinceladas curvas, estrellas y luna con su fase real
//   · montaña: pinceladas, bandas de luz y tramas de tinta sobre el relieve
//   · mar de nubes: capa base más dos velos animados a 12 pasos por segundo
//   · vida: la cámara rota despacio, las nubes proyectan sombras sobre las laderas, jirones de niebla suben
//     por ellas, rayos de luz al amanecer y atardecer, estrellas fugaces y las luces reales
//     del hotel Humboldt y del teleférico de noche
// Hay dos lienzos WebGL: el cielo va detrás del nombre (texto del DOM) y la montaña, delante,
// así la cresta tapa de verdad al nombre.
import {
  BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataTexture, DataUtils, DoubleSide, HalfFloatType,
  LinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, RedFormat, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from "three";

// Mismo recuadro que scripts/build-avila-dem.mjs
const BOUNDS = { west: -67.0, east: -66.72, south: 10.475, north: 10.625 };
const UTC_OFFSET = -4; // Caracas
const KM_LAT = 110.57;
const KM_LON = 111.32 * Math.cos((10.55 * Math.PI) / 180);
const WIDTH_KM = (BOUNDS.east - BOUNDS.west) * KM_LON;
const DEPTH_KM = (BOUNDS.north - BOUNDS.south) * KM_LAT;
const EXAG = 1.7; // exageración vertical: de lejos, el relieve real se ve plano
const CLOUD_Y = 1.3 * EXAG; // techo del mar de nubes (≈1.300 m)
/** lon/lat → km sobre el modelo (x hacia el este, z hacia el sur; el norte queda al fondo) */
const toWorld = (lon: number, lat: number) =>
  new Vector2(((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west) - 0.5) * WIDTH_KM, ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south) - 0.5) * DEPTH_KM);
// Puntos reales (aproximados): hotel Humboldt, en la cumbre, y la estación Maripérez, abajo
const HOTEL = toWorld(-66.8767, 10.5417);
const MARIPEREZ = toWorld(-66.8853, 10.5106);
const LAYERS = [
  { y: -0.6, alpha: 1, scale: 1, seed: 0 }, // suelo opaco
  { y: -0.12, alpha: 0.8, scale: 1.25, seed: 1 }, // velos translúcidos
  { y: 0.26, alpha: 0.62, scale: 0.8, seed: 2 },
];

const rad = Math.PI / 180;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Altura y azimut del sol (radianes; azimut desde el norte hacia el este). Precisión de ~1°. */
export function sunPosition(date: Date, lat = 10.5, lon = -66.9) {
  const d = date.getTime() / 864e5 - 10957.5; // días desde J2000
  const g = (357.529 + 0.98560028 * d) * rad;
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = 23.439 * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = 18.697374558 + 24.06570982441908 * d; // horas
  const ha = (gmst * 15 + lon) * rad - ra;
  const la = lat * rad;
  return {
    alt: Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha)),
    az: Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha)),
  };
}

/** Edad de la luna como fracción del ciclo: 0 = nueva, 0,5 = llena */
export function moonAge(date: Date) {
  const jd = date.getTime() / 864e5 + 2440587.5;
  return (((jd - 2451550.1) / 29.530588853) % 1 + 1) % 1;
}

// ---------------------------------------------------------------------------------------------
// Atmósfera por altura del sol (grados). Los colores están en sRGB; los del 3D se pasan a lineal.
type Stop = {
  alt: number; zenith: string; mid: string; horizon: string; glow: string; glowI: number;
  sun: string; sunI: number; ambTop: string; ambBot: string; cloud: string;
};
const STOPS: Stop[] = [
  { alt: -18, zenith: "#10194a", mid: "#234b99", horizon: "#413764", glow: "#1b2a60", glowI: 0, sun: "#99bafa", sunI: 0.95, ambTop: "#5e64ae", ambBot: "#292247", cloud: "#2c305f" },
  { alt: -8, zenith: "#192558", mid: "#344b95", horizon: "#825784", glow: "#8a56a0", glowI: 0.5, sun: "#9a8ce0", sunI: 0.7, ambTop: "#474a92", ambBot: "#1f1a3c", cloud: "#433a70" },
  { alt: -2, zenith: "#1d295a", mid: "#625491", horizon: "#da8a92", glow: "#ff9a78", glowI: 0.95, sun: "#ffa27c", sunI: 0.85, ambTop: "#51558c", ambBot: "#30243c", cloud: "#a57d94" },
  { alt: 4, zenith: "#26376e", mid: "#7f7cab", horizon: "#f7b88c", glow: "#ffc48c", glowI: 1, sun: "#ffc08c", sunI: 1.15, ambTop: "#8292c4", ambBot: "#54424a", cloud: "#dcae9f" },
  { alt: 13, zenith: "#2a4d8c", mid: "#7ba2cf", horizon: "#f0d3bb", glow: "#ffe2bc", glowI: 0.55, sun: "#ffe0bb", sunI: 1.2, ambTop: "#7ca3d0", ambBot: "#5d5b57", cloud: "#ead9d2" },
  { alt: 30, zenith: "#2060b2", mid: "#6aa4e2", horizon: "#b2d2ee", glow: "#fff2d8", glowI: 0.2, sun: "#fff3dc", sunI: 1.3, ambTop: "#80b3ec", ambBot: "#6a6f62", cloud: "#f2f5fa" },
  { alt: 60, zenith: "#1a56ae", mid: "#5698dc", horizon: "#a8cbec", glow: "#fff8ea", glowI: 0.08, sun: "#fffaf0", sunI: 1.35, ambTop: "#88b8ee", ambBot: "#70745f", cloud: "#f6f8fc" },
];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c: number[]) => c.map((v) => v ** 2.2);

function atmosphere(altDeg: number) {
  let i = 0;
  while (i < STOPS.length - 2 && altDeg > STOPS[i + 1].alt) i++;
  const a = STOPS[i], b = STOPS[i + 1];
  const t = smooth(a.alt, b.alt, altDeg);
  const mix = (k: "zenith" | "mid" | "horizon" | "glow" | "sun" | "ambTop" | "ambBot" | "cloud") => rgb(a[k]).map((v, j) => v + (rgb(b[k])[j] - v) * t);
  return {
    zenith: mix("zenith"), mid: mix("mid"), horizon: mix("horizon"), glow: mix("glow"), sun: mix("sun"),
    ambTop: mix("ambTop"), ambBot: mix("ambBot"), cloud: mix("cloud"),
    glowI: a.glowI + (b.glowI - a.glowI) * t,
    sunI: a.sunI + (b.sunI - a.sunI) * t,
  };
}

// ---------------------------------------------------------------------------------------------
async function loadHeights(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo cargar el relieve (${res.status})`);
  // Sin conversión de color: los bytes del PNG son datos, no una imagen
  const bitmap = await createImageBitmap(await res.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const { width, height } = bitmap;
  const cv = document.createElement("canvas");
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  const px = ctx.getImageData(0, 0, width, height).data;
  const meters = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      // El recorte termina de golpe al este y al oeste: ahí el relieve se hunde en las nubes
      const u = x / (width - 1);
      meters[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * smooth(0, 0.1, u) * smooth(1, 0.9, u);
    }
  }
  return { width, height, meters };
}

function buildTerrain({ width, height, meters }: { width: number; height: number; meters: Float32Array }) {
  const pos = new Float32Array(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      pos[i * 3] = (x / (width - 1) - 0.5) * WIDTH_KM;
      pos[i * 3 + 1] = (meters[i] / 1000) * EXAG;
      pos[i * 3 + 2] = (y / (height - 1) - 0.5) * DEPTH_KM; // fila 0 = norte
    }
  }
  const index = new Uint32Array((width - 1) * (height - 1) * 6);
  let k = 0;
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const a = y * width + x, b = a + 1, c = a + width, d = c + 1;
      index[k++] = a; index[k++] = c; index[k++] = b;
      index[k++] = b; index[k++] = c; index[k++] = d;
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setAttribute("aH", new BufferAttribute(meters, 1));
  geo.setIndex(new BufferAttribute(index, 1));
  geo.computeVertexNormals();
  return geo;
}

/** Alturas en una textura de media precisión (filtrado lineal sin extensiones): el shader la usa para las sombras */
function heightTexture({ width, height, meters }: { width: number; height: number; meters: Float32Array }) {
  const half = new Uint16Array(meters.length);
  for (let i = 0; i < half.length; i++) half[i] = DataUtils.toHalfFloat(meters[i]);
  const tex = new DataTexture(half, width, height, RedFormat, HalfFloatType);
  tex.minFilter = tex.magFilter = LinearFilter;
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------------------------
// Shaders. El 3D se ilumina en espacio lineal y se convierte a sRGB al final; el cielo, directo en sRGB.
const COMMON = /* glsl */ `
  uniform float uTime;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 37.7)); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }
  float fbm3(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }
  vec3 toSRGB(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }
  float dither(vec2 fc) { return (hash(fc + fract(uTime)) - 0.5) / 255.0; }
`;

const PAINT = /* glsl */ `
  // Las cerdas se atenúan en las zonas donde serían menores que un píxel.
  float brush(vec2 p) {
    float footprint = max(fwidth(p.x), fwidth(p.y));
    float body = noise(p);
    float bristles = noise(p * vec2(1.8, 3.4) + 17.0) - 0.5;
    return mix(smoothstep(0.34, 0.68, body + bristles * 0.22), 0.5, smoothstep(0.22, 0.82, footprint));
  }
`;

const PRINT = /* glsl */ `
  uniform float uPixelRatio;

  // El paso de la trama se mide en píxeles CSS para mantener su escala en retina.
  vec2 inkGrid() {
    return mat2(0.866, 0.5, -0.5, 0.866) * gl_FragCoord.xy / uPixelRatio;
  }

  float halftone(vec2 grid, float pitch, float radius) {
    float distanceToDot = length(fract(grid / pitch) - 0.5) * pitch;
    float aa = 0.65 / uPixelRatio;
    return 1.0 - smoothstep(max(0.0, radius - aa), radius + aa, distanceToDot);
  }

  float inkLine(float value, float threshold, float width) {
    float pixel = max(fwidth(value), 0.0001) * uPixelRatio;
    return 1.0 - smoothstep(width * 0.4, width + 0.65, abs(value - threshold) / pixel);
  }

  float hatchLine(float position, float spacing) {
    float aa = min(0.75 / uPixelRatio, 1.0);
    float line = abs(fract(position / spacing + 0.5) - 0.5) * spacing;
    return 1.0 - smoothstep(0.18, 0.55 + aa, line);
  }
`;

// Nubes y bruma, compartidas por la montaña y las capas de nubes (lineal)
const ATMOS = /* glsl */ `
  uniform vec3 uCloud;
  uniform vec3 uFog;
  uniform vec3 uSun;
  uniform vec3 uSunCol;
  uniform float uCity;
  varying vec3 vWorld;
  // Volumen aparente: el mismo ruido, un poco desplazado hacia el sol, hace de luz
  vec3 cloudColor(vec2 xz) {
    vec2 drift = vec2(uTime * 0.014, uTime * 0.005);
    float n = fbm(xz * 0.15 + drift);
    float lit = fbm3((xz + uSun.xz * 1.3) * 0.15 + drift);
    float relief = n - lit;
    // De noche las nubes, que están justo sobre Caracas, se iluminan desde abajo con la ciudad
    vec3 city = vec3(0.10, 0.033, 0.018) * uCity * (0.45 + 0.9 * n);
    return uCloud * (0.7 + 0.5 * n + 1.0 * relief) + uSunCol * max(relief, 0.0) * 0.6 + city;
  }
  float haze(float d) { return 1.0 - exp(-pow(d / 36.0, 1.5)); }
`;

const TERRAIN_VERT = /* glsl */ `
  attribute float aH;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vH;
  void main() {
    vWorld = position;
    vNormal = normal;
    vH = aH;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;

const TERRAIN_FRAG = /* glsl */ `
  ${COMMON}
  ${PAINT}
  ${PRINT}
  ${ATMOS}
  uniform vec3 uAmbTop;
  uniform vec3 uAmbBot;
  uniform float uNight;
  uniform float uCloudY;
  uniform float uExag;
  uniform int uShadowSteps;
  uniform float uCloudShadow;
  uniform float uLights;
  uniform vec2 uHotel;
  uniform vec2 uLiftA;
  uniform vec2 uExtent;
  uniform sampler2D uHeightTex;
  varying vec3 vNormal;
  varying float vH;

  float terrainY(vec2 xz) {
    vec2 uv = xz / uExtent + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return -1.0;
    return texture2D(uHeightTex, uv).r * 0.001 * uExag;
  }

  // Sombra suave proyectada por el propio relieve: se camina el rayo hacia el sol
  float castShadow(vec3 p, vec3 L) {
    float res = 1.0;
    float t = 0.06;
    for (int i = 0; i < 32; i++) {
      if (i >= uShadowSteps) break;
      vec3 q = p + L * t;
      float h = terrainY(q.xz);
      if (h < 0.0) break;
      res = min(res, 14.0 * (q.y - h + 0.015) / t);
      if (res <= 0.0) break;
      t += max(0.05, t * 0.12);
    }
    return clamp(res, 0.0, 1.0);
  }

  void main() {
    vec3 n0 = normalize(vNormal);
    vec3 toCam = cameraPosition - vWorld;
    float dist = length(toCam);
    vec3 V = toCam / dist;
    vec2 p = vWorld.xz;

    // Albedo (lineal): bosque nublado, pie de monte seco, pasto de altura y roca en las paredes
    float slope = 1.0 - n0.y;
    float patches = fbm3(p * 1.4);
    vec2 stroke = vec2(dot(p, vec2(4.2, -2.6)), vH * 0.038 + p.y * 1.3 + patches * 3.0);
    float grain = brush(stroke);
    float flecks = brush(vec2(stroke.x * 2.4, stroke.y * 1.75 + p.x * 2.8));
    vec3 forestDark = vec3(0.020, 0.062, 0.026);
    vec3 forestLit = vec3(0.075, 0.170, 0.045);
    vec3 dryLow = vec3(0.115, 0.118, 0.050);
    vec3 alpine = vec3(0.170, 0.150, 0.060);
    vec3 rock = vec3(0.125, 0.105, 0.095);
    vec3 alb = mix(forestDark, forestLit, smoothstep(0.25, 0.8, patches * 0.6 + grain * 0.6));
    alb = mix(dryLow, alb, smoothstep(1000.0, 1500.0, vH));
    alb = mix(alb, alpine, smoothstep(2000.0, 2500.0, vH) * (0.4 + 0.6 * patches));
    alb = mix(alb, rock, smoothstep(0.36, 0.62, slope + (grain - 0.5) * 0.3));

    // Luz: sol (o luna) con sombras, más cielo y rebote del suelo
    float ndl = dot(n0, uSun);
    float sh = castShadow(vWorld + n0 * 0.012, uSun);
    // Sombras de las nubes: manchas que cruzan la montaña empujadas por el viento
    float cs = smoothstep(0.44, 0.66, fbm3(p * 0.085 + vec2(uTime * 0.04, uTime * 0.016)));
    float shade = 1.0 - 0.78 * cs * uCloudShadow;
    vec3 amb = mix(uAmbBot, uAmbTop, n0.y * 0.5 + 0.5) * (1.0 - 0.3 * cs * uCloudShadow);
    // Relleno desde el oeste, siempre: con el sol alto o a la espalda la montaña se vería plana
    float fill = max(dot(n0, normalize(vec3(-0.85, 0.45, 0.25))), 0.0);
    float tooth = noise(p * 8.0);
    float key = max(ndl, 0.0) * mix(0.10, 0.82, sh) * shade + 0.28 * fill;
    key = mix(key, mix(key, fill, 0.55), uNight) + (tooth - 0.5) * 0.06;
    float aa = clamp(fwidth(key) * 0.65, 0.008, 0.04);
    float mid = smoothstep(0.27 - aa, 0.27 + aa, key);
    float lit = smoothstep(0.52 - aa, 0.52 + aa, key);
    float high = smoothstep(0.74 - aa, 0.74 + aa, key);
    float cel = 0.13 + mid * 0.24 + lit * 0.34 + high * 0.29;

    vec3 col = alb * (uSunCol * cel + amb);
    vec3 indigo = mix(vec3(0.008, 0.012, 0.045), vec3(0.065, 0.045, 0.20), cel);
    col = mix(col, col * 0.42 + indigo, uNight);
    col *= mix(0.80, 1.25, grain * 0.72 + flecks * 0.28);

    vec2 grid = inkGrid();
    float dots = halftone(grid, 5.8, mix(1.42, 1.05, mid)) * (1.0 - lit);
    float hatch = hatchLine(grid.y + (tooth - 0.5) * 1.4, 5.5);
    float crossHatch = hatchLine(grid.x + tooth, 7.5) * high;
    col *= 1.0 - dots * 0.58 - (hatch + 0.65 * crossHatch) * lit * (0.10 + 0.16 * flecks);

    // Tinta de ancho irregular en aristas y cambios de plano; el registro se abre al fondo.
    float facing = max(dot(n0, V), 0.0);
    float width = mix(0.64, 1.28, tooth);
    float ridge = 1.0 - smoothstep(0.015, 0.115 + tooth * 0.05, facing);
    float fold = inkLine(key, 0.27, width) * 0.65 + inkLine(key, 0.52, width * 0.8) * 0.42;
    float ink = max(ridge * 0.88, fold);
    float depthInk = smoothstep(6.0, 16.0, dist);
    float split = max(fwidth(key), 0.001) * uPixelRatio * (1.0 + 1.1 * depthInk);
    float magenta = inkLine(key, 0.27 - split, width * 0.76);
    float cyan = inkLine(key, 0.27 + split, width * 0.76);
    col += (vec3(0.16, 0.019, 0.085) * magenta + vec3(0.014, 0.12, 0.22) * cyan) * (0.12 + 0.19 * depthInk);
    col = mix(col, mix(vec3(0.014, 0.011, 0.026), vec3(0.006, 0.008, 0.025), uNight), ink);

    // Luces de noche: el hotel Humboldt y la línea del teleférico, de Maripérez a la cumbre
    if (uLights > 0.01) {
      float dh = distance(p, uHotel);
      vec3 warm = vec3(1.0, 0.62, 0.28);
      col += warm * uLights * (2.4 * exp(-dh * dh / 0.006) + 0.5 * exp(-dh * dh / 0.09));
      for (int k = 0; k < 9; k++) {
        vec2 q = mix(uLiftA, uHotel, (float(k) + 0.5) / 9.0);
        float d = distance(p, q);
        float pulse = 0.65 + 0.35 * sin(uTime * 1.6 + float(k) * 1.7);
        col += vec3(1.0, 0.8, 0.5) * uLights * pulse * (1.1 * exp(-d * d / 0.0035) + 0.25 * exp(-d * d / 0.03));
      }
    }

    // Jirones de niebla que suben por las laderas entre 1.200 y 2.200 m
    float mh = smoothstep(1150.0, 1500.0, vH) * (1.0 - smoothstep(1700.0, 2300.0, vH));
    if (mh > 0.01) {
      float mist = smoothstep(0.5, 0.82, fbm(p * 0.32 + vec2(uTime * 0.02, -uTime * 0.014)));
      col = mix(col, cloudColor(p), mist * mh * 0.6);
    }

    // La montaña sale del mar de nubes: el borde sube y baja con el ruido, como jirones
    float top = uCloudY + (fbm(p * 0.6 + uTime * 0.012) - 0.5) * 0.9;
    float cm = 1.0 - smoothstep(top - 0.14, top + 0.1, vWorld.y);
    if (cm > 0.001) col = mix(col, cloudColor(p), cm);

    // Perspectiva atmosférica: el aire pesa más abajo (valles brumosos) que en las cumbres
    float hz = haze(dist) * mix(1.25, 0.72, smoothstep(1100.0, 2400.0, vH));
    col = mix(col, uFog, clamp(hz * mix(1.0, 0.65, uNight), 0.0, 1.0));
    gl_FragColor = vec4(toSRGB(col) + dither(gl_FragCoord.xy), 1.0);
  }
`;

const CLOUD_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const CLOUD_FRAG = /* glsl */ `
  ${COMMON}
  ${PAINT}
  ${ATMOS}
  uniform float uSeed;
  uniform float uScale;
  uniform float uAlpha;
  uniform float uSolid;
  void main() {
    float dist = distance(vWorld, cameraPosition);
    vec2 xz = vWorld.xz + vec2(uSeed * 7.3, uSeed * 3.1);
    vec3 col = cloudColor(xz * uScale);
    vec2 stroke = vec2(xz.x * 0.65, xz.y * 3.4 + sin(xz.x * 0.33) * 1.8) * uScale;
    stroke.x += uTime * 0.018 * (1.0 + uSeed);
    float pigment = brush(stroke);
    col *= mix(0.83, 1.18, pigment);
    col = mix(col, uFog, haze(dist));
    float a = 1.0;
    if (uSolid < 0.5) {
      float d = fbm(xz * 0.2 * uScale + vec2(uTime * 0.02 * (1.0 + uSeed), uTime * 0.006));
      float wash = smoothstep(0.50, 0.68, d);
      float edge = smoothstep(0.56, 0.60, d);
      a = mix(wash, edge, 0.45) * uAlpha * smoothstep(5.0, 15.0, dist);
      col *= 1.0 + (edge - wash) * mix(0.1, 0.42, pigment) + 0.08;
    }
    gl_FragColor = vec4(toSRGB(col) + dither(gl_FragCoord.xy), a);
  }
`;

const SKY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  ${COMMON}
  ${PAINT}
  ${PRINT}
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uCloudS;
  uniform float uGlowI;
  uniform float uSide;
  uniform float uNight;
  uniform float uHorizonY;
  uniform float uAspect;
  uniform float uPhase;
  uniform float uSunVisible;
  uniform vec2 uSunDisc;
  uniform vec2 uMoon;
  varying vec2 vUv;

  vec2 curl(vec2 p, vec2 center, float radius, float strength) {
    vec2 q = p - center;
    float angle = strength * exp(-dot(q, q) / (radius * radius));
    float c = cos(angle), s = sin(angle);
    return center + mat2(c, s, -s, c) * q;
  }

  float budareMark(vec2 q, vec2 center, float span) {
    vec2 mark = q - center;
    mark.x -= clamp(mark.x, -span, span);
    return 1.0 - smoothstep(0.019, 0.052, length(mark * vec2(0.85, 1.45)));
  }

  vec3 arepa(vec3 sky, vec2 q, float night, float visible, float pigment) {
    float radius = length(q);
    float crustNoise = noise(q * 8.0);
    float crust = radius + (crustNoise - 0.5) * 0.062;
    float ring = radius + (noise(q * 3.3) - 0.5) * 0.20;
    float arcs = 0.5 + 0.5 * sin(ring * 17.0 + q.x * 0.85);
    vec3 halo = mix(vec3(1.0, 0.58, 0.19), vec3(0.63, 0.73, 0.93), night);
    sky += halo * (exp(-radius * radius * 0.46) * 0.19
      + exp(-radius * radius * 0.15) * arcs * (0.045 + 0.14 * pigment)) * visible;

    vec2 score = mat2(0.78, -0.63, 0.63, 0.78) * q;
    float marks = budareMark(score, vec2(-0.08, 0.13), 0.24)
      + budareMark(score, vec2(0.10, -0.16), 0.17);
    float crumb = noise(q * 32.0) * 0.65 + crustNoise * 0.35;
    float toast = smoothstep(0.60, 0.87, crumb + crust * 0.14);
    float rim = smoothstep(0.67, 0.97, crust);
    vec3 dough = mix(vec3(1.0, 0.83, 0.52), vec3(1.0, 0.96, 0.86), night);
    vec3 brown = mix(vec3(0.69, 0.28, 0.075), vec3(0.46, 0.34, 0.26), night);
    vec3 bread = mix(dough, brown, clamp(0.36 * rim + 0.43 * toast + 0.76 * marks, 0.0, 1.0));
    bread += (0.10 * pigment + 0.10 * max(0.0, -q.y * 0.3 - q.x * 0.6)) * (1.0 - marks);
    // La fase cambia el tono del disco lunar. La silueta de la arepa queda visible.
    float phase = uPhase * 6.2831853;
    vec3 normal = vec3(q, sqrt(max(0.0, 1.0 - dot(q, q))));
    float lit = smoothstep(-0.08, 0.17, dot(normal, vec3(sin(phase), 0.0, -cos(phase))));
    bread = mix(bread, bread * 0.83 + vec3(0.065, 0.08, 0.105), (1.0 - lit) * night);
    float edge = 1.0 - smoothstep(0.96, 1.02, crust);
    return mix(sky, bread, edge * visible);
  }

  void main() {
    float h = max(vUv.y - uHorizonY, 0.0) / max(1.0 - uHorizonY, 0.05);
    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y);
    float x = p.x * 2.0;

    // Degradado: del horizonte al cénit
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.42, pow(h, 0.8)));
    col = mix(col, uZenith, smoothstep(0.3, 1.0, h));

    // Resplandor del sol (o de su rastro): al este por la mañana, al oeste por la tarde
    float glow = exp(-pow((x - uSide * 1.2) / 0.95, 2.0)) * exp(-h * 2.6);
    col += uGlow * uGlowI * (glow * 0.9 + 0.25 * exp(-h * 5.0));

    // Dos remolinos desvían las pinceladas largas que recorren el cielo.
    vec2 moon = vec2((uMoon.x - 0.5) * uAspect, uMoon.y);
    vec2 sun = vec2((uSunDisc.x - 0.5) * uAspect, uSunDisc.y);
    vec2 flow = curl(p, mix(sun, moon, uNight), 0.21, mix(2.6, 3.8, uNight));
    flow = curl(flow, vec2(-0.29 * uAspect, 0.79), 0.23, mix(-1.2, -2.5, uNight));
    flow.y += 0.045 * sin(flow.x * 6.2 + 0.8) + 0.022 * sin(flow.x * 11.5 + flow.y * 5.0);
    flow.y += (noise(flow * 6.0) - 0.5) * 0.038;

    float ribbon = noise(flow * vec2(2.5, 15.0));
    float pigment = brush(flow * vec2(14.0, 117.0));
    float fine = brush(flow * vec2(44.0, 196.0) + vec2(7.0, 21.0));
    float wash = smoothstep(0.23, 0.77, ribbon);
    float high = smoothstep(0.14, 0.52, h);
    vec3 blue = mix(vec3(0.19, 0.23, 0.58), vec3(0.27, 0.66, 0.91), high);
    vec3 evening = mix(vec3(0.78, 0.37, 0.56), blue, smoothstep(0.04, 0.33, h));
    vec3 ink = mix(mix(uCloudS, uMid, 0.4), evening, max(uNight, uGlowI * 0.6));
    float paint = smoothstep(0.01, 0.18, h) * (wash * 0.7 + 0.12);
    col *= 1.0 - paint * (1.0 - pigment) * 0.43;
    col = mix(col, ink, paint * (0.14 + 0.52 * pigment + 0.16 * fine));
    col += ink * paint * pigment * smoothstep(0.62, 0.93, fine) * 0.17;
    float paperDots = halftone(inkGrid(), 6.6, 1.15);
    col *= 1.0 - paperDots * paint * (1.0 - pigment) * (0.13 + 0.14 * uNight);

    // Estrellas pequeñas, con una pincelada cálida alrededor de las más luminosas.
    if (uNight > 0.01) {
      vec2 sp = p * 34.0;
      vec2 id = floor(sp);
      vec2 f = fract(sp) - 0.5 - (hash2(id) - 0.5) * 0.44;
      float r = hash(id + 11.3);
      float starR = length(f * vec2(0.92, 1.08));
      float size = r > 0.99 ? 0.12 : 0.067;
      float star = 1.0 - smoothstep(0.0, size, starR);
      float glint = exp(-starR * starR * 59.0) * step(0.99, r) * (0.16 + 0.19 * pigment);
      float cross = max(
        (1.0 - smoothstep(0.008, 0.03, abs(f.x))) * (1.0 - smoothstep(0.03, 0.22, abs(f.y))),
        (1.0 - smoothstep(0.008, 0.03, abs(f.y))) * (1.0 - smoothstep(0.03, 0.16, abs(f.x)))
      ) * step(0.99, r);
      col += vec3(1.0, 0.89, 0.62) * (star + glint + cross * 0.49) * step(0.97, r) * uNight * high;
    }

    vec2 sunQ = (p - sun) / 0.059;
    vec2 moonQ = (p - moon) / 0.057;
    if (uSunVisible > 0.01 && dot(sunQ, sunQ) < 45.0) col = arepa(col, sunQ, 0.0, uSunVisible, pigment);
    if (uNight > 0.01 && dot(moonQ, moonQ) < 45.0) col = arepa(col, moonQ, 1.0, uNight, pigment);

    gl_FragColor = vec4(col + dither(gl_FragCoord.xy), 1.0);
  }
`;

// Capa final: grabado de Caracas en primer plano, rayos de luz, estrellas fugaces y viñeta.
const FX_FRAG = /* glsl */ `
  ${COMMON}
  uniform float uAspect;
  uniform float uNight;
  uniform float uRay;
  uniform vec2 uSunDisc;
  uniform vec2 uCityShift;
  uniform vec3 uSunS;
  varying vec2 vUv;

  // Cada hilera es un plano pintado: azoteas escalonadas, fachadas y unos pocos puntos de luz.
  vec4 cityRow(vec2 p, float seed, float blocks, float width, float height) {
    float x = p.x * blocks + sin(p.x * 27.0 + seed) * 0.65;
    float id = floor(x);
    float variety = hash(vec2(id, seed));
    float profile = noise(vec2(id * 0.11, seed));
    float roof = height * mix(0.22, 0.98, variety * 0.74 + profile * 0.26);
    float face = fract(x) - 0.5;
    float blockWidth = width * mix(0.66, 1.0, hash(vec2(id, seed + 8.0)));
    float edge = min((blockWidth - abs(face)) / blocks, roof - p.y - (floor(face * 3.0) * 0.0015));
    float block = smoothstep(-0.0012, 0.0012, edge);
    float tone = 0.60 + 0.40 * variety;
    vec3 facade = mix(vec3(0.20, 0.20, 0.29), vec3(0.10, 0.09, 0.19), uNight) * tone;
    facade += vec3(0.12, 0.077, 0.065) * exp(-abs(p.y - roof) * 145.0);
    facade *= mix(0.72, 1.12, smoothstep(-0.05, 0.16, face));

    vec2 grid = vec2(face * 4.7, p.y * (130.0 + variety * 24.0));
    float lit = hash(floor(grid) + vec2(id * 3.0, seed));
    vec2 windowShape = abs(fract(grid) - 0.5);
    float pane = (1.0 - smoothstep(0.18, 0.36, windowShape.x)) * (1.0 - smoothstep(0.12, 0.31, windowShape.y));
    vec3 litInk = mix(vec3(1.0, 0.48, 0.24), vec3(1.0, 0.84, 0.52), step(0.76, lit));
    facade += litInk * pane * step(0.47, lit) * mix(0.12, 0.87, uNight);
    return vec4(facade * block, block);
  }

  void main() {
    vec2 uv = vUv;
    vec3 rgb = vec3(0.0);
    float a = 0.0;

    // Rayos de luz al amanecer y al atardecer.
    if (uRay > 0.01) {
      vec2 v = (uv - uSunDisc) * vec2(uAspect, 1.0);
      float ang = atan(v.y, v.x);
      float rays = noise(vec2(ang * 8.0, uTime * 0.035)) * 0.6 + noise(vec2(ang * 21.0 + 3.0, -uTime * 0.025)) * 0.4;
      float ra = pow(rays, 2.4) * exp(-length(v) * 1.05) * uRay * smoothstep(-0.25, 0.1, v.y) * 0.24;
      rgb += uSunS * ra;
      a += ra;
    }

    // Estrella fugaz, de vez en cuando
    if (uNight > 0.5 && uTime > 0.0) {
      float k = uTime / 8.0;
      float id = floor(k), f = fract(k);
      if (hash(vec2(id, 5.5)) > 0.4 && f < 0.07) {
        float u = f / 0.07;
        vec2 dir = normalize(vec2(0.85, -0.5));
        vec2 head = vec2(0.12 + 0.7 * hash(vec2(id, 1.0)), 0.78 + 0.17 * hash(vec2(id, 2.0))) + dir * u * 0.3;
        vec2 q = (uv - head) * vec2(uAspect, 1.0);
        vec2 dd = dir * vec2(uAspect, 1.0);
        float along = dot(q, -normalize(dd));
        float across = length(q + normalize(dd) * along);
        float sa = smoothstep(0.004, 0.0008, across) * clamp(1.0 - along * 7.0, 0.0, 1.0) * step(0.0, along) * (1.0 - u * 0.6);
        rgb += vec3(0.9, 0.95, 1.0) * sa;
        a += sa;
      }
    }

    float cityBase = mix(0.19, 0.28, 1.0 - smoothstep(0.50, 1.0, uAspect));
    vec2 street = vec2(uv.x * uAspect, uv.y - cityBase) + uCityShift;
    street.y -= sin(street.x * 4.0) * 0.009;
    if (street.y > -0.035 && street.y < 0.15) {
      vec4 roofs = cityRow(street - vec2(uCityShift.x * 0.35, 0.036), 7.0, 58.0, 0.48, 0.074);
      vec4 fronts = cityRow(street, 17.0, 33.0, 0.44, 0.079);
      vec4 city = fronts + roofs * (1.0 - fronts.a);
      float curve = 0.020 + 0.048 * pow(max(0.0, uv.x - 0.40), 1.7) + 0.007 * sin(street.x * 5.6);
      float lane = (1.0 - smoothstep(0.001, 0.004, abs(street.y - curve))) * smoothstep(0.38, 0.72, uv.x);
      float dash = smoothstep(0.25, 0.52, noise(vec2(street.x * 80.0, 2.5)));
      float traffic = lane * dash * uNight * 0.78;
      city = vec4(vec3(1.0, 0.64, 0.34) * traffic, traffic) + city * (1.0 - traffic);
      float fade = smoothstep(-0.028, 0.04, street.y) * smoothstep(0.06, 0.65, uv.x)
        * (1.0 - smoothstep(0.97, 1.0, uv.x)) * mix(0.70, 0.89, uNight);
      city *= fade;
      rgb = city.rgb + rgb * (1.0 - city.a);
      a = city.a + a * (1.0 - city.a);
    }

    // Viñeta: concentra la mirada y ancla el texto
    float vig = smoothstep(0.5, 1.08, length((uv - 0.5) * vec2(1.05, 1.0)));
    vec3 vc = vec3(0.01, 0.015, 0.04);
    float va = vig * 0.34;
    rgb = vc * va + rgb * (1.0 - va);
    a = va + a * (1.0 - va);

    gl_FragColor = vec4(rgb / max(a, 0.0001), clamp(a, 0.0, 1.0));
  }
`;

// ---------------------------------------------------------------------------------------------
export type AvilaSky = { night: number };
export type AvilaOptions = {
  demUrl: string;
  /** Lienzo del cielo, detrás del nombre */
  skyCanvas: HTMLCanvasElement;
  reducedMotion?: boolean;
  /** Se llama al cambiar la luz (la página lo usa para, p. ej., encender las ventanas de la cabina) */
  onSky?: (sky: AvilaSky) => void;
};

export async function createAvilaScene(canvas: HTMLCanvasElement, { demUrl, skyCanvas, reducedMotion = false, onSky }: AvilaOptions) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const skyRenderer = new WebGLRenderer({ canvas: skyCanvas, antialias: false, powerPreference: "high-performance" });

  const heights = await loadHeights(demUrl);

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uCloud: { value: new Vector3() },
    uFog: { value: new Vector3() },
    uSun: { value: new Vector3(0, 1, 0) },
    uSunCol: { value: new Vector3() },
    uAmbTop: { value: new Vector3() },
    uAmbBot: { value: new Vector3() },
    uNight: { value: 0 },
    uCloudY: { value: CLOUD_Y },
    uExag: { value: EXAG },
    uShadowSteps: { value: 32 },
    uCloudShadow: { value: 0 },
    uLights: { value: 0 },
    uCity: { value: 0 },
    uHotel: { value: HOTEL },
    uLiftA: { value: MARIPEREZ },
    uExtent: { value: new Vector2(WIDTH_KM, DEPTH_KM) },
    uHeightTex: { value: heightTexture(heights) },
  };

  const scene = new Scene();
  const terrain = new Mesh(buildTerrain(heights), new ShaderMaterial({ uniforms, vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG }));
  terrain.frustumCulled = false;
  scene.add(terrain);

  const layers = LAYERS.map((l, i) => {
    const mat = new ShaderMaterial({
      uniforms: { ...uniforms, uSeed: { value: l.seed }, uScale: { value: l.scale }, uAlpha: { value: l.alpha }, uSolid: { value: i === 0 ? 1 : 0 } },
      vertexShader: CLOUD_VERT,
      fragmentShader: CLOUD_FRAG,
      transparent: i > 0,
      depthWrite: i === 0,
      side: DoubleSide,
    });
    const mesh = new Mesh(new PlaneGeometry(900, 900), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = CLOUD_Y + l.y;
    mesh.renderOrder = i;
    scene.add(mesh);
    return mesh;
  });

  const skyU = {
    uTime: uniforms.uTime,
    uPixelRatio: { value: 1 },
    uZenith: { value: new Vector3() },
    uMid: { value: new Vector3() },
    uHorizon: { value: new Vector3() },
    uGlow: { value: new Vector3() },
    uCloudS: { value: new Vector3() },
    uGlowI: { value: 0 },
    uSide: { value: 0 },
    uNight: uniforms.uNight,
    uHorizonY: { value: 0.5 },
    uAspect: { value: 1.6 },
    uPhase: { value: 0.25 },
    uSunVisible: { value: 0 },
    uSunDisc: { value: new Vector2(0.5, 0.82) },
    uMoon: { value: new Vector2(0.72, 0.8) },
  };
  const skyScene = new Scene();
  const skyQuad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, depthTest: false, depthWrite: false }));
  skyQuad.frustumCulled = false;
  skyScene.add(skyQuad);
  const skyCamera = new PerspectiveCamera();

  // Capa de Caracas y efectos sobre el relieve.
  const fxU = {
    uTime: uniforms.uTime,
    uAspect: skyU.uAspect,
    uNight: skyU.uNight,
    uRay: { value: 0 },
    uSunDisc: skyU.uSunDisc,
    uCityShift: { value: new Vector2() },
    uSunS: { value: new Vector3(1, 0.85, 0.65) },
  };
  const fx = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: fxU, vertexShader: SKY_VERT, fragmentShader: FX_FRAG, transparent: true, depthTest: false, depthWrite: false }));
  fx.frustumCulled = false;
  fx.renderOrder = 100;
  scene.add(fx);

  const camera = new PerspectiveCamera(34, 1, 0.1, 700);
  const target = new Vector3();
  const far = new Vector3();

  // --- Hora: en vivo (hora real de Caracas) o fijada por el visitante, con transición suave ---
  const caracasHour = (d = new Date()) => {
    const c = new Date(d.getTime() + UTC_OFFSET * 36e5);
    return c.getUTCHours() + c.getUTCMinutes() / 60 + c.getUTCSeconds() / 3600;
  };
  const dateAt = (h: number) => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return new Date(d.getTime() + (h - UTC_OFFSET) * 36e5);
  };
  let fixedHour: number | null = null; // null = en vivo
  let shown = caracasHour(); // hora que se está pintando
  let tween: { from: number; delta: number; t: number } | null = null;

  let scroll = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let intro = reducedMotion ? 1 : 0;
  let raf = 0;
  let running = false;
  let last = 0;
  let lastNight = -1;
  let quality = 0;
  let ema = 16;
  let warm = 0;

  const applyLight = () => {
    const date = fixedHour === null && !tween ? new Date() : dateAt(shown);
    const sun = sunPosition(date);
    const alt = sun.alt / rad;
    const A = atmosphere(alt);
    const night = smooth(-5, -12, alt);

    // Dirección de la luz: el sol (nunca por debajo de 9° para que el relieve siga modelado y no quede todo en sombra) o una luna fija
    const dir = (a: number, az: number) => new Vector3(Math.cos(a) * Math.sin(az), Math.sin(a), -Math.cos(a) * Math.cos(az));
    const moonMix = smooth(-1, -7, alt);
    const L = dir(Math.max(sun.alt, 9 * rad), sun.az).multiplyScalar(1 - moonMix).add(dir(38 * rad, 215 * rad).multiplyScalar(moonMix)).normalize();

    uniforms.uSun.value.copy(L);
    uniforms.uSunCol.value.fromArray(lin(A.sun.map((v) => v * A.sunI)));
    uniforms.uAmbTop.value.fromArray(lin(A.ambTop));
    uniforms.uAmbBot.value.fromArray(lin(A.ambBot));
    uniforms.uFog.value.fromArray(lin(A.horizon));
    uniforms.uCloud.value.fromArray(lin(A.cloud));

    skyU.uZenith.value.fromArray(A.zenith);
    skyU.uMid.value.fromArray(A.mid);
    skyU.uHorizon.value.fromArray(A.horizon);
    skyU.uGlow.value.fromArray(A.glow);
    skyU.uCloudS.value.fromArray(A.cloud);
    skyU.uGlowI.value = A.glowI * (1 - night);
    skyU.uSide.value = Math.sin(sun.az);
    skyU.uNight.value = night;
    skyU.uPhase.value = moonAge(date);
    skyU.uSunVisible.value = smooth(-5, 1, alt);
    const portrait = camera.aspect < 0.9;
    skyU.uSunDisc.value.set(0.5 + skyU.uSide.value * (portrait ? 0.22 : 0.31), 0.745 + 0.11 * smooth(0, 65, alt));

    uniforms.uCloudShadow.value = smooth(4, 22, alt) * (1 - night);
    uniforms.uLights.value = smooth(-3, -9, alt);
    uniforms.uCity.value = smooth(-2, -10, alt);
    fxU.uRay.value = smooth(-3, 1, alt) * (1 - smooth(14, 28, alt));
    fxU.uSunS.value.fromArray(A.sun);

    if (onSky && Math.abs(night - lastNight) > 0.01) {
      lastNight = night;
      onSky({ night });
    }
  };

  const applyCamera = (t: number) => {
    const portrait = camera.aspect < 0.9;
    const e = 1 - Math.pow(1 - intro, 3); // la cámara sube desde las nubes al entrar
    const sc = scroll;
    camera.fov = portrait ? 46 : 34;

    // Rota despacio alrededor de la montaña (±5°) y respira un poco: paralaje real entre crestas
    const swing = Math.sin(t * 0.055) * 0.075 + Math.sin(t * 0.021 + 1.3) * 0.035;
    const tx = portrait ? 1.3 : 0.6;
    const relX = (portrait ? -0.4 : -1.2) - tx;
    const relZ = 15.5 - e * 2 - sc * 5;
    const cos = Math.cos(swing), sin = Math.sin(swing);
    camera.position.set(
      tx + relX * cos + relZ * sin + pointer.x * 1.3,
      CLOUD_Y + 0.45 + e * 0.5 + sc * 2.2 + pointer.y * 0.3 + Math.sin(t * 0.09) * 0.08,
      relZ * cos - relX * sin,
    );
    target.set(tx, (portrait ? 4.15 : 4.4) + sc * 0.6, 0);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    skyU.uAspect.value = camera.aspect;
    skyU.uMoon.value.set(portrait ? 0.79 : 0.76, portrait ? 0.80 : 0.82);
    if (!reducedMotion) fxU.uCityShift.value.set(pointer.x * 0.10 + swing * 0.44, pointer.y * 0.024 + sc * 0.095);
  };

  const render = (time: number) => {
    const raw = (time - last) / 1000;
    // Nunca negativo: la marca de requestAnimationFrame puede ir por detrás de performance.now()
    const dt = Math.min(0.05, Math.max(0, raw || 0));
    last = time;
    const seconds = reducedMotion ? 0 : time / 1000;
    if (!reducedMotion) {
      intro = Math.min(1, intro + dt / 2.6);
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
      // La bruma, los destellos y las luces avanzan en doses. La cámara usa el tiempo continuo.
      uniforms.uTime.value = Math.floor(seconds * 12) / 12;
    }
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.1);
      const k = 1 - Math.pow(1 - tween.t, 3);
      shown = (((tween.from + tween.delta * k) % 24) + 24) % 24;
      if (tween.t >= 1) tween = null;
    } else if (fixedHour === null) {
      shown = caracasHour();
    }
    applyLight();
    applyCamera(seconds);

    // El cielo, a su horizonte: el del suelo de nubes visto desde la cámara
    far.set(camera.position.x, layers[0].position.y, camera.position.z - 600).project(camera);
    skyU.uHorizonY.value = 0.5 + far.y / 2;

    skyRenderer.render(skyScene, skyCamera);
    renderer.render(scene, camera);

    // Calidad adaptativa: si el equipo no sostiene ~40 fps, se baja resolución, sombras y nubes
    if (running && raw > 0 && raw < 0.2) {
      warm++;
      if (warm > 8) {
        ema = ema * 0.93 + raw * 1000 * 0.07;
        if (ema > 27 && quality < 2 && warm > 60) {
          warm = 8;
          ema = 16;
          setQuality(quality + 1);
        }
      }
    }
  };

  const loop = (time: number) => {
    render(time);
    raf = requestAnimationFrame(loop);
  };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    // 1,5× como máximo: el shader pesa por píxel y el relieve es suave, así que en retina casi no se nota
    const base = Math.min(window.devicePixelRatio || 1, 1.5);
    const ratio = [base, Math.min(base, 1), 0.75][quality];
    uniforms.uPixelRatio.value = ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    skyU.uPixelRatio.value = base;
    skyRenderer.setPixelRatio(base);
    skyRenderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (!running) render(performance.now());
  }
  function setQuality(q: number) {
    quality = q;
    uniforms.uShadowSteps.value = [32, 18, 10][q];
    layers[2].visible = q < 2;
    resize();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const onPointer = (e: PointerEvent) => {
    pointer.tx = e.clientX / window.innerWidth - 0.5;
    pointer.ty = 0.5 - e.clientY / window.innerHeight;
  };
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", onPointer, { passive: true });
  }

  return {
    /** Arranca o detiene el bucle (p. ej. cuando el hero sale de pantalla) */
    setRunning(on: boolean) {
      if (reducedMotion || on === running) return;
      running = on;
      cancelAnimationFrame(raf);
      if (on) {
        last = Infinity; // el primer fotograma no avanza la animación
        warm = 0;
        raf = requestAnimationFrame(loop);
      }
    },
    /** Hora de Caracas (0–24). null vuelve a la hora real. `instant` salta sin transición (p. ej. al arrastrar el control) */
    setHour(h: number | null, instant = false) {
      const to = h === null ? caracasHour() : h;
      fixedHour = h;
      if (instant || reducedMotion || !running) {
        tween = null;
        shown = to;
      } else {
        const delta = ((((to - shown) % 24) + 36) % 24) - 12; // el camino corto por el reloj
        tween = { from: shown, delta, t: 0 };
      }
      if (!running) render(performance.now());
    },
    /** Progreso del scroll sobre el hero (0–1): la cámara sube y avanza hacia la montaña */
    setScroll(p: number) {
      scroll = clamp01(p);
      if (!running) render(performance.now());
    },
    renderOnce: () => render(performance.now()),
    get quality() {
      return quality;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      terrain.geometry.dispose();
      (terrain.material as ShaderMaterial).dispose();
      uniforms.uHeightTex.value.dispose();
      for (const m of layers) {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
      }
      fx.geometry.dispose();
      (fx.material as ShaderMaterial).dispose();
      skyQuad.geometry.dispose();
      (skyQuad.material as ShaderMaterial).dispose();
      renderer.dispose();
      skyRenderer.dispose();
    },
  };
}
