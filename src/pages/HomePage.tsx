import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Film } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertySearchBar } from '../components/PropertySearchBar';
import { PropertyCard } from '../components/PropertyCard';
import { LeadForm } from '../components/LeadForm';
import { HeroShowcase } from '../components/HeroShowcase';
import { ParallaxMedia, Reveal } from '../components/Reveal';
import {
  buildWhatsAppUrl,
  formatDatePtBR,
  getBlogCategoryLabel,
  getSafeHref,
} from '../utils/formatters';

export function HomePage() {
  const { settings, properties, blogPosts, regionalPresence, loadingPublic } = useApp();

  const featuredProperties = properties
    .filter((p) => p.featured && p.status !== 'rascunho')
    .slice(0, 6);
  const displayProperties =
    featuredProperties.length > 0
      ? featuredProperties
      : properties.filter((p) => p.status !== 'rascunho').slice(0, 6);

  const publishedPosts = blogPosts
    .filter((p) => p.status === 'publicado')
    .slice(0, 3);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de conversar sobre imóveis em ${regionalPresence.inlineSummary}.`
  );

  const lifestyleCategories = [
    {
      title: 'Apartamentos',
      subtitle: 'Plantas amplas e iluminação natural',
      to: '/imoveis?tipo=apartamento',
      image: '/src/assets/images/lifestyle_apartment_1796994319023.jpg',
      span: 'md:col-span-7',
    },
    {
      title: 'Casas',
      subtitle: 'Privacidade, jardim e arquitetura autoral',
      to: '/imoveis?tipo=casa',
      image: '/src/assets/images/lifestyle_house_1796994318077.jpg',
      span: 'md:col-span-5',
    },
    {
      title: 'Coberturas',
      subtitle: 'Terraços panorâmicos e vista aberta',
      to: '/imoveis?tipo=cobertura',
      image: '/src/assets/images/lifestyle_penthouse_1796994319474.jpg',
      span: 'md:col-span-4',
    },
    {
      title: 'Imóveis com área externa',
      subtitle: 'Varandas, pátios e integração ao verde',
      to: '/imoveis?estilo=area-externa',
      image: '/src/assets/images/hero_architecture_1796994318915.jpg',
      span: 'md:col-span-4',
    },
    {
      title: 'Imóveis próximos à praia',
      subtitle: 'Brisa costeira, vista livre e ritmo tranquilo',
      to: '/imoveis?estilo=proximo-praia',
      image: '/src/assets/images/city_florianopolis_1796994318060.jpg',
      span: 'md:col-span-4',
    },
  ];

  const pillars = [
    {
      num: '01',
      title: 'Escuta e alinhamento',
      text: 'Entendimento detalhado da rotina, localização desejada e prioridades construtivas antes de iniciar qualquer busca.',
    },
    {
      num: '02',
      title: 'Seleção criteriosa',
      text: `Opções enxutas e aderentes em ${regionalPresence.inlineSummary}, evitando visitas dispersas e opções fora de perfil.`,
    },
    {
      num: '03',
      title: 'Visitas guiadas',
      text: 'Avaliação presencial atenta à orientação solar, acabamentos, planta e potencial de valorização do endereço.',
    },
    {
      num: '04',
      title: 'Condução segura',
      text: 'Acompanhamento próximo na negociação, documentação e fechamento tanto para compra quanto para locação.',
    },
  ];

  const marqueeItems = [
    ...regionalPresence.regions.map((r) => r.dotLabel),
    'Compra e Locação',
    'Consultoria Imobiliária',
    'Atendimento Personalizado',
    'Arquitetura Residencial',
  ];

  const regionGridClass =
    regionalPresence.regions.length === 1
      ? 'grid grid-cols-1 gap-6 md:gap-8'
      : regionalPresence.regions.length === 2 || regionalPresence.regions.length === 4
      ? 'grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8';

  return (
    <div className="bg-[#F9F8F6]">
      {/* 1. CINEMATIC MULTI-PLANE PARALLAX HERO WITH DYNAMIC PROPERTY SLIDESHOW */}
      <HeroShowcase settings={settings} properties={properties} />

      {/* 2. INTEGRATED ARCHITECTURAL SEARCH */}
      <section
        aria-label="Busca imobiliária"
        className="relative z-20 max-w-[1440px] mx-auto px-5 md:px-10 -mt-14 md:-mt-16"
      >
        <PropertySearchBar />
      </section>

      {/* 3. LIFESTYLES / EDITORIAL CATEGORIES */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
              Seleção por estilo de viver
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal text-balance">
              Espaços desenhados para cada momento
            </h2>
          </div>
          <Link
            to="/imoveis"
            className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#DCE3EA] bg-white text-xs uppercase tracking-[0.16em] font-medium text-[#333652] hover:border-[#001F3D] hover:bg-[#001F3D] hover:text-[#F8DCBF] inline-flex items-center gap-2 w-fit transition-colors"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
          {lifestyleCategories.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 0.04} className={item.span}>
              <Link
                to={item.to}
                className="group relative block h-[300px] md:h-[380px] rounded-3xl overflow-hidden bg-[#001F3D] border border-[#DCE3EA]/60"
              >
                <ParallaxMedia
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full"
                  fallbackTitle={item.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#001F3D]/90 via-[#001F3D]/28 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl md:text-3xl text-white font-normal">
                      {item.title}
                    </h3>
                    <p className="text-xs md:text-sm text-[#AFC1D0] mt-1">{item.subtitle}</p>
                  </div>
                  <span className="w-11 h-11 rounded-full border border-[#F8DCBF]/50 bg-[#001F3D]/40 text-white flex items-center justify-center shrink-0 group-hover:bg-[#F8DCBF] group-hover:text-[#001F3D] transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* GPU MARQUEE RIBBON (Powder Mist Blue #AFC1D0 band) */}
      <div className="border-y border-[#AFC1D0]/45 bg-[#EEF3F7] py-4 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10 text-xs uppercase tracking-[0.24em] text-[#333652]">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-10 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-[#CB8E7E]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. FEATURED PROPERTIES */}
      <section className="bg-white py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
                Acervo selecionado
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal">
                Imóveis em destaque
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                to="/comprar"
                className="min-h-[42px] px-5 rounded-full bg-[#EEF3F7] text-xs uppercase tracking-[0.16em] font-medium text-[#333652] hover:bg-[#001F3D] hover:text-[#F8DCBF] inline-flex items-center transition-colors"
              >
                Comprar
              </Link>
              <Link
                to="/alugar"
                className="min-h-[42px] px-5 rounded-full bg-[#EEF3F7] text-xs uppercase tracking-[0.16em] font-medium text-[#333652] hover:bg-[#001F3D] hover:text-[#F8DCBF] inline-flex items-center transition-colors"
              >
                Alugar
              </Link>
            </div>
          </Reveal>

          {loadingPublic ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-3xl border border-[#DCE3EA] bg-[#EEF3F7]/70 h-[420px] animate-pulse"
                />
              ))}
            </div>
          ) : displayProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayProperties.map((property, idx) => (
                <Reveal key={property.id} delay={idx * 0.04}>
                  <PropertyCard property={property} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#DCE3EA] bg-[#F9F8F6] p-8 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9E5E4F] font-medium mb-2">
                  Portfólio selecionado
                </p>
                <h3 className="font-serif text-2xl md:text-3xl text-[#333652]">
                  Novos imóveis em preparação para o catálogo
                </h3>
                <p className="text-sm text-[#555978] mt-3 leading-relaxed">
                  {settings.brokerName} realiza buscas personalizadas para compra e locação em{' '}
                  {regionalPresence.inlineSummary}. Conte o perfil do imóvel desejado para receber
                  opções sob medida.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-6 py-3 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 hover:bg-[#CB8E7E] transition-colors"
                >
                  <span>Falar com a Bia</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  to="/atendimento"
                  className="min-h-[48px] px-6 py-3 rounded-full border border-[#001F3D] text-[#001F3D] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center hover:bg-[#001F3D] hover:text-white transition-colors"
                >
                  Solicitar busca
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* EDITORIAL METHODOLOGY / ADVISORY PILLARS (Champagne Cream #F8DCBF silk band) */}
      <section className="bg-[#FDF6EE] border-y border-[#F8DCBF]/80 py-20 md:py-24 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
                Experiência de atendimento
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal">
                Cada escolha conduzida com precisão
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#555978]">
              <Compass className="w-4 h-4 text-[#CB8E7E]" />
              <span>Compra e locação assistidas</span>
            </span>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((pillar, idx) => (
              <Reveal key={pillar.num} delay={idx * 0.05}>
                <div className="h-full rounded-3xl bg-white border border-[#DCE3EA] p-7 hover:border-[#CB8E7E] transition-colors">
                  <p className="font-serif text-3xl text-[#CB8E7E] tabular-nums mb-4">
                    {pillar.num}.
                  </p>
                  <h3 className="font-serif text-2xl text-[#333652] mb-3">{pillar.title}</h3>
                  <p className="text-sm text-[#555978] leading-relaxed">{pillar.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BRAND PRESENTATION */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 cv-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-4">
              {settings.brandName}
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal leading-tight text-balance">
              Atendimento próximo em cada decisão
            </h2>
            <p className="mt-6 text-base md:text-lg text-[#333652]/85 leading-relaxed max-w-xl">
              {settings.aboutText}
            </p>
            {settings.aboutExtendedText && (
              <p className="mt-4 text-sm md:text-base text-[#555978] leading-relaxed max-w-xl">
                {settings.aboutExtendedText}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/sobre"
                className="min-h-[48px] px-7 py-3 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 hover:bg-[#CB8E7E] transition-colors"
              >
                <span>Conhecer {settings.brokerName}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={getSafeHref(settings.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-7 py-3 rounded-full border border-[#DCE3EA] bg-white text-[#333652] text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 hover:border-[#001F3D] transition-colors"
              >
                <span>Instagram</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="group relative h-full min-h-[380px] lg:min-h-[500px] rounded-3xl border border-[#DCE3EA] bg-[#001F3D] overflow-hidden">
              {settings.brokerPhotoUrl ? (
                <img
                  src={getSafeHref(settings.brokerPhotoUrl)}
                  alt={settings.brokerName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <ParallaxMedia
                  src="/src/assets/images/lifestyle_apartment_1796994319023.jpg"
                  alt={settings.brandName}
                  className="w-full h-full"
                  fallbackTitle={settings.brokerName}
                />
              )}
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9 bg-gradient-to-t from-[#001F3D]/88 via-[#001F3D]/32 to-transparent">
                <p className="text-xs uppercase tracking-[0.2em] text-[#F8DCBF]">
                  Venda e locação
                </p>
                <p className="font-serif text-2xl md:text-3xl text-white mt-1">
                  {settings.brokerName}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. DYNAMIC REGIONAL PRESENCE (Midnight Navy #001F3D architectural showcase) */}
      <section className="bg-[#001F3D] text-white py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D8A790] mb-3">
                Presença regional
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-normal text-balance">
                {regionalPresence.regions.length === 1
                  ? `Atuação em ${regionalPresence.regions[0].dashLabel}`
                  : regionalPresence.isDerivedFromListings
                  ? `${regionalPresence.regions.length} endereços com imóveis ativos`
                  : 'Onde nossos imóveis estão'}
              </h2>
            </div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#AFC1D0]">
              {regionalPresence.statesSummary}
            </p>
          </Reveal>

          <div className={regionGridClass}>
            {regionalPresence.regions.map((region, idx) => {
              const neighborhoodPreview = region.neighborhoods.slice(0, 3).join(', ');
              const subtitle =
                region.totalCount > 0
                  ? `${region.propertyCount > 0 ? `${region.propertyCount} ${region.propertyCount === 1 ? 'imóvel' : 'imóveis'}` : ''}${
                      region.propertyCount > 0 && region.developmentCount > 0 ? ' · ' : ''
                    }${
                      region.developmentCount > 0
                        ? `${region.developmentCount} ${region.developmentCount === 1 ? 'empreendimento' : 'empreendimentos'}`
                        : ''
                    }${neighborhoodPreview ? ` — ${neighborhoodPreview}` : ''}`
                  : `Explorar imóveis disponíveis em ${region.city}`;

              return (
                <Reveal key={region.key} delay={idx * 0.05}>
                  <Link
                    to={`/imoveis?cidade=${encodeURIComponent(region.city)}`}
                    className={`group block relative rounded-3xl overflow-hidden border border-[#AFC1D0]/20 ${
                      regionalPresence.regions.length === 1
                        ? 'aspect-[16/9] max-h-[540px]'
                        : 'aspect-[4/3]'
                    }`}
                  >
                    <ParallaxMedia
                      src={region.coverImage}
                      alt={region.dashLabel}
                      className="w-full h-full"
                      fallbackTitle={region.dashLabel}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#001F3D]/94 via-[#001F3D]/32 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-7 md:p-9 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#D8A790]">
                          {region.stateFullName}
                        </p>
                        <h3 className="font-serif text-3xl md:text-4xl text-white mt-1">
                          {region.dashLabel}
                        </h3>
                        <p className="text-sm text-[#AFC1D0] mt-2 line-clamp-2">{subtitle}</p>
                      </div>
                      <span className="w-11 h-11 rounded-full border border-[#F8DCBF]/50 bg-[#001F3D]/45 flex items-center justify-center group-hover:bg-[#F8DCBF] group-hover:text-[#001F3D] transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. BLOG & ARTICLES SHOWCASE */}
      {publishedPosts.length > 0 && (
        <section className="bg-white border-b border-[#DCE3EA] py-20 md:py-24 cv-auto">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
                  Blog &amp; Notícias
                </p>
                <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal">
                  Jornal Imobiliário
                </h2>
              </div>
              <Link
                to="/blog"
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#DCE3EA] bg-[#EEF3F7] text-xs uppercase tracking-[0.16em] font-medium text-[#333652] hover:border-[#001F3D] hover:bg-[#001F3D] hover:text-[#F8DCBF] inline-flex items-center gap-2 w-fit transition-colors"
              >
                <span>Ver todos os artigos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {publishedPosts.map((post, idx) => {
                const cover =
                  post.images?.find((i) => i.isCover) ||
                  [...(post.images || [])].sort((a, b) => a.order - b.order)[0];
                return (
                  <Reveal key={post.id} delay={idx * 0.05}>
                    <Link
                      to={`/blog/${post.slug || post.id}`}
                      className="group h-full flex flex-col bg-[#F9F8F6] rounded-3xl border border-[#DCE3EA] overflow-hidden hover:border-[#CB8E7E] transition-colors"
                    >
                      <div className="aspect-[16/10] bg-[#001F3D] overflow-hidden relative">
                        {cover?.url ? (
                          <img
                            src={getSafeHref(cover.url)}
                            alt={post.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : post.videos?.length > 0 ? (
                          <video
                            src={getSafeHref(post.videos[0].url)}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-6 text-center">
                            <span className="font-serif text-xl text-[#F8DCBF]">
                              {settings.brandName}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#555978]">
                            <span className="text-[#9E5E4F] uppercase tracking-[0.14em] font-semibold">
                              {getBlogCategoryLabel(post.category)}
                            </span>
                            {post.publishedAt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatDatePtBR(post.publishedAt)}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-serif text-2xl text-[#333652] mt-2.5 group-hover:text-[#9E5E4F] transition-colors">
                            {post.title}
                          </h3>
                          {post.subtitle && (
                            <p className="text-sm text-[#555978] mt-2 line-clamp-2 leading-relaxed">
                              {post.subtitle}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-[#DCE3EA] text-xs">
                          <span className="text-[#555978] inline-flex items-center gap-1.5">
                            {post.videos?.length > 0 && (
                              <>
                                <Film className="w-3.5 h-3.5 text-[#CB8E7E]" />
                                <span>Com vídeo</span>
                              </>
                            )}
                          </span>
                          <span className="uppercase tracking-[0.14em] text-[#001F3D] group-hover:text-[#9E5E4F] inline-flex items-center gap-1 font-semibold">
                            <span>Ler</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. PERSONALIZED SERVICE / CONTACT (Mist Blue #AFC1D0 soft finale band) */}
      <section className="bg-[#EEF3F7]/70 py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
              Atendimento personalizado
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal leading-tight text-balance">
              Vamos encontrar o endereço ideal para o seu próximo capítulo
            </h2>
            <p className="mt-5 text-sm md:text-base text-[#555978] leading-relaxed">
              Compartilhe o que você busca para compra ou locação em {regionalPresence.inlineSummary}
              . Você também pode iniciar uma conversa direta pelo WhatsApp.
            </p>
            <div className="mt-8 pt-6 border-t border-[#AFC1D0]/60 space-y-2 text-sm text-[#555978]">
              <p>
                <strong className="font-semibold text-[#333652]">Atendimento:</strong>{' '}
                {settings.brokerName}
              </p>
              <p>
                <strong className="font-semibold text-[#333652]">Localidades:</strong>{' '}
                {regionalPresence.inlineSummary}
              </p>
              <p>
                <strong className="font-semibold text-[#333652]">Serviços:</strong> Venda e locação
                de imóveis
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-7">
            <LeadForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
