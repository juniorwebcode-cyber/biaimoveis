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
      className="group block bg-white rounded-3xl overflow-hidden border border-[#DCE3EA] shadow-[0_8px_28px_-20px_rgba(0,31,61,0.16)] transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-[#CB8E7E]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#001F3D]">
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
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#001F3D] to-[#0B2E52] px-6 text-center">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#D8A790] mb-2">
              {getTypeLabel(property.type)}
            </span>
            <span className="font-serif text-xl text-[#F8DCBF] line-clamp-2">
              {property.title}
            </span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#001F3D]/60 to-transparent pointer-events-none" />
        {property.status !== 'publicado' && (
          <span className="absolute top-4 left-4 rounded-full bg-[#001F3D]/92 text-[#F8DCBF] text-[11px] uppercase tracking-[0.16em] px-3.5 py-1">
            {getStatusLabel(property.status)}
          </span>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 text-xs text-[#555978] tracking-wide mb-2">
          <span>{getPurposeLabel(property.purpose)}</span>
          <span aria-hidden="true">·</span>
          <span>{getTypeLabel(property.type)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Cód. {property.code}</span>
        </div>

        <h3 className="font-serif text-2xl text-[#333652] leading-snug line-clamp-1 group-hover:text-[#9E5E4F] transition-colors">
          {property.title}
        </h3>

        <p className="text-sm text-[#555978] mt-1 line-clamp-1">
          {property.neighborhood} · {property.city}/{property.state}
        </p>

        <div className="mt-5 pt-4 border-t border-[#DCE3EA] flex items-end justify-between gap-4">
          <div>
            <p className="text-base font-semibold text-[#333652] tabular-nums">
              {formatCurrencyBRL(property.price)}
              {property.purpose === 'aluguel' && (
                <span className="text-xs font-normal text-[#555978]"> / mês</span>
              )}
            </p>
            {specs.length > 0 && (
              <p className="text-xs text-[#555978] mt-1 tabular-nums">{specs.join(' · ')}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF3F7] text-xs uppercase tracking-[0.14em] font-medium text-[#333652] group-hover:bg-[#001F3D] group-hover:text-[#F8DCBF] whitespace-nowrap shrink-0 transition-colors">
            <span>Ver</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
