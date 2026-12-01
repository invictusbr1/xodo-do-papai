import { useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/siteData';
import { MagneticButton } from './MotionPrimitives';
import { ChristmasGarland } from './ChristmasAtmosphere';

const NAV_LINKS = [
  { href: '#fotos', label: 'Descubra o espaço' },
  { href: '#planejar', label: 'Sua ideia' },
  { href: '#duvidas', label: 'Dúvidas' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40">
      {/* Barra superior natalina em bordô elegante */}
      <div className="bg-crimson px-4 py-2 text-center text-xs font-medium tracking-wide text-cream sm:text-[13px]">
        <p className="mx-auto max-w-6xl truncate">
          🎄 Especial de Natal &amp; Fim de Ano · Consulte datas para confraternizações,
          Natal e Réveillon em Xerém, RJ
        </p>
      </div>

      {/* Cordão de luzinhas natalinas */}
      <ChristmasGarland />

      {/* Navegação principal */}
      <nav
        aria-label="Navegação principal"
        className="border-b border-sand-border/80 bg-cream/92 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="group inline-flex flex-col leading-none focus-visible:rounded-md"
          >
            <span className="text-[10px] font-semibold tracking-[0.28em] text-crimson uppercase transition-all duration-300 group-hover:tracking-[0.34em]">
              Espaço · Edição de Natal
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Xodó{' '}
              <em className="text-ochre-shimmer font-normal italic">do Papai</em>
              <motion.span
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="ml-1 inline-block align-top text-base text-crimson"
              >
                ✳
              </motion.span>
            </span>
          </a>

          {/* Links Desktop */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative py-1 text-sm font-medium text-ink/85 transition-colors hover:text-crimson"
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-crimson to-gold transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </a>
            ))}

            <MagneticButton strength={0.2}>
              <a
                href={buildWhatsAppUrl(
                  'Olá! Vim pelo site de Natal do Espaço Xodó do Papai e gostaria de consultar datas para confraternização, Natal ou fim de ano.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-crimson-dark hover:shadow-md"
              >
                Datas de Natal
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticButton>
          </div>

          {/* Botão Mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-border bg-sand/70 text-ink transition-colors hover:bg-sand md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Barra de progresso natalina */}
        <motion.div
          style={{ scaleX }}
          aria-hidden="true"
          className="h-[3px] origin-left bg-gradient-to-r from-crimson via-gold to-teal"
        />

        {/* Menu Mobile */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden border-t border-sand-border/70 bg-cream md:hidden"
            >
              <div className="flex flex-col gap-3 px-5 py-5">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-2 py-2 text-base font-medium text-ink transition-colors hover:bg-sand"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href={buildWhatsAppUrl(
                    'Olá! Vim pelo site de Natal do Espaço Xodó do Papai e gostaria de consultar datas para Natal ou fim de ano.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="btn-shine mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-crimson px-5 py-3 text-sm font-semibold text-cream shadow-sm hover:bg-crimson-dark"
                >
                  Consultar datas de Natal no WhatsApp
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
