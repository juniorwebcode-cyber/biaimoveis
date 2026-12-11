import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, getSafeHref } from '../utils/formatters';

interface AssistantLink {
  label: string;
  to?: string;
  href?: string;
  variant?: 'primary' | 'instagram' | 'whatsapp' | 'outline';
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  links?: AssistantLink[];
}

const SOFIA_AVATAR = '/src/assets/images/assistant_sofia_avatar_1796998495318.jpg';

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function VirtualAssistant() {
  const { settings, properties, developments, regionalPresence } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Bia! Falei com a assistente Sofia no site e gostaria de atendimento.'
  );
  const instagramUrl = getSafeHref(
    settings.instagramUrl || 'https://www.instagram.com/bialuftimoveis/'
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Eu sou a Sofia, assistente virtual da ${settings.brandName}. Posso responder dúvidas rápidas sobre compra, locação, empreendimentos ou direcionar você para o atendimento direto e redes sociais oficiais.`,
      links: [
        { label: 'WhatsApp da Bia', href: whatsappUrl, variant: 'whatsapp' },
        { label: 'Instagram @bialuftimoveis', href: instagramUrl, variant: 'instagram' },
      ],
    },
  ]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const buildReply = (rawQuery: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = normalizeText(rawQuery);
    const publishedProps = properties.filter((p) => p.status !== 'rascunho');
    const publishedDevs = developments.filter((d) => d.status === 'publicado');
    const saleCount = publishedProps.filter((p) => p.purpose === 'venda').length;
    const rentCount = publishedProps.filter((p) => p.purpose === 'aluguel').length;
    const regionSummary = regionalPresence.inlineSummary;

    const matchedRegion = regionalPresence.regions.find((region) => {
      const cityNorm = normalizeText(region.city);
      const stateNorm = normalizeText(region.state);
      if (q.includes(cityNorm)) return true;
      if (cityNorm === 'porto alegre' && q.includes('poa')) return true;
      if (cityNorm === 'florianopolis' && q.includes('floripa')) return true;
      if (q.split(/\s+/).includes(stateNorm)) return true;
      return region.neighborhoods.some((nb) => q.includes(normalizeText(nb)));
    });

    if (
      q.includes('rede') ||
      q.includes('social') ||
      q.includes('instagram') ||
      q.includes('insta') ||
      q.includes('facebook') ||
      q.includes('whats') ||
      q.includes('contato') ||
      q.includes('falar')
    ) {
      return {
        text: `Você pode acompanhar e falar diretamente com ${settings.brokerName} pelos canais oficiais: WhatsApp (atendimento direto), Instagram (@bialuftimoveis) e Facebook (${settings.facebookName}).`,
        links: [
          { label: 'Chamar no WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Seguir no Instagram', href: instagramUrl, variant: 'instagram' },
          { label: 'Página de Contato', to: '/contato', variant: 'outline' },
        ],
      };
    }

    if (matchedRegion) {
      const counts: string[] = [];
      if (matchedRegion.propertyCount > 0) {
        counts.push(
          `${matchedRegion.propertyCount} ${matchedRegion.propertyCount === 1 ? 'imóvel disponível' : 'imóveis disponíveis'}`
        );
      }
      if (matchedRegion.developmentCount > 0) {
        counts.push(
          `${matchedRegion.developmentCount} ${matchedRegion.developmentCount === 1 ? 'empreendimento' : 'empreendimentos'}`
        );
      }
      const neighText =
        matchedRegion.neighborhoods.length > 0
          ? ` com presença em ${matchedRegion.neighborhoods.slice(0, 4).join(', ')}`
          : '';
      const countText =
        counts.length > 0
          ? `Contamos atualmente com ${counts.join(' e ')} em ${matchedRegion.slashLabel}${neighText}.`
          : `Atuamos em ${matchedRegion.slashLabel} com compra, venda e locação de imóveis selecionados.`;

      return {
        text: `${countText} Confira as opções no catálogo ou fale direto pelo WhatsApp.`,
        links: [
          {
            label: `Imóveis em ${matchedRegion.city}`,
            to: `/imoveis?cidade=${encodeURIComponent(matchedRegion.city)}`,
            variant: 'primary',
          },
          { label: 'WhatsApp Oficial', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('compr') || q.includes('venda') || q.includes('invest')) {
      const info =
        saleCount > 0
          ? `Temos ${saleCount} ${saleCount === 1 ? 'imóvel selecionado' : 'imóveis selecionados'} para compra em ${regionSummary}.`
          : `${settings.brokerName} realiza atendimento personalizado para compra em ${regionSummary}.`;
      return {
        text: `${info} Você pode explorar a vitrine de compra ou falar direto pelo WhatsApp para receber opções sob medida e acompanhar novidades no Instagram.`,
        links: [
          { label: 'Ver imóveis à venda', to: '/comprar', variant: 'primary' },
          { label: 'Falar no WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('alug') || q.includes('loca')) {
      const info =
        rentCount > 0
          ? `Temos ${rentCount} ${rentCount === 1 ? 'opção disponível' : 'opções disponíveis'} para locação em ${regionSummary}.`
          : `Atendemos demandas personalizadas de locação residencial e comercial em ${regionSummary}.`;
      return {
        text: `${info} Veja os imóveis disponíveis ou chame no WhatsApp para agilizar seu atendimento.`,
        links: [
          { label: 'Ver imóveis para alugar', to: '/alugar', variant: 'primary' },
          { label: 'Falar no WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('cidade') || q.includes('onde') || q.includes('regiao') || q.includes('local') || q.includes('praia')) {
      const regionButtons: AssistantLink[] = regionalPresence.regions.slice(0, 3).map((region) => ({
        label: region.slashLabel,
        to: `/imoveis?cidade=${encodeURIComponent(region.city)}`,
        variant: 'primary',
      }));
      return {
        text: `Atualmente a ${settings.brandName} tem presença ativa em ${regionSummary}, tanto para compra quanto para locação. Escolha uma região abaixo ou acompanhe novidades no Instagram.`,
        links: [
          ...regionButtons,
          { label: 'WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('empreend') || q.includes('lancamento') || q.includes('planta')) {
      const info =
        publishedDevs.length > 0
          ? `Contamos com ${publishedDevs.length} ${publishedDevs.length === 1 ? 'empreendimento publicado' : 'empreendimentos publicados'} com galeria e plantas.`
          : `Você pode conferir a página de empreendimentos ou solicitar projetos sob medida diretamente com ${settings.brokerName}.`;
      return {
        text: `${info} Veja os detalhes ou envie uma mensagem pelo WhatsApp.`,
        links: [
          { label: 'Ver Empreendimentos', to: '/empreendimentos', variant: 'primary' },
          { label: 'WhatsApp Oficial', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('apartamento') || q.includes('casa') || q.includes('cobertura') || q.includes('terreno') || q.includes('sala')) {
      const tipo = q.includes('casa')
        ? 'casa'
        : q.includes('cobertura')
        ? 'cobertura'
        : q.includes('terreno')
        ? 'terreno'
        : q.includes('sala')
        ? 'sala-comercial'
        : 'apartamento';
      return {
        text: `Filtrei o catálogo para mostrar opções desse perfil em ${regionSummary}. Se preferir uma busca personalizada, fale direto pelo WhatsApp ou siga nosso Instagram.`,
        links: [
          { label: 'Ver no Catálogo', to: `/imoveis?tipo=${tipo}`, variant: 'primary' },
          { label: 'WhatsApp Oficial', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram', href: instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('visita') || q.includes('agend') || q.includes('horario') || q.includes('bia') || q.includes('beatriz')) {
      return {
        text: `Para agendar uma visita ou conversar sobre o imóvel ideal, o atendimento é feito diretamente por ${settings.brokerName} via WhatsApp ou pelo formulário de atendimento. Acompanhe também no Instagram @bialuftimoveis e Facebook ${settings.facebookName}.`,
        links: [
          { label: 'Agendar pelo WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
          { label: 'Instagram @bialuftimoveis', href: instagramUrl, variant: 'instagram' },
          { label: 'Solicitar Atendimento', to: '/atendimento', variant: 'outline' },
        ],
      };
    }

    return {
      text: `Posso ajudar com buscas de imóveis para compra e locação em ${regionSummary}. Para um atendimento direto e personalizado ou para acompanhar novidades, acesse nosso WhatsApp oficial ou Instagram (@bialuftimoveis) e Facebook (${settings.facebookName}).`,
      links: [
        { label: 'Falar no WhatsApp', href: whatsappUrl, variant: 'whatsapp' },
        { label: 'Seguir no Instagram', href: instagramUrl, variant: 'instagram' },
        { label: 'Explorar Catálogo', to: '/imoveis', variant: 'outline' },
      ],
    };
  };

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const replyData = buildReply(trimmed);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: replyData.text,
      links: replyData.links,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const quickQuestions = [
    'Quero comprar',
    'Quero alugar',
    'Cidades atendidas',
    'Redes sociais',
  ];

  const getLinkClasses = (variant?: AssistantLink['variant']) => {
    if (variant === 'whatsapp') {
      return 'bg-[#25D366] text-white hover:bg-[#20BD5A]';
    }
    if (variant === 'instagram') {
      return 'bg-[#001F3D] text-white hover:bg-[#CB8E7E]';
    }
    if (variant === 'primary') {
      return 'bg-[#CB8E7E] text-white hover:bg-[#001F3D]';
    }
    return 'bg-white text-[#333652] border border-[#DCE3EA] hover:border-[#001F3D]';
  };

  return (
    <>
      {/* Left Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Fechar assistente virtual Sofia' : 'Abrir assistente virtual Sofia'}
        aria-expanded={open}
        className="fixed bottom-5 left-4 sm:left-5 z-30 min-h-[54px] pl-1.5 pr-4 py-1.5 rounded-full bg-[#001F3D] text-white border border-[#AFC1D0]/30 shadow-[0_18px_40px_-14px_rgba(0,31,61,0.55)] hover:border-[#F8DCBF]/75 active:scale-[0.98] transition-[transform,border-color] duration-150 inline-flex items-center gap-3 cursor-pointer"
      >
        <span className="relative shrink-0">
          <img
            src={SOFIA_AVATAR}
            alt="Sofia — Assistente Virtual"
            loading="eager"
            decoding="async"
            className="w-10 h-10 rounded-full object-cover object-top border border-[#F8DCBF]/80"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#001F3D]"
          />
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-semibold tracking-wide text-white">Sofia</span>
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#F8DCBF]">
            Assistente Online
          </span>
        </span>
      </button>

      {/* Interactive Virtual Assistant Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Assistente virtual Sofia"
          className="fixed bottom-21 left-4 sm:left-5 z-40 w-[min(370px,calc(100vw-2rem))] max-h-[min(540px,calc(100dvh-7rem))] rounded-3xl bg-white border border-[#DCE3EA] shadow-[0_28px_70px_-20px_rgba(0,31,61,0.42)] flex flex-col overflow-hidden"
        >
          {/* Header with Humanized Portrait */}
          <div className="bg-[#001F3D] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={SOFIA_AVATAR}
                  alt="Sofia"
                  className="w-11 h-11 rounded-full object-cover object-top border border-[#F8DCBF]/80"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#001F3D]" />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-lg leading-tight text-white truncate">Sofia</p>
                <p className="text-[11px] text-[#D8A790] tracking-wide truncate">
                  Assistente · {settings.brandName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar conversa"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#F8DCBF] hover:text-[#001F3D] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F9F8F6]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#001F3D] text-white rounded-br-sm'
                      : 'bg-white text-[#333652] border border-[#DCE3EA] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.links && msg.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                    {msg.links.map((link) =>
                      link.href ? (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${getLinkClasses(
                            link.variant
                          )}`}
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      ) : (
                        <Link
                          key={link.label}
                          to={link.to || '/imoveis'}
                          onClick={() => setOpen(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${getLinkClasses(
                            link.variant
                          )}`}
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Topic Chips */}
          <div className="px-3.5 pt-2.5 pb-1.5 bg-white border-t border-[#DCE3EA] flex items-center gap-1.5 overflow-x-auto shrink-0">
            {quickQuestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => sendMessage(item)}
                className="px-3 py-1.5 rounded-full bg-[#EEF3F7] hover:bg-[#001F3D] hover:text-[#F8DCBF] border border-[#DCE3EA] text-[11px] text-[#333652] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="px-3.5 pb-3.5 pt-1.5 bg-white flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre compra, locação ou redes..."
              aria-label="Digite sua dúvida para a Sofia"
              className="flex-1 h-10 px-4 rounded-full bg-[#F7F9FB] border border-[#DCE3EA] text-xs text-[#333652] placeholder:text-[#555978]/70 focus:outline-none focus:border-[#CB8E7E]"
            />
            <button
              type="submit"
              aria-label="Enviar pergunta"
              className="w-10 h-10 rounded-full bg-[#001F3D] hover:bg-[#CB8E7E] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
