import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../types';
import {
  formatCurrencyBRL,
  getPurposeLabel,
  getSafeHref,
  getStatusLabel,
  getTypeLabel,
} from '../utils/formatters';

export function PropertyCard({ property }: { property: Property }) {
  const coverImage =
    property.images.find((img) => img.isCover) ||
    [...property.images].sort((a, b) => a.order - b.order)[0];
  const [imgError, setImgError] = useState(false);

  const specs = [
    property.area > 0 ? `${property.area} m²` : null,
    property.bedrooms > 0 ? `${property.bedrooms} dorm.` : null,
    property.suites > 0 ? `${property.suites} suítes` : null,
    property.parkingSpaces > 0 ? `${property.parkingSpaces} vagas` : null,
  ].filter(Boolean);

  return (
    <Link
      to={`/imovel/${property.slug || property.id}`}
      className="group block bg-white rounded-3xl overflow-hidden border border-[#E5E2DA] shadow-[0_8px_30px_-20px_rgba(20,21,23,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(20,21,23,0.28)] hover:border-[#9A7B4F]/60"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#1D1F22]">
        {coverImage && !imgError ? (
          <img
            src={getSafeHref(coverImage.url)}
            alt={coverImage.alt || property.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#232529] to-[#141517] px-6 text-center">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#D4B483] mb-2">
              {getTypeLabel(property.type)}
            </span>
            <span className="font-serif text-xl text-white/80 line-clamp-2">
              {property.title}
            </span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />
        {property.status !== 'publicado' && (
          <span className="absolute top-4 left-4 rounded-full bg-[#141517]/90 text-white text-[11px] uppercase tracking-[0.16em] px-3.5 py-1">
            {getStatusLabel(property.status)}
          </span>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 text-xs text-[#5E6066] tracking-wide mb-2">
          <span>{getPurposeLabel(property.purpose)}</span>
          <span aria-hidden="true">·</span>
          <span>{getTypeLabel(property.type)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Cód. {property.code}</span>
        </div>

        <h3 className="font-serif text-2xl text-[#141517] leading-snug line-clamp-1 group-hover:text-[#9A7B4F] transition-colors">
          {property.title}
        </h3>

        <p className="text-sm text-[#5E6066] mt-1 line-clamp-1">
          {property.neighborhood} · {property.city}/{property.state}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E5E2DA] flex items-end justify-between gap-4">
          <div>
            <p className="text-base font-semibold text-[#141517] tabular-nums">
              {formatCurrencyBRL(property.price)}
              {property.purpose === 'aluguel' && (
                <span className="text-xs font-normal text-[#5E6066]"> / mês</span>
              )}
            </p>
            {specs.length > 0 && (
              <p className="text-xs text-[#5E6066] mt-1 tabular-nums">{specs.join(' · ')}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F7F4] text-xs uppercase tracking-[0.14em] text-[#141517] group-hover:bg-[#141517] group-hover:text-white whitespace-nowrap shrink-0 transition-colors">
            <span>Ver</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
