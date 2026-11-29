import { regions } from "@/lib/site";

// حدود تقريبية للمملكة (خط الطول، خط العرض) — تُعرض كخريطة نقطية تقنية
const outline: [number, number][] = [
  [34.95, 29.36], [36.07, 29.2], [36.5, 29.5], [37.5, 30.0], [38.0, 30.5], [37.0, 31.5],
  [39.2, 32.15], [40.4, 31.9], [42.0, 31.1], [44.7, 29.2], [46.5, 29.1], [47.7, 28.5],
  [48.4, 28.55], [48.8, 27.7], [49.3, 27.1], [50.1, 26.7], [50.2, 25.9], [50.6, 25.0],
  [50.8, 24.75], [51.6, 24.25], [52.6, 22.95], [55.2, 22.7], [55.67, 22.0], [55.0, 20.0],
  [52.0, 19.0], [49.1, 18.6], [48.2, 18.15], [47.0, 16.95], [46.3, 17.2], [45.2, 17.43],
  [44.1, 17.4], [43.4, 17.5], [43.1, 17.0], [42.8, 16.4], [42.6, 16.8], [42.3, 17.5],
  [41.2, 19.0], [40.2, 20.2], [39.1, 21.5], [39.0, 22.5], [38.4, 23.8], [37.5, 24.3],
  [37.2, 25.0], [36.5, 26.0], [35.6, 27.3], [35.1, 28.1], [34.6, 28.1], [34.8, 28.9],
];

const W = 121, H = 100;
const LON0 = 34.2, LON1 = 56.0, LAT0 = 16.0, LAT1 = 32.5;
const px = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const py = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;
const poly = outline.map(([lo, la]) => [px(lo), py(la)] as const);

function inside(x: number, y: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const STEP = 1.9;
const dots: [number, number][] = [];
for (let y = STEP / 2; y < H; y += STEP)
  for (let x = STEP / 2; x < W; x += STEP) if (inside(x, y)) dots.push([x, y]);

const hub = regions[0];
const hx = px(hub.lon), hy = py(hub.lat);

export function SaudiMap() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="خريطة تغطية المنصة لمناطق المملكة">
      <defs>
        <radialGradient id="map-glow" cx="55%" cy="45%" r="60%">
          <stop offset="0" stopColor="#2dd4aa" stopOpacity=".9" />
          <stop offset="1" stopColor="#2dd4aa" stopOpacity=".25" />
        </radialGradient>
      </defs>
      <path
        d={"M" + poly.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L") + "Z"}
        fill="rgb(45 212 170 / 0.05)"
        stroke="rgb(45 212 170 / 0.35)"
        strokeWidth=".35"
      />
      <g fill="url(#map-glow)">
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r=".42" />
        ))}
      </g>
      <g stroke="#e6bf6a" strokeWidth=".3" fill="none" strokeLinecap="round" opacity=".75">
        {regions.slice(1).map((r) => {
          const x = px(r.lon), y = py(r.lat);
          const mx = (x + hx) / 2, my = Math.min(y, hy) - 8;
          return <path key={r.name} className="draw" d={`M${hx},${hy} Q${mx},${my} ${x},${y}`} strokeDasharray="1.2 1.2" />;
        })}
      </g>
      {regions.map((r, i) => {
        const x = px(r.lon), y = py(r.lat);
        return (
          <g key={r.name}>
            <circle cx={x} cy={y} r="1.4" fill="#2dd4aa" className="pulse-ring" style={{ animationDelay: `${i * 0.2}s` }} />
            <circle cx={x} cy={y} r={i === 0 ? 1.6 : 1.1} fill={i === 0 ? "#e6bf6a" : "#fff"} stroke="#0b1f3a" strokeWidth=".3" />
            <text x={x} y={y - 2.4} textAnchor="middle" fontSize="2.6" fill="#fff" fontWeight={600} style={{ paintOrder: "stroke", stroke: "#071426", strokeWidth: 0.8 }}>
              {r.city}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
