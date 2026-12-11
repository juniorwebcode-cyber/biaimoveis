import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchPublicPropertyBySlugOrId } from '../services/firestoreService';
import type { Property } from '../types';
import { MediaGallery } from '../components/MediaGallery';
import { LeadForm } from '../components/LeadForm';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  getPurposeLabel,
  getSafeHref,
  getStatusLabel,
  getTypeLabel,
} from '../utils/formatters';

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { properties, settings, regionalPresence } = useApp();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      const fromContext = properties.find((p) => p.slug === slug || p.id === slug);
      if (fromContext) {
        setProperty(fromContext);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const fetched = await fetchPublicPropertyBySlugOrId(slug);
        if (active) setProperty(fetched);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [slug, properties]);

  useEffect(() => {
    if (property) {
      document.title = `${property.title} · ${settings.brandName}`;
    }
  }, [property, settings.brandName]);

  if (loading) {
    return (
      <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-[520px] bg-white border border-[#E5E2DA] animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="pt-32 pb-28 max-w-[1440px] mx-auto px-5 md:px-10 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
          Imóvel não encontrado
        </p>
        <h1 className="font-serif text-4xl text-[#141517]">
          Este imóvel não está mais disponível
        </h1>
        <p className="text-sm text-[#5E6066] mt-3 max-w-md mx-auto">
          Explore outras oportunidades selecionadas em {regionalPresence.inlineSummary} no catálogo.
        </p>
        <Link
          to="/imoveis"
          className="mt-7 min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center hover:bg-[#9A7B4F] transition-colors"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  const whatsappMessage = `Olá, Bia! Tenho interesse no imóvel ${property.code}. Poderia me passar mais informações?`;
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappMessage);

  const specRows = [
    { label: 'Área privativa', value: property.area > 0 ? `${property.area} m²` : '—' },
    { label: 'Dormitórios', value: String(property.bedrooms) },
    { label: 'Suítes', value: String(property.suites) },
    { label: 'Banheiros', value: String(property.bathrooms) },
    { label: 'Vagas', value: String(property.parkingSpaces) },
  ];

  return (
    <div className="pt-24 md:pt-28 pb-24 bg-[#F8F7F4]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="mb-6">
          <Link
            to="/imoveis"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#5E6066] hover:text-[#141517] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao catálogo</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Gallery, Video, Description & Features */}
          <div className="lg:col-span-8 space-y-10">
            <MediaGallery images={property.images} title={property.title} />

            {/* Mobile Summary Header */}
            <div className="lg:hidden bg-white rounded-3xl border border-[#E5E2DA] p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066] mb-2">
                <span>{getPurposeLabel(property.purpose)}</span>
                <span aria-hidden="true">·</span>
                <span>{getTypeLabel(property.type)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Cód. {property.code}</span>
                {property.status !== 'publicado' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9A7B4F] font-medium">
                      {getStatusLabel(property.status)}
                    </span>
                  </>
                )}
              </div>
              <h1 className="font-serif text-3xl text-[#141517]">{property.title}</h1>
              <p className="text-sm text-[#5E6066] mt-1">
                {property.neighborhood} · {property.city}/{property.state}
              </p>
              {property.showAddress && property.address && (
                <p className="text-xs text-[#5E6066] mt-1">{property.address}</p>
              )}
              <p className="mt-5 text-2xl font-semibold text-[#141517] tabular-nums">
                {formatCurrencyBRL(property.price)}
                {property.purpose === 'aluguel' && (
                  <span className="text-sm font-normal text-[#5E6066]"> / mês</span>
                )}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full min-h-[48px] rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 hover:bg-[#9A7B4F] transition-colors"
              >
                <span>Tenho interesse neste imóvel</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Technical Specs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 bg-white rounded-3xl overflow-hidden border border-[#E5E2DA] divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DA]">
              {specRows.map((spec) => (
                <div key={spec.label} className="p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#5E6066]">
                    {spec.label}
                  </p>
                  <p className="font-serif text-2xl text-[#141517] mt-1 tabular-nums">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                Sobre o imóvel
              </p>
              <h2 className="font-serif text-3xl text-[#141517] mb-5">
                Descrição e detalhes
              </h2>
              <div className="text-sm md:text-base text-[#141517]/85 leading-relaxed whitespace-pre-line">
                {property.description || 'Consulte Beatriz Luft para mais informações sobre este imóvel.'}
              </div>
            </div>

            {/* Features */}
            {property.features.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                  Diferenciais
                </p>
                <h2 className="font-serif text-3xl text-[#141517] mb-6">
                  Características do imóvel
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {property.features.map((feat, idx) => (
                    <li
                      key={`${feat}-${idx}`}
                      className="flex items-start gap-2.5 text-sm text-[#141517]"
                    >
                      <Check className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Optional Video */}
            {property.videoUrl && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
                  Apresentação em vídeo
                </p>
                <h2 className="font-serif text-3xl text-[#141517] mb-5">
                  Tour pelo imóvel
                </h2>
                <video
                  src={getSafeHref(property.videoUrl)}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full aspect-video rounded-2xl bg-black border border-[#E5E2DA]"
                />
              </div>
            )}
          </div>

          {/* Right Column: Sticky Purchase/Inquiry Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="hidden lg:block bg-white rounded-3xl border border-[#E5E2DA] p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066] mb-3">
                <span>{getPurposeLabel(property.purpose)}</span>
                <span aria-hidden="true">·</span>
                <span>{getTypeLabel(property.type)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Cód. {property.code}</span>
              </div>

              <h1 className="font-serif text-3xl text-[#141517] leading-tight">
                {property.title}
              </h1>

              <p className="text-sm text-[#5E6066] mt-2">
                {property.neighborhood} · {property.city}/{property.state}
              </p>

              {property.showAddress && property.address && (
                <p className="text-xs text-[#5E6066] mt-1">{property.address}</p>
              )}

              {property.status !== 'publicado' && (
                <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[#9A7B4F] font-medium">
                  Status: {getStatusLabel(property.status)}
                </p>
              )}

              <div className="mt-6 pt-6 border-t border-[#E5E2DA]">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5E6066]">
                  Valor
                </p>
                <p className="text-3xl font-semibold text-[#141517] mt-1 tabular-nums">
                  {formatCurrencyBRL(property.price)}
                  {property.purpose === 'aluguel' && (
                    <span className="text-sm font-normal text-[#5E6066]"> / mês</span>
                  )}
                </p>
              </div>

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

            <div>
              <h3 className="font-serif text-2xl text-[#141517] mb-3">
                Agendar visita ou solicitar dossiê
              </h3>
              <LeadForm
                compact
                defaultInterest={property.purpose === 'aluguel' ? 'Alugar imóvel' : 'Comprar imóvel'}
                propertyCode={property.code}
                propertyTitle={property.title}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
