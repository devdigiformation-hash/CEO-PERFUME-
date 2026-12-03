import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Expand,
  Hand,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
  Wind,
  X,
} from 'lucide-react';
import {
  BRAND_INFO,
  CINEMATIC_SEQUENCES,
  CRAFT_SPECS,
  GALLERY_RENDERS,
  GalleryRenderItem,
  PERFUME_VARIANTS,
  SCENT_TIERS,
  VariantId,
  formatPkr,
} from '../data/productData';
import { AutoPlayCinematicVideo } from './AutoPlayCinematicVideo';
import { CurvedFragranceRibbon, SweepingSatinWave } from './MarqueeRibbon';

interface StorySectionsProps {
  selectedVariant: VariantId;
  onSelectVariant: (v: VariantId) => void;
  capOpen: boolean;
  onToggleCap: () => void;
  onTriggerSpray: () => void;
  onAddToCart: (variant: VariantId, qty: number) => void;
  onNavigate: (sectionId: string) => void;
  scrollProgress: number;
  reducedMotion: boolean;
}

export function StorySections({
  selectedVariant,
  onSelectVariant,
  capOpen,
  onToggleCap,
  onTriggerSpray,
  onAddToCart,
  onNavigate,
  scrollProgress,
  reducedMotion,
}: StorySectionsProps) {
  const [qty, setQty] = useState(1);
  const [lightboxItem, setLightboxItem] = useState<GalleryRenderItem | null>(null);
  const activeVariant = PERFUME_VARIANTS[selectedVariant];

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  return (
    <main className="relative z-20">
      {/* ============================================================
          SECTION 1 — HERO: PRESENCE, BOTTLED.
         ============================================================ */}
      <section
        id="hero"
        data-section="0"
        className="relative mx-auto flex min-h-screen max-w-[1400px] flex-col justify-between px-5 pt-24 pb-10 sm:px-8 lg:justify-center lg:pt-24 lg:pb-12"
      >
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-4 lg:gap-6">
          {/* Left Editorial Column */}
          <div className="md:col-span-6 lg:col-span-4 lg:pr-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C7AA78]/30 bg-[#12151D]/80 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C7AA78]" aria-hidden="true" />
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C7AA78]">
                {BRAND_INFO.brandName} · Karachi
              </span>
            </div>

            <h1 className="mt-5 font-editorial text-5xl font-semibold leading-[0.98] tracking-tight text-[#F5F1E9] sm:text-6xl xl:text-7xl">
              Presence,
              <span className="block italic text-[#C7AA78]">Bottled.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F5F1E9]/78 sm:text-base">
              <strong className="font-semibold text-[#F5F1E9]">{BRAND_INFO.productTitle}.</strong>{' '}
              Fresh bergamot, clary sage, and warm golden amber — formulated and bottled in Karachi for an unmistakable 8–10 hour office trail.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('fragrance')}
                className="btn-luxury-solid px-6 py-3 text-xs uppercase tracking-[0.2em]"
              >
                Explore Fragrance
              </button>
              <button
                type="button"
                onClick={() => onNavigate('collection')}
                className="btn-luxury px-6 py-3 text-xs uppercase tracking-[0.2em]"
              >
                Shop CEO
              </button>
            </div>
          </div>

          {/* Center/Right Bottle Stage Spacer: keeps mobile stacked bottle & tablet right bottle completely clear of text */}
          <div className="h-[320px] md:col-span-6 md:h-[440px] lg:col-span-4 lg:h-[540px]" aria-hidden="true" />

          {/* Right Interactive Size & Cap Controls */}
          <div className="md:col-span-7 lg:col-span-4 lg:pl-6">
            <div
              data-no-drag="true"
              className="rounded-3xl border border-[#C7AA78]/20 bg-[#0E1118]/78 p-5 backdrop-blur-md sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C7AA78]">
                  Select Edition
                </span>
                <span className="rounded-full border border-[#C7AA78]/30 bg-[#C7AA78]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C7AA78]">
                  {activeVariant.badge}
                </span>
              </div>

              {/* 50ML / 100ML Selector */}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5" role="group" aria-label="Bottle size">
                {(['50ml', '100ml'] as VariantId[]).map((vid) => {
                  const v = PERFUME_VARIANTS[vid];
                  const active = selectedVariant === vid;
                  return (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => onSelectVariant(vid)}
                      aria-pressed={active}
                      className={`rounded-2xl border px-3.5 py-3 text-left ${
                        active
                          ? 'border-[#C7AA78] bg-[#C7AA78]/15 text-[#F5F1E9]'
                          : 'border-white/10 bg-[#090B0F]/70 text-[#F5F1E9]/65 hover:border-white/25 hover:text-[#F5F1E9]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="font-editorial text-xl font-semibold">{v.label}</span>
                        <span className="text-[10px] text-[#C7AA78]">{v.flOz}</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold tabular-nums">
                        {formatPkr(v.pricePkr)}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3.5">
                <div>
                  <p className="text-[11px] text-[#F5F1E9]/60">{activeVariant.labelEditionTitle}</p>
                  <p className="mt-0.5 text-xs text-[#C7AA78]">{activeVariant.deliveryText}</p>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-[#F5F1E9]/45 line-through tabular-nums">
                    {formatPkr(activeVariant.compareAtPkr)}
                  </span>
                  <span className="font-editorial text-2xl font-semibold text-[#F5F1E9] tabular-nums">
                    {formatPkr(activeVariant.pricePkr)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleCap}
                  aria-pressed={capOpen}
                  className="btn-luxury flex-1 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C7AA78]" />
                  {capOpen ? 'Reseat Cap' : 'Explore Cap'}
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(selectedVariant, 1)}
                  className="btn-luxury-solid flex-1 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em]"
                >
                  Add {activeVariant.label}
                </button>
              </div>

              <p className="mt-3.5 flex items-center justify-center gap-2 text-[11px] text-[#F5F1E9]/55">
                <Hand className="h-3.5 w-3.5 text-[#C7AA78]" aria-hidden="true" />
                <span>Drag bottle or press ← / → to inspect in 360°</span>
              </p>
            </div>
          </div>
        </div>

        {/* Scroll down hint aligned under left column so center bottle remains unobstructed */}
        <div className="mt-6 flex items-center justify-start">
          <button
            type="button"
            onClick={() => onNavigate('fragrance')}
            className="group inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#F5F1E9]/55 transition hover:text-[#C7AA78]"
          >
            <span>Scroll to Uncover</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </button>
        </div>
      </section>

      {/* ============================================================
          SECTION 2 — THE FRAGRANCE: A SIGNATURE IN LAYERS (Copy Left, Bottle Right)
         ============================================================ */}
      <section
        id="fragrance"
        data-section="1"
        className="relative flex min-h-screen flex-col justify-center overflow-hidden py-16 sm:py-24"
      >
        {/* Mobile Bottle Stage Clearance placed BEFORE ribbon & copy so bottle sits in clean top frame */}
        <div className="h-[325px] md:hidden" aria-hidden="true" />

        <div className="mb-4 sm:mb-8">
          <CurvedFragranceRibbon />
        </div>

        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C7AA78]">
                02 · The Fragrance
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.04] text-[#F5F1E9] sm:text-5xl lg:text-6xl">
                A Signature <span className="italic text-[#C7AA78]">in Layers.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F5F1E9]/75 sm:text-base">
                Crafted for crisp first impressions and all-day composure. Three calibrated accord tiers evolve cleanly from bright morning citrus into warm amber woods.
              </p>

              {/* Verified Note Pyramid Cards */}
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {SCENT_TIERS.map((tier) => (
                  <article
                    key={tier.id}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0F1219]/85 backdrop-blur-md transition hover:border-[#C7AA78]/45"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#090B0F]">
                      <img
                        src={tier.imageWebp}
                        alt={`${tier.title} botanical macro: ${tier.notes.join(', ')}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1219] via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-[#090B0F]/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7AA78]">
                        {tier.timeWindow}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C7AA78]">
                        {tier.stage}
                      </p>
                      <h3 className="mt-1 font-editorial text-xl font-semibold text-[#F5F1E9]">
                        {tier.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#F5F1E9]/90">
                        {tier.notes.join(' · ')}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#F5F1E9]/65">
                        {tier.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Verified Performance Strip */}
              <div className="mt-6 flex flex-wrap gap-3 text-xs">
                <span className="rounded-full border border-[#C7AA78]/25 bg-[#12161F]/80 px-4 py-2 text-[#F5F1E9]/85">
                  <strong className="text-[#C7AA78]">Longevity:</strong> {BRAND_INFO.longevity}
                </span>
                <span className="rounded-full border border-[#C7AA78]/25 bg-[#12161F]/80 px-4 py-2 text-[#F5F1E9]/85">
                  <strong className="text-[#C7AA78]">Projection:</strong> {BRAND_INFO.projection}
                </span>
                <span className="rounded-full border border-[#C7AA78]/25 bg-[#12161F]/80 px-4 py-2 text-[#F5F1E9]/85">
                  <strong className="text-[#C7AA78]">Application:</strong> {BRAND_INFO.recommendedSprays}
                </span>
              </div>
            </div>

            {/* Right Bottle Stage Clearance on Tablet/Desktop */}
            <div className="hidden md:col-span-5 md:block" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3 — THE CRAFT: EVERY DETAIL MATTERS (Bottle Left, Copy Right + Cap Reveal)
         ============================================================ */}
      <section
        id="craft"
        data-section="2"
        className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-24 pb-16 lg:pt-24 lg:pb-12"
      >
        <SweepingSatinWave progress={scrollProgress} />

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          {/* Mobile Bottle Stage Clearance */}
          <div className="h-[310px] md:hidden" aria-hidden="true" />

          <div className="grid grid-cols-1 items-center md:grid-cols-12">
            {/* Left Bottle Stage Clearance on Tablet/Desktop */}
            <div className="hidden md:col-span-5 md:block lg:col-span-6" aria-hidden="true" />

            {/* Right Editorial Craft Module */}
            <div className="md:col-span-7 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C7AA78]">
                  03 · The Craft
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                    capOpen
                      ? 'border-[#C7AA78] bg-[#C7AA78]/20 text-[#F5F1E9]'
                      : 'border-white/15 bg-[#12161E]/80 text-[#F5F1E9]/70'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${capOpen ? 'bg-[#C7AA78]' : 'bg-white/40'}`}
                  />
                  {capOpen ? 'Atomizer Revealed' : 'Cap Seated'}
                </span>
              </div>

              <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.04] text-[#F5F1E9] sm:text-5xl lg:text-6xl">
                Every Detail <span className="italic text-[#C7AA78]">Matters.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F5F1E9]/78 sm:text-base">
                Entering this frame launches the natural-speed vertical cap lift along the neck axis to reveal the stepped obsidian collar and fine-mist spray actuator, holding the open final frame while in view.
              </p>

              {/* Interactive Cap & Spray Trigger Bar */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleCap}
                  aria-pressed={capOpen}
                  className="btn-luxury-solid px-5 py-2.5 text-xs uppercase tracking-[0.18em]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {capOpen ? 'Reseat Cap' : 'Explore Cap'}
                </button>
                <button
                  type="button"
                  onClick={onTriggerSpray}
                  className="btn-luxury px-5 py-2.5 text-xs uppercase tracking-[0.18em]"
                >
                  <Wind className="h-3.5 w-3.5 text-[#C7AA78]" />
                  Preview Mist Plume
                </button>
              </div>

              {/* Craft Specs Grid */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CRAFT_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-white/10 bg-[#0E1118]/82 p-3.5 backdrop-blur-md"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7AA78]">
                      {spec.label}
                    </p>
                    <h3 className="mt-0.5 font-editorial text-lg font-semibold text-[#F5F1E9]">
                      {spec.value}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#F5F1E9]/68">
                      {spec.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Viewport-Triggered Craft Macro Film */}
              <div data-no-drag="true" className="mt-4">
                <AutoPlayCinematicVideo
                  sequence={CINEMATIC_SEQUENCES.craft}
                  reducedMotion={reducedMotion}
                  aspectClassName="aspect-video max-h-[240px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4 — THE COLLECTION: FIND YOUR SIGNATURE (Commerce Left, Tilted Bottle Right)
         ============================================================ */}
      <section
        id="collection"
        data-section="3"
        className="relative flex min-h-screen flex-col justify-center py-20 sm:py-28"
      >
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          {/* Mobile Bottle Stage Clearance */}
          <div className="h-[310px] md:hidden" aria-hidden="true" />

          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
            {/* Left Commerce & 4K Gallery Module (constrained to col-span-6 on desktop so bottle stays 100% clear) */}
            <div className="md:col-span-7 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C7AA78]">
                04 · The Collection
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.04] text-[#F5F1E9] sm:text-5xl lg:text-6xl">
                Find Your <span className="italic text-[#C7AA78]">Signature.</span>
              </h2>

              {/* Verified Commerce Box */}
              <div
                data-no-drag="true"
                className="mt-6 rounded-3xl border border-[#C7AA78]/25 bg-[#0E1118]/88 p-6 backdrop-blur-md sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#F5F1E9]">
                      {BRAND_INFO.productTitle}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#F5F1E9]/65">
                      {BRAND_INFO.concentration} · {activeVariant.labelEditionTitle}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#C7AA78]/35 bg-[#C7AA78]/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C7AA78]">
                    Interactive Storefront Demo
                  </span>
                </div>

                {/* Variant Selector Cards */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(['50ml', '100ml'] as VariantId[]).map((vid) => {
                    const v = PERFUME_VARIANTS[vid];
                    const active = selectedVariant === vid;
                    return (
                      <button
                        key={vid}
                        type="button"
                        onClick={() => onSelectVariant(vid)}
                        aria-pressed={active}
                        className={`flex flex-col justify-between rounded-2xl border p-4 text-left ${
                          active
                            ? 'border-[#C7AA78] bg-[#C7AA78]/12'
                            : 'border-white/10 bg-[#090B0F]/75 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-editorial text-2xl font-semibold text-[#F5F1E9]">
                            {v.label}{' '}
                            <span className="text-xs font-sans font-normal text-[#F5F1E9]/55">
                              ({v.flOz})
                            </span>
                          </span>
                          {active && <Check className="h-4 w-4 text-[#C7AA78]" />}
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-lg font-bold tabular-nums text-[#C7AA78]">
                            {formatPkr(v.pricePkr)}
                          </span>
                          <span className="text-xs text-[#F5F1E9]/45 line-through tabular-nums">
                            {formatPkr(v.compareAtPkr)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#F5F1E9]/70">
                          {v.supplyEstimate} · {v.deliveryText}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Stepper + Add to Demo Bag */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div
                    className="inline-flex items-center justify-between rounded-full border border-white/15 bg-[#090B0F] px-2 py-1 sm:w-36"
                    role="group"
                    aria-label="Quantity selector"
                  >
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="p-2 text-[#F5F1E9]/75 transition hover:text-[#C7AA78] disabled:opacity-30"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-sm font-semibold tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(9, q + 1))}
                      disabled={qty >= 9}
                      aria-label="Increase quantity"
                      className="p-2 text-[#F5F1E9]/75 transition hover:text-[#C7AA78] disabled:opacity-30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddToCart(selectedVariant, qty)}
                    className="btn-luxury-solid flex-1 py-3.5 text-xs uppercase tracking-[0.2em]"
                  >
                    Add to Demo Bag — {formatPkr(activeVariant.pricePkr * qty)}
                  </button>

                  <a
                    href={BRAND_INFO.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-luxury px-5 py-3.5 text-xs uppercase tracking-[0.16em]"
                  >
                    <span>Official Site</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#C7AA78]" />
                  </a>
                </div>

                {/* Verified Shipping, Outlets & Demo Transparency */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-4 text-xs text-[#F5F1E9]/70 sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C7AA78]" />
                    <span>{BRAND_INFO.deliverySummary}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C7AA78]" />
                    <span>{BRAND_INFO.warrantySummary}</span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-[#F5F1E9]/50">
                  {BRAND_INFO.isDemoNotice}
                </p>
              </div>

              {/* Rebuilt Natural-Speed Product Reels */}
              <div data-no-drag="true" className="mt-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C7AA78]">
                    Cinematic Studio Reels · Auto-Play in View
                  </h3>
                  <span className="text-[11px] text-[#F5F1E9]/50">1× natural playback</span>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AutoPlayCinematicVideo
                    sequence={CINEMATIC_SEQUENCES.hero}
                    reducedMotion={reducedMotion}
                  />
                  <AutoPlayCinematicVideo
                    sequence={CINEMATIC_SEQUENCES.editions}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>

              {/* 4K Studio Renders Product Gallery */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C7AA78]">
                    4K Studio Gallery · Original PBR Renders
                  </h3>
                  <span className="text-[11px] text-[#F5F1E9]/50">Click any frame to inspect 4K</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {GALLERY_RENDERS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D1016] text-left transition hover:border-[#C7AA78]/60 focus-visible:outline-2 focus-visible:outline-[#C7AA78]"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#090B0F]">
                        <img
                          src={item.srcWebp}
                          alt={item.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-[11px] font-medium text-[#F5F1E9]">
                          {item.title}
                        </p>
                      </div>
                      <span className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-[#C7AA78] opacity-0 transition group-hover:opacity-100">
                        <Expand className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Bottle Stage Clearance on Tablet/Desktop */}
            <div className="hidden md:col-span-5 md:block lg:col-span-6" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-20 border-t border-white/10 bg-[#06080B]/95 px-5 py-8 text-xs text-[#F5F1E9]/60 sm:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="font-editorial text-lg font-semibold text-[#F5F1E9]">
              CEO — {BRAND_INFO.brandName}
            </p>
            <p className="mt-1">
              {BRAND_INFO.outlets[0]} · {BRAND_INFO.outlets[1]} · WhatsApp: {BRAND_INFO.whatsapp}
            </p>
          </div>
          <div className="text-left md:text-right">
            <p>Interactive 3D Commerce Showcase · All 3D models, 4K textures & renders created cleanly from verified brand reference.</p>
            <p className="mt-1 text-[#C7AA78]/80">
              “{BRAND_INFO.founderQuote}” — {BRAND_INFO.founderName}
            </p>
          </div>
        </div>
      </footer>

      {/* 4K Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-5xl overflow-hidden rounded-3xl border border-[#C7AA78]/30 bg-[#0B0E14] p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close gallery image"
              className="absolute top-4 right-4 z-10 rounded-full border border-white/15 bg-black/70 p-2 text-[#F5F1E9] transition hover:border-[#C7AA78]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxItem.srcWebp}
              alt={lightboxItem.alt}
              className="max-h-[76vh] w-full rounded-2xl bg-[#090B0F] object-contain"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
              <div>
                <h4 className="font-editorial text-2xl font-semibold text-[#F5F1E9]">
                  {lightboxItem.title}
                </h4>
                <p className="text-xs text-[#F5F1E9]/70">{lightboxItem.caption}</p>
              </div>
              <a
                href={lightboxItem.srcWebp}
                download
                className="btn-luxury px-4 py-2 text-[11px] uppercase tracking-[0.16em]"
              >
                Open Full 4K WebP
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
