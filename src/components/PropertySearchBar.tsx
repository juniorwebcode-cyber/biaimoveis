import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CityName, PropertyPurpose, PropertyType } from '../types';

export function PropertySearchBar({
  initialPurpose = '',
  className = '',
}: {
  initialPurpose?: PropertyPurpose | '';
  className?: string;
}) {
  const { regionalPresence } = useApp();
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState<PropertyPurpose | ''>(initialPurpose || 'venda');
  const [type, setType] = useState<PropertyType | ''>('');
  const [city, setCity] = useState<CityName | ''>('');
  const [neighborhood, setNeighborhood] = useState('');
  const [priceRange, setPriceRange] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose) params.set('finalidade', purpose);
    if (type) params.set('tipo', type);
    if (city) params.set('cidade', city);
    if (neighborhood.trim()) params.set('bairro', neighborhood.trim());

    if (priceRange === 'ate-800k') {
      params.set('precoMax', '800000');
    } else if (priceRange === '800k-1.5m') {
      params.set('precoMin', '800000');
      params.set('precoMax', '1500000');
    } else if (priceRange === '1.5m-3m') {
      params.set('precoMin', '1500000');
      params.set('precoMax', '3000000');
    } else if (priceRange === 'acima-3m') {
      params.set('precoMin', '3000000');
    } else if (priceRange === 'ate-5k') {
      params.set('precoMax', '5000');
    } else if (priceRange === '5k-12k') {
      params.set('precoMin', '5000');
      params.set('precoMax', '12000');
    } else if (priceRange === 'acima-12k') {
      params.set('precoMin', '12000');
    }

    navigate(`/imoveis?${params.toString()}`);
  };

  const tabs: { value: PropertyPurpose | ''; label: string }[] = [
    { value: 'venda', label: 'Comprar' },
    { value: 'aluguel', label: 'Alugar' },
    { value: '', label: 'Todos' },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-white border border-[#E5E2DA] rounded-3xl shadow-[0_24px_60px_-24px_rgba(20,21,23,0.2)] p-5 md:p-7 ${className}`}
    >
      {/* Rounded Segmented Purpose Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E2DA] pb-4 mb-5 overflow-x-auto">
        {tabs.map((tab) => {
          const active = purpose === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setPurpose(tab.value)}
              className={`min-h-[42px] px-5 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#141517] text-white'
                  : 'bg-[#F8F7F4] text-[#5E6066] hover:text-[#141517]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Tipo de imóvel
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType | '')}
            className="w-full h-12 px-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm text-[#141517] focus:outline-none focus:border-[#9A7B4F]"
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
            onChange={(e) => setCity(e.target.value as CityName | '')}
            className="w-full h-12 px-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm text-[#141517] focus:outline-none focus:border-[#9A7B4F]"
          >
            <option value="">Todas as cidades</option>
            {regionalPresence.regions.map((region) => (
              <option key={region.key} value={region.city}>
                {region.slashLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Bairro
          </label>
          <input
            type="text"
            list="search-neighborhoods"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder={
              regionalPresence.neighborhoodSuggestions[0]
                ? `Ex: ${regionalPresence.neighborhoodSuggestions.slice(0, 2).join(', ')}...`
                : 'Digite o bairro...'
            }
            className="w-full h-12 px-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm text-[#141517] placeholder:text-[#5E6066]/60 focus:outline-none focus:border-[#9A7B4F]"
          />
          <datalist id="search-neighborhoods">
            {regionalPresence.neighborhoodSuggestions.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5E6066] mb-1.5">
            Faixa de preço
          </label>
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="w-full h-12 px-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm text-[#141517] focus:outline-none focus:border-[#9A7B4F]"
          >
            <option value="">Qualquer valor</option>
            {purpose === 'aluguel' ? (
              <>
                <option value="ate-5k">Até R$ 5.000 / mês</option>
                <option value="5k-12k">R$ 5.000 a R$ 12.000 / mês</option>
                <option value="acima-12k">Acima de R$ 12.000 / mês</option>
              </>
            ) : (
              <>
                <option value="ate-800k">Até R$ 800.000</option>
                <option value="800k-1.5m">R$ 800.000 a R$ 1,5 milhão</option>
                <option value="1.5m-3m">R$ 1,5 milhão a R$ 3 milhões</option>
                <option value="acima-3m">Acima de R$ 3 milhões</option>
              </>
            )}
          </select>
        </div>

        <button
          type="submit"
          className="h-12 px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9A7B4F] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Search className="w-4 h-4" />
          <span>Buscar imóveis</span>
        </button>
      </div>
    </form>
  );
}
