import { useCallback, useEffect, useState } from 'react';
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
  const [craftInView, setCraftInView] = useState(false);
  const [scrollProgressUi, setScrollProgressUi] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const cart = useCartStore();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Unrestricted native browser scroll tracking + IntersectionObserver section/sequence states
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-section]')
    );
    if (sections.length === 0) return;

    const resolveActiveFromScroll = () => {
      const viewportMid = window.scrollY + window.innerHeight * 0.44;
      let bestIdx = 0;
      let bestDist = Infinity;

      sections.forEach((sec, idx) => {
        const focalCenter = sec.offsetTop + Math.min(sec.offsetHeight, window.innerHeight) * 0.45;
        const dist = Math.abs(viewportMid - focalCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveSection((prev) => (prev === bestIdx ? prev : bestIdx));

      const craftEl = document.getElementById('craft');
      if (craftEl) {
        const rect = craftEl.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const inCraftBand =
          bestIdx === 2 || (rect.top < vh * 0.62 && rect.bottom > vh * 0.28);
        setCraftInView((prev) => (prev === inCraftBand ? prev : inCraftBand));
      } else {
        setCraftInView(bestIdx === 2);
      }

      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgressUi((window.scrollY / docMax) * 3);
    };

    const sectionObserver = new IntersectionObserver(
      () => {
        resolveActiveFromScroll();
      },
      { threshold: [0.05, 0.2, 0.45, 0.7] }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));

    resolveActiveFromScroll();
    window.addEventListener('scroll', resolveActiveFromScroll, { passive: true });
    window.addEventListener('resize', resolveActiveFromScroll);

    return () => {
      sectionObserver.disconnect();
      window.removeEventListener('scroll', resolveActiveFromScroll);
      window.removeEventListener('resize', resolveActiveFromScroll);
    };
  }, []);

  // Release any temporary manual Explore Cap override cleanly when switching story sections
  useEffect(() => {
    setCapManualOpen(null);
  }, [activeSection]);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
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
        activeSection={activeSection}
        craftInView={craftInView}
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
        reducedMotion={reducedMotion}
      />

      {/* Persistent Slide-Over Demo Bag Drawer */}
      <CartDrawer
        items={cart.items}
        isOpen={cart.isOpen}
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
