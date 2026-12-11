import React from 'react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

/**
 * Right-side floating official social buttons:
 * Official Instagram icon & Official WhatsApp icon (rounded-full, 60fps CSS transitions).
 */
export function FloatingWhatsApp() {
  const { settings, regionalPresence } = useApp();
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de conversar sobre imóveis em ${regionalPresence.inlineSummary}.`
  );
  const instagramHref = getSafeHref(
    settings.instagramUrl || 'https://www.instagram.com/bialuftimoveis/'
  );

  return (
    <div
      aria-label="Canais oficiais de contato"
      className="fixed bottom-5 right-4 sm:right-5 z-30 flex flex-col items-center gap-3"
    >
      {/* Official Instagram Button */}
      <a
        href={instagramHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Seguir Bia Luft Imóveis no Instagram oficial"
        title="Instagram @bialuftimoveis"
        className="group w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center text-white shadow-[0_14px_30px_-8px_rgba(221,42,123,0.55)] hover:scale-105 active:scale-95 transition-transform duration-200 border border-white/25 bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          aria-hidden="true"
        >
          <rect
            x="2.75"
            y="2.75"
            width="18.5"
            height="18.5"
            rx="5.5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.25" cy="6.75" r="1.25" fill="currentColor" />
        </svg>
      </a>

      {/* Official WhatsApp Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Conversar no WhatsApp oficial de Beatriz Luft"
        title="WhatsApp Oficial"
        className="group w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center text-white bg-[#25D366] shadow-[0_14px_30px_-8px_rgba(37,211,102,0.58)] hover:bg-[#20BD5A] hover:scale-105 active:scale-95 transition-all duration-200 border border-white/25"
      >
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          aria-hidden="true"
        >
          <path d="M16.004 3.2C8.944 3.2 3.2 8.942 3.2 16.002c0 2.256.59 4.458 1.71 6.398L3.1 28.8l6.554-1.718a12.76 12.76 0 006.35 1.682h.006c7.058 0 12.796-5.742 12.796-12.762 0-3.41-1.326-6.616-3.736-9.026A12.724 12.724 0 0016.004 3.2zm7.484 18.18c-.314.884-1.832 1.69-2.548 1.798-.65.098-1.472.14-2.376-.148-.548-.174-1.25-.406-2.148-.794-3.78-1.632-6.248-5.432-6.436-5.682-.188-.25-1.536-2.044-1.536-3.898 0-1.854.97-2.764 1.314-3.14.344-.376.752-.47 1.002-.47.25 0 .502.002.722.014.232.012.542-.088.848.646.314.752 1.066 2.606 1.16 2.794.094.188.156.408.03.658-.124.25-.188.406-.376.626-.188.22-.396.492-.564.66-.188.188-.384.392-.164.768.22.376.978 1.614 2.1 2.614 1.442 1.286 2.658 1.684 3.034 1.872.376.188.596.156.814-.094.22-.25.94-1.096 1.192-1.472.25-.376.502-.314.846-.188.344.126 2.194 1.034 2.57 1.222.376.188.626.282.72.438.094.156.094.908-.22 1.792z" />
        </svg>
      </a>
    </div>
  );
}
