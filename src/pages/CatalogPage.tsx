import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertyCard } from '../components/PropertyCard';
import type { CityName, PropertyPurpose, PropertyType } from '../types';
import { buildWhatsAppUrl } from '../utils/formatters';

const PAGE_SIZE = 9;

export function CatalogPage({
  forcedPurpose,
}: {
  forcedPurpose?: PropertyPurpose;
}) {
  const { properties, loadingPublic, publicError, settings, regionalPresence, refreshPublicData } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const purpose = (forcedPurpose || searchParams.get('finalidade') || '') as PropertyPurpose | '';
  const type = (searchParams.get('tipo') || '') as PropertyType | '';
  const city = (searchParams.get('cidade') || '') as CityName | '';
  const neighborhood = searchParams.get('bairro') || '';
  const minPrice = searchParams.get('precoMin') || '';
  const maxPrice = searchParams.get('precoMax') || '';
  const bedrooms = searchParams.get('dormitorios') || '';
  const suites = searchParams.get('suites') || '';
  const bathrooms = searchParams.get('banheiros') || '';
  const parkingSpaces = searchParams.get('vagas') || '';
  const minArea = searchParams.get('areaMin') || '';
  const maxArea = searchParams.get('areaMax') || '';
  const code = searchParams.get('codigo') || '';
  const lifestyle = searchParams.get('estilo') || '';
  const sort = (searchParams.get('ordenar') || 'recentes') as
    | 'recentes'
    | 'menor-preco'
    | 'maior-preco';

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    purpose,
    type,
    city,
    neighborhood,
    minPrice,
    maxPrice,
    bedrooms,
    suites,
    bathrooms,
    parkingSpaces,
    minArea,
    maxArea,
    code,
    lifestyle,
    sort,
  ]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set(key, value.trim());
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filtered = useMemo(() => {
    const list = properties.filter((p) => {
      if (p.status === 'rascunho') return false;
      if (purpose && p.purpose !== purpose) return false;
      if (type && p.type !== type) return false;
      if (city && p.city !== city) return false;
      if (
        neighborhood &&
        !p.neighborhood.toLowerCase().includes(neighborhood.toLowerCase())
      ) {
        return false;
      }
      if (minPrice && p.price < Number(minPrice)) return false;
      if (maxPrice && p.price > Number(maxPrice)) return false;
      if (bedrooms && p.bedrooms < Number(bedrooms)) return false;
      if (suites && p.suites < Number(suites)) return false;
      if (bathrooms && p.bathrooms < Number(bathrooms)) return false;
      if (parkingSpaces && p.parkingSpaces < Number(parkingSpaces)) return false;
      if (minArea && p.area < Number(minArea)) return false;
      if (maxArea && p.area > Number(maxArea)) return false;
      if (code && !p.code.toLowerCase().includes(code.toLowerCase())) return false;
      if (
        lifestyle &&
        !p.lifestyleTags.some((tag) => tag.toLowerCase().includes(lifestyle.toLowerCase())) &&
        !p.features.some((f) => f.toLowerCase().includes(lifestyle.replace('-', ' ')))
      ) {
        return false;
      }
      return true;
    });

    if (sort === 'menor-preco') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === 'maior-preco') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [
    properties,
    purpose,
    type,
    city,
    neighborhood,
    minPrice,
    maxPrice,
    bedrooms,
    suites,
    bathrooms,
    parkingSpaces,
    minArea,
    maxArea,
    code,
    lifestyle,
    sort,
  ]);

  const visibleItems = filtered.slice(0, visibleCount);
  const pageTitle =
    forcedPurpose === 'venda'
      ? 'Comprar imóveis'
      : forcedPurpose === 'aluguel'
      ? 'Alugar imóveis'
      : 'Catálogo de imóveis';

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Bia! Gostaria de ajuda para encontrar um imóvel com características específicas.'
  );

  const filterSidebar = (
    <div className="space-y-5">
      {!forcedPurpose && (
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Finalidade
          </label>
          <select
            value={purpose}
            onChange={(e) => updateParam('finalidade', e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
          >
            <option value="">Venda e locação</option>
            <option value="venda">Comprar (Venda)</option>
            <option value="aluguel">Alugar (Locação)</option>
          </select>
        </div>
      )}

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
          Tipo de imóvel
        </label>
        <select
          value={type}
          onChange={(e) => updateParam('tipo', e.target.value)}
          className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
        >
          <option value="">Todos os tipos</option>
          <option value="apartamento">Apartamento</option>
          <option value="casa">Casa</option>
          <option value="cobertura">Cobertura</option>
          <option value="terreno">Terreno</option>
          <option value="sala-comercial">Sala comercial</option>
        </select>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
          Cidade
        </label>
        <select
          value={city}
          onChange={(e) => updateParam('cidade', e.target.value)}
          className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
        >
          <option value="">Todas as cidades</option>
          {regionalPresence.regions.map((region) => (
            <option key={region.key} value={region.city}>
              {region.slashLabel}
            </option>
          ))}
          {city &&
            !regionalPresence.regions.some(
              (r) => r.city.toLowerCase() === city.toLowerCase()
            ) && <option value={city}>{city}</option>}
        </select>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
          Bairro
        </label>
        <input
          type="text"
          list="catalog-neighborhoods"
          value={neighborhood}
          onChange={(e) => updateParam('bairro', e.target.value)}
          placeholder="Digite o bairro"
          className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
        />
        <datalist id="catalog-neighborhoods">
          {regionalPresence.neighborhoodSuggestions.map((b) => (
            <option key={b} value={b} />
          ))}
        </datalist>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Preço mínimo
          </label>
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => updateParam('precoMin', e.target.value)}
              placeholder="R$ 0"
              className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
              Preço máximo
            </label>
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => updateParam('precoMax', e.target.value)}
              placeholder="Sem limite"
              className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm tabular-nums"
            />
          </div>
        </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Dormitórios (mín.)
          </label>
          <select
            value={bedrooms}
            onChange={(e) => updateParam('dormitorios', e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
          >
            <option value="">Qualquer</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Suítes (mín.)
          </label>
          <select
            value={suites}
            onChange={(e) => updateParam('suites', e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
          >
            <option value="">Qualquer</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Banheiros (mín.)
          </label>
          <select
            value={bathrooms}
            onChange={(e) => updateParam('banheiros', e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
          >
            <option value="">Qualquer</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Vagas (mín.)
          </label>
          <select
            value={parkingSpaces}
            onChange={(e) => updateParam('vagas', e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
          >
            <option value="">Qualquer</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Área mín. (m²)
          </label>
          <input
            type="number"
            min={0}
            value={minArea}
            onChange={(e) => updateParam('areaMin', e.target.value)}
            placeholder="0"
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Área máx. (m²)
          </label>
          <input
            type="number"
            min={0}
            value={maxArea}
            onChange={(e) => updateParam('areaMax', e.target.value)}
            placeholder="Sem limite"
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
          Código do imóvel
        </label>
        <input
          type="text"
          value={code}
          onChange={(e) => updateParam('codigo', e.target.value)}
          placeholder="Ex: BL-001"
          className="w-full h-11 px-3.5 rounded-2xl bg-[#F9F8F6] border border-[#E5E2DA] text-sm"
        />
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full min-h-[44px] rounded-full border border-[#E5E2DA] text-xs uppercase tracking-[0.16em] text-[#5E6066] hover:text-[#141517] hover:border-[#141517] transition-colors cursor-pointer"
      >
        Limpar filtros
      </button>
    </div>
  );

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-[#F9F8F6] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-[#E5E2DA] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
              {regionalPresence.regions.map((r) => r.city).join(' · ')}
            </p>
            <h1 className="font-serif text-4xl md:text-6xl text-[#141517] font-normal">
              {pageTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden min-h-[44px] px-5 rounded-full border border-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filtros</span>
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs uppercase tracking-[0.14em] text-[#5E6066]">
                Ordenar:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('ordenar', e.target.value)}
                className="h-11 px-4 rounded-full bg-white border border-[#E5E2DA] text-sm text-[#141517]"
              >
                <option value="recentes">Mais recentes</option>
                <option value="menor-preco">Menor preço</option>
                <option value="maior-preco">Maior preço</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-[#E5E2DA] p-6 sticky top-24">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E2DA]">
              <h2 className="font-serif text-2xl text-[#141517]">Filtros</h2>
              <span className="text-xs text-[#5E6066] tabular-nums">
                {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>
            {filterSidebar}
          </aside>

          {/* Results */}
          <div className="lg:col-span-9">
            <div className="mb-6 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#5E6066] lg:hidden">
              <span className="tabular-nums">
                {filtered.length} {filtered.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}
              </span>
            </div>

            {loadingPublic ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-[410px] rounded-3xl bg-white border border-[#E5E2DA] animate-pulse"
                  />
                ))}
              </div>
            ) : publicError ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 text-center">
                <p className="font-serif text-2xl text-[#141517]">
                  Erro ao carregar o catálogo
                </p>
                <p className="text-sm text-[#5E6066] mt-2">{publicError}</p>
                <button
                  type="button"
                  onClick={() => void refreshPublicData()}
                  className="mt-6 min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] cursor-pointer"
                >
                  Tentar novamente
                </button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 md:p-14">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-2">
                  Sem resultados para esta combinação
                </p>
                <h2 className="font-serif text-3xl text-[#141517]">
                  Nenhum imóvel encontrado com os filtros atuais
                </h2>
                <p className="text-sm text-[#5E6066] mt-3 max-w-xl leading-relaxed">
                  Ajuste os filtros ou fale diretamente com {settings.brokerName} para um atendimento
                  personalizado em {regionalPresence.inlineSummary}.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] px-6 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] hover:bg-[#141517] hover:text-white transition-colors cursor-pointer"
                  >
                    Limpar todos os filtros
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors"
                  >
                    <span>Falar com a Bia</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <Link
                    to="/atendimento"
                    className="min-h-[44px] px-6 rounded-full border border-[#E5E2DA] text-[#5E6066] text-xs uppercase tracking-[0.16em] inline-flex items-center hover:text-[#141517]"
                  >
                    Enviar solicitação
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {visibleItems.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {visibleCount < filtered.length && (
                  <div className="mt-12 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="min-h-[48px] px-8 py-3.5 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.18em] hover:bg-[#141517] hover:text-white transition-colors cursor-pointer"
                    >
                      Carregar mais imóveis ({filtered.length - visibleCount} restantes)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end lg:hidden">
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-6 rounded-l-3xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E2DA]">
              <h2 className="font-serif text-2xl text-[#141517]">Filtros</h2>
              <button
                type="button"
                aria-label="Fechar filtros"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-11 h-11 rounded-full flex items-center justify-center border border-[#E5E2DA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebar}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full min-h-[46px] rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] cursor-pointer"
            >
              Ver {filtered.length} resultados
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
