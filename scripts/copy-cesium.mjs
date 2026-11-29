// ينسخ ملفات CesiumJS الثابتة (Workers / Assets / Widgets / ThirdParty) إلى public/cesium
// يعمل تلقائياً قبل dev و build — CESIUM_BASE_URL = "/cesium"
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const root = dirname(require.resolve("cesium/package.json"));
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const src = join(root, "Build", "Cesium");
const dest = join(process.cwd(), "public", "cesium");
const stamp = join(dest, ".version");

if (existsSync(stamp) && readFileSync(stamp, "utf8") === version) {
  console.log(`[cesium] public/cesium is up to date (v${version})`);
} else {
  mkdirSync(dest, { recursive: true });
  for (const d of ["Workers", "Assets", "Widgets", "ThirdParty"]) cpSync(join(src, d), join(dest, d), { recursive: true });
  cpSync(join(src, "Cesium.js"), join(dest, "Cesium.js"));
  writeFileSync(stamp, version);
  console.log(`[cesium] copied static assets v${version} → public/cesium`);
}
