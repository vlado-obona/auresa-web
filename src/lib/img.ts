// Responzívne obrázky: z manifestu (scripts/img-variants.mjs) poskladá srcset + width/height.
// Použitie: <img {...img('/images/x.webp', '(max-width: 900px) 100vw, 33vw')} alt="…" loading="lazy" />
// Ak manifest chýba (napr. dev bez predbehu skriptu) alebo obrázok v ňom nie je,
// vráti len { src } — stránka funguje rovnako ako predtým, len bez srcsetu.
import fs from 'node:fs';
import path from 'node:path';

const WIDTHS = [480, 800, 1200];
let manifest: Record<string, { w: number; h: number }> | null = null;

function load() {
  if (manifest) return manifest;
  try {
    const p = path.join(process.cwd(), 'src', 'data', 'img-manifest.generated.json');
    manifest = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    manifest = {};
  }
  return manifest!;
}

export function img(src: string, sizes?: string) {
  const m = load()[src];
  if (!m || !src.startsWith('/images/')) return { src };
  const rel = src.slice('/images/'.length).replace(/\.[^.]+$/, '.webp');
  const variants = WIDTHS.filter((w) => w < m.w).map((w) => `/images/_w/${w}/${rel} ${w}w`);
  const out: Record<string, string | number> = { src, width: m.w, height: m.h };
  if (variants.length) {
    out.srcset = [...variants, `${src} ${m.w}w`].join(', ');
    if (sizes) out.sizes = sizes;
  }
  return out;
}
