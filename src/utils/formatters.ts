import type { PropertyPurpose, PropertyStatus, PropertyType } from '../types';

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function getPurposeLabel(purpose: PropertyPurpose): string {
  return purpose === 'venda' ? 'Venda' : 'Locação';
}

export function getTypeLabel(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    apartamento: 'Apartamento',
    casa: 'Casa',
    cobertura: 'Cobertura',
    terreno: 'Terreno',
    'sala-comercial': 'Sala comercial',
  };
  return labels[type] || type;
}

export function getStatusLabel(status: PropertyStatus): string {
  const labels: Record<PropertyStatus, string> = {
    rascunho: 'Rascunho',
    publicado: 'Publicado',
    reservado: 'Reservado',
    vendido: 'Vendido',
    alugado: 'Alugado',
  };
  return labels[status] || status;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = (phoneDigits || '5551983159920').replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function getSafeHref(url: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return '#';
}

export function getBlogCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    mercado: 'Mercado Imobiliário',
    arquitetura: 'Arquitetura & Design',
    lifestyle: 'Estilo de Viver',
    lancamentos: 'Lançamentos',
    guia: 'Guia de Compra e Locação',
  };
  return labels[category] || category;
}

export function formatDatePtBR(dateString?: string): string {
  if (!dateString) return '';
  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(dt);
    }
  }
  return dateString;
}
