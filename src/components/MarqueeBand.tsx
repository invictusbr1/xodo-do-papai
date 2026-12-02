import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { MARQUEE_ITEMS } from '../data/siteData';

const SECOND_ROW = [
  '🎄 NATAL NO XODÓ DO PAPAI',
  'CONFRATERNIZAÇÕES DE FIM DE ANO',
  'PISCINA & PALMEIRAS',
  'JARDINS TROPICAIS',
  'SINUCA & CONVERSA',
  'XERÉM · DUQUE DE CAXIAS',
] as const;

export function MarqueeBand() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 180, damping: 28 });
  const skewX = useTransform(
    smoothVelocity,
    [-1600, 0, 1600],
    prefersReducedMotion ? [0, 0, 0] : [-4.5, 0, 4.5]
  );

  const row1 = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const row2 = [...SECOND_ROW, ...SECOND_ROW];

  return (
    <div
      aria-label="Destaques do Espaço Xodó do Papai"
      className="marquee-wrapper space-y-2 overflow-hidden border-y border-sage-border bg-sage py-3.5"
    >
      {/* Linha 1 para a esquerda com skew reativo à velocidade do scroll */}
      <motion.div
        style={{ skewX }}
        className="animate-marquee flex items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {row1.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="text-xs font-bold tracking-[0.22em] text-leaf uppercase sm:text-[13px]">
              {item}
            </span>
            <span aria-hidden="true" className="text-sm text-ochre">
              ✳
            </span>
          </div>
        ))}
      </motion.div>

      {/* Linha 2 em direção oposta (efeito cinético duplo) */}
      <motion.div
        style={{ skewX }}
        className="animate-marquee-reverse flex items-center gap-8 whitespace-nowrap opacity-75 will-change-transform"
      >
        {row2.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-display text-sm font-semibold tracking-[0.16em] text-ink italic sm:text-base">
              {item}
            </span>
            <span aria-hidden="true" className="text-xs text-teal">
              ✦
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
