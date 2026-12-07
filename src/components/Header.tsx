import { useEffect, useState } from 'react';
import { Mail, Zap, ShieldCheck, MessageCircle, ShoppingCart, Menu, X } from 'lucide-react';
import type { CartItem } from '../lib/types';
import { PLATFORM_LABEL, discountedPrice, formatBRL } from '../lib/types';

interface HeroProduct {
  name: string;
  image: string;
}

interface Props {
  hero: HeroProduct | null;
  cartCount: number;
  onCartClick: () => void;
  onAdminClick: () => void;
}

export default function Header({ hero, cartCount, onCartClick, onAdminClick }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-black/90 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          <a href="#top" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-white text-black rounded-lg flex items-center justify-center font-black text-sm tracking-tighter group-hover:scale-105 transition-transform">
              LG
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              LG GAMES
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-neutral-300">
            <a href="#mais-vendidos" className="hover:text-white transition-colors">Mais vendidos</a>
            <a href="#ofertas" className="hover:text-white transition-colors">Ofertas</a>
            <a href="#sobre" className="hover:text-white transition-colors">A loja</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onAdminClick}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 hover:border-white/40 rounded-lg px-3 py-2 transition-all"
              aria-label="Painel administrativo"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
            <button
              onClick={onCartClick}
              className="relative flex items-center gap-2 bg-white text-black font-semibold text-sm rounded-lg px-4 py-2 hover:bg-neutral-200 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Carrinho</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border border-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white p-2"
              aria-label="Menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md border-t border-white/10 px-4 py-4 space-y-3">
          <a href="#mais-vendidos" onClick={() => setMenuOpen(false)} className="block text-neutral-300 hover:text-white py-1">Mais vendidos</a>
          <a href="#ofertas" onClick={() => setMenuOpen(false)} className="block text-neutral-300 hover:text-white py-1">Ofertas</a>
          <a href="#sobre" onClick={() => setMenuOpen(false)} className="block text-neutral-300 hover:text-white py-1">A loja</a>
          <button onClick={() => { setMenuOpen(false); onAdminClick(); }} className="flex items-center gap-1.5 text-neutral-300 hover:text-white py-1">
            <ShieldCheck className="w-4 h-4" /> Painel admin
          </button>
        </div>
      )}

      {hero && !scrolled && (
        <div className="hidden lg:flex items-center justify-center gap-2 pb-2 text-[11px] text-neutral-400">
          <Zap className="w-3 h-3 text-white" />
          Em destaque · {hero.name}
        </div>
      )}
    </header>
  );
}
