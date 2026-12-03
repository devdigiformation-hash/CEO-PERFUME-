import { ShoppingBag, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeSection: number;
  cartCount: number;
  capOpen: boolean;
  onToggleCap: () => void;
  onOpenCart: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'hero', label: 'Overview', index: 0 },
  { id: 'fragrance', label: 'The Fragrance', index: 1 },
  { id: 'craft', label: 'The Craft', index: 2 },
  { id: 'collection', label: 'Shop CEO', index: 3 },
];

export function Navbar({
  activeSection,
  cartCount,
  capOpen,
  onToggleCap,
  onOpenCart,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#C7AA78]/10 bg-[#090B0F]/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 sm:px-8">
        {/* Original Vector Al Jayyid / CEO Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          className="group flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#C7AA78] focus-visible:outline-offset-4"
          aria-label="CEO by Al Jayyid Galleria — Return to top"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C7AA78]/45 bg-[#12151C] font-editorial text-lg font-semibold tracking-tight text-[#C7AA78] transition-colors group-hover:border-[#C7AA78]">
            AJ
          </span>
          <span className="flex flex-col whitespace-nowrap leading-none">
            <span className="font-editorial text-lg font-semibold tracking-[0.16em] text-[#F5F1E9] sm:text-xl">
              C.E.O
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#C7AA78]/80">
              Al Jayyid Galleria
            </span>
          </span>
        </button>

        {/* Anchor Navigation */}
        <nav aria-label="Story sections" className="hidden items-center gap-6 whitespace-nowrap lg:flex lg:gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.index;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`relative whitespace-nowrap py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-[#C7AA78] focus-visible:outline-offset-4 lg:text-xs lg:tracking-[0.2em] ${
                  isActive ? 'text-[#C7AA78]' : 'text-[#F5F1E9]/70 hover:text-[#F5F1E9]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-transparent via-[#C7AA78] to-transparent"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Utility Actions: Explore Cap + Demo Bag */}
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3">
          <button
            type="button"
            onClick={onToggleCap}
            aria-pressed={capOpen}
            aria-label={capOpen ? 'Close bottle cap' : 'Explore Cap — open bottle cap'}
            className={`btn-luxury whitespace-nowrap px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] sm:px-4 ${
              capOpen ? 'border-[#C7AA78] bg-[#C7AA78]/20 text-[#F5F1E9]' : ''
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C7AA78]" aria-hidden="true" />
            <span className="hidden sm:inline">{capOpen ? 'Reseat Cap' : 'Explore Cap'}</span>
            <span className="sm:hidden">{capOpen ? 'Close' : 'Cap'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open demo shopping bag (${cartCount} items)`}
            className="btn-luxury relative px-3.5 py-2 text-xs font-medium tracking-[0.14em]"
          >
            <ShoppingBag className="h-4 w-4 text-[#C7AA78]" aria-hidden="true" />
            <span className="hidden uppercase sm:inline">Bag</span>
            <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-[#C7AA78] px-1.5 py-0.5 text-[10px] font-bold text-[#090B0F]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
