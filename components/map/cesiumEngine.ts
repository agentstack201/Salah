/* =====================================================================
   محرك خريطة المملكة ثلاثية الأبعاد — CesiumJS + WebGL
   - صور أقمار صناعية حقيقية: NASA Blue Marble (محلية، تعمل دائماً)
     + Sentinel-2 cloudless بدقة 10م (EOX، مجانية CC BY 4.0)
   - اختياري: Cesium World Terrain + Bing Aerial (عبر Cesium ion token)
     و Google Photorealistic 3D Tiles (عبر مفتاح Google Maps)
   - حدود المناطق الـ13 الحقيقية (Natural Earth) + أقواس ذهبية متحركة
   ===================================================================== */
import type * as CesiumNS from "cesium";
import { KSA_REGIONS, type TrainingCenter } from "@/lib/ksa";

type C = typeof CesiumNS;
type Geo = { regions: { name: string; polys: number[][][] }[]; outline: number[][][] };

export type MapEvents = {
  onSelectRegion: (index: number | null) => void;
  onSelectCenter: (center: TrainingCenter | null) => void;
  onHoverRegion: (index: number | null) => void;
};

export type EngineOptions = {
  container: HTMLElement;
  ionToken?: string;
  googleKey?: string;
  lowPower: boolean;
  events: MapEvents;
};

const BRAND = { navy: "#071426", deep: "#050d1a", gold: "#e6bf6a", gold2: "#f2d595", teal: "#2dd4aa" };

let loading: Promise<C> | null = null;
/** يحمّل CesiumJS عند الحاجة فقط (Lazy) من public/cesium */
export function loadCesium(): Promise<C> {
  const w = window as unknown as { Cesium?: C; CESIUM_BASE_URL?: string };
  if (w.Cesium) return Promise.resolve(w.Cesium);
  if (loading) return loading;
  w.CESIUM_BASE_URL = "/cesium/";
  loading = new Promise<C>((resolve, reject) => {
    if (!document.querySelector('link[data-cesium]')) {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = "/cesium/Widgets/widgets.css"; css.dataset.cesium = "1";
      document.head.appendChild(css);
    }
    const s = document.createElement("script");
    s.src = "/cesium/Cesium.js"; s.async = true;
    s.onload = () => (w.Cesium ? resolve(w.Cesium) : reject(new Error("Cesium failed to initialise")));
    s.onerror = () => { loading = null; reject(new Error("Cesium script failed to load")); };
    document.head.appendChild(s);
  });
  return loading;
}

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

function glowImage(color: string, size = 64) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const x = c.getContext("2d")!; const r = size / 2;
  const g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.22, color); g.addColorStop(0.5, color + "66"); g.addColorStop(1, color + "00");
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return c;
}
function pinImage() {
  const c = document.createElement("canvas"); c.width = 44; c.height = 56;
  const x = c.getContext("2d")!;
  x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 6; x.shadowOffsetY = 2;
  x.fillStyle = BRAND.teal; x.beginPath(); x.arc(22, 20, 16, Math.PI, 0); x.bezierCurveTo(38, 34, 22, 44, 22, 52); x.bezierCurveTo(22, 44, 6, 34, 6, 20); x.fill();
  x.shadowColor = "transparent"; x.fillStyle = BRAND.navy; x.beginPath(); x.arc(22, 20, 7, 0, Math.PI * 2); x.fill();
  return c;
}

/** يرسم النص العربي كاملاً على Canvas ليتشكّل بشكل صحيح (Cesium يرسم الحروف منفصلة) */
const textCache = new Map<string, HTMLCanvasElement>();
function textImage(text: string, size: number, weight: number, color: string) {
  const key = `${text}|${size}|${weight}|${color}`;
  const hit = textCache.get(key); if (hit) return hit;
  const scale = 2, pad = 8;
  const c = document.createElement("canvas"); const x = c.getContext("2d")!;
  const font = `${weight} ${size * scale}px "Almarai", sans-serif`;
  x.font = font;
  const w = Math.ceil(x.measureText(text).width) + pad * 2 * scale, h = Math.ceil(size * 1.7 * scale) + pad * scale;
  c.width = w; c.height = h;
  x.font = font; x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "middle";
  x.lineJoin = "round"; x.lineWidth = 5 * scale; x.strokeStyle = "rgba(5,13,26,.88)";
  x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 6 * scale;
  x.strokeText(text, w / 2, h / 2);
  x.shadowBlur = 0; x.fillStyle = color; x.fillText(text, w / 2, h / 2);
  textCache.set(key, c);
  return c;
}

/** مركز ثقل أكبر حلقة في المنطقة — لوضع اسمها */
function centroid(ring: number[][]) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f; cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f;
  }
  a *= 0.5; return [cx / (6 * a), cy / (6 * a)];
}
const ringArea = (r: number[][]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

export async function createSaudiMap(opts: EngineOptions) {
  const Cesium = await loadCesium();
  const { container, events, lowPower } = opts;
  const geo: Geo = await fetch("/geo/sau.json").then((r) => r.json());
  await Promise.all([document.fonts.load('800 32px "Almarai"'), document.fonts.load('700 28px "Almarai"')]).catch(() => {});

  if (opts.ionToken) Cesium.Ion.defaultAccessToken = opts.ionToken;

  /* ---------- العارض ---------- */
  const viewer = new Cesium.Viewer(container as HTMLDivElement, {
    baseLayer: false,
    animation: false, timeline: false, baseLayerPicker: false, geocoder: false, homeButton: false,
    sceneModePicker: false, navigationHelpButton: false, fullscreenButton: false, infoBox: false,
    selectionIndicator: false, vrButton: false, projectionPicker: false,
    requestRenderMode: true, maximumRenderTimeChange: Infinity,
    msaaSamples: lowPower ? 1 : 4,
    terrain: opts.ionToken ? Cesium.Terrain.fromWorldTerrain({ requestVertexNormals: true, requestWaterMask: true }) : undefined,
    contextOptions: { webgl: { powerPreference: lowPower ? "low-power" : "high-performance" } },
  });
  const { scene, camera } = viewer;
  // الجوال: دقة المتصفح الموصى بها (أخف)، الكمبيوتر: دقة الشاشة الكاملة حتى 2x
  viewer.useBrowserRecommendedResolution = lowPower;
  if (!lowPower) viewer.resolutionScale = Math.min(window.devicePixelRatio, 2) / window.devicePixelRatio;
  scene.backgroundColor = Cesium.Color.fromCssColorString(BRAND.deep);
  scene.globe.baseColor = Cesium.Color.fromCssColorString("#0b1f3a");
  scene.globe.showGroundAtmosphere = true;
  scene.globe.enableLighting = false;
  scene.globe.depthTestAgainstTerrain = !!opts.ionToken;
  scene.globe.maximumScreenSpaceError = lowPower ? 3 : 2;
  scene.globe.tileCacheSize = lowPower ? 60 : 160;
  scene.globe.preloadSiblings = false;
  scene.fog.enabled = true; scene.fog.density = 2.0e-4;
  if (scene.skyAtmosphere) { scene.skyAtmosphere.hueShift = -0.02; scene.skyAtmosphere.brightnessShift = -0.05; }
  if (scene.sun) scene.sun.show = false;
  if (scene.moon) scene.moon.show = false;
  if (scene.skyBox) scene.skyBox.show = !lowPower;
  scene.postProcessStages.fxaa.enabled = !lowPower;
  (viewer.cesiumWidget.creditContainer as HTMLElement).classList.add("tadreebna-credits");

  /* ---------- طبقات الصور ---------- */
  const layers = viewer.imageryLayers;
  const nasa = await Cesium.SingleTileImageryProvider.fromUrl("/geo/earth-4k.jpg", {
    rectangle: Cesium.Rectangle.fromDegrees(-180, -90, 180, 90),
    credit: new Cesium.Credit("صور الأقمار الصناعية: NASA Blue Marble"),
  });
  layers.addImageryProvider(nasa);
  const arabia = await Cesium.SingleTileImageryProvider.fromUrl("/geo/arabia-2k.jpg", {
    rectangle: Cesium.Rectangle.fromDegrees(30, 10, 62, 36),
  });
  layers.addImageryProvider(arabia);

  // Sentinel-2 cloudless 2016 — EOX — CC BY 4.0 (مجانية، دقة 10م)
  const s2 = new Cesium.UrlTemplateImageryProvider({
    url: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",
    tilingScheme: new Cesium.WebMercatorTilingScheme(),
    maximumLevel: 15, minimumLevel: 0,
    credit: new Cesium.Credit('<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless – s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)'),
  });
  const s2Layer = layers.addImageryProvider(s2);
  let s2Errors = 0;
  s2.errorEvent.addEventListener(() => { if (++s2Errors > 25) s2Layer.show = false; });

  // اختياري: Bing Aerial عالي الدقة عبر Cesium ion
  if (opts.ionToken) {
    try { layers.add(Cesium.ImageryLayer.fromProviderAsync(Cesium.IonImageryProvider.fromAssetId(2))); } catch { /* يبقى Sentinel-2 */ }
  }
  for (let i = 0; i < layers.length; i++) { const l = layers.get(i); l.brightness = 0.95; l.contrast = 1.08; l.saturation = 1.05; }

  // طبقة الشوارع وأسماء الأماكن (OpenStreetMap) — تُفعّل من زر «الشوارع»
  const osm = layers.addImageryProvider(new Cesium.OpenStreetMapImageryProvider({ url: "https://tile.openstreetmap.org/" }));
  osm.show = false; osm.alpha = 0.92;

  // اختياري: مباني Google Photorealistic 3D Tiles
  let google: CesiumNS.Cesium3DTileset | null = null;
  if (opts.googleKey) {
    try {
      google = await Cesium.createGooglePhotorealistic3DTileset({ key: opts.googleKey });
      google.show = false; scene.primitives.add(google);
    } catch { google = null; }
  }

  /* ---------- قناع يعتّم ما حول المملكة ---------- */
  const ent = viewer.entities;
  const deg = (r: number[][]) => Cesium.Cartesian3.fromDegreesArray(r.flat());
  ent.add({
    polygon: {
      hierarchy: new Cesium.PolygonHierarchy(
        Cesium.Cartesian3.fromDegreesArray([20, 2, 75, 2, 75, 42, 20, 42]),
        geo.outline.map((r) => new Cesium.PolygonHierarchy(deg(r))),
      ),
      material: Cesium.Color.fromCssColorString(BRAND.deep).withAlpha(0.55),
    },
  });

  /* ---------- المناطق: تعبئة قابلة للنقر + حدود ---------- */
  const regionEntities: CesiumNS.Entity[][] = KSA_REGIONS.map(() => []);
  const idle = Cesium.Color.fromCssColorString(BRAND.teal).withAlpha(0.02);
  const hover = Cesium.Color.fromCssColorString(BRAND.teal).withAlpha(0.1);
  const active = Cesium.Color.fromCssColorString(BRAND.teal).withAlpha(0.15);
  geo.regions.forEach((r, i) => {
    r.polys.forEach((ring) => {
      const e = ent.add({
        polygon: { hierarchy: deg(ring), material: idle },
        properties: { kind: "region", index: i },
      });
      regionEntities[i].push(e);
      ent.add({ polyline: { positions: deg([...ring, ring[0]]), width: 1.6, clampToGround: true, material: Cesium.Color.WHITE.withAlpha(0.45) } });
    });
    const big = r.polys.reduce((a, b) => (ringArea(b) > ringArea(a) ? b : a));
    const [lx, ly] = centroid(big);
    ent.add({
      position: Cesium.Cartesian3.fromDegrees(lx, ly),
      properties: { kind: "region", index: i },
      billboard: {
        image: textImage(r.name, 17, 800, BRAND.gold2), scale: lowPower ? 0.4 : 0.5,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(2_200_000, 12_000_000),
        scaleByDistance: new Cesium.NearFarScalar(2_200_000, 1.15, 8_000_000, 0.7),
        disableDepthTestDistance: Number.POSITIVE_INFINITY, heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      },
    });
  });

  // الحد الخارجي للمملكة بإضاءة ذهبية
  geo.outline.forEach((ring) => {
    ent.add({ polyline: { positions: deg([...ring, ring[0]]), width: 9, clampToGround: true,
      material: new Cesium.PolylineGlowMaterialProperty({ glowPower: 0.28, taperPower: 1, color: Cesium.Color.fromCssColorString(BRAND.gold).withAlpha(0.95) }) } });
  });

  /* ---------- المدن: نقاط مضيئة + أسماء عربية حسب مستوى التقريب ---------- */
  const glowGold = glowImage(BRAND.gold), glowTeal = glowImage(BRAND.teal);
  const t0 = performance.now();
  KSA_REGIONS.forEach((reg, ri) => reg.cities.forEach((c) => {
    const cap = !!c.capital;
    const pos = Cesium.Cartesian3.fromDegrees(c.lon, c.lat);
    ent.add({
      position: pos,
      properties: { kind: "city", region: ri, lon: c.lon, lat: c.lat, name: c.name },
      billboard: {
        image: ri === 0 && cap ? glowGold : cap ? glowGold : glowTeal,
        scale: new Cesium.CallbackProperty(() => (cap ? 0.62 : 0.42) * (1 + 0.12 * Math.sin((performance.now() - t0) / 420 + ri)), false) as unknown as number,
        scaleByDistance: new Cesium.NearFarScalar(30_000, 1.4, 6_000_000, 0.55),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, cap ? 12_000_000 : 1_400_000),
        disableDepthTestDistance: Number.POSITIVE_INFINITY, heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      },
    });
    ent.add({
      position: pos,
      properties: { kind: "city", region: ri, lon: c.lon, lat: c.lat, name: c.name },
      billboard: {
        image: textImage(c.name, cap ? 16 : 14, cap ? 800 : 700, "#ffffff"), scale: lowPower ? 0.42 : 0.5,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM, pixelOffset: new Cesium.Cartesian2(0, -12),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, cap ? 2_200_000 : lowPower ? 420_000 : 900_000),
        disableDepthTestDistance: Number.POSITIVE_INFINITY, heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      },
    });
  }));

  /* ---------- أقواس ذهبية متحركة من الرياض ---------- */
  const flow = new Cesium.Material({
    fabric: {
      type: "TadreebnaFlow",
      uniforms: { color: Cesium.Color.fromCssColorString(BRAND.gold2), speed: 0.006 },
      source: `
        czm_material czm_getMaterial(czm_materialInput materialInput) {
          czm_material m = czm_getDefaultMaterial(materialInput);
          vec2 st = materialInput.st;
          float t = fract(st.s * 2.0 - czm_frameNumber * speed);
          float head = smoothstep(0.0, 0.18, t) * (1.0 - smoothstep(0.18, 0.32, t));
          float edge = 1.0 - abs(st.t - 0.5) * 2.0;
          m.diffuse = color.rgb;
          m.emission = color.rgb * (0.45 + head * 1.6);
          m.alpha = (0.28 + head * 0.72) * edge;
          return m;
        }`,
    },
    translucent: true,
  });
  const hub = KSA_REGIONS[0].cities[0];
  const arcInstances = KSA_REGIONS.slice(1).map((r) => {
    const c = r.cities.find((x) => x.capital)!;
    const pts: number[] = [];
    const dist = Math.hypot(c.lon - hub.lon, c.lat - hub.lat);
    for (let k = 0; k <= 64; k++) {
      const s = k / 64;
      pts.push(hub.lon + (c.lon - hub.lon) * s, hub.lat + (c.lat - hub.lat) * s, Math.sin(Math.PI * s) * dist * 22_000);
    }
    return new Cesium.GeometryInstance({
      geometry: new Cesium.PolylineGeometry({ positions: Cesium.Cartesian3.fromDegreesArrayHeights(pts), width: lowPower ? 3 : 4, vertexFormat: Cesium.PolylineMaterialAppearance.VERTEX_FORMAT, arcType: Cesium.ArcType.NONE }),
    });
  });
  const arcs = scene.primitives.add(new Cesium.Primitive({ geometryInstances: arcInstances, appearance: new Cesium.PolylineMaterialAppearance({ material: flow, translucent: true }), asynchronous: true }));

  /* ---------- مراكز التدريب المعتمدة (من قاعدة البيانات فقط) ---------- */
  let centers: TrainingCenter[] = [];
  const pin = pinImage();
  try {
    const res = await fetch("/api/centers");
    centers = ((await res.json()).centers ?? []) as TrainingCenter[];
  } catch { centers = []; }
  centers.forEach((c) => ent.add({
    position: Cesium.Cartesian3.fromDegrees(c.longitude, c.latitude),
    properties: { kind: "center", id: c.id },
    billboard: { image: pin, scale: 0.7, verticalOrigin: Cesium.VerticalOrigin.BOTTOM, heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY, distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 2_500_000),
      scaleByDistance: new Cesium.NearFarScalar(5_000, 1.2, 2_000_000, 0.5) },
  }));
  centers.forEach((c) => ent.add({
    position: Cesium.Cartesian3.fromDegrees(c.longitude, c.latitude),
    properties: { kind: "center", id: c.id },
    billboard: { image: textImage(c.company_name, 13, 700, "#ffffff"), scale: 0.5, verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      pixelOffset: new Cesium.Cartesian2(0, -40), heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY, distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 250_000) },
  }));

  /* ---------- حركة الكاميرا السينمائية ---------- */
  const easing = Cesium.EasingFunction.QUADRATIC_IN_OUT;
  const sphereOf = (polys: number[][][]) => Cesium.BoundingSphere.fromPoints(polys.flatMap((r) => deg(r)));
  const ksaSphere = sphereOf(geo.outline);
  const D = Cesium.Math.toRadians;

  // الشاشات العمودية (الجوال) تحتاج مسافة أبعد لتظهر المملكة كاملة
  const fit = () => { const a = scene.canvas.clientWidth / Math.max(1, scene.canvas.clientHeight); return a < 1 ? 0.82 / a : 1; };
  const portrait = () => scene.canvas.clientWidth < scene.canvas.clientHeight;
  const flyHome = (duration = 3.2) => camera.flyToBoundingSphere(ksaSphere, {
    offset: new Cesium.HeadingPitchRange(D(-8), D(-52), ksaSphere.radius * 2.75 * fit()), duration, easingFunction: easing,
  });
  const flyRegion = (i: number) => {
    const s = sphereOf(geo.regions[i].polys);
    if (portrait()) {
      // على الجوال تظهر اللوحة أسفل الشاشة: نزيح نقطة النظر جنوباً لتبقى المنطقة ظاهرة في الأعلى
      const c = Cesium.Cartographic.fromCartesian(s.center);
      s.center = Cesium.Cartesian3.fromRadians(c.longitude, c.latitude - (s.radius / 6_371_000) * 0.9, 0);
    }
    camera.flyToBoundingSphere(s, {
      offset: new Cesium.HeadingPitchRange(D(-12), D(-40), Math.max(s.radius * 2.6, 140_000) * fit()), duration: 3.4, easingFunction: easing,
      maximumHeight: Math.max(s.radius * 4, 900_000),
    });
  };
  const flyPoint = (lon: number, lat: number, range: number, pitch = -32, duration = 3.2) => camera.flyToBoundingSphere(
    new Cesium.BoundingSphere(Cesium.Cartesian3.fromDegrees(lon, lat), 10),
    { offset: new Cesium.HeadingPitchRange(D(-20), D(pitch), range), duration, easingFunction: easing },
  );

  /** يدور حول مركز الشاشة / يميل / يقرّب بسلاسة */
  const orbit = (dHeading: number, dPitch: number, rangeFactor: number) => {
    const center = camera.pickEllipsoid(new Cesium.Cartesian2(scene.canvas.clientWidth / 2, scene.canvas.clientHeight / 2));
    if (!center) { if (rangeFactor < 1) camera.zoomIn(camera.positionCartographic.height * 0.4); else camera.zoomOut(camera.positionCartographic.height * 0.6); scene.requestRender(); return; }
    const range = Cesium.Cartesian3.distance(camera.positionWC, center);
    const pitch = Cesium.Math.clamp(camera.pitch + D(dPitch), D(-89), D(-8));
    camera.flyToBoundingSphere(new Cesium.BoundingSphere(center, 1), {
      offset: new Cesium.HeadingPitchRange(camera.heading + D(dHeading), pitch, Cesium.Math.clamp(range * rangeFactor, 1_500, 14_000_000)),
      duration: 1.1, easingFunction: Cesium.EasingFunction.CUBIC_OUT,
    });
  };

  /* ---------- الاختيار والإبراز ---------- */
  let selected: number | null = null, hovered: number | null = null, cityMode = false;
  const soft = Cesium.Color.fromCssColorString(BRAND.teal).withAlpha(0.035);
  const paint = () => {
    regionEntities.forEach((list, i) => list.forEach((e) => {
      (e.polygon!.material as unknown) = i === selected ? (cityMode ? soft : active) : i === hovered && !cityMode ? hover : idle;
    }));
    scene.requestRender();
  };
  const selectRegion = (i: number | null, fly = true) => {
    selected = i; cityMode = false; paint(); events.onSelectRegion(i);
    if (i === null) { if (fly) flyHome(2.6); } else if (fly) flyRegion(i);
  };

  /* ---------- التفاعل ---------- */
  const handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
  const pickProps = (p: CesiumNS.Cartesian2) => {
    const picked = scene.pick(p);
    const e = picked?.id as CesiumNS.Entity | undefined;
    return e?.properties ? e.properties.getValue(Cesium.JulianDate.now()) as Record<string, unknown> : null;
  };
  handler.setInputAction((m: { position: CesiumNS.Cartesian2 }) => {
    const p = pickProps(m.position);
    if (!p) return;
    if (p.kind === "region") selectRegion(p.index as number);
    else if (p.kind === "city") { selected = p.region as number; cityMode = true; paint(); events.onSelectRegion(selected); flyPoint(p.lon as number, p.lat as number, 26_000); }
    else if (p.kind === "center") { const c = centers.find((x) => x.id === p.id); if (c) { cityMode = true; paint(); events.onSelectCenter(c); flyPoint(c.longitude, c.latitude, 1_800, -28); } }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
  let lastMove = 0;
  handler.setInputAction((m: { endPosition: CesiumNS.Cartesian2 }) => {
    const now = performance.now(); if (now - lastMove < 60) return; lastMove = now;
    const p = pickProps(m.endPosition);
    const h = p && p.kind === "region" ? (p.index as number) : null;
    scene.canvas.style.cursor = p ? "pointer" : "";
    if (h !== hovered) { hovered = h; paint(); events.onHoverRegion(h); }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

  // تفعيل/تعطيل التحكم بالكاميرا لمنع التعارض مع تمرير الصفحة
  const ctrl = scene.screenSpaceCameraController;
  ctrl.minimumZoomDistance = 800; ctrl.maximumZoomDistance = 22_000_000;
  ctrl.inertiaSpin = 0.85; ctrl.inertiaTranslate = 0.85; ctrl.inertiaZoom = 0.7;
  const setInteractive = (on: boolean) => {
    ctrl.enableInputs = on;
    scene.canvas.style.touchAction = on ? "none" : "pan-y";
  };
  setInteractive(false);

  /* ---------- حلقة الرسم الموفّرة (Request Render Mode) ---------- */
  let visible = false, raf = 0, last = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fps = lowPower ? 20 : 30;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden || reduce) return;
    if (now - last >= 1000 / fps) { last = now; scene.requestRender(); }
  };
  raf = requestAnimationFrame(tick);

  // البداية: المملكة كاملة من ارتفاع شاهق ثم هبوط بزاوية مائلة
  camera.setView({ destination: Cesium.Cartesian3.fromDegrees(45, 18, 16_000_000) });
  let introDone = false;

  return {
    Cesium, viewer, centers,
    setVisible(v: boolean) {
      visible = v;
      if (v && !introDone) { introDone = true; flyHome(4); }
      if (!v) setInteractive(false);
      scene.requestRender();
    },
    setInteractive,
    selectRegion,
    flyToCity: (lon: number, lat: number) => { cityMode = true; paint(); flyPoint(lon, lat, 26_000); },
    flyToCenter: (c: TrainingCenter) => { cityMode = true; paint(); events.onSelectCenter(c); flyPoint(c.longitude, c.latitude, 1_800, -28); },
    home: () => selectRegion(null),
    zoom: (inward: boolean) => orbit(0, 0, inward ? 0.5 : 1.9),
    rotate: (deg: number) => orbit(deg, 0, 1),
    tilt: (deg: number) => orbit(0, deg, 1),
    setStreets(on: boolean) { osm.show = on; scene.requestRender(); },
    hasGoogle: !!google,
    setBuildings(on: boolean) { if (google) { google.show = on; scene.globe.show = !on; scene.requestRender(); } },
    destroy() {
      cancelAnimationFrame(raf);
      handler.destroy();
      if (!arcs.isDestroyed()) scene.primitives.remove(arcs);
      if (!viewer.isDestroyed()) viewer.destroy();
    },
  };
}

export type SaudiMap = Awaited<ReturnType<typeof createSaudiMap>>;
