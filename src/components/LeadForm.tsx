import React, { useState } from 'react';
import { CheckCircle2, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitLead } from '../services/firestoreService';
import { buildWhatsAppUrl } from '../utils/formatters';

export function LeadForm({
  defaultInterest = 'Comprar imóvel',
  propertyCode = '',
  propertyTitle = '',
  compact = false,
}: {
  defaultInterest?: string;
  propertyCode?: string;
  propertyTitle?: string;
  compact?: boolean;
}) {
  const { settings, regionalPresence } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(defaultInterest);
  const [message, setMessage] = useState(
    propertyCode
      ? `Olá, Bia! Gostaria de receber mais informações sobre o imóvel ${propertyCode}.`
      : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Informe seu nome completo.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Informe um telefone ou WhatsApp válido.');
      return;
    }
    if (message.trim().length < 3) {
      setError('Escreva uma breve mensagem para o atendimento.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        name,
        phone,
        email,
        interest,
        propertyCode,
        propertyTitle,
        message,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      console.error('Erro ao registrar atendimento:', err);
      setError('Não foi possível enviar sua mensagem agora. Tente novamente ou fale via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    propertyCode
      ? `Olá, Bia! Tenho interesse no imóvel ${propertyCode}. Poderia me passar mais informações?`
      : 'Olá, Bia! Gostaria de conversar sobre atendimento imobiliário.'
  );

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl border border-[#DCE3EA] p-7 md:p-9">
        <div className="flex items-start gap-3 text-[#333652]">
          <CheckCircle2 className="w-6 h-6 text-[#CB8E7E] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif text-2xl text-[#333652]">Mensagem enviada</h3>
            <p className="text-sm text-[#555978] mt-2 leading-relaxed">
              Seu contato foi registrado com sucesso. Beatriz Luft retornará em breve com as
              informações solicitadas.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#DCE3EA] text-xs uppercase tracking-[0.16em] text-[#333652] hover:border-[#001F3D] transition-colors cursor-pointer"
              >
                Enviar nova mensagem
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#CB8E7E] transition-colors"
              >
                <span>Falar no WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-[#DCE3EA] p-6 md:p-9 space-y-5 shadow-[0_14px_45px_-28px_rgba(0,31,61,0.18)]"
    >
      <div className={compact ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 gap-5'}>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5">
            Nome *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className="w-full h-11 px-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:outline-none focus:border-[#CB8E7E]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5">
            WhatsApp ou telefone *
          </label>
          <input
            type="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(51) 99999-9999"
            className="w-full h-11 px-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:outline-none focus:border-[#CB8E7E]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5">
            E-mail
          </label>
          <input
            type="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full h-11 px-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:outline-none focus:border-[#CB8E7E]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5">
            Objetivo
          </label>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="w-full h-11 px-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:outline-none focus:border-[#CB8E7E]"
          >
            <option value="Comprar imóvel">Comprar imóvel</option>
            <option value="Alugar imóvel">Alugar imóvel</option>
            <option value="Anunciar imóvel">Anunciar meu imóvel</option>
            <option value="Empreendimentos">Informações sobre empreendimentos</option>
            <option value="Atendimento geral">Atendimento personalizado</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#555978] mb-1.5">
          Mensagem *
        </label>
        <textarea
          rows={compact ? 3 : 4}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Conte o que você procura em ${regionalPresence.inlineSummary}...`}
          className="w-full p-4 rounded-2xl bg-[#F7F9FB] border border-[#DCE3EA] text-sm text-[#333652] focus:outline-none focus:border-[#CB8E7E] resize-y"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] px-7 py-3 rounded-full bg-[#001F3D] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#CB8E7E] active:scale-[0.98] disabled:opacity-50 transition-[background-color,transform] duration-150 cursor-pointer"
        >
          {submitting ? 'Enviando...' : 'Solicitar atendimento'}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] px-6 py-3 rounded-full border border-[#001F3D] text-[#001F3D] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#001F3D] hover:text-white active:scale-[0.98] transition-[background-color,color,transform] duration-150 inline-flex items-center justify-center gap-2"
        >
          <span>Conversar via WhatsApp</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </form>
  );
}
