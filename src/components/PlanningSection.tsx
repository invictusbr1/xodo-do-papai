import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, MessageCircle, Users } from 'lucide-react';
import { PLANNING_STEPS, buildWhatsAppUrl } from '../data/siteData';
import {
  KineticText,
  LiquidGlassSurface,
  MagneticButton,
  TiltCard3D,
} from './MotionPrimitives';

const FORMAT_OPTIONS = [
  '🎄 Natal / Confraternização',
  '🥂 Réveillon / Fim de Ano',
  'Fim de semana (Sex–Dom)',
  'Diária',
  'Festa / Evento',
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function PlanningSection() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedFormat, setSelectedFormat] = useState<(typeof FORMAT_OPTIONS)[number]>(
    '🎄 Natal / Confraternização'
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
        <div className="max-w-2xl">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.38em' }}
            whileInView={{ opacity: 1, letterSpacing: '0.22em' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-xs font-semibold text-leaf uppercase"
          >
            Das fotos para a sua ideia
          </motion.p>
          <h2 className="mt-2 font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            <KineticText text="Agora imagine as" stagger={0.024} />{' '}
            <em className="font-normal italic">
              <KineticText
                text="suas pessoas aqui."
                delay={0.32}
                stagger={0.025}
                className="text-ochre-shimmer"
              />
            </em>
          </h2>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.2, ease: EASE }}
            className="mt-3 text-base leading-relaxed text-muted"
          >
            Uma festa, um encontro ou um tempo para reunir quem você gosta? Conte o que
            tem em mente e receba a proposta direto da nossa equipe.
          </motion.p>
        </div>

        {/* 3 Passos em TiltCard3D */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PLANNING_STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, rotateX: -8 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
            >
              <TiltCard3D intensity={7} className="h-full rounded-2xl">
                <LiquidGlassSurface
                  variant="light"
                  className="group h-full rounded-2xl border border-sage-border bg-cream/90 p-7 transition-shadow duration-300 hover:shadow-xl"
                >
                  <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-sage text-sm font-bold text-leaf transition-all duration-300 group-hover:scale-110 group-hover:bg-teal group-hover:text-cream">
                    {step.number}
                  </span>
                  <h3 className="relative z-10 mt-5 font-display text-2xl font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </LiquidGlassSurface>
              </TiltCard3D>
            </motion.div>
          ))}
        </div>

        {/* Montador rápido de consulta para WhatsApp com Liquid Glass */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mt-10"
        >
          <LiquidGlassSurface
            variant="light"
            className="rounded-3xl border border-sand-border bg-cream/94 p-6 sm:p-8 lg:p-10"
          >
          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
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
                      <motion.button
                        key={option}
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                        onClick={() => setSelectedFormat(option)}
                        aria-pressed={active}
                        className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                          active
                            ? 'text-cream'
                            : 'border border-sand-border bg-sand/70 text-ink hover:border-teal/50 hover:bg-sand'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="planning-format-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-teal shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{option}</span>
                      </motion.button>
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
                <MagneticButton className="w-full" strength={0.14}>
                  <a
                    href={buildWhatsAppUrl(customMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shine inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3.5 text-sm font-semibold text-cream shadow-md transition-colors hover:bg-teal-dark hover:shadow-lg"
                  >
                    Consultar minha data no WhatsApp
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </MagneticButton>
                <p className="mt-3 text-center text-xs text-muted">
                  A reserva é confirmada diretamente com a equipe.
                </p>
              </div>
            </div>
          </div>
          </LiquidGlassSurface>
        </motion.div>
      </div>
    </section>
  );
}
