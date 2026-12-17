// Build-time responzívne varianty obrázkov z public/images (PageSpeed: „Properly size images").
// - Pre každý obrázok vyrobí zmenšené WebP varianty do public/images/_w/<šírka>/<cesta>.webp
//   (len šírky menšie ako originál; existujúce a aktuálne varianty preskočí).
// - Zapíše manifest rozmerov (src → {w,h}) do src/data/img-manifest.generated.json,
//   z ktorého helper src/lib/img.ts skladá srcset + width/height.
// Originály sa NEMENIA (Decap CMS ďalej nahráva do public/images/realizacie).
// Výstupy sú v .gitignore — generujú sa pri každom `npm run build` / `npm run dev`.
import fs from 'node:fs';
import path from 'node:path';
// sharp je optionalDependency Astra (nainštaluje sa s npm ci). Ak by chýbal, build nespadne:
// manifest bude prázdny a stránky sa vyrenderujú ako doteraz (bez srcset).
let sharp;
try { sharp = (await import('sharp')).default; } catch {
  console.warn('[img-variants] sharp nie je dostupný — preskakujem varianty (web ostáva bez srcset)');
  fs.mkdirSync(path.join(process.cwd(), 'src', 'data'), { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'img-manifest.generated.json'), '{}');
  process.exit(0);
}

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'public', 'images');
const OUT_DIR = path.join(IMG_DIR, '_w');
const MANIFEST = path.join(ROOT, 'src', 'data', 'img-manifest.generated.json');
export const WIDTHS = [480, 800, 1200];
const EXT = new Set(['.webp', '.jpg', '.jpeg', '.png']);

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (p !== OUT_DIR) out.push(...walk(p)); }
    else if (EXT.has(path.extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}

const files = walk(IMG_DIR);
const manifest = {};
let made = 0;
const t0 = Date.now();

for (const file of files) {
  const rel = path.relative(IMG_DIR, file).split(path.sep).join('/');
  const src = '/images/' + rel;
  let meta;
  try { meta = await sharp(file).metadata(); } catch { continue; }
  const w = meta.width, h = meta.height;
  if (!w || !h) continue;
  manifest[src] = { w, h };
  const srcMtime = fs.statSync(file).mtimeMs;
  for (const W of WIDTHS) {
    if (W >= w) continue;
    const out = path.join(OUT_DIR, String(W), rel.replace(/\.[^.]+$/, '.webp'));
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcMtime) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(file).resize({ width: W }).webp({ quality: 74, effort: 4 }).toFile(out);
    made++;
  }
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest));
console.log(`[img-variants] ${files.length} obrázkov, ${made} nových variantov, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
