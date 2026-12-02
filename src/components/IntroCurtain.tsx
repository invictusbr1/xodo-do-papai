import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function IntroCurtain() {
  // Inicialização síncrona — elimina o bug de state-flip/piscada do useReducedMotion()
  const [visible, setVisible] = useState<boolean>(() => !shouldSkipIntro());

  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 650);

    const dismiss = () => setVisible(false);
    window.addEventListener('wheel', dismiss, { passive: true, once: true });
    window.addEventListener('touchstart', dismiss, { passive: true, once: true });
    window.addEventListener('pointerdown', dismiss, { passive: true, once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('wheel', dismiss);
      window.removeEventListener('touchstart', dismiss);
      window.removeEventListener('pointerdown', dismiss);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="christmas-sunrise-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: 'easeOut' }}
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0c241d] px-6 text-cream"
        >
          {/* Fundo Natal + Nascer do Sol (gradiente estático, ZERO flicker) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(234,196,108,0.34) 0%, rgba(143,29,44,0.22) 38%, rgba(12,36,29,0.98) 76%)',
            }}
          />

          {/* Raios solares / Estrela de Natal em SVG vetorial puro (100% GPU, sem piscar) */}
          <svg
            viewBox="0 0 600 600"
            className="animate-slow-spin pointer-events-none absolute h-[760px] w-[760px] max-w-none opacity-30"
          >
            <g transform="translate(300,300)" stroke="#f6dfa0" strokeLinecap="round">
              {Array.from({ length: 16 }).map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-42"
                  x2="0"
                  y2={i % 2 === 0 ? '-270' : '-190'}
                  strokeWidth={i % 2 === 0 ? '2' : '1'}
                  strokeOpacity={i % 2 === 0 ? '0.65' : '0.35'}
                  transform={`rotate(${i * 22.5})`}
                />
              ))}
            </g>
          </svg>

          {/* Conteúdo Central — transição suave sem perspective 3D para 0% flicker */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE_SMOOTH }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-crimson/85 px-4 py-1 text-[11px] font-bold tracking-[0.24em] text-gold-light uppercase shadow-md">
              ✦ Especial de Natal &amp; Fim de Ano ✦
            </span>

            <p className="mt-5 font-display text-5xl font-semibold tracking-tight text-cream sm:text-6xl md:text-7xl">
              Espaço Xodó{' '}
              <em className="font-normal text-gold-light italic">do Papai</em>
            </p>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE_SMOOTH }}
              className="mt-5 h-[1.5px] w-40 origin-center bg-gradient-to-r from-transparent via-gold-light to-transparent"
            />

            <p className="mt-3 text-xs font-medium tracking-[0.24em] text-cream/85 uppercase">
              Xerém · RJ · Celebre com quem você ama
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
