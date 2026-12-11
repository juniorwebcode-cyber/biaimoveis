import React from 'react';
import { useApp } from '../context/AppContext';

export function PrivacyPage() {
  const { settings, regionalPresence } = useApp();

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-[#F9F8F6] min-h-screen">
      <div className="max-w-3xl mx-auto px-5 md:px-10">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9E5E4F] font-medium mb-3">
          Transparência &amp; Privacidade
        </p>
        <h1 className="font-serif text-4xl md:text-5xl text-[#333652] font-normal mb-8">
          Política de Privacidade
        </h1>

        <div className="bg-white rounded-3xl border border-[#DCE3EA] p-8 md:p-12 space-y-6 text-sm md:text-base text-[#333652]/85 leading-relaxed">
          <section>
            <h2 className="font-serif text-2xl text-[#333652] mb-2">
              1. Coleta de informações
            </h2>
            <p>
              A {settings.brandName} coleta exclusivamente os dados fornecidos voluntariamente nos
              formulários de atendimento e contato — como nome, telefone/WhatsApp, e-mail e
              preferências de busca imobiliária — com a finalidade única de responder às suas
              solicitações sobre imóveis para compra ou locação em {regionalPresence.inlineSummary}.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-[#333652] mb-2">
              2. Uso e proteção dos dados
            </h2>
            <p>
              As informações enviadas são armazenadas de forma segura e acessadas apenas para
              condução do atendimento imobiliário por {settings.brokerName}. Não comercializamos ou
              compartilhamos dados pessoais com terceiros alheios ao atendimento solicitado.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-[#333652] mb-2">
              3. Direitos do titular
            </h2>
            <p>
              Em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018), você
              pode solicitar a atualização, confirmação ou exclusão de seus dados de contato a
              qualquer momento pelos canais oficiais disponíveis na página de Contato.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
