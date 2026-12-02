import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  X,
} from 'lucide-react';
import {
  ADDRESS_FULL,
  FAQS,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  RENTAL_FORMATS,
  WHATSAPP_NUMBER,
  buildWhatsAppUrl,
} from '../data/venueData';

export function QuoteBuilderAndFooter() {
  const [selectedFormat, setSelectedFormat] = useState(
    RENTAL_FORMATS[0]?.label ?? 'Diária (Day-Use)'
  );
  const [dateInput, setDateInput] = useState('');
  const [guestsInput, setGuestsInput] = useState('30');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (!privacyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrivacyOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [privacyOpen]);

  const previewMessage = `Olá, Espaço Xodó do Papai! Gostaria de consultar disponibilidade e valores para: ${selectedFormat}${
    dateInput ? ` · Data: ${dateInput}` : ''
  }${guestsInput ? ` · Estimativa: ${guestsInput} pessoas` : ''}.`;

  return (
    <>
      {/* Interactive Quote Builder (#planejar) */}
      <section
        id="planejar"
        className="relative z-20 bg-[#dfe8df] text-[#14201a] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1360px] px-6 md:px-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Formats Overview */}
            <div className="lg:col-span-6">
              <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#114b36]">
                PLANEJE SUA RESERVA · PROPOSTA DIRETA
              </p>
              <h2 className="mt-2 font-editorial text-[clamp(2.8rem,5vw,4.8rem)] font-semibold leading-[0.94] text-[#14201a]">
                Escolha o formato da{' '}
                <span className="italic font-medium text-[#114b36]">
                  sua próxima memória.
                </span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#3d4c43]">
                Selecione abaixo o período ideal para o seu grupo. Montamos a
                mensagem pronta para você enviar direto no nosso WhatsApp oficial
                sem burocracia.
              </p>

              <div className="mt-8 space-y-3">
                {RENTAL_FORMATS.map((fmt) => {
                  const active = selectedFormat === fmt.label;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setSelectedFormat(fmt.label)}
                      className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#114b36] bg-[#114b36] text-[#f6f1e7]'
                          : 'border-[#14201a]/12 bg-[#f6f1e7]/80 text-[#14201a] hover:border-[#114b36]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-editorial text-2xl font-semibold">
                          {fmt.label}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono-meta text-[10px] uppercase tracking-[0.16em] ${
                            active
                              ? 'bg-[#e5ba53] text-[#11211a]'
                              : 'bg-[#114b36]/10 text-[#114b36]'
                          }`}
                        >
                          {fmt.tag}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          active ? 'text-[#f6f1e7]/85' : 'text-[#4c5b52]'
                        }`}
                      >
                        {fmt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive WhatsApp Card */}
            <div className="lg:col-span-6 lg:pt-8">
              <div className="rounded-3xl border border-[#14201a]/12 bg-[#f6f1e7] p-7 shadow-[0_24px_60px_rgba(17,75,54,0.08)] md:p-9">
                <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#114b36]">
                  CONSULTA RÁPIDA NO WHATSAPP
                </p>
                <h3 className="mt-1 font-editorial text-3xl font-semibold text-[#14201a]">
                  Personalize sua consulta
                </h3>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#4c5b52]">
                      DATA DESEJADA (OPCIONAL)
                    </span>
                    <input
                      type="text"
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      placeholder="Ex.: 14/12 ou 2º fim de semana"
                      className="mt-1.5 w-full rounded-xl border border-[#14201a]/15 bg-white px-4 py-3 text-sm text-[#14201a] outline-none focus:border-[#114b36]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#4c5b52]">
                      QUANTIDADE DE PESSOAS
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={guestsInput}
                      onChange={(e) => setGuestsInput(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#14201a]/15 bg-white px-4 py-3 text-sm text-[#14201a] outline-none focus:border-[#114b36]"
                    />
                  </label>
                </div>

                {/* Live Message Preview */}
                <div className="mt-6 rounded-2xl border border-[#114b36]/15 bg-[#e9f0e9] p-4">
                  <p className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#114b36]">
                    PRÉVIA DA MENSAGEM
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#1a2b22]">
                    &ldquo;{previewMessage}&rdquo;
                  </p>
                </div>

                <a
                  href={buildWhatsAppUrl(previewMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#114b36] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#f6f1e7] transition hover:bg-[#0c3928]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enviar Consulta no WhatsApp
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <p className="mt-4 text-center font-mono-meta text-[11px] text-[#536259]">
                  Atendimento direto · {PHONE_DISPLAY} · Xerém, RJ
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Reviews + FAQ + Location (#duvidas) */}
      <section
        id="duvidas"
        className="relative z-20 bg-[#f6f1e7] text-[#14201a] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1360px] px-6 md:px-14">
          {/* Social Proof & Google Maps Strip */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#14201a]/12 bg-white/75 p-7 md:flex-row md:items-center md:p-9">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex text-[#d4961a]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#114b36]">
                  GOOGLE MAPS &amp; COMUNIDADE EM XERÉM
                </span>
              </div>
              <h3 className="mt-2 font-editorial text-3xl font-semibold text-[#14201a]">
                +5,9 mil pessoas acompanham o Xodó do Papai
              </h3>
              <p className="mt-1 text-sm text-[#4c5b52]">
                Confira nossa localização exata em Vila Santa Alice e veja os
                registros reais de quem já curtiu o espaço.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Espaco+Xodo+do+Papai+Xerem+Duque+de+Caxias"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#14201a]/20 bg-[#f6f1e7] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#14201a] transition hover:border-[#114b36] hover:text-[#114b36]"
              >
                <MapPin className="h-4 w-4" />
                Ver no Google Maps
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#114b36] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f1e7] transition hover:bg-[#0c3928]"
              >
                <Instagram className="h-4 w-4" />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#114b36]">
                DÚVIDAS FREQUENTES &amp; ENDEREÇO
              </p>
              <h2 className="mt-2 font-editorial text-[clamp(2.6rem,4.5vw,4.2rem)] font-semibold leading-[0.95]">
                Tudo claro antes de{' '}
                <span className="italic font-medium text-[#114b36]">
                  fazer as malas.
                </span>
              </h2>
              <div className="mt-6 space-y-3 text-sm text-[#3d4c43]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#114b36]" />
                  <span>{ADDRESS_FULL}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#114b36]" />
                  <a
                    href={`tel:+${WHATSAPP_NUMBER}`}
                    className="font-medium hover:text-[#114b36]"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#14201a]/12 border-y border-[#14201a]/12 lg:col-span-7">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-editorial text-2xl font-semibold text-[#14201a]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#114b36] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 pr-8 text-sm leading-relaxed text-[#4c5b52]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dark Resort Footer */}
      <footer className="relative z-20 bg-[#0e1914] text-[#f6f1e7] pt-20 pb-12">
        <div className="mx-auto max-w-[1360px] px-6 md:px-14">
          <div className="flex flex-col justify-between gap-8 border-b border-white/12 pb-14 md:flex-row md:items-end">
            <div>
              <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#e5ba53]">
                ESPAÇO XODÓ DO PAPAI · XERÉM, RJ
              </p>
              <h2 className="mt-2 font-editorial text-[clamp(2.8rem,5.5vw,5rem)] font-semibold leading-[0.94]">
                Salvou na memória?
                <br />
                <span className="italic font-medium text-[#e5ba53]">
                  O próximo &ldquo;vamos?&rdquo; pode ser seu.
                </span>
              </h2>
            </div>

            <a
              href={buildWhatsAppUrl(
                'Olá! Quero consultar disponibilidade no Espaço Xodó do Papai.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#e5ba53] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#11211a] transition hover:bg-[#f0ca6d]"
            >
              Falar no WhatsApp
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 text-xs text-[#f6f1e7]/60 md:flex-row md:items-center">
            <p>
              66.010.064 CAIQUE CARDOSO VITORINO · CNPJ 66.010.064/0001-81 ·
              Xerém, Duque de Caxias — RJ
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="underline-offset-4 hover:text-[#f6f1e7] hover:underline cursor-pointer"
              >
                Aviso de Privacidade
              </button>
              <span className="font-mono-meta text-[11px]">
                © 2026 XODÓ DO PAPAI
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy Modal (closes on Esc or backdrop) */}
      {privacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPrivacyOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg rounded-2xl bg-[#f6f1e7] p-7 text-[#14201a]"
          >
            <button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => setPrivacyOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-[#4c5b52] hover:bg-black/5 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-editorial text-3xl font-semibold">
              Aviso de Privacidade
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4c5b52]">
              Este site não coleta nem armazena dados pessoais em servidores
              próprios. As informações preenchidas no montador de consulta são
              usadas apenas para compor sua mensagem direta no WhatsApp oficial
              do Espaço Xodó do Papai.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
