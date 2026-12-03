# Asset Sources & Brand Provenance — CEO Perfume Storefront

**Access & Verification Date:** 2026-12-03  
**Project Status:** Interactive 3D Scroll-Driven Storefront Demo for **CEO — Office Perfume for Men by Al Jayyid Galleria**

---

## 1. Brand Identification Gate (Verified)

Two distinct fragrances share the "CEO" name in global markets:
1. **CEO — Office Perfume for Men by Al Jayyid Galleria (Karachi, Pakistan)** — **SELECTED / VERIFIED TARGET**
2. **CEO Man Luxury Perfume by Bella Vita Luxury (India)** — **EXCLUDED** (distinct bottle, packaging, notes, USD pricing, and unrelated brand).

None of Bella Vita Luxury's product names, notes, bottle designs, or prices are used anywhere in this codebase.

### Official Primary Sources Inspected
- **Primary Product Offer Page:** `https://aljayyidgalleria.com/pages/ceo-deal` (HTTP 200, accessed `2026-12-03`)
- **Secondary Campaign Page:** `https://aljayyidgalleria.com/pages/ceobestdeal-v2` (HTTP 200, accessed `2026-12-03`)
- **Brand Home:** `https://aljayyidgalleria.com/` (HTTP 200, accessed `2026-12-03`)

---

## 2. Verified Product Facts (Al Jayyid Galleria CEO)

- **Exact Product Name:** `CEO — Office Perfume for Men` (bottle label reads `C.E.O`; box reads `EXTRAIT DE PARFUM`, motto `"SCENTED PROMISES, EXCEEDING REALITIES"`).
- **Origin & Retail Presence:** Formulated, bottled, and sold by **Al Jayyid Galleria** (Founder: M. Afnan / Afnan Siddiqui), Karachi, Pakistan (Tariq Road PECHS & Millennium Mall Gulshan-e-Iqbal outlets; WhatsApp `0336-8485804`).
- **Bottle Geometry & Materials (visually verified from official photography & customer gallery):**
  - Cylindrical crystal-clear heavy glass flacon with thick solid glass base (~22% of glass body height) and a **radial fluted sunburst punt** molded into the base floor.
  - Warm champagne-gold / amber fragrance liquid inside with subtle curved transparent dip tube.
  - Matte charcoal-black wrap-around shoulder band label (`#15161A`):
    - **50ML label edition:** Metallic gold serif `C.E.O` over white sans-serif `INSPIRED BY / OFFICE FOR MEN`.
    - **100ML label edition:** Metallic gold serif `C.E.O` over white sans-serif `SIGNATURE BY / AFNAN` with a two-tier stepped black shoulder collar.
    - Lower front glass monogram print: `AJ™ / AL JAYYID GALLERIA.`
  - **Cap & Atomizer Construction:** Glossy obsidian-black cylindrical **removable push-on cap** (`Cap`) covering a stepped black collar (`Neck`) and black spray nozzle head (`Atomizer`). **Magnetic cap is NOT claimed on official pages** and is explicitly omitted from product claims; modeled as a physical push-on cap.
- **Verified Note Pyramid:**
  - **Top Notes:** Bergamot, Lemon, Lavender
  - **Heart Notes:** Sage, Violet, Nutmeg
  - **Base Notes:** Musk, Amber, Woods
- **Verified Performance & Delivery Terms:**
  - Longevity: `8–10 hours` on skin (longer on clothes); strong opening projection for first 2 hours, recommended `2–3 sprays` for office settings.
  - **Sizes & Official Pricing:**
    - `50ML` — **Rs. 2,999** (listed compare-at Rs. 3,500; `+ Rs. 300` delivery on `/pages/ceo-deal`; campaign variant on `/pages/ceobestdeal-v2` lists `Rs. 2,799` all-inclusive with auto-applied Rs. 500 promo).
    - `100ML` — **Rs. 5,499** (listed compare-at Rs. 7,000; **FREE delivery**, Best Value on `/pages/ceo-deal`; campaign variant lists `Rs. 4,999` all-inclusive).
  - Delivery: Karachi within `24 hours`; rest of Pakistan within `4 working days` (Leopards / PostEx / Trax). `30-day returns & 100% refund warranty`.

---

## 3. Asset Provenance & Licensing Compliance

All scraped manufacturer images from `aljayyidgalleria.com` were used **strictly as visual references during research** and are **NOT redistributed or shipped** inside this repository. Every shipped runtime asset is **100% originally authored or synthesized for this project**:

| Asset Path | Format & Resolution | Origin & Provenance | Purpose |
|---|---|---|---|
| `public/models/ceo-bottle.glb` | Binary glTF 2.0 (`.glb`) | Original multi-mesh 3D CAD/procedural model built in Python (`trimesh`) from verified bottle proportions; separate named meshes: `BottleGlass`, `Liquid`, `Atomizer`, `Cap`, `Label`, `Neck`, `InnerSeal` | Live interactive Three.js 3D hero & scroll scene |
| `public/assets/textures/label-50ml-4k.webp` / `.png` | 4096×1024 WebP + PNG | Original 4K typographic & gold-foil decal + roughness/metalness/normal maps matching verified 50ML `C.E.O / INSPIRED BY OFFICE FOR MEN` band | PBR bottle label texture (50ML) |
| `public/assets/textures/label-100ml-4k.webp` / `.png` | 4096×1024 WebP + PNG | Original 4K typographic & gold-foil decal + roughness/metalness/normal maps matching verified 100ML `C.E.O / SIGNATURE BY AFNAN` band | PBR bottle label texture (100ML) |
| `public/assets/textures/glass-monogram-4k.png` | 2048×1024 Alpha PNG | Original high-resolution `AJ™ / AL JAYYID GALLERIA.` glass print decal | Lower glass silkscreen emblem |
| `public/assets/textures/box-cover-4k.webp` | 2048×2048 WebP | Original matte black diagonal-ribbed packaging surface matching verified `EXTRAIT DE PARFUM` box | Packaging diorama / studio render |
| `public/assets/renders/ceo-hero-front-4k.png` & `.webp` | 3840×2160 Transparent PNG / WebP | Original 4K studio WebGL2 PBR render generated directly from `ceo-bottle.glb` | WebGL fallback render & hero poster |
| `public/assets/renders/ceo-atomizer-macro-4k.webp` & `.png` | 3840×2160 Alpha WebP / PNG | Original 4K studio WebGL2 PBR render with cap lifted revealing `Atomizer` & `Neck` | Section 3 craft detail & gallery |
| `public/assets/renders/ceo-studio-obsidian-4k.webp` & `.png` | 3840×2160 WebP / PNG | Original 4K studio WebGL2 PBR composition on dark slate with packaging box | Section 4 collection gallery |
| `public/assets/renders/ceo-duo-sizes-4k.webp` & `.png` | 3840×2160 WebP / PNG | Original 4K studio WebGL2 PBR side-by-side render of 50ML & 100ML bottles | Variant comparison gallery |
| `public/assets/renders/ceo-base-flute-4k.webp` & `.png` | 3840×2160 WebP / PNG | Original 4K studio WebGL2 PBR tilted macro showcasing radial fluted base punt | Craft detail gallery |
| `public/assets/notes/note-top-citrus-lavender.webp` | High-res WebP + PNG | Original AI-generated bespoke macro still life (Bergamot, Lemon, Lavender on dark obsidian) | Section 2 Top Notes visual |
| `public/assets/notes/note-heart-sage-nutmeg.webp` | High-res WebP + PNG | Original AI-generated bespoke macro still life (Sage, Violet, Nutmeg on dark obsidian) | Section 2 Heart Notes visual |
| `public/assets/notes/note-base-amber-woods.webp` | High-res WebP + PNG | Original AI-generated bespoke macro still life (Warm Amber resin, Dark Woods, Musk mist on obsidian) | Section 2 Base Notes visual |

---

## 4. Typography & Libraries

- **Fonts (Google Fonts, SIL Open Font License):** `Cormorant Garamond` (editorial serif headings & numerals) and `Manrope` (clean UI & commerce controls).
- **3D & Scroll Stack:** `three` (MIT), `lenis` (MIT), `react` & `react-dom` (MIT), `lucide-react` (ISC), `tailwindcss` (MIT).
- **Environment Lighting:** Synthesized in-memory via Three.js `PMREMGenerator` studio softbox rig (no external unverified HDRI binary dependencies).
