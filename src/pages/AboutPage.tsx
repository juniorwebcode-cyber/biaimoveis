import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Home, KeyRound, MapPin, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ParallaxMedia, Reveal } from '../components/Reveal';
import { LeadForm } from '../components/LeadForm';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

const OFFICIAL_BROKER_PHOTO =
  'https://i.postimg.cc/mrGz37D5/file-000000009508820e93f99d40140fd3eb.png';

export function AboutPage() {
  const { settings, regionalPresence } = useApp();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Bia! Gostaria de agendar uma conversa sobre imóveis.'
  );

  const portraitUrl = getSafeHref(settings.brokerPhotoUrl || OFFICIAL_BROKER_PHOTO);

  const pillars = [
    {
      num: '01',
      icon: Compass,
      title: 'Escuta e alinhamento',
      description:
        'Cada atendimento começa pela compreensão real da sua rotina, do estilo arquitetônico desejado, da dinâmica familiar ou profissional e das prioridades de localização.',
    },
    {
      num: '02',
      icon: Home,
      title: 'Seleção criteriosa',
      description:
        'Em vez de excesso de opções desconexas, apresentamos uma seleção exclusiva e enxuta de imóveis e empreendimentos alinhados ao que faz sentido para o seu momento.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      title: 'Leitura arquitetônica',
      description:
        'Análise atenta à orientação solar, ventilação natural, proporção das plantas, qualidade construtiva, acabamentos e potencial de permanência ou liquidez do endereço.',
    },
    {
      num: '04',
      icon: KeyRound,
      title: 'Condução transparente',
      description:
        'Acompanhamento próximo desde as primeiras visitas até as tratativas comerciais, documentação e conclusão segura tanto na compra quanto na locação.',
    },
  ];

  const serviceTracks = [
    {
      eyebrow: 'Aquisição',
      title: 'Compra de imóveis',
      text: `Busca orientada para moradia ou investimento em apartamentos, casas, coberturas, terrenos e salas comerciais em ${regionalPresence.inlineSummary}.`,
      cta: 'Explorar imóveis à venda',
      to: '/comprar',
    },
    {
      eyebrow: 'Residencial & Comercial',
      title: 'Locação assistida',
      text: 'Seleção criteriosa de imóveis prontos para morar ou trabalhar, com acompanhamento direto e ágil em todas as etapas até a entrega das chaves.',
      cta: 'Ver opções para alugar',
      to: '/alugar',
    },
    {
      eyebrow: 'Lançamentos & Obras',
      title: 'Empreendimentos',
      text: 'Apresentação detalhada de projetos arquitetônicos contemporâneos, plantas, diferenciais construtivos e oportunidades selecionadas.',
      cta: 'Conhecer empreendimentos',
      to: '/empreendimentos',
    },
  ];

  return (
    <div className="pt-24 md:pt-32 bg-[#F9F8F6] min-h-screen">
      {/* 1. EDITORIAL HERO & PORTRAIT */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pb-20 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.24em] text-[#9E5E4F] font-medium mb-4">
              {settings.brandName} · Consultoria Imobiliária
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] text-[#333652] font-normal leading-[1.04] text-balance">
              {settings.brokerName}
            </h1>
            <p className="mt-3 font-serif italic text-xl md:text-2xl text-[#555978]">
              Atendimento próximo e olhar arquitetônico em cada decisão.
            </p>

            <div className="mt-7 space-y-4 text-base md:text-[17px] text-[#333652]/85 leading-relaxed">
              <p>{settings.aboutText}</p>
              {settings.aboutExtendedText && (
                <p className="text-[#555978]">{settings.aboutExtendedText}</p>
              )}
              <p className="text-[#555978]">
                A atuação da {settings.brandName} une leitura sensível dos espaços, seleção rigorosa
                de portfólio e relacionamento direto com quem compra, vende ou busca um imóvel para
                locação — respeitando o tempo, a privacidade e os objetivos de cada cliente.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-[#DCE3EA] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Serviços
                </p>
                <p className="text-sm text-[#333652] font-medium mt-1">
                  Venda e locação de imóveis
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Localidades
                </p>
                <p className="text-sm text-[#333652] font-medium mt-1">
                  {regionalPresence.inlineSummary}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Instagram
                </p>
                <a
                  href={getSafeHref(settings.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#333652] hover:text-[#9E5E4F] font-medium mt-1 inline-flex items-center gap-1 transition-colors"
                >
                  <span>@bialuftimoveis</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#555978]">
                  Facebook
                </p>
                <p className="text-sm text-[#333652] font-medium mt-1">
                  {settings.facebookName}
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-7 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 hover:bg-[#CB8E7E] active:scale-[0.98] transition-[background-color,transform]"
              >
                <span>Conversar pelo WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                to="/imoveis"
                className="min-h-[48px] px-7 rounded-full border border-[#001F3D] text-[#001F3D] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 hover:bg-[#001F3D] hover:text-white active:scale-[0.98] transition-[background-color,color,transform]"
              >
                <span>Explorar imóveis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="relative h-full aspect-[4/5] lg:aspect-auto lg:min-h-[640px] rounded-3xl border border-[#DCE3EA] bg-[#001F3D] overflow-hidden shadow-[0_24px_60px_-28px_rgba(0,31,61,0.28)]">
              <img
                src={portraitUrl}
                alt={settings.brokerName}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9 bg-gradient-to-t from-[#001F3D]/88 via-[#001F3D]/32 to-transparent pointer-events-none">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#F8DCBF]">
                  {settings.brandName}
                </p>
                <p className="font-serif text-2xl md:text-3xl text-white mt-1">
                  {settings.brokerName}
                </p>
                <p className="text-xs text-[#AFC1D0] mt-1">
                  {regionalPresence.locationLabels.join('  ·  ')}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 2. METHODOLOGY & ADVISORY PILLARS */}
      <section className="bg-[#FDF6EE] border-y border-[#F8DCBF]/80 py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
                Metodologia de atendimento
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal text-balance">
                Da primeira conversa à entrega das chaves
              </h2>
            </div>
            <p className="text-sm text-[#555978] max-w-md leading-relaxed">
              Um processo estruturado para trazer clareza, economia de tempo e segurança em todas as
              decisões imobiliárias.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.num} delay={idx * 0.05}>
                  <div className="h-full rounded-3xl bg-white border border-[#DCE3EA] p-7 hover:border-[#CB8E7E] transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="font-serif text-3xl text-[#CB8E7E] tabular-nums">
                          {pillar.num}.
                        </span>
                        <span className="w-10 h-10 rounded-full bg-[#EEF3F7] border border-[#DCE3EA] flex items-center justify-center text-[#001F3D]">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-[#333652] mb-3">{pillar.title}</h3>
                      <p className="text-sm text-[#555978] leading-relaxed">{pillar.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. REGIONAL EXPERTISE */}
      <section className="bg-[#001F3D] text-white py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D8A790] mb-3">
                Atuação regional
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-normal text-balance">
                {regionalPresence.regions.length === 1
                  ? `Atuação dedicada em ${regionalPresence.regions[0].city}`
                  : 'Mercados diferentes, o mesmo critério de seleção'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#AFC1D0]">
              <MapPin className="w-4 h-4 text-[#F8DCBF]" />
              <span>{regionalPresence.statesSummary}</span>
            </span>
          </Reveal>

          <div
            className={
              regionalPresence.regions.length === 1
                ? 'grid grid-cols-1 gap-6 md:gap-8'
                : regionalPresence.regions.length === 2 || regionalPresence.regions.length === 4
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8'
                : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8'
            }
          >
            {regionalPresence.regions.map((region, idx) => {
              const neighborhoodText =
                region.neighborhoods.length > 0
                  ? `Bairros atendidos: ${region.neighborhoods.slice(0, 5).join(', ')}.`
                  : `Atuação em compra, locação e projetos selecionados em ${region.city}.`;
              const countSummary =
                region.totalCount > 0
                  ? `Portfólio ativo com ${region.propertyCount} ${region.propertyCount === 1 ? 'imóvel' : 'imóveis'}${
                      region.developmentCount > 0
                        ? ` e ${region.developmentCount} ${region.developmentCount === 1 ? 'empreendimento' : 'empreendimentos'}`
                        : ''
                    } em ${region.city}. `
                  : '';

              return (
                <Reveal key={region.key} delay={idx * 0.05}>
                  <div className="group rounded-3xl overflow-hidden border border-[#AFC1D0]/20 bg-[#0A2C4E] h-full flex flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <ParallaxMedia
                        src={region.coverImage}
                        alt={region.dashLabel}
                        className="w-full h-full"
                        fallbackTitle={region.dashLabel}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A2C4E] via-[#001F3D]/20 to-transparent" />
                    </div>
                    <div className="p-7 md:p-9 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#D8A790]">
                          {region.stateFullName}
                        </p>
                        <h3 className="font-serif text-3xl text-white mt-1.5">
                          {region.slashLabel}
                        </h3>
                        <p className="text-sm text-[#AFC1D0] mt-3 leading-relaxed">
                          {countSummary}
                          {neighborhoodText}
                        </p>
                      </div>
                      <Link
                        to={`/imoveis?cidade=${encodeURIComponent(region.city)}`}
                        className="mt-6 min-h-[44px] px-6 rounded-full border border-[#F8DCBF]/50 text-[#F8DCBF] hover:bg-[#F8DCBF] hover:text-[#001F3D] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 w-fit transition-colors"
                      >
                        <span>Ver imóveis em {region.city}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SERVICES & SPECIALTIES */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 cv-auto">
        <Reveal className="mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
            Frentes de atuação
          </p>
          <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal text-balance">
            Como podemos ajudar na sua próxima escolha
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {serviceTracks.map((track, idx) => (
            <Reveal key={track.title} delay={idx * 0.05}>
              <div className="h-full rounded-3xl bg-white border border-[#DCE3EA] p-7 md:p-8 flex flex-col justify-between hover:border-[#CB8E7E] transition-colors">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#9E5E4F] font-medium">
                    {track.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#333652] mt-2">
                    {track.title}
                  </h3>
                  <p className="text-sm text-[#555978] mt-3 leading-relaxed">{track.text}</p>
                </div>
                <div className="mt-7 pt-5 border-t border-[#DCE3EA]">
                  <Link
                    to={track.to}
                    className="min-h-[42px] px-5 rounded-full bg-[#EEF3F7] text-[#333652] hover:bg-[#001F3D] hover:text-[#F8DCBF] text-xs uppercase tracking-[0.15em] font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{track.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. DIRECT CONSULTATION & LEAD FORM */}
      <section className="bg-[#EEF3F7]/70 border-t border-[#DCE3EA] py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
              Contato direto
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#333652] font-normal leading-tight text-balance">
              Converse diretamente com {settings.brokerName}
            </h2>
            <p className="mt-5 text-sm md:text-base text-[#555978] leading-relaxed">
              Compartilhe o perfil de imóvel que você procura para compra ou locação, ou solicite
              informações sobre um endereço específico em {regionalPresence.inlineSummary}.
            </p>

            <div className="mt-8 rounded-3xl bg-white border border-[#DCE3EA] p-6 space-y-3 text-sm text-[#555978]">
              <p>
                <strong className="font-semibold text-[#333652]">Marca:</strong> {settings.brandName}
              </p>
              <p>
                <strong className="font-semibold text-[#333652]">Corretora:</strong>{' '}
                {settings.brokerName}
              </p>
              <p>
                <strong className="font-semibold text-[#333652]">Cidades:</strong>{' '}
                {regionalPresence.inlineSummary}
              </p>
              <p>
                <strong className="font-semibold text-[#333652]">Redes:</strong> Instagram
                @bialuftimoveis · Facebook {settings.facebookName}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-7 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 hover:bg-[#CB8E7E] transition-colors"
              >
                <span>Chamar no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                to="/atendimento"
                className="min-h-[46px] px-7 rounded-full border border-[#DCE3EA] bg-white text-[#333652] text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center hover:border-[#001F3D] transition-colors"
              >
                Página de atendimento
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-7">
            <LeadForm defaultInterest="Atendimento com Beatriz Luft" />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
