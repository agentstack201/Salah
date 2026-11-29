import * as THREE from "three";

/* =====================================================================
   مشهد ثلاثي الأبعاد: الكرة الأرضية بصور أقمار NASA (Blue Marble)
   ثم اقتراب سينمائي إلى المملكة وإبراز المناطق الـ 13 بحدودها الحقيقية.
   يُستخدم في الموقع (تفاعلي) وفي توليد الفيديو (زمن محدد لكل إطار).
   ===================================================================== */

export type GlobeOptions = {
  quality: "high" | "web";
  transparent?: boolean;
  onHover?: (region: string | null, x: number, y: number) => void;
};

type Region = { name: string; polys: number[][][] };
type Geo = { regions: Region[]; outline: number[][][] };

// حدود صورة الجزيرة العربية عالية الدقة
const B = { lon0: 30, lon1: 62, lat0: 10, lat1: 36 };

export const CITIES: [string, number, number][] = [
  ["الرياض", 46.72, 24.69], ["جدة", 39.17, 21.54], ["المدينة المنورة", 39.61, 24.47], ["الدمام", 50.1, 26.43],
  ["بريدة", 43.97, 26.33], ["أبها", 42.5, 18.22], ["تبوك", 36.57, 28.38], ["حائل", 41.69, 27.52],
  ["عرعر", 41.04, 30.98], ["جازان", 42.55, 16.89], ["نجران", 44.13, 17.49], ["الباحة", 41.47, 20.01], ["سكاكا", 40.21, 29.97],
];

const D2R = Math.PI / 180;
export function llToVec(lat: number, lon: number, r = 1) {
  const phi = (lon + 180) * D2R, th = (90 - lat) * D2R;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------- الشيدرات ---------- */
const lightGLSL = /* glsl */ `
  uniform vec3 uSun; uniform float uFocus;
  vec3 shade(vec3 col, vec3 n, vec3 v) {
    float d = dot(n, uSun);
    float day = smoothstep(-0.15, 0.35, d);
    vec3 night = col * vec3(0.10, 0.13, 0.22);
    vec3 c = mix(night, col * (0.5 + 0.55 * max(d, 0.0)), day);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    c += vec3(0.25, 0.55, 1.0) * rim * 0.35;
    return c;
  }
  vec3 dim(vec3 c) {
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    vec3 cold = vec3(g) * vec3(0.42, 0.56, 0.78) * 0.5;
    return mix(c, cold, uFocus * 0.85);
  }
`;
const sphereVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main() {
    vUv = uv; vN = normalize(position);
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export async function createGlobe(canvas: HTMLCanvasElement, opts: GlobeOptions) {
  const hi = opts.quality === "high";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !!opts.transparent, preserveDrawingBuffer: hi });
  renderer.setPixelRatio(hi ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.01, 200);

  const loader = new THREE.TextureLoader();
  const load = (u: string) => new Promise<THREE.Texture>((res, rej) => loader.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, rej));
  const [earthTex, arabTex, geo] = await Promise.all([
    load(hi ? "/geo/earth-8k.jpg" : "/geo/earth-4k.jpg"),
    load(hi ? "/geo/arabia-4k.jpg" : "/geo/arabia-2k.jpg"),
    fetch("/geo/sau.json").then((r) => r.json() as Promise<Geo>),
  ]);
  await document.fonts.load('700 48px "Almarai"').catch(() => {});

  const sun = llToVec(30, 25).normalize();
  const shared = { uSun: { value: sun }, uFocus: { value: 0 }, uTime: { value: 0 } };

  /* ---- الكرة الأرضية ---- */
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 160, 120),
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uMap: { value: earthTex } },
      vertexShader: sphereVert,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        ${lightGLSL}
        void main() {
          vec3 v = normalize(cameraPosition - vW);
          vec3 c = texture2D(uMap, vUv).rgb;
          gl_FragColor = vec4(shade(dim(c), vN, v), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(earth);

  /* ---- أقنعة المناطق (معرّف المنطقة + الحدود + التوهج) ---- */
  const MW = hi ? 4096 : 2048, MH = Math.round(MW * 26 / 32);
  const toPx = (lon: number, lat: number): [number, number] => [((lon - B.lon0) / (B.lon1 - B.lon0)) * MW, ((B.lat1 - lat) / (B.lat1 - B.lat0)) * MH];
  const mk = () => { const c = document.createElement("canvas"); c.width = MW; c.height = MH; return c; };
  const path = (ctx: CanvasRenderingContext2D, polys: number[][][]) => {
    ctx.beginPath();
    for (const ring of polys) ring.forEach(([lo, la], i) => { const [x, y] = toPx(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath();
  };
  const idC = mk(), idX = idC.getContext("2d", { willReadFrequently: true })!;
  idX.imageSmoothingEnabled = false;
  geo.regions.forEach((r, i) => { idX.fillStyle = `rgb(${(i + 1) * 16},0,0)`; path(idX, r.polys); idX.fill(); });
  const idData = idX.getImageData(0, 0, MW, MH).data;

  const lineC = mk(), lx = lineC.getContext("2d")!;
  lx.fillStyle = "#000"; lx.fillRect(0, 0, MW, MH);
  lx.globalCompositeOperation = "lighter";
  // R: توهج الحدود الخارجية
  lx.filter = `blur(${hi ? 14 : 8}px)`; lx.strokeStyle = "rgb(255,0,0)"; lx.lineWidth = hi ? 14 : 8;
  path(lx, geo.outline); lx.stroke();
  lx.filter = "none";
  // G: حدود المناطق الداخلية
  lx.strokeStyle = "rgb(0,255,0)"; lx.lineWidth = hi ? 2.4 : 1.5;
  geo.regions.forEach((r) => { path(lx, r.polys); lx.stroke(); });
  // B: الحد الخارجي الحاد
  lx.strokeStyle = "rgb(0,0,255)"; lx.lineWidth = hi ? 4 : 2.6;
  path(lx, geo.outline); lx.stroke();

  const idTex = new THREE.CanvasTexture(idC); idTex.minFilter = idTex.magFilter = THREE.NearestFilter; idTex.generateMipmaps = false;
  const lineTex = new THREE.CanvasTexture(lineC); lineTex.anisotropy = 8;

  const patchU = {
    ...shared, uMap: { value: arabTex }, uId: { value: idTex }, uLine: { value: lineTex },
    uBorder: { value: 0 }, uReveal: { value: 0 }, uHover: { value: -1 }, uRegionsOn: { value: 0 },
  };
  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(1.0006, 220, 180, (B.lon0 + 180) * D2R, (B.lon1 - B.lon0) * D2R, (90 - B.lat1) * D2R, (B.lat1 - B.lat0) * D2R),
    new THREE.ShaderMaterial({
      uniforms: patchU, transparent: true, depthWrite: false,
      vertexShader: sphereVert,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap, uId, uLine; uniform float uBorder, uReveal, uHover, uRegionsOn, uTime;
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        ${lightGLSL}
        void main() {
          vec3 v = normalize(cameraPosition - vW);
          vec3 c = texture2D(uMap, vUv).rgb;
          float id = floor(texture2D(uId, vUv).r * 255.0 / 16.0 + 0.5) - 1.0;
          vec3 ln = texture2D(uLine, vUv).rgb;
          vec3 gold = vec3(0.98, 0.80, 0.42);
          vec3 col;
          if (id < 0.0) {
            col = dim(c);
          } else {
            // داخل المملكة: ألوان أدفأ وأوضح
            vec3 warm = pow(c, vec3(1.12)) * vec3(1.05, 1.0, 0.92);
            float rv = clamp(uReveal - id, 0.0, 1.0);
            float flash = rv * (1.0 - clamp(uReveal - id - 1.0, 0.0, 1.0));
            vec3 green = vec3(0.10, 0.85, 0.62);
            col = mix(warm, warm * 0.8 + green * 0.2, rv * 0.5 * uRegionsOn);
            col += green * flash * 0.22;
            if (abs(id - uHover) < 0.5) col = mix(col, col * 0.6 + green * 0.55, 0.65);
          }
          col = mix(col, vec3(1.0, 0.95, 0.85), ln.g * 0.55 * uRegionsOn);
          col += gold * ln.r * 0.45 * uBorder;
          col = mix(col, gold * 1.15, ln.b * uBorder);
          col = shade(col, vN, v);
          // تلاشي الحواف لدمج الصورة عالية الدقة مع الكرة
          float e = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) * smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.93, vUv.y);
          gl_FragColor = vec4(col, e);
          #include <colorspace_fragment>
        }`,
    }),
  );
  patch.renderOrder = 1;
  scene.add(patch);

  /* ---- الغلاف الجوي ---- */
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.09, 96, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix*p; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vP; void main(){ float i = pow(clamp(0.66 - dot(vN, vec3(0.0,0.0,1.0)), 0.0, 1.0), 2.6); gl_FragColor = vec4(vec3(0.32,0.66,1.0)*i*0.9, 1.0); }`,
    }),
  );
  scene.add(atmo);

  /* ---- النجوم ---- */
  {
    const n = hi ? 5000 : 2500, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 30);
      pos.set([v.x, v.y, v.z], i * 3);
      const b = 0.4 + Math.random() * 0.6; col.set([b, b, b * (0.9 + Math.random() * 0.2)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    if (!opts.transparent) scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: hi ? 0.09 : 0.07, vertexColors: true, transparent: true, opacity: 0.85 })));
  }

  /* ---- المدن: علامات + حلقات نابضة + أسماء ---- */
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,240,200,1)"); g.addColorStop(0.4, "rgba(240,200,110,.35)"); g.addColorStop(1, "rgba(240,200,110,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const ringTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
    x.strokeStyle = "rgba(110,231,200,1)"; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.stroke(); return new THREE.CanvasTexture(c);
  })();
  const labelTex = (text: string, big: boolean) => {
    const c = document.createElement("canvas"); const s = 2; c.width = 512 * s; c.height = 120 * s; const x = c.getContext("2d")!;
    x.scale(s, s); x.font = `700 ${big ? 46 : 38}px Almarai, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl";
    x.shadowColor = "rgba(0,0,0,.85)"; x.shadowBlur = 14; x.lineWidth = 7; x.strokeStyle = "rgba(5,13,26,.75)";
    x.strokeText(text, 256, 60); x.fillStyle = big ? "#f2d595" : "#ffffff"; x.fillText(text, 256, 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const cityObjs = CITIES.map(([name, lon, lat], i) => {
    const p = llToVec(lat, lon, 1.002);
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    dot.position.copy(p); dot.renderOrder = 3; scene.add(dot);
    const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(p); ring.renderOrder = 3; scene.add(ring);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(name, i === 0), transparent: true, depthWrite: false, depthTest: false }));
    label.position.copy(llToVec(lat + 0.75, lon, 1.004)); label.center.set(0.5, 0.2); label.renderOrder = 4; scene.add(label);
    return { dot, ring, label, i };
  });

  /* ---- أقواس الربط من الرياض ---- */
  const hub = llToVec(CITIES[0][2], CITIES[0][1], 1.002);
  const arcMats: THREE.ShaderMaterial[] = [];
  CITIES.slice(1).forEach((c) => {
    const b = llToVec(c[2], c[1], 1.002);
    const mid = hub.clone().add(b).multiplyScalar(0.5);
    mid.setLength(1 + hub.distanceTo(b) * 0.32);
    const curve = new THREE.QuadraticBezierCurve3(hub, mid, b);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uP: { value: 0 }, uTime: shared.uTime, uOff: { value: Math.random() } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uP, uTime, uOff; varying vec2 vUv;
        void main(){ if (vUv.x > uP) discard;
          float head = smoothstep(0.12, 0.0, abs(vUv.x - fract(uTime*0.35 + uOff)));
          float tip = smoothstep(0.08, 0.0, uP - vUv.x) * step(uP, 0.999);
          vec3 c = vec3(0.95,0.76,0.38)*0.55 + vec3(1.0,0.92,0.75)*(head*0.9 + tip*1.2);
          gl_FragColor = vec4(c, 0.75); }`,
    });
    arcMats.push(m);
    const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, hi ? 0.0008 : 0.0013, 6), m); arc.renderOrder = 2; scene.add(arc);
  });

  /* ---- مسار الكاميرا ---- */
  let aspect = 16 / 9;
  const camAt = (t: number) => {
    const a = ease(seg(t, 0, 7.2));
    const lat = lerp(12, 23.2, a), lon = lerp(10 + t * 1.4, 45.2, a);
    const fit = aspect < 1.35 ? 1.35 / aspect : 1;
    const close = lerp(1.47, 1.4, seg(t, 7, 22));
    const dist = lerp(3.6, 1 + (close - 1) * fit, a);
    const tilt = lerp(0, 9, ease(seg(t, 3, 9)));
    const drift = Math.sin(t * 0.25) * 0.8 * seg(t, 8, 12);
    return { lat, lon: lon + drift, dist, tilt };
  };
  let parX = 0, parY = 0;
  const placeCamera = (t: number) => {
    const c = camAt(t);
    const target = llToVec(c.lat + parY, c.lon + parX, 1);
    camera.position.copy(llToVec(c.lat - c.tilt + parY, c.lon + parX, c.dist));
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
  };

  /* ---- ضبط كل شيء حسب الزمن t ---- */
  let clock = 0;
  const apply = (t: number, time: number) => {
    shared.uTime.value = time;
    shared.uFocus.value = ease(seg(t, 5, 8.5));
    patchU.uBorder.value = ease(seg(t, 6.2, 8.4));
    patchU.uRegionsOn.value = ease(seg(t, 8.2, 9.2));
    patchU.uReveal.value = seg(t, 8.5, 14) * 14;
    arcMats.forEach((m, i) => (m.uniforms.uP.value = ease(seg(t, 12 + i * 0.18, 13.6 + i * 0.18))));
    placeCamera(t);
    const sc = camera.position.length() - 1;
    cityObjs.forEach(({ dot, ring, label, i }) => {
      const on = ease(seg(t, 9 + i * 0.35, 9.6 + i * 0.35));
      const s = sc * (i === 0 ? 0.045 : 0.03) * on;
      dot.scale.setScalar(s); (dot.material as THREE.SpriteMaterial).opacity = on;
      const ph = (time * 0.6 + i * 0.13) % 1;
      ring.scale.setScalar(sc * 0.028 * (0.5 + ph * 2.2) * on); (ring.material as THREE.SpriteMaterial).opacity = (1 - ph) * 0.7 * on;
      const lo = ease(seg(t, 9.4 + i * 0.35, 10.2 + i * 0.35));
      label.scale.set(sc * 0.19, sc * 0.0445, 1).multiplyScalar(i === 0 ? 1.15 : 1); (label.material as THREE.SpriteMaterial).opacity = lo;
    });
    renderer.render(scene, camera);
  };

  const setSize = (w: number, h: number) => {
    aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
  };

  /* ---- التفاعل (للموقع) ---- */
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  let hoverName: string | null = null;
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    parX = -ndc.x * 0.8; parY = -ndc.y * 0.5;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(patch)[0];
    let id = -1;
    if (hit?.uv) {
      const px = Math.floor(hit.uv.x * MW), py = Math.floor((1 - hit.uv.y) * MH);
      id = Math.round(idData[(py * MW + px) * 4] / 16) - 1;
    }
    patchU.uHover.value = id;
    const name = id >= 0 ? geo.regions[id].name : null;
    if (name !== hoverName || name) opts.onHover?.(name, e.clientX - r.left, e.clientY - r.top);
    hoverName = name;
    canvas.style.cursor = name ? "pointer" : "default";
  };
  const onLeave = () => { patchU.uHover.value = -1; parX = parY = 0; hoverName = null; opts.onHover?.(null, 0, 0); };

  let raf = 0, start = 0, running = false, timeline = 0;
  const loop = (now: number) => {
    if (!start) start = now;
    clock = (now - start) / 1000;
    timeline = Math.min(clock * 1.15, 16);
    apply(timeline, clock);
    raf = requestAnimationFrame(loop);
  };

  return {
    seek: (t: number) => apply(t, t),
    setSize,
    play() {
      if (running) return; running = true; start = 0;
      canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    },
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() { if (!running) { running = true; const off = clock; start = performance.now() - off * 1000; raf = requestAnimationFrame(loop); } },
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerleave", onLeave);
      renderer.dispose();
    },
  };
}
