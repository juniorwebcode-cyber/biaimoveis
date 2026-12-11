import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSafeHref } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';
import { prefetchRoute } from '../App';

export function Header() {
  const { settings, regionalPresence } = useApp();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev !== next ? next : prev));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const overHero = isHome && !scrolled && !mobileOpen;

  const navLinks = [
    { to: '/comprar', label: 'Comprar' },
    { to: '/alugar', label: 'Alugar' },
    { to: '/imoveis', label: 'Catálogo' },
    { to: '/empreendimentos', label: 'Empreendimentos' },
    { to: '/blog', label: 'Blog' },
    { to: '/sobre', label: 'Sobre' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        overHero
          ? 'bg-gradient-to-b from-[#001F3D]/80 via-[#001F3D]/35 to-transparent text-white border-b border-white/15'
          : 'bg-white/96 backdrop-blur-sm text-[#333652] border-b border-[#DCE3EA] shadow-[0_8px_28px_-18px_rgba(0,31,61,0.22)]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Exclusive Transparent Logo + Single-line Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CB8E7E]"
        >
          {settings.logoUrl ? (
            <img
              src={getSafeHref(settings.logoUrl)}
              alt={settings.brandName}
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
          ) : (
            <BrandLogo variant={overHero ? 'light' : 'dark'} className="h-8 w-8 shrink-0" />
          )}
          <span className="font-serif text-xl md:text-2xl tracking-tight font-medium">
            {settings.brandName}
          </span>
        </Link>

        {/* Zone 2: Single-line text nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7 text-sm font-medium tracking-wide"
        >
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  overHero
                    ? active
                      ? 'text-[#F8DCBF]'
                      : 'text-white/85 hover:text-[#F8DCBF]'
                    : active
                    ? 'text-[#001F3D] font-semibold'
                    : 'text-[#555978] hover:text-[#333652]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                      overHero ? 'bg-[#F8DCBF]' : 'bg-[#CB8E7E]'
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Rounded CTA Button + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/atendimento"
            onMouseEnter={() => prefetchRoute('/atendimento')}
            onTouchStart={() => prefetchRoute('/atendimento')}
            className={`hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-150 active:scale-[0.98] ${
              overHero
                ? 'bg-[#F8DCBF] text-[#001F3D] hover:bg-white'
                : 'bg-[#001F3D] text-white hover:bg-[#CB8E7E]'
            }`}
          >
            Atendimento
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border cursor-pointer transition-colors ${
              overHero
                ? 'border-white/35 text-white hover:bg-white/10'
                : 'border-[#DCE3EA] text-[#333652] hover:border-[#001F3D]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F9F8F6] text-[#333652] border-t border-[#DCE3EA] px-6 py-7 shadow-xl">
          <nav aria-label="Navegação móvel" className="flex flex-col gap-1">
            {[
              ...navLinks,
              { to: '/atendimento', label: 'Atendimento' },
              { to: '/contato', label: 'Contato' },
            ].map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`min-h-[46px] flex items-center justify-between border-b border-[#DCE3EA]/80 text-base transition-colors ${
                    active ? 'text-[#9E5E4F] font-semibold' : 'text-[#333652]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#555978]">→</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 pt-2 flex flex-col gap-3">
            <a
              href={`https://wa.me/${(settings.whatsappNumber || '5551983159920').replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] flex items-center justify-center rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#CB8E7E] transition-colors"
            >
              Falar com a Bia no WhatsApp
            </a>
            <p className="text-xs text-[#555978] text-center">
              {regionalPresence.inlineSummary}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
