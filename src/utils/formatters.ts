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
