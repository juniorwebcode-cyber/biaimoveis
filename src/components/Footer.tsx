import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

export function Footer({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const { settings, regionalPresence } = useApp();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Bia! Gostaria de conversar sobre imóveis.'
  );

  return (
    <footer className="bg-[#001F3D] text-white border-t border-[#AFC1D0]/20">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#AFC1D0]/15">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <Link to="/" className="inline-flex items-center gap-3.5 text-white">
                {settings.logoUrl ? (
                  <img
                    src={getSafeHref(settings.logoUrl)}
                    alt={settings.brandName}
                    referrerPolicy="no-referrer"
                    className="h-9 w-auto object-contain"
                  />
                ) : (
                  <BrandLogo variant="light" className="h-10 w-10 shrink-0" />
                )}
                <span className="font-serif text-3xl md:text-4xl tracking-tight">
                  {settings.brandName}
                </span>
              </Link>
              <p className="mt-4 text-sm text-[#AFC1D0] max-w-md leading-relaxed">
                {settings.aboutText}
              </p>
            </div>
            <div className="text-xs uppercase tracking-[0.18em] text-[#D8A790]">
              {regionalPresence.locationLabels.join('  ·  ')}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#AFC1D0]/70 mb-5">Navegação</h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <Link to="/comprar" className="hover:text-[#F8DCBF] transition-colors">
                  Comprar imóveis
                </Link>
              </li>
              <li>
                <Link to="/alugar" className="hover:text-[#F8DCBF] transition-colors">
                  Alugar imóveis
                </Link>
              </li>
              <li>
                <Link to="/imoveis" className="hover:text-[#F8DCBF] transition-colors">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link to="/empreendimentos" className="hover:text-[#F8DCBF] transition-colors">
                  Empreendimentos
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#F8DCBF] transition-colors">
                  Blog &amp; Notícias
                </Link>
              </li>
              <li>
                <Link to="/sobre" className="hover:text-[#F8DCBF] transition-colors">
                  Sobre Beatriz Luft
                </Link>
              </li>
              <li>
                <Link to="/atendimento" className="hover:text-[#F8DCBF] transition-colors">
                  Atendimento
                </Link>
              </li>
              <li>
                <Link to="/contato" className="hover:text-[#F8DCBF] transition-colors">
                  Contato
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Channels Column */}
          <div className="md:col-span-4 space-y-5">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#AFC1D0]/70">Contato direto</h3>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-5 rounded-full bg-[#F8DCBF] text-[#001F3D] hover:bg-white transition-colors inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-semibold"
              >
                <span>WhatsApp Oficial</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={getSafeHref(settings.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-5 rounded-full border border-[#AFC1D0]/40 text-white hover:border-[#F8DCBF] hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em]"
              >
                <span>Instagram</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="space-y-1.5 text-sm text-white/80 pt-1">
              <p>Facebook: {settings.facebookName}</p>
              <p className="text-xs text-[#AFC1D0]/80">
                Venda e locação de imóveis em {regionalPresence.inlineSummary}.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Discreet Admin Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#AFC1D0]/70">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. {settings.footerText}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="text-[#AFC1D0]/70 hover:text-[#F8DCBF] transition-colors cursor-pointer"
              >
                Rever apresentação
              </button>
            )}
            <Link to="/privacidade" className="hover:text-[#F8DCBF] transition-colors">
              Política de privacidade
            </Link>
            <Link to="/admin" className="text-[#AFC1D0]/50 hover:text-[#F8DCBF] transition-colors">
              Área administrativa
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
