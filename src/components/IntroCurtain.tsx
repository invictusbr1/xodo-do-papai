import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { KineticText, AmbientSunParticles } from './MotionPrimitives';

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
    }, 2250);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sunrise-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.08,
            filter: 'blur(8px)',
          }}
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
                'radial-gradient(circle at 50% 56%, rgba(234,196,108,0.48) 0%, rgba(150,91,19,0.32) 32%, rgba(7,95,97,0.22) 64%, rgba(30,18,13,0.98) 100%)',
            }}
          />

          <AmbientSunParticles />

          {/* Raios de sol volumétricos girando */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
            animate={{ opacity: [0, 0.9, 1], scale: [0.5, 1.2, 1.4], rotate: 24 }}
            transition={{ duration: 2.25, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[150vmax] w-[150vmax] mix-blend-screen"
            style={{
              background:
                'repeating-conic-gradient(from 0deg at 50% 50%, rgba(243,213,143,0.32) 0deg 8deg, rgba(243,213,143,0) 8deg 24deg)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 70%)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 70%)',
            }}
          />

          {/* Segunda camada de feixes solares em rotação oposta */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65, rotate: 20 }}
            animate={{ opacity: [0, 0.6, 0.78], scale: [0.65, 1.3], rotate: -18 }}
            transition={{ duration: 2.25, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[135vmax] w-[135vmax] mix-blend-screen"
            style={{
              background:
                'repeating-conic-gradient(from 12deg at 50% 50%, rgba(255,235,178,0.25) 0deg 4deg, rgba(255,235,178,0) 4deg 30deg)',
              maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)',
              WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)',
            }}
          />

          {/* Sol nascendo ao fundo do nome */}
          <motion.div
            initial={{ y: 100, scale: 0.4, opacity: 0 }}
            animate={{ y: 0, scale: 1.2, opacity: 0.95 }}
            transition={{ duration: 1.5, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-64 w-64 rounded-full blur-2xl sm:h-80 sm:w-80"
            style={{
              background:
                'radial-gradient(circle, rgba(255,245,212,0.92) 0%, rgba(234,196,108,0.52) 42%, rgba(234,196,108,0) 72%)',
            }}
          />

          {/* Feixe diagonal de luz atravessando o título */}
          <motion.div
            initial={{ x: '-125%', opacity: 0 }}
            animate={{ x: '125%', opacity: [0, 0.85, 0] }}
            transition={{ duration: 1.45, delay: 0.45, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold-light/35 to-transparent blur-xl"
          />

          {/* Apresentação do Nome do Espaço com letras 3D */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.3, rotate: -180 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1.0, delay: 0.1, ease: EASE_CINEMA }}
              className="text-4xl text-gold-light drop-shadow-[0_0_22px_rgba(243,213,143,0.95)]"
            >
              ✳
            </motion.span>

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.55em' }}
              animate={{ opacity: 1, letterSpacing: '0.36em' }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE_CINEMA }}
              className="mt-4 text-[11px] font-semibold text-gold-light uppercase sm:text-xs"
            >
              Xerém · Duque de Caxias, RJ
            </motion.p>

            <p className="mt-2.5 font-display text-5xl font-semibold tracking-tight text-cream drop-shadow-[0_6px_30px_rgba(30,18,13,0.7)] sm:text-6xl md:text-7xl">
              <KineticText
                text="Espaço Xodó"
                delay={0.28}
                stagger={0.032}
                inView={false}
                interactive={false}
              />{' '}
              <em className="font-normal italic">
                <KineticText
                  text="do Papai"
                  delay={0.62}
                  stagger={0.035}
                  inView={false}
                  interactive={false}
                  className="text-gold-light"
                />
              </em>
            </p>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.65, ease: EASE_CINEMA }}
              className="mt-5 h-[1.5px] w-44 origin-center bg-gradient-to-r from-transparent via-gold-light to-transparent"
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.92, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9, ease: EASE_CINEMA }}
              className="mt-3 text-xs tracking-[0.26em] text-cream/90 uppercase"
            >
              Seu refúgio na natureza
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
