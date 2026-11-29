import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${site.domain}`;
  return ["", "/register/student", "/register/company"].map((p) => ({ url: base + p, lastModified: new Date() }));
}
