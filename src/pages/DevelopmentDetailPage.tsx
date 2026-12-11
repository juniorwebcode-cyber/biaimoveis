import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchPublicDevelopmentBySlugOrId } from '../services/firestoreService';
import type { Development } from '../types';
import { MediaGallery } from '../components/MediaGallery';
import { LeadForm } from '../components/LeadForm';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

export function DevelopmentDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { developments, settings } = useApp();
  const [dev, setDev] = useState<Development | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      const fromContext = developments.find((d) => d.slug === slug || d.id === slug);
      if (fromContext) {
        setDev(fromContext);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const fetched = await fetchPublicDevelopmentBySlugOrId(slug);
        if (active) setDev(fetched);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [slug, developments]);

  if (loading) {
    return (
      <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-[520px] bg-white border border-[#E5E2DA] animate-pulse" />
      </div>
    );
  }

  if (!dev) {
    return (
      <div className="pt-32 pb-28 max-w-[1440px] mx-auto px-5 md:px-10 text-center">
        <h1 className="font-serif text-4xl text-[#141517]">Empreendimento não encontrado</h1>
        <Link
          to="/empreendimentos"
          className="mt-7 min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center"
        >
          Ver empreendimentos
        </Link>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de mais informações sobre o empreendimento ${dev.title}.`
  );

  return (
    <div className="pt-24 md:pt-28 pb-24 bg-[#F9F8F6]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="mb-6">
          <Link
            to="/empreendimentos"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#5E6066] hover:text-[#141517]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para empreendimentos</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-8 space-y-10">
            <MediaGallery images={dev.images} title={dev.title} />

            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                Apresentação
              </p>
              <h2 className="font-serif text-3xl text-[#141517] mb-5">Sobre o projeto</h2>
              <div className="text-sm md:text-base text-[#141517]/85 leading-relaxed whitespace-pre-line">
                {dev.description}
              </div>
              {dev.additionalInfo && (
                <div className="mt-6 pt-6 border-t border-[#E5E2DA] text-sm text-[#5E6066] leading-relaxed whitespace-pre-line">
                  {dev.additionalInfo}
                </div>
              )}
            </div>

            {dev.features.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
                <h2 className="font-serif text-3xl text-[#141517] mb-6">Diferenciais</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {dev.features.map((feat, idx) => (
                    <li key={`${feat}-${idx}`} className="flex items-start gap-2.5 text-sm">
                      <Check className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {dev.floorPlans.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                  Plantas
                </p>
                <h2 className="font-serif text-3xl text-[#141517] mb-6">
                  Plantas e implantação
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {dev.floorPlans.map((plan, idx) => (
                    <div key={`${plan.url}-${idx}`} className="rounded-2xl border border-[#E5E2DA] p-4 bg-[#F9F8F6]">
                      <img
                        src={getSafeHref(plan.url)}
                        alt={plan.alt || `Planta ${idx + 1}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-64 rounded-xl object-contain bg-white"
                      />
                      {plan.alt && <p className="text-xs text-[#5E6066] mt-3">{plan.alt}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dev.videos.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10 space-y-6">
                <h2 className="font-serif text-3xl text-[#141517]">Vídeos do empreendimento</h2>
                {dev.videos.map((vid, idx) => (
                  <video
                    key={`${vid.url}-${idx}`}
                    src={getSafeHref(vid.url)}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full aspect-video rounded-2xl bg-black border border-[#E5E2DA]"
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-2">
                {dev.neighborhood} · {dev.city}/{dev.state}
              </p>
              <h1 className="font-serif text-3xl md:text-4xl text-[#141517] leading-tight">
                {dev.title}
              </h1>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full min-h-[48px] rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9A7B4F] transition-colors flex items-center justify-center gap-2"
              >
                <span>Falar com a Bia no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <LeadForm
              compact
              defaultInterest="Empreendimentos"
              propertyTitle={dev.title}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
