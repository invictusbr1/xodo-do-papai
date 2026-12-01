import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Instagram, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { BRAND, FAQ_ITEMS, buildWhatsAppUrl } from '../data/siteData';
import { AmbientSunParticles, KineticText, MagneticButton } from './MotionPrimitives';

const EASE = [0.22, 1, 0.36, 1] as const;

export function FaqAndCta() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* Seção FAQ */}
      <section id="duvidas" className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.38em' }}
              whileInView={{ opacity: 1, letterSpacing: '0.22em' }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="text-xs font-semibold text-ochre uppercase"
            >
              Para transformar vontade em plano
            </motion.p>
            <h2 className="mt-2 font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
              <KineticText text="Antes de vir," stagger={0.025} />{' '}
              <em className="font-normal italic">
                <KineticText
                  text="vamos conversar."
                  delay={0.28}
                  stagger={0.026}
                  className="text-ochre-shimmer"
                />
              </em>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Separamos as principais dúvidas sobre datas, formatos e visitas ao Espaço
              Xodó do Papai em Xerém.
            </p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: 0.2, ease: EASE }}
              className="mt-7 flex flex-col gap-3 rounded-2xl border border-sand-border bg-sand/70 p-5 text-sm"
            >
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Xerém · Duque de Caxias, RJ</p>
                  <p className="text-xs text-muted">{BRAND.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <a
                  href={`tel:+${BRAND.whatsappNumber}`}
                  className="font-semibold text-ink hover:text-teal"
                >
                  {BRAND.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Instagram className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink hover:text-teal"
                >
                  {BRAND.instagramHandle} ·{' '}
                  <span className="font-normal text-muted">{BRAND.followersBadge}</span>
                </a>
              </div>
            </motion.div>
          </div>

          {/* Accordion */}
          <div className="space-y-3 lg:col-span-7">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={item.question}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.07, ease: EASE }}
                  className="overflow-hidden rounded-2xl border border-sand-border bg-sand/55 transition-all hover:border-ochre/55 hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-xl font-semibold text-ink sm:text-2xl">
                      {item.question}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-ochre transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-sand-border/70 px-6 pt-4 pb-6 text-sm leading-relaxed text-muted sm:text-base">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Banner Final em Arco Verde-Petróleo com Raios Solares + Partículas + Letras 3D */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="relative mx-auto max-w-4xl overflow-hidden rounded-t-[220px] rounded-b-3xl bg-teal px-6 pt-20 pb-14 text-center text-cream shadow-2xl sm:px-12 sm:pt-24 sm:pb-16"
        >
          {/* Estrela de Natal em SVG vetorial puro (sem flicker) */}
          <svg
            viewBox="0 0 600 600"
            aria-hidden="true"
            className="animate-slow-spin pointer-events-none absolute -top-36 left-1/2 h-[520px] w-[520px] -translate-x-1/2 opacity-22"
          >
            <g transform="translate(300,300)" stroke="#f6dfa0" strokeLinecap="round">
              {Array.from({ length: 16 }).map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-35"
                  x2="0"
                  y2={i % 2 === 0 ? '-240' : '-170'}
                  strokeWidth={i % 2 === 0 ? '2' : '1'}
                  strokeOpacity={i % 2 === 0 ? '0.7' : '0.35'}
                  transform={`rotate(${i * 22.5})`}
                />
              ))}
            </g>
          </svg>

          <AmbientSunParticles />

          <motion.span
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { rotate: 360, scale: [1, 1.18, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-20 inline-block text-3xl text-gold drop-shadow-[0_0_14px_rgba(243,213,143,0.85)]"
          >
            ✳
          </motion.span>
          <p className="relative z-20 mt-3 text-xs font-semibold tracking-[0.26em] text-gold uppercase">
            Salvou na memória?
          </p>
          <h2 className="relative z-20 mx-auto mt-3 max-w-xl font-display text-4xl leading-tight font-semibold text-cream sm:text-5xl lg:text-6xl">
            <KineticText text="O próximo" stagger={0.025} />{' '}
            <em className="font-normal italic">
              <KineticText
                text="“vamos?”"
                delay={0.22}
                stagger={0.03}
                className="text-gold-shimmer"
              />
            </em>{' '}
            <KineticText text="pode ser seu." delay={0.44} stagger={0.024} />
          </h2>
          <p className="relative z-20 mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/85 sm:text-base">
            Conte sua ideia. A gente conversa sobre datas, formatos e os próximos passos
            para o seu encontro em Xerém.
          </p>

          <div className="relative z-20 mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticButton>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-deep-brown shadow-md transition-colors hover:bg-gold-light hover:shadow-lg"
              >
                Consultar datas no WhatsApp
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticButton>
            <MagneticButton>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-cream/35 bg-cream/10 px-6 py-3.5 text-sm font-semibold text-cream backdrop-blur-sm transition-all hover:border-gold hover:bg-cream/15"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                Ver nosso Instagram
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticButton>
          </div>

          <p className="relative z-20 mt-8 text-xs font-medium tracking-wider text-cream/75">
            {BRAND.phoneDisplay} · {BRAND.instagramHandle}
          </p>
        </motion.div>
      </section>

      {/* Rodapé Institucional */}
      <footer className="border-t border-sand-border bg-sand/70 px-4 pt-12 pb-24 sm:px-6 md:pb-20 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-2xl font-semibold text-ink">
              Espaço Xodó <em className="text-ochre-shimmer font-normal italic">do Papai</em> ✳
            </p>
            <p className="mt-1 text-sm text-muted">
              Casas de festas e eventos. Um convite para celebrar em Xerém, RJ.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted/90">
              {BRAND.legalName} · CNPJ {BRAND.cnpj}
              <br />
              {BRAND.address}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 text-xs text-muted md:items-end">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-sand-border underline-offset-4 transition-colors hover:text-teal"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              Aviso de Privacidade
            </button>
            <p>© 2026 {BRAND.name}. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Modal de Privacidade */}
      <AnimatePresence>
        {privacyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrivacyOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-deep-brown/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg rounded-2xl border border-sand-border bg-cream p-6 text-ink shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Fechar aviso de privacidade"
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-sand text-ink hover:bg-sand-border/60"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 id="privacy-title" className="font-display text-3xl font-semibold">
                Aviso de Privacidade
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
                <p>
                  Este site tem caráter exclusivamente institucional para apresentar o{' '}
                  <strong className="text-ink">{BRAND.name}</strong>.
                </p>
                <p>
                  Não realizamos cadastro, pagamento interno, coleta de dados pessoais ou
                  rastreamento por cookies/analytics próprios. Ao clicar nos links de
                  WhatsApp ou Instagram, você será direcionado aos aplicativos externos
                  oficiais para conversar diretamente com a nossa equipe.
                </p>
                <p className="text-xs text-muted/85">
                  Responsável: {BRAND.legalName} · CNPJ {BRAND.cnpj}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
