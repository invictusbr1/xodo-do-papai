import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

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

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2100);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sunrise-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.9, ease: EASE_EXIT }}
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#1e120d] px-6 text-cream"
        >
          {/* Gradiente de amanhecer aquecendo o fundo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.3, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 58%, rgba(234,196,108,0.42) 0%, rgba(150,91,19,0.28) 32%, rgba(7,95,97,0.22) 62%, rgba(30,18,13,0.98) 100%)',
            }}
          />

          {/* Raios de sol volumétricos girando suavemente */}
          <motion.div
            initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
            animate={{ opacity: [0, 0.85, 0.95], scale: [0.55, 1.15, 1.35], rotate: 18 }}
            transition={{ duration: 2.1, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[145vmax] w-[145vmax] mix-blend-screen"
            style={{
              background:
                'repeating-conic-gradient(from 0deg at 50% 50%, rgba(243,213,143,0.28) 0deg 8deg, rgba(243,213,143,0) 8deg 24deg)',
              maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 70%)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 70%)',
            }}
          />

          {/* Segunda camada de feixes solares mais finos em rotação oposta */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: 15 }}
            animate={{ opacity: [0, 0.55, 0.7], scale: [0.7, 1.25], rotate: -12 }}
            transition={{ duration: 2.1, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[130vmax] w-[130vmax] mix-blend-screen"
            style={{
              background:
                'repeating-conic-gradient(from 12deg at 50% 50%, rgba(255,235,178,0.22) 0deg 4deg, rgba(255,235,178,0) 4deg 30deg)',
              maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)',
              WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)',
            }}
          />

          {/* Sol nascendo suavemente ao fundo do nome */}
          <motion.div
            initial={{ y: 90, scale: 0.45, opacity: 0 }}
            animate={{ y: 0, scale: 1.15, opacity: 0.9 }}
            transition={{ duration: 1.45, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-64 w-64 rounded-full blur-2xl sm:h-80 sm:w-80"
            style={{
              background:
                'radial-gradient(circle, rgba(255,243,205,0.85) 0%, rgba(234,196,108,0.5) 42%, rgba(234,196,108,0) 72%)',
            }}
          />

          {/* Feixe diagonal de luz solar atravessando o título */}
          <motion.div
            initial={{ x: '-120%', opacity: 0 }}
            animate={{ x: '120%', opacity: [0, 0.75, 0] }}
            transition={{ duration: 1.4, delay: 0.45, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold-light/30 to-transparent blur-xl"
          />

          {/* Apresentação do Nome do Espaço sob a luz do sol */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: EASE_CINEMA }}
              className="text-3xl text-gold-light drop-shadow-[0_0_18px_rgba(243,213,143,0.9)]"
            >
              ✳
            </motion.span>

            <div className="mt-4 overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.25, ease: EASE_CINEMA }}
                className="text-[11px] font-semibold tracking-[0.38em] text-gold-light uppercase sm:text-xs"
              >
                Xerém · Duque de Caxias, RJ
              </motion.p>
            </div>

            <div className="mt-2.5 overflow-hidden px-2">
              <motion.p
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.35, ease: EASE_CINEMA }}
                className="font-display text-5xl font-semibold tracking-tight text-cream drop-shadow-[0_6px_30px_rgba(30,18,13,0.65)] sm:text-6xl md:text-7xl"
              >
                Espaço Xodó{' '}
                <em className="font-normal text-gold-light italic">do Papai</em>
              </motion.p>
            </div>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.55, ease: EASE_CINEMA }}
              className="mt-5 h-[1.5px] w-40 origin-center bg-gradient-to-r from-transparent via-gold-light to-transparent"
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.9, y: 0 }}
              transition={{ duration: 0.7, delay: 0.75, ease: EASE_CINEMA }}
              className="mt-3 text-xs tracking-[0.22em] text-cream/85 uppercase"
            >
              Seu refúgio na natureza
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
