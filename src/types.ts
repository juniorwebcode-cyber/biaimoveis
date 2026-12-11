export type PropertyPurpose = 'venda' | 'aluguel';
export type PropertyType = 'apartamento' | 'casa' | 'cobertura' | 'terreno' | 'sala-comercial';
export type PropertyStatus = 'rascunho' | 'publicado' | 'reservado' | 'vendido' | 'alugado';
export type CityName = string;
export type StateCode = string;

export interface MediaItem {
  url: string;
  alt: string;
  isCover: boolean;
  order: number;
}

export interface Property {
  id: string;
  code: string;
  slug: string;
  title: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  price: number;
  city: CityName;
  state: StateCode;
  neighborhood: string;
  address: string;
  showAddress: boolean;
  area: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parkingSpaces: number;
  description: string;
  features: string[];
  lifestyleTags: string[];
  images: MediaItem[];
  videoUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DevelopmentStatus = 'rascunho' | 'publicado';

export interface Development {
  id: string;
  slug: string;
  title: string;
  status: DevelopmentStatus;
  city: CityName;
  state: StateCode;
  neighborhood: string;
  description: string;
  additionalInfo: string;
  features: string[];
  images: MediaItem[];
  floorPlans: MediaItem[];
  videos: MediaItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BlogPostStatus = 'rascunho' | 'publicado';
export type BlogPostCategory = 'mercado' | 'arquitetura' | 'lifestyle' | 'lancamentos' | 'guia';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: BlogPostCategory;
  authorName: string;
  status: BlogPostStatus;
  featured: boolean;
  publishedAt: string;
  readTimeMinutes: number;
  content: string;
  images: MediaItem[];
  videos: MediaItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LeadStatus = 'novo' | 'em_atendimento' | 'concluido';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: string;
  propertyCode: string;
  propertyTitle: string;
  message: string;
  status: LeadStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  brandName: string;
  brokerName: string;
  logoUrl: string;
  brokerPhotoUrl: string;
  heroImageUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  aboutExtendedText: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookName: string;
  locations: string[];
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt?: unknown;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Bia Luft Imóveis',
  brokerName: 'Beatriz Luft',
  logoUrl: 'https://i.postimg.cc/wBtddC4W/Emblema-Luxuoso-Bia-Luft-Imoveis.png',
  brokerPhotoUrl: 'https://i.postimg.cc/mrGz37D5/file-000000009508820e93f99d40140fd3eb.png',
  heroImageUrl: '/src/assets/images/hero_architecture_1796994318915.jpg',
  heroTitle: 'O lugar certo transforma a forma de viver.',
  heroSubtitle: 'Imóveis para comprar e alugar em Porto Alegre e Florianópolis.',
  aboutText:
    'Bia Luft Imóveis conecta pessoas a oportunidades de compra e locação em Porto Alegre e Florianópolis, com atendimento próximo em cada etapa da escolha.',
  aboutExtendedText:
    'Com atendimento conduzido por Beatriz Luft, cada busca por imóvel para compra ou locação recebe atenção dedicada às características arquitetônicas, à localização e aos objetivos de quem decide.',
  whatsappNumber: '5551983159920',
  instagramUrl: 'https://www.instagram.com/bialuftimoveis/',
  facebookName: 'Beatriz Luft',
  locations: ['Porto Alegre/RS', 'Florianópolis/SC'],
  footerText: 'Bia Luft Imóveis · Porto Alegre/RS e Florianópolis/SC.',
  seoTitle: 'Bia Luft Imóveis — Compra e Locação em Porto Alegre e Florianópolis',
  seoDescription:
    'Bia Luft Imóveis conecta pessoas a oportunidades de compra e locação em Porto Alegre e Florianópolis, com atendimento próximo em cada etapa da escolha.',
};

export interface PropertyFilterState {
  purpose?: PropertyPurpose | '';
  type?: PropertyType | '';
  city?: CityName | '';
  neighborhood?: string;
  minPrice?: string;
  maxPrice?: string;
  bedrooms?: string;
  suites?: string;
  bathrooms?: string;
  parkingSpaces?: string;
  minArea?: string;
  maxArea?: string;
  code?: string;
  lifestyle?: string;
  sort?: 'recentes' | 'menor-preco' | 'maior-preco';
}
