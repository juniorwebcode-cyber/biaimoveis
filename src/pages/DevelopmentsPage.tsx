import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/Reveal';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

export function DevelopmentsPage() {
  const { developments, loadingPublic, settings, regionalPresence } = useApp();
  const published = developments.filter((d) => d.status === 'publicado');
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de receber informações sobre empreendimentos em ${regionalPresence.inlineSummary}.`
  );

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-[#F8F7F4] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="pb-10 border-b border-[#E5E2DA] max-w-3xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
            Arquitetura & Lançamentos
          </p>
          <h1 className="font-serif text-4xl md:text-6xl text-[#141517] font-normal">
            Empreendimentos
          </h1>
          <p className="mt-4 text-sm md:text-base text-[#5E6066] leading-relaxed">
            Projetos residenciais e comerciais selecionados em {regionalPresence.inlineSummary}, com
            plantas, galerias e informações completas.
          </p>
        </div>

        <div className="mt-12">
          {loadingPublic ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[0, 1].map((i) => (
                <div key={i} className="h-[460px] bg-white border border-[#E5E2DA] animate-pulse" />
              ))}
            </div>
          ) : published.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-2">
                  Em breve no catálogo
                </p>
                <h2 className="font-serif text-3xl text-[#141517]">
                  Novos empreendimentos em atualização
                </h2>
                <p className="text-sm text-[#5E6066] mt-3 leading-relaxed">
                  Consulte Beatriz Luft para conhecer projetos disponíveis de acordo com o seu
                  perfil em {regionalPresence.inlineSummary}.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-6 py-3 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors shrink-0"
              >
                <span>Falar com a Bia</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {published.map((dev, idx) => {
                const cover =
                  dev.images.find((img) => img.isCover) ||
                  [...dev.images].sort((a, b) => a.order - b.order)[0];
                return (
                  <Reveal key={dev.id} delay={idx * 0.06}>
                    <Link
                      to={`/empreendimento/${dev.slug || dev.id}`}
                      className="group block bg-white rounded-3xl overflow-hidden border border-[#E5E2DA] hover:border-[#9A7B4F]/60 transition-colors"
                    >
                      <div className="aspect-[16/10] bg-[#1D1F22] overflow-hidden">
                        {cover ? (
                          <img
                            src={getSafeHref(cover.url)}
                            alt={cover.alt || dev.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-8 text-center">
                            <span className="font-serif text-2xl text-white/80">{dev.title}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-7">
                        <p className="text-xs text-[#5E6066] tracking-wide mb-2">
                          {dev.neighborhood} · {dev.city}/{dev.state}
                        </p>
                        <h2 className="font-serif text-3xl text-[#141517] group-hover:text-[#9A7B4F] transition-colors">
                          {dev.title}
                        </h2>
                        <p className="text-sm text-[#5E6066] mt-3 line-clamp-2 leading-relaxed">
                          {dev.description}
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#141517] group-hover:text-[#9A7B4F]">
                          <span>Conhecer empreendimento</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
