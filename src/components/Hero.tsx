import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Expand,
  MapPin,
  Sparkles,
  Sun,
  Trees,
  Waves,
} from 'lucide-react';
import { BRAND, PHOTOS, buildWhatsAppUrl, type PhotoItem } from '../data/siteData';

interface HeroProps {
  onOpenPhoto: (photo: PhotoItem) => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const ATMOSPHERE_TAGS = [
  { icon: Waves, label: 'Piscina & Palmeiras' },
  { icon: Trees, label: 'Jardins Tropicais' },
  { icon: Sun, label: 'Sinuca & Varanda' },
] as const;

export function Hero({ onOpenPhoto }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Parallax suave no fundo ambiente e na foto principal sem jamais cortar a frase
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '14%']
  );
  const photoY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -24]
  );

  const coverPhoto = PHOTOS[0];
  const introDelay = prefersReducedMotion ? 0 : 1.85;

  return (
    <section
      id="inicio"
      ref={heroRef}
      className="relative flex min-h-[88vh] w-full flex-col justify-center overflow-hidden bg-deep-brown px-4 py-12 text-cream sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Fundo ambiente cinematográfico com a mesma paleta do nascer do sol */}
      {coverPhoto && (
        <motion.div
          style={{ y: bgY }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 scale-110"
        >
          <img
            src={coverPhoto.src}
            alt=""
            className="h-full w-full object-cover object-center opacity-35 blur-2xl saturate-125"
          />
        </motion.div>
      )}

      {/* Gradiente quente profundo para destacar a foto nítida em primeiro plano */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#23140e]/90 via-deep-brown/75 to-[#073a3b]/75"
      />

      {/* Raios solares sutis contínuos no fundo */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.22, 0.36, 0.22], rotate: [0, 8, 0] }
        }
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-1/3 right-0 z-10 h-[95vmax] w-[95vmax] mix-blend-screen"
        style={{
          background:
            'repeating-conic-gradient(from 15deg at 50% 50%, rgba(255,235,178,0.16) 0deg 7deg, rgba(255,235,178,0) 7deg 28deg)',
          maskImage: 'radial-gradient(circle, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 58%)',
          WebkitMaskImage:
            'radial-gradient(circle, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 58%)',
        }}
      />

      <div className="relative z-20 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Coluna Editorial à Esquerda */}
        <div className="lg:col-span-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: introDelay, ease: EASE_EDITORIAL }}
            className="mb-5 inline-flex flex-wrap items-center gap-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-cream/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-cream backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
              {BRAND.locationShort}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/12 px-3.5 py-1.5 text-xs font-medium text-gold-light backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-gold-light" aria-hidden="true" />
              Diárias · Temporadas · Eventos
            </span>
          </motion.div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: introDelay + 0.08, ease: EASE_EDITORIAL }}
            className="text-xs font-semibold tracking-[0.26em] text-gold-light uppercase"
          >
            Um convite para sair da rotina
          </motion.p>

          {/* Título com Masked Line Reveal */}
          <h1 className="mt-3 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-cream sm:text-6xl lg:text-[70px]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={prefersReducedMotion ? false : { y: '108%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: introDelay + 0.14, ease: EASE_EDITORIAL }}
              >
                Dá vontade de ficar
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                className="block"
                initial={prefersReducedMotion ? false : { y: '108%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: introDelay + 0.24, ease: EASE_EDITORIAL }}
              >
                <em className="font-normal text-gold-light italic">mais um pouco.</em>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: introDelay + 0.34, ease: EASE_EDITORIAL }}
            className="mt-5 max-w-xl text-base leading-relaxed text-cream/90 sm:text-lg"
          >
            O primeiro convite vem da paisagem. Depois, você descobre a piscina cercada
            por palmeiras, os jardins tropicais e os cantinhos do{' '}
            <strong className="font-semibold text-cream">Espaço Xodó do Papai</strong>.
            Imagine esse cenário com as suas pessoas favoritas.
          </motion.p>

          {/* Chips de atmosfera */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: introDelay + 0.42, ease: EASE_EDITORIAL }}
            className="mt-6 flex flex-wrap gap-2"
          >
            {ATMOSPHERE_TAGS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 bg-cream/10 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur-sm"
              >
                <Icon className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                {label}
              </span>
            ))}
          </motion.div>

          {/* Ações */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: introDelay + 0.5, ease: EASE_EDITORIAL }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <motion.a
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              href="#fotos"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-deep-brown shadow-lg transition-colors duration-200 hover:bg-gold-light"
            >
              Deixe as fotos responderem
              <ArrowDown
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </motion.a>

            <motion.a
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 rounded-full border border-cream/35 bg-cream/10 px-6 py-3.5 text-sm font-semibold text-cream backdrop-blur-md transition-all duration-200 hover:border-gold hover:bg-cream/20"
            >
              Consultar minha data
              <ArrowUpRight
                className="h-4 w-4 text-gold-light transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </motion.a>
          </motion.div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: introDelay + 0.62 }}
            className="mt-6 max-w-md border-l-2 border-gold/80 pl-4 text-xs leading-relaxed text-cream/75 sm:text-sm"
          >
            Para celebrar, reunir e aproveitar o tempo juntos. Consulte formatos, períodos
            e condições diretamente com a equipe.
          </motion.p>
        </div>

        {/* Foto Principal em Proporção Original 4:5 — 100% Nítida e Sem Cortar a Frase */}
        {coverPhoto && (
          <motion.div
            style={{ y: photoY }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.95, delay: introDelay + 0.16, ease: EASE_EDITORIAL }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-md lg:ml-auto lg:max-w-[500px]">
              {/* Brilho dourado suave atrás da foto */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 -z-10 rounded-3xl bg-gradient-to-tr from-gold/30 via-transparent to-teal/35 blur-2xl"
              />

              <button
                type="button"
                onClick={() => onOpenPhoto(coverPhoto)}
                aria-label="Ampliar foto 01 de 12 em tela cheia"
                className="group relative block w-full overflow-hidden rounded-2xl border border-gold/35 bg-deep-brown shadow-[0_24px_64px_rgba(0,0,0,0.55)] transition-transform duration-500 hover:scale-[1.01]"
              >
                {/* Aspect 4:5 exato da imagem original: ZERO corte da frase em qualquer tela */}
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={coverPhoto.src}
                    alt={coverPhoto.alt}
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-contain brightness-[1.05] contrast-[1.07] saturate-[1.08] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                </div>

                {/* Botão discreto no canto inferior direito para expandir */}
                <span className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-deep-brown/75 px-3.5 py-1.5 text-[11px] font-semibold text-cream backdrop-blur-md transition-colors group-hover:bg-gold group-hover:text-deep-brown">
                  <span>{coverPhoto.number}</span>
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Indicador sutil de rolagem */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: introDelay + 0.78, duration: 0.7 }}
        aria-hidden="true"
        className="relative z-20 mt-10 hidden items-center justify-center gap-3 lg:flex"
      >
        <span className="text-[10px] font-semibold tracking-[0.28em] text-cream/75 uppercase">
          Role para explorar o espaço
        </span>
        <div className="relative h-[1.5px] w-12 overflow-hidden bg-cream/25">
          <motion.span
            animate={prefersReducedMotion ? undefined : { x: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-y-0 left-0 w-1/2 bg-gold-light"
          />
        </div>
      </motion.div>
    </section>
  );
}
