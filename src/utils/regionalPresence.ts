import type { Development, MediaItem, Property, SiteSettings } from '../types';
import { getSafeHref } from './formatters';

export const BRAZILIAN_STATES: { code: string; name: string }[] = [
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'PR', name: 'Paraná' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'BA', name: 'Bahia' },
  { code: 'GO', name: 'Goiás' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'CE', name: 'Ceará' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'PA', name: 'Pará' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'PI', name: 'Piauí' },
  { code: 'TO', name: 'Tocantins' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'AC', name: 'Acre' },
  { code: 'AP', name: 'Amapá' },
  { code: 'RR', name: 'Roraima' },
];

export const COMMON_CITY_SUGGESTIONS: { city: string; state: string }[] = [
  { city: 'Porto Alegre', state: 'RS' },
  { city: 'Florianópolis', state: 'SC' },
  { city: 'Gramado', state: 'RS' },
  { city: 'Canela', state: 'RS' },
  { city: 'Balneário Camboriú', state: 'SC' },
  { city: 'Itapema', state: 'SC' },
  { city: 'Capão da Canoa', state: 'RS' },
  { city: 'Xangri-lá', state: 'RS' },
  { city: 'Torres', state: 'RS' },
  { city: 'Caxias do Sul', state: 'RS' },
  { city: 'Itajaí', state: 'SC' },
  { city: 'Joinville', state: 'SC' },
  { city: 'Curitiba', state: 'PR' },
  { city: 'São Paulo', state: 'SP' },
  { city: 'Rio de Janeiro', state: 'RJ' },
];

const STATE_NAME_MAP: Record<string, string> = Object.fromEntries(
  BRAZILIAN_STATES.map((s) => [s.code, s.name])
);

const FALLBACK_CITY_IMAGES: Record<string, string> = {
  'porto alegre': '/src/assets/images/city_porto_alegre_1796994317574.jpg',
  florianopolis: '/src/assets/images/city_florianopolis_1796994318060.jpg',
};

function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function getStateFullName(stateCode: string): string {
  const upper = (stateCode || '').trim().toUpperCase();
  return STATE_NAME_MAP[upper] || upper || 'Brasil';
}

export function inferStateForCity(cityName: string, fallback = 'RS'): string {
  const norm = normalizeKey(cityName);
  const found = COMMON_CITIES_BY_KEY.get(norm);
  return found || fallback;
}

const COMMON_CITIES_BY_KEY = new Map<string, string>(
  COMMON_CITY_SUGGESTIONS.map((item) => [normalizeKey(item.city), item.state])
);

function pickCoverImage(items: MediaItem[]): string {
  if (!Array.isArray(items) || items.length === 0) return '';
  const cover = items.find((i) => i.isCover) || [...items].sort((a, b) => a.order - b.order)[0];
  return cover?.url ? getSafeHref(cover.url) : '';
}

function getFallbackCityImage(cityName: string, fallbackUrl: string): string {
  const norm = normalizeKey(cityName);
  return FALLBACK_CITY_IMAGES[norm] || getSafeHref(fallbackUrl) || '/src/assets/images/hero_architecture_1796994318915.jpg';
}

export interface ActiveRegion {
  key: string;
  city: string;
  state: string;
  stateFullName: string;
  slashLabel: string;
  dashLabel: string;
  dotLabel: string;
  propertyCount: number;
  developmentCount: number;
  totalCount: number;
  neighborhoods: string[];
  coverImage: string;
}

export interface RegionalPresenceSummary {
  regions: ActiveRegion[];
  isDerivedFromListings: boolean;
  locationLabels: string[];
  inlineSummary: string;
  statesSummary: string;
  neighborhoodSuggestions: string[];
}

export function formatPortugueseList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} e ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

function parseConfiguredLocation(raw: string): { city: string; state: string } | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^(.+?)\s*[\/\-·]\s*([A-Za-z]{2})$/);
  if (match) {
    return {
      city: match[1].trim(),
      state: match[2].toUpperCase(),
    };
  }
  return {
    city: cleaned,
    state: inferStateForCity(cleaned, 'RS'),
  };
}

export function deriveRegionalPresence(
  properties: Property[],
  developments: Development[],
  settings: SiteSettings
): RegionalPresenceSummary {
  const activeProps = properties.filter((p) => p.status !== 'rascunho' && p.city?.trim());
  const activeDevs = developments.filter((d) => d.status === 'publicado' && d.city?.trim());

  const regionMap = new Map<
    string,
    {
      city: string;
      state: string;
      propertyCount: number;
      developmentCount: number;
      neighborhoods: Set<string>;
      coverImage: string;
      featuredCoverImage: string;
    }
  >();

  const neighborhoodSet = new Set<string>();

  const ensureEntry = (rawCity: string, rawState: string) => {
    const city = rawCity.trim();
    const state = (rawState || inferStateForCity(city, 'RS')).trim().toUpperCase().slice(0, 4);
    const key = `${normalizeKey(city)}__${state}`;
    let existing = regionMap.get(key);
    if (!existing) {
      existing = {
        city,
        state,
        propertyCount: 0,
        developmentCount: 0,
        neighborhoods: new Set<string>(),
        coverImage: '',
        featuredCoverImage: '',
      };
      regionMap.set(key, existing);
    }
    return existing;
  };

  for (const prop of activeProps) {
    const entry = ensureEntry(prop.city, prop.state);
    entry.propertyCount += 1;
    if (prop.neighborhood?.trim()) {
      entry.neighborhoods.add(prop.neighborhood.trim());
      neighborhoodSet.add(prop.neighborhood.trim());
    }
    const img = pickCoverImage(prop.images);
    if (img) {
      if (prop.featured && !entry.featuredCoverImage) {
        entry.featuredCoverImage = img;
      } else if (!entry.coverImage) {
        entry.coverImage = img;
      }
    }
  }

  for (const dev of activeDevs) {
    const entry = ensureEntry(dev.city, dev.state);
    entry.developmentCount += 1;
    if (dev.neighborhood?.trim()) {
      entry.neighborhoods.add(dev.neighborhood.trim());
      neighborhoodSet.add(dev.neighborhood.trim());
    }
    const img = pickCoverImage(dev.images);
    if (img && !entry.coverImage) {
      entry.coverImage = img;
    }
  }

  const isDerivedFromListings = regionMap.size > 0;

  // When no public listings exist yet, fall back cleanly to configured locations in SiteSettings
  if (!isDerivedFromListings) {
    const configured =
      settings.locations && settings.locations.length > 0
        ? settings.locations
        : ['Porto Alegre/RS', 'Florianópolis/SC'];
    for (const loc of configured) {
      const parsed = parseConfiguredLocation(loc);
      if (parsed) {
        ensureEntry(parsed.city, parsed.state);
      }
    }
  }

  const regions: ActiveRegion[] = Array.from(regionMap.entries())
    .map(([key, entry]) => {
      const totalCount = entry.propertyCount + entry.developmentCount;
      const coverImage =
        entry.featuredCoverImage ||
        entry.coverImage ||
        getFallbackCityImage(entry.city, settings.heroImageUrl);

      return {
        key,
        city: entry.city,
        state: entry.state,
        stateFullName: getStateFullName(entry.state),
        slashLabel: `${entry.city}/${entry.state}`,
        dashLabel: `${entry.city} — ${entry.state}`,
        dotLabel: `${entry.city} · ${entry.state}`,
        propertyCount: entry.propertyCount,
        developmentCount: entry.developmentCount,
        totalCount,
        neighborhoods: Array.from(entry.neighborhoods),
        coverImage,
      };
    })
    .sort((a, b) => b.totalCount - a.totalCount || a.city.localeCompare(b.city, 'pt-BR'));

  const locationLabels = regions.map((r) => r.slashLabel);
  const uniqueStateNames = Array.from(new Set(regions.map((r) => r.stateFullName)));

  return {
    regions,
    isDerivedFromListings,
    locationLabels,
    inlineSummary: formatPortugueseList(locationLabels) || 'Porto Alegre/RS e Florianópolis/SC',
    statesSummary: formatPortugueseList(uniqueStateNames) || 'Rio Grande do Sul e Santa Catarina',
    neighborhoodSuggestions: Array.from(neighborhoodSet).sort((a, b) =>
      a.localeCompare(b, 'pt-BR')
    ),
  };
}
