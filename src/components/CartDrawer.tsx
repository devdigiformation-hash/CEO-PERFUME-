import { X, Minus, Plus, Trash2, ShieldCheck, Truck, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CartItem } from '../store/cartStore';
import { BRAND_INFO, PERFUME_VARIANTS, VariantId, formatPkr } from '../data/productData';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  qualifiesFreeDelivery: boolean;
  announcement: string;
  onClose: () => void;
  onUpdateQty: (variantId: VariantId, qty: number) => void;
  onRemove: (variantId: VariantId) => void;
  onClear: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  subtotalPkr,
  shippingPkr,
  totalPkr,
  qualifiesFreeDelivery,
  announcement,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-cart-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#C7AA78]/20 bg-[#0D1016] text-[#F5F1E9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C7AA78]">
              Interactive Demo Bag
            </p>
            <h2 id="demo-cart-title" className="font-editorial text-2xl font-semibold">
              Your Selection
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F5F1E9]/80 transition hover:border-[#C7AA78] hover:text-[#F5F1E9] focus-visible:outline-2 focus-visible:outline-[#C7AA78]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Screen-reader live announcement */}
        <div className="sr-only" aria-live="polite">
          {announcement}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {demoSubmitted ? (
            <div className="rounded-2xl border border-[#C7AA78]/35 bg-[#131720] p-6 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-[#C7AA78]" />
              <h3 className="font-editorial text-2xl font-semibold text-[#F5F1E9]">
                Demo Summary Staged
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F5F1E9]/75">
                This storefront is an interactive 3D showcase demo — no payment was captured and no real order was placed. To purchase authentic CEO by Al Jayyid Galleria, visit their official store.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={BRAND_INFO.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-luxury-solid w-full py-3 text-xs uppercase tracking-[0.18em]"
                >
                  Open Official Al Jayyid Store
                </a>
                <button
                  type="button"
                  onClick={() => setDemoSubmitted(false)}
                  className="btn-luxury w-full py-2.5 text-xs uppercase tracking-[0.16em]"
                >
                  Back to Demo Bag
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#C7AA78]/25 bg-[#131720]">
                <span className="font-editorial text-2xl text-[#C7AA78]">AJ</span>
              </div>
              <p className="font-editorial text-2xl font-medium text-[#F5F1E9]">
                Your demo bag is empty
              </p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#F5F1E9]/65">
                Choose the 50ML Signature Classic or 100ML Best Value edition to preview totals and delivery calculations.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const v = PERFUME_VARIANTS[item.variantId];
                return (
                  <li
                    key={item.variantId}
                    className="flex gap-4 rounded-2xl border border-white/10 bg-[#12161E] p-4"
                  >
                    <img
                      src={
                        item.variantId === '100ml'
                          ? '/assets/renders/ceo-hero-front-4k.webp'
                          : '/assets/renders/ceo-duo-sizes-4k.webp'
                      }
                      alt={`CEO ${v.label} bottle`}
                      className="h-20 w-16 shrink-0 rounded-xl bg-[#090B0F] object-contain p-1"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-editorial text-lg font-semibold leading-tight text-[#F5F1E9]">
                            CEO — {v.label}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-[#C7AA78]">
                            {v.labelEditionTitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.variantId)}
                          aria-label={`Remove CEO ${v.label}`}
                          className="rounded-lg p-1.5 text-[#F5F1E9]/50 transition hover:bg-white/5 hover:text-[#F5F1E9]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-[#090B0F]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantId, item.quantity - 1)}
                            aria-label={`Decrease quantity for ${v.label}`}
                            className="p-2 text-[#F5F1E9]/75 transition hover:text-[#C7AA78]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantId, item.quantity + 1)}
                            disabled={item.quantity >= 9}
                            aria-label={`Increase quantity for ${v.label}`}
                            className="p-2 text-[#F5F1E9]/75 transition hover:text-[#C7AA78] disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold tabular-nums text-[#F5F1E9]">
                          {formatPkr(v.pricePkr * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !demoSubmitted && (
          <div className="border-t border-white/10 bg-[#0B0E14] px-6 py-5">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#F5F1E9]/75">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#F5F1E9]">{formatPkr(subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#F5F1E9]/75">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#C7AA78]" />
                  Delivery (Free over Rs. 3,500)
                </span>
                <span className="tabular-nums font-medium text-[#C7AA78]">
                  {qualifiesFreeDelivery ? 'FREE' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-semibold">
                <span>Demo Total</span>
                <span className="tabular-nums text-[#C7AA78]">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setDemoSubmitted(true)}
                className="btn-luxury-solid w-full py-3.5 text-xs uppercase tracking-[0.2em]"
              >
                Preview Demo Checkout Summary
              </button>
              <div className="flex items-center justify-between pt-1 text-[11px] text-[#F5F1E9]/55">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C7AA78]" />
                  Demo only — no card data collected
                </span>
                <button
                  type="button"
                  onClick={onClear}
                  className="underline decoration-white/25 hover:text-[#F5F1E9]"
                >
                  Clear bag
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
