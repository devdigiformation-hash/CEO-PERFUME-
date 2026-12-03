import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { BottleCanvas } from './components/BottleCanvas';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { StorySections } from './components/StorySections';
import { VariantId } from './data/productData';
import { useCartStore } from './store/cartStore';

export function App() {
  const [selectedVariant, setSelectedVariant] = useState<VariantId>('100ml');
  const [capManualOpen, setCapManualOpen] = useState<boolean | null>(null);
  const [effectiveCapOpen, setEffectiveCapOpen] = useState(false);
  const [sprayNonce, setSprayNonce] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [scrollProgressUi, setScrollProgressUi] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const cart = useCartStore();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Anchor-driven normalized scroll progress [0..3] across the 4 story sections
  const computeScrollProgress = useCallback(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-section]')
    );
    if (sections.length === 0) return 0;

    const scrollY = window.scrollY;
    const viewportMid = scrollY + window.innerHeight * 0.45;
    // Anchor each section at its first-screen focal band so tall mobile sections hit exact integer keyframes at top-of-section
    const centers = sections.map(
      (el) => el.offsetTop + Math.min(el.offsetHeight, window.innerHeight) * 0.45
    );

    if (viewportMid <= centers[0]) return 0;
    const last = centers.length - 1;
    if (viewportMid >= centers[last]) return last;

    for (let i = 0; i < last; i++) {
      if (viewportMid >= centers[i] && viewportMid <= centers[i + 1]) {
        const span = Math.max(1, centers[i + 1] - centers[i]);
        return i + (viewportMid - centers[i]) / span;
      }
    }
    return 0;
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const p = computeScrollProgress();
      scrollProgressRef.current = p;
      const nearest = Math.max(0, Math.min(3, Math.round(p)));
      setActiveSection((prev) => {
        if (prev !== nearest) {
          // Return cap choreography to automatic scroll-driven scrubbing when entering a new section
          setCapManualOpen(null);
        }
        return prev === nearest ? prev : nearest;
      });
      setScrollProgressUi(p);
    };

    updateScroll();

    if (reducedMotion) {
      window.addEventListener('scroll', updateScroll, { passive: true });
      return () => window.removeEventListener('scroll', updateScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', updateScroll);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [computeScrollProgress, reducedMotion]);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handleToggleCap = useCallback(() => {
    setCapManualOpen((prev) => {
      if (prev === null) return !effectiveCapOpen;
      return !prev;
    });
  }, [effectiveCapOpen]);

  const handleTriggerSpray = useCallback(() => {
    if (!effectiveCapOpen) {
      setCapManualOpen(true);
      setTimeout(() => setSprayNonce((n) => n + 1), 360);
    } else {
      setSprayNonce((n) => n + 1);
    }
  }, [effectiveCapOpen]);

  const effectiveOrManualCap = capManualOpen !== null ? capManualOpen : effectiveCapOpen;

  return (
    <div className="relative min-h-screen bg-[#090B0F] text-[#F5F1E9]">
      {/* Fixed atmospheric radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_22%,rgba(199,170,120,0.09)_0%,rgba(9,11,15,0)_55%)]"
      />

      {/* Shared Fixed Full-Screen 3D Canvas */}
      <BottleCanvas
        scrollProgressRef={scrollProgressRef}
        selectedVariant={selectedVariant}
        capManualOpen={capManualOpen}
        sprayNonce={sprayNonce}
        reducedMotion={reducedMotion}
        onEffectiveCapChange={setEffectiveCapOpen}
      />

      {/* Persistent Editorial Header */}
      <Navbar
        activeSection={activeSection}
        cartCount={cart.totalCount}
        capOpen={effectiveOrManualCap}
        onToggleCap={handleToggleCap}
        onOpenCart={() => cart.setIsOpen(true)}
        onNavigate={handleNavigate}
      />

      {/* Four Story Sections */}
      <StorySections
        selectedVariant={selectedVariant}
        onSelectVariant={setSelectedVariant}
        capOpen={effectiveOrManualCap}
        onToggleCap={handleToggleCap}
        onTriggerSpray={handleTriggerSpray}
        onAddToCart={cart.addItem}
        onNavigate={handleNavigate}
        scrollProgress={scrollProgressUi}
      />

      {/* Demo Cart Drawer */}
      <CartDrawer
        isOpen={cart.isOpen}
        items={cart.items}
        subtotalPkr={cart.subtotalPkr}
        shippingPkr={cart.shippingPkr}
        totalPkr={cart.totalPkr}
        qualifiesFreeDelivery={cart.qualifiesFreeDelivery}
        announcement={cart.announcement}
        onClose={() => cart.setIsOpen(false)}
        onUpdateQty={cart.updateQuantity}
        onRemove={cart.removeItem}
        onClear={cart.clearCart}
      />
    </div>
  );
}

export default App;
