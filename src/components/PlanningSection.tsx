import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, MessageCircle, Users } from 'lucide-react';
import { PLANNING_STEPS, buildWhatsAppUrl } from '../data/siteData';

const FORMAT_OPTIONS = [
  'Diária',
  'Fim de semana (Sex–Dom)',
  'Festa / Evento',
  'Temporada',
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function PlanningSection() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedFormat, setSelectedFormat] = useState<(typeof FORMAT_OPTIONS)[number]>(
    'Fim de semana (Sex–Dom)'
  );
  const [desiredDate, setDesiredDate] = useState('');
  const [guests, setGuests] = useState('');

  const customMessage = [
    `Olá! Vim pelo site do Espaço Xodó do Papai e gostaria de consultar disponibilidade.`,
    `• Formato de interesse: ${selectedFormat}`,
    desiredDate.trim() ? `• Período / Data: ${desiredDate.trim()}` : null,
    guests.trim() ? `• Estimativa de pessoas: ${guests.trim()}` : null,
    `Podem informar valores, horários e o que está incluído?`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section
      id="planejar"
      className="border-y border-sage-border bg-sage/85 px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-[0.22em] text-leaf uppercase">
            Das fotos para a sua ideia
          </p>
          <h2 className="mt-2 font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            Agora imagine as{' '}
            <em className="font-normal text-ochre italic">suas pessoas aqui.</em>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Uma festa, um encontro ou um tempo para reunir quem você gosta? Conte o que
            tem em mente e receba a proposta direto da nossa equipe.
          </p>
        </motion.div>

        {/* 3 Passos */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PLANNING_STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.1, ease: EASE }}
              className="rounded-2xl border border-sage-border bg-cream/90 p-7 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sage text-sm font-bold text-leaf">
                {step.number}
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Montador rápido de consulta para WhatsApp (sem coleta de dados) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mt-10 rounded-3xl border border-sand-border bg-cream p-6 shadow-md sm:p-8 lg:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.2em] text-ochre uppercase">
                Atendimento direto com a equipe
              </p>
              <h3 className="mt-1.5 font-display text-3xl font-semibold text-ink">
                Prepare sua consulta em segundos
              </h3>
              <p className="mt-2 text-sm text-muted">
                Escolha as opções abaixo (opcional) para abrir o WhatsApp com sua mensagem
                já organizada. Nenhum dado é armazenado pelo site.
              </p>

              {/* Seletor de formato */}
              <div className="mt-6">
                <span className="block text-xs font-semibold tracking-wide text-ink uppercase">
                  Formato desejado
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {FORMAT_OPTIONS.map((option) => {
                    const active = selectedFormat === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedFormat(option)}
                        aria-pressed={active}
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                          active
                            ? 'bg-teal text-cream shadow-sm'
                            : 'border border-sand-border bg-sand/70 text-ink hover:border-teal/50 hover:bg-sand'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inputs opcionais */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink uppercase">
                    <CalendarDays className="h-3.5 w-3.5 text-ochre" aria-hidden="true" />
                    Data ou período (opcional)
                  </span>
                  <input
                    type="text"
                    value={desiredDate}
                    onChange={(e) => setDesiredDate(e.target.value)}
                    placeholder="Ex.: 14 a 16 de março"
                    className="mt-1.5 w-full rounded-xl border border-sand-border bg-sand/40 px-4 py-2.5 text-sm text-ink placeholder:text-muted/65 transition-colors focus:border-teal focus:bg-cream"
                  />
                </label>

                <label className="block">
                  <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink uppercase">
                    <Users className="h-3.5 w-3.5 text-ochre" aria-hidden="true" />
                    Estimativa de pessoas (opcional)
                  </span>
                  <input
                    type="text"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    placeholder="Ex.: cerca de 30 pessoas"
                    className="mt-1.5 w-full rounded-xl border border-sand-border bg-sand/40 px-4 py-2.5 text-sm text-ink placeholder:text-muted/65 transition-colors focus:border-teal focus:bg-cream"
                  />
                </label>
              </div>
            </div>

            {/* Cartão de prévia e botão WhatsApp */}
            <div className="flex flex-col justify-between rounded-2xl border border-sand-border bg-sand/70 p-6 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-leaf uppercase">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Prévia da mensagem
                </div>
                <p className="mt-3 whitespace-pre-line rounded-xl border border-sand-border/70 bg-cream/90 p-4 text-xs leading-relaxed text-ink/90 sm:text-sm">
                  {customMessage}
                </p>
              </div>

              <div className="mt-5">
                <a
                  href={buildWhatsAppUrl(customMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3.5 text-sm font-semibold text-cream shadow-md transition-all hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-lg"
                >
                  Consultar minha data no WhatsApp
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="mt-3 text-center text-xs text-muted">
                  A reserva é confirmada diretamente com a equipe.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
