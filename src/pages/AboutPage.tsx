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
  const { settings } = useApp();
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
      title: 'Curadoria seletiva',
      description:
        'Em vez de excesso de opções desconexas, apresentamos uma seleção criteriosa e enxuta de imóveis e empreendimentos alinhados ao que faz sentido para o seu momento.',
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
      text: 'Busca orientada para moradia ou investimento em apartamentos, casas, coberturas, terrenos e salas comerciais em Porto Alegre e Florianópolis.',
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
    <div className="pt-24 md:pt-32 bg-[#F8F7F4] min-h-screen">
      {/* 1. EDITORIAL HERO & PORTRAIT */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pb-20 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.24em] text-[#9A7B4F] mb-4">
              {settings.brandName} · Curadoria Imobiliária
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] text-[#141517] font-normal leading-[1.04] text-balance">
              {settings.brokerName}
            </h1>
            <p className="mt-3 font-serif italic text-xl md:text-2xl text-[#5E6066]">
              Atendimento próximo e olhar arquitetônico em cada decisão.
            </p>

            <div className="mt-7 space-y-4 text-base md:text-[17px] text-[#141517]/85 leading-relaxed">
              <p>{settings.aboutText}</p>
              {settings.aboutExtendedText && (
                <p className="text-[#5E6066]">{settings.aboutExtendedText}</p>
              )}
              <p className="text-[#5E6066]">
                A atuação da {settings.brandName} une leitura sensível dos espaços, seleção rigorosa
                de portfólio e relacionamento direto com quem compra, vende ou busca um imóvel para
                locação — respeitando o tempo, a privacidade e os objetivos de cada cliente.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-[#E5E2DA] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5E6066]">
                  Serviços
                </p>
                <p className="text-sm text-[#141517] font-medium mt-1">
                  Venda e locação de imóveis
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5E6066]">
                  Localidades
                </p>
                <p className="text-sm text-[#141517] font-medium mt-1">
                  {settings.locations.join(' e ')}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5E6066]">
                  Instagram
                </p>
                <a
                  href={getSafeHref(settings.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#141517] hover:text-[#9A7B4F] font-medium mt-1 inline-flex items-center gap-1 transition-colors"
                >
                  <span>@bialuftimoveis</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5E6066]">
                  Facebook
                </p>
                <p className="text-sm text-[#141517] font-medium mt-1">
                  {settings.facebookName}
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 hover:bg-[#9A7B4F] active:scale-[0.98] transition-all"
              >
                <span>Conversar pelo WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                to="/imoveis"
                className="min-h-[48px] px-7 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 hover:bg-[#141517] hover:text-white active:scale-[0.98] transition-all"
              >
                <span>Explorar imóveis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="relative h-full aspect-[4/5] lg:aspect-auto lg:min-h-[640px] rounded-3xl border border-[#E5E2DA] bg-[#141517] overflow-hidden shadow-[0_24px_60px_-28px_rgba(20,21,23,0.28)]">
              <img
                src={portraitUrl}
                alt={settings.brokerName}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9 bg-gradient-to-t from-black/82 via-black/30 to-transparent pointer-events-none">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4B483]">
                  {settings.brandName}
                </p>
                <p className="font-serif text-2xl md:text-3xl text-white mt-1">
                  {settings.brokerName}
                </p>
                <p className="text-xs text-white/75 mt-1">
                  {settings.locations.join('  ·  ')}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 2. METHODOLOGY & ADVISORY PILLARS */}
      <section className="bg-white border-y border-[#E5E2DA] py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
                Metodologia de atendimento
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#141517] font-normal text-balance">
                Da primeira conversa à entrega das chaves
              </h2>
            </div>
            <p className="text-sm text-[#5E6066] max-w-md leading-relaxed">
              Um processo estruturado para trazer clareza, economia de tempo e segurança em todas as
              decisões imobiliárias.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.num} delay={idx * 0.05}>
                  <div className="h-full rounded-3xl bg-[#F8F7F4] border border-[#E5E2DA] p-7 hover:border-[#9A7B4F]/60 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="font-serif text-3xl text-[#9A7B4F] tabular-nums">
                          {pillar.num}.
                        </span>
                        <span className="w-10 h-10 rounded-full bg-white border border-[#E5E2DA] flex items-center justify-center text-[#141517]">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-[#141517] mb-3">{pillar.title}</h3>
                      <p className="text-sm text-[#5E6066] leading-relaxed">{pillar.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. REGIONAL EXPERTISE: PORTO ALEGRE & FLORIANÓPOLIS */}
      <section className="bg-[#0E1012] text-white py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D4B483] mb-3">
                Atuação regional
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-normal text-balance">
                Dois mercados, o mesmo critério de seleção
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/70">
              <MapPin className="w-4 h-4 text-[#D4B483]" />
              <span>Rio Grande do Sul e Santa Catarina</span>
            </span>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <Reveal>
              <div className="group rounded-3xl overflow-hidden border border-white/12 bg-[#16181B]">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <ParallaxMedia
                    src="/src/assets/images/city_porto_alegre_1796994317574.jpg"
                    alt="Porto Alegre — RS"
                    className="w-full h-full"
                    fallbackTitle="Porto Alegre — RS"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16181B] via-black/20 to-transparent" />
                </div>
                <div className="p-7 md:p-9">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D4B483]">
                    Rio Grande do Sul
                  </p>
                  <h3 className="font-serif text-3xl text-white mt-1.5">Porto Alegre / RS</h3>
                  <p className="text-sm text-white/75 mt-3 leading-relaxed">
                    Seleção de apartamentos, casas, coberturas, terrenos e salas comerciais em bairros
                    residenciais e eixos consolidados da capital gaúcha, atendendo demandas de compra
                    e locação com proximidade.
                  </p>
                  <Link
                    to="/imoveis?cidade=Porto%20Alegre"
                    className="mt-6 min-h-[44px] px-6 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Ver imóveis em Porto Alegre</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="group rounded-3xl overflow-hidden border border-white/12 bg-[#16181B]">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <ParallaxMedia
                    src="/src/assets/images/city_florianopolis_1796994318060.jpg"
                    alt="Florianópolis — SC"
                    className="w-full h-full"
                    fallbackTitle="Florianópolis — SC"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16181B] via-black/20 to-transparent" />
                </div>
                <div className="p-7 md:p-9">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D4B483]">
                    Santa Catarina
                  </p>
                  <h3 className="font-serif text-3xl text-white mt-1.5">Florianópolis / SC</h3>
                  <p className="text-sm text-white/75 mt-3 leading-relaxed">
                    Curadoria voltada a residências contemporâneas, imóveis próximos à praia,
                    coberturas e lançamentos na ilha, alinhando qualidade de vida, arquitetura e
                    segurança patrimonial.
                  </p>
                  <Link
                    to="/imoveis?cidade=Florian%C3%B3polis"
                    className="mt-6 min-h-[44px] px-6 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Ver imóveis em Florianópolis</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. SERVICES & SPECIALTIES */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 cv-auto">
        <Reveal className="mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
            Frentes de atuação
          </p>
          <h2 className="font-serif text-3xl md:text-5xl text-[#141517] font-normal text-balance">
            Como podemos ajudar na sua próxima escolha
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {serviceTracks.map((track, idx) => (
            <Reveal key={track.title} delay={idx * 0.05}>
              <div className="h-full rounded-3xl bg-white border border-[#E5E2DA] p-7 md:p-8 flex flex-col justify-between hover:border-[#9A7B4F]/60 transition-colors">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                    {track.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#141517] mt-2">
                    {track.title}
                  </h3>
                  <p className="text-sm text-[#5E6066] mt-3 leading-relaxed">{track.text}</p>
                </div>
                <div className="mt-7 pt-5 border-t border-[#E5E2DA]">
                  <Link
                    to={track.to}
                    className="min-h-[42px] px-5 rounded-full bg-[#F8F7F4] text-[#141517] hover:bg-[#141517] hover:text-white text-xs uppercase tracking-[0.15em] font-medium inline-flex items-center gap-2 transition-colors"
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
      <section className="bg-white border-t border-[#E5E2DA] py-20 md:py-28 cv-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
              Contato direto
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#141517] font-normal leading-tight text-balance">
              Converse diretamente com {settings.brokerName}
            </h2>
            <p className="mt-5 text-sm md:text-base text-[#5E6066] leading-relaxed">
              Compartilhe o perfil de imóvel que você procura para compra ou locação, ou solicite
              informações sobre um endereço específico em Porto Alegre ou Florianópolis.
            </p>

            <div className="mt-8 rounded-3xl bg-[#F8F7F4] border border-[#E5E2DA] p-6 space-y-3 text-sm text-[#5E6066]">
              <p>
                <strong className="font-medium text-[#141517]">Marca:</strong> {settings.brandName}
              </p>
              <p>
                <strong className="font-medium text-[#141517]">Corretora:</strong>{' '}
                {settings.brokerName}
              </p>
              <p>
                <strong className="font-medium text-[#141517]">Cidades:</strong>{' '}
                {settings.locations.join(' e ')}
              </p>
              <p>
                <strong className="font-medium text-[#141517]">Redes:</strong> Instagram
                @bialuftimoveis · Facebook {settings.facebookName}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors"
              >
                <span>Chamar no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                to="/atendimento"
                className="min-h-[46px] px-7 rounded-full border border-[#E5E2DA] bg-[#F8F7F4] text-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center hover:border-[#141517] transition-colors"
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
