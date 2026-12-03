# CEO — Office Perfume for Men | Interactive 3D Storefront

An editorial luxury 3D commerce experience built for **CEO — Office Perfume for Men** by **Al Jayyid Galleria** (Karachi, Pakistan), featuring photorealistic dual-edition 3D flacons (`50ML` & `100ML`), 4K studio stills, 3 rebuilt MP4/WebM reels, unrestricted native page scrolling, and automatic natural-speed viewport playback.

> **Interactive Storefront Demo Notice:** All cart, subtotal, and checkout simulation steps run strictly locally in browser storage with no live payment capture or backend fulfillment. Verified brand identity, notes, variants, and pricing were captured from `https://aljayyidgalleria.com/products/c-e-o-ofm`, `https://aljayyidgalleria.com/pages/ceo-deal`, and `https://aljayyidgalleria.com/pages/ceobestdeal-v2` (see [`ASSET_SOURCES.md`](./ASSET_SOURCES.md)).

---

## Architecture & Product Reconstruction Mapping

| Component | CEO Perfume Implementation |
|---|---|
| Fixed full-screen transparent Three.js canvas | Fixed full-viewport `BottleCanvas` (`alpha: true`, calibrated `ACESFilmic` studio lighting) with adaptive DPR & WebGL fallback |
| Dual-edition physical GLB silhouettes | Distinct `public/models/ceo-bottle-100ml.glb` (full stepped shoulder collar, smooth base, Signature by Afnan) & `ceo-bottle-50ml.glb` (exposed shoulder, slim cap, 36-flute sunburst base, Office for Men) |
| Section 1 (Hero centered flacon + edition switcher) | Centered seated crystal flacon with visible curved dip tube, gold serif `C.E.O` foil label, `Explore Fragrance` / `Shop CEO` anchors, 50ML/100ML switcher, drag & `←`/`→` 360° controls |
| Section 2 (Copy left, bottle large right + curved marquee) | Copy left with 3 verified fragrance pyramid tiers (Top: Bergamot/Lemon/Lavender, Heart: Sage/Violet/Nutmeg, Base: Musk/Amber/Woods) + `CurvedFragranceRibbon` |
| Section 3 (Bottle left, copy right + natural-speed cap reveal) | Bottle glides left (`x < 0`); `IntersectionObserver` triggers natural-speed 1.15s vertical cap lift & nozzle reveal holding final open pose while in view (resets on leave), paired with `AutoPlayCinematicVideo` craft reel & manual `Explore Cap` toggle |
| Section 4 (Tilted bottle right, commerce + reels + gallery left) | Sculptural tilted bottle right; left commerce module with 50ML (Rs. 2,999) / 100ML (Rs. 5,499) variants, qty stepper 1–9, demo bag drawer, auto-playing `hero` & `editions` reels, & 4K PBR gallery |
| Unrestricted scroll & playback | Unrestricted native browser scroll (zero wheel hijacking or pinning); `AutoPlayCinematicVideo` (`IntersectionObserver`) starts at `0`, plays `1×`, holds final frame, and resets cleanly on viewport exit |

---

## Verified Product Identity & Assets

- **Brand:** Al Jayyid Galleria (Karachi, Pakistan — Tariq Road & Millennium Mall outlets)
- **Editions Modeled:**
  - **50 ML (`1.7 fl.oz`)** — `Rs. 2,999` (`+ Rs. 300` delivery) — `C.E.O / INSPIRED BY OFFICE FOR MEN` label
  - **100 ML (`3.4 fl.oz`)** — `Rs. 5,499` (FREE delivery) — `C.E.O / SIGNATURE BY AFNAN` label
- **Cap Construction Note:** Verified product photography shows a glossy black cylindrical **push-on cap** (`Atomizer` revealed underneath); magnetic construction is unverified and never claimed.

---

## Local Development & Build

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Module Layout

- `src/three/studioMaterials.ts` — Feathered studio softbox environment (`PMREMGenerator`), Fresnel optical crystal glass shader, Beer-Lambert translucent golden liquid shader (`InnerSeal` dip tube visible inside), and edition material calibration.
- `src/three/poseChoreography.ts` — Responsive desktop/tablet/mobile section pose keyframes, smoothstep easing, and vertical-first cap lift kinematics without atomizer clipping.
- `src/components/BottleCanvas.tsx` — WebGL2 lifecycle, cached dual-edition (`50ml`/`100ml`) GLB loader, raycast pointer drag, keyboard arrow nudges, subtle mist plume, and WebGL-unavailable transparent 4K fallback.
- `src/components/AutoPlayCinematicVideo.tsx` — `IntersectionObserver` video controller with responsive desktop `1080p` / mobile `720p` streams, natural `1.0×` playback holding final frame on completion, reset on exit, and reduced-motion poster mode.
- `src/components/StorySections.tsx` & `src/components/CartDrawer.tsx` — Four full-viewport sections, cinematic reels, 4K lightbox gallery, and localStorage-persisted demo shopping bag.
