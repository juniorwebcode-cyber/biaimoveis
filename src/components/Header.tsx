import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSafeHref } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';
import { prefetchRoute } from '../App';

export function Header() {
  const { settings } = useApp();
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
          ? 'bg-gradient-to-b from-black/65 via-black/30 to-transparent text-white border-b border-white/10'
          : 'bg-[#F8F7F4]/98 text-[#141517] border-b border-[#E5E2DA] shadow-[0_6px_24px_-18px_rgba(20,21,23,0.18)]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Exclusive Transparent Logo + Single-line Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7B4F]"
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

        {/* Zone 2: 5 concise single-line text nav links */}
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
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                    : active
                    ? 'text-[#141517]'
                    : 'text-[#5E6066] hover:text-[#141517]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                      overHero ? 'bg-white' : 'bg-[#9A7B4F]'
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
            className={`hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] ${
              overHero
                ? 'border border-white/50 text-white hover:bg-white hover:text-[#141517]'
                : 'bg-[#141517] text-white hover:bg-[#9A7B4F]'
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
                ? 'border-white/30 text-white hover:bg-white/10'
                : 'border-[#E5E2DA] text-[#141517] hover:border-[#141517]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F8F7F4] text-[#141517] border-t border-[#E5E2DA] px-6 py-7 shadow-xl">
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
                  className={`min-h-[46px] flex items-center justify-between border-b border-[#E5E2DA]/70 text-base transition-colors ${
                    active ? 'text-[#9A7B4F] font-medium' : 'text-[#141517]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#5E6066]">→</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 pt-2 flex flex-col gap-3">
            <a
              href={`https://wa.me/${(settings.whatsappNumber || '5551983159920').replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] flex items-center justify-center rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9A7B4F] transition-colors"
            >
              Falar com a Bia no WhatsApp
            </a>
            <p className="text-xs text-[#5E6066] text-center">
              {settings.locations.join(' · ')}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
