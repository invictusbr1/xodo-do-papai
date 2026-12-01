import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { KineticText } from './MotionPrimitives';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;
const EASE_EXIT = [0.76, 0, 0.24, 1] as const;

export function IntroCurtain() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1750);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
      }}
    >
      {visible && (
        <motion.div
          key="sunrise-intro"
          initial={{ opacity: 1, y: '0%' }}
          exit={{ opacity: 0, y: '-5%' }}
          transition={{ duration: 0.7, ease: EASE_EXIT }}
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#1e120d] px-6 text-cream will-change-transform"
        >
          {/* Gradiente de amanhecer estável (sem flicker) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 54%, rgba(234,196,108,0.44) 0%, rgba(150,91,19,0.28) 34%, rgba(7,95,97,0.2) 64%, rgba(30,18,13,0.98) 100%)',
            }}
          />

          {/* Raios de sol volumétricos suaves em camada única GPU */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65, rotate: -18 }}
            animate={{ opacity: 0.85, scale: 1.15, rotate: 16 }}
            transition={{ duration: 1.75, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[130vmax] w-[130vmax] will-change-transform"
            style={{
              background:
                'repeating-conic-gradient(from 0deg at 50% 50%, rgba(243,213,143,0.24) 0deg 8deg, rgba(243,213,143,0) 8deg 24deg)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0) 68%)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0) 68%)',
            }}
          />

          {/* Sol nascendo ao fundo do nome */}
          <motion.div
            initial={{ y: 70, scale: 0.5, opacity: 0 }}
            animate={{ y: 0, scale: 1.05, opacity: 0.9 }}
            transition={{ duration: 1.15, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-56 w-56 rounded-full will-change-transform sm:h-72 sm:w-72"
            style={{
              background:
                'radial-gradient(circle, rgba(255,244,209,0.75) 0%, rgba(234,196,108,0.38) 42%, rgba(234,196,108,0) 72%)',
            }}
          />

          {/* Apresentação do Nome do Espaço com letras 3D suaves */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.4, rotate: -120 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: EASE_CINEMA }}
              className="text-4xl text-gold-light drop-shadow-[0_0_16px_rgba(243,213,143,0.85)]"
            >
              ✳
            </motion.span>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_CINEMA }}
              className="mt-4 text-[11px] font-semibold tracking-[0.34em] text-gold-light uppercase sm:text-xs"
            >
              Xerém · Duque de Caxias, RJ
            </motion.p>

            <p className="mt-2.5 px-2 font-display text-4xl font-semibold tracking-tight text-cream drop-shadow-[0_6px_24px_rgba(30,18,13,0.65)] sm:text-6xl md:text-7xl">
              <KineticText
                text="Espaço Xodó"
                delay={0.22}
                stagger={0.028}
                inView={false}
                interactive={false}
              />{' '}
              <em className="font-normal italic">
                <KineticText
                  text="do Papai"
                  delay={0.52}
                  stagger={0.03}
                  inView={false}
                  interactive={false}
                  className="text-gold-light"
                />
              </em>
            </p>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.55, ease: EASE_CINEMA }}
              className="mt-5 h-[1.5px] w-40 origin-center bg-gradient-to-r from-transparent via-gold-light to-transparent"
            />

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.9, y: 0 }}
              transition={{ duration: 0.6, delay: 0.75, ease: EASE_CINEMA }}
              className="mt-3 text-xs tracking-[0.24em] text-cream/90 uppercase"
            >
              Seu refúgio na natureza
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
