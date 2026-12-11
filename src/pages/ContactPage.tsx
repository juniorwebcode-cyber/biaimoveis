import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LeadForm } from '../components/LeadForm';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

export function ContactPage({ mode = 'atendimento' }: { mode?: 'atendimento' | 'contato' }) {
  const { settings, regionalPresence } = useApp();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Bia! Gostaria de falar sobre compra ou locação de imóveis.'
  );

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-[#F9F8F6] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
                {settings.brandName}
              </p>
              <h1 className="font-serif text-4xl md:text-6xl text-[#333652] font-normal leading-tight">
                {mode === 'atendimento' ? 'Atendimento' : 'Contato'}
              </h1>
              <p className="mt-5 text-sm md:text-base text-[#555978] leading-relaxed">
                Atendimento direto com {settings.brokerName} para venda e locação em{' '}
                {regionalPresence.inlineSummary}. Envie sua mensagem pelo formulário ou fale
                diretamente pelo WhatsApp.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE3EA] p-7 space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  WhatsApp oficial
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-base font-medium text-[#333652] hover:text-[#9E5E4F] transition-colors"
                >
                  <span>Iniciar conversa no WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              <div className="pt-4 border-t border-[#DCE3EA]">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Redes sociais
                </p>
                <div className="mt-2 space-y-1.5 text-sm">
                  <a
                    href={getSafeHref(settings.instagramUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#333652] hover:text-[#9E5E4F] transition-colors"
                  >
                    <span>Instagram @bialuftimoveis</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <p className="text-[#555978]">Facebook: {settings.facebookName}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCE3EA]">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Regiões atendidas
                </p>
                <p className="text-sm text-[#333652] mt-1">
                  {regionalPresence.locationLabels.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadForm />
          </div>
        </div>
      </div>
    </div>
  );
}
