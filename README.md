# CEO — Office Perfume for Men | Interactive 3D Scroll-Driven Storefront

An editorial luxury 3D scroll-driven commerce experience built for **CEO — Office Perfume for Men** by **Al Jayyid Galleria** (Karachi, Pakistan), preserving the interaction architecture, section choreography, turntable mechanics, and deterministic reverse scroll scrubbing of the Butterly 3D showcase specification.

> **Interactive Storefront Demo Notice:** All cart, subtotal, and checkout simulation steps run strictly locally in browser storage with no live payment capture or backend fulfillment. Verified brand identity, notes, variants, and pricing were captured from `https://aljayyidgalleria.com/pages/ceo-deal` and `https://aljayyidgalleria.com/pages/ceobestdeal-v2` on `2026-12-03` (see [`ASSET_SOURCES.md`](./ASSET_SOURCES.md)).

---

## Butterly Element → CEO Perfume Replacement Mapping

| Butterly Specification Element | CEO Perfume Implementation |
|---|---|
| Fixed full-screen transparent Three.js canvas | Fixed full-viewport `BottleCanvas` (`alpha: true`) over 4 story sections with adaptive DPR & WebGL fallback |
| Single shared spinning cookie tin | Single continuous multi-mesh `public/models/ceo-bottle.glb` (`BottleGlass`, `Liquid`, `Atomizer`, `Cap`, `Label`, `Neck`, `InnerSeal`, `LabelPrint`) |
| Section 1 (Hero centered tin + drag hint + selector) | Centered heavy-base crystal flacon, intro rise & brief cap flourish, editorial serif `Presence, Bottled.`, `Explore Fragrance` / `Shop CEO` anchors, 50ML/100ML switcher, drag & `←`/`→` hints |
| Section 2 (Copy left, tin large right + curved marquee) | Copy left with 3 verified fragrance pyramid tiers (Top: Bergamot/Lemon/Lavender, Heart: Sage/Violet/Nutmeg, Base: Musk/Amber/Woods) + animated `CurvedFragranceRibbon` |
| Section 3 (Tin left, copy right + lid open + wave strip) | Bottle glides left (`x < 0`), deterministic scroll-linked vertical cap lift & tilt reveal (`evaluateScrollCapOpen`), `Explore Cap` manual override, subtle mist plume pulse, & `SweepingSatinWave` |
| Section 4 (Tilted tin right, commerce module left) | Sculptural tilted bottle right exposing 36-flute radial glass punt; commerce panel left with 50ML (Rs. 2,999) / 100ML (Rs. 5,499) variants, qty stepper 1–9, demo bag drawer, & 4K PBR gallery |
| Smooth scroll & reduced motion | `Lenis` smooth scroll + `prefers-reduced-motion` immediate snap mode & transparent 4K studio fallback |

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

## Architecture

- `src/three/studioMaterials.ts` — High-contrast HDR canvas softbox studio environment (`PMREMGenerator`), Fresnel optical crystal glass shader, golden liquid depth shader, and dynamic 4K label texture switching.
- `src/three/poseChoreography.ts` — Responsive desktop/tablet/mobile section pose keyframes, smoothstep scroll easing, and deterministic cap lift/tilt kinematics without atomizer clipping.
- `src/components/BottleCanvas.tsx` — WebGL2 lifecycle, raycast bottle pointer drag, keyboard arrow nudges, subtle mist plume, and WebGL-unavailable transparent 4K fallback.
- `src/components/StorySections.tsx` & `src/components/CartDrawer.tsx` — Four full-viewport sections, 4K lightbox gallery, and localStorage-persisted demo shopping bag.
