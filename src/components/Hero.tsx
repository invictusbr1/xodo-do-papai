import { useRef, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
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
import {
  AmbientSunParticles,
  KineticText,
  MagneticButton,
  TiltCard3D,
} from './MotionPrimitives';
import { WaterPhotoCanvas } from './WaterPhotoCanvas';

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

  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '18%']
  );
  const photoY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -34]
  );
  const editorialY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 28]
  );
  const editorialOpacity = useTransform(
    scrollYProgress,
    [0, 0.85],
    prefersReducedMotion ? [1, 1] : [1, 0.32]
  );

  // Parallax sutil de mouse nos raios solares (zero re-render)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rayX = useSpring(pointerX, { stiffness: 60, damping: 24 });
  const rayY = useSpring(pointerY, { stiffness: 60, damping: 24 });

  const handleHeroPointerMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * -36);
    pointerY.set(ny * -28);
  };

  const handleHeroPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const coverPhoto = PHOTOS[0];
  const introDelay = prefersReducedMotion ? 0 : 0.35;

  return (
    <section
      id="inicio"
      ref={heroRef}
      onMouseMove={handleHeroPointerMove}
      onMouseLeave={handleHeroPointerLeave}
      className="relative flex min-h-[88vh] w-full flex-col justify-center overflow-hidden bg-deep-brown px-4 py-12 text-cream sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Fundo ambiente cinematográfico */}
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

      {/* Gradiente natalino quente profundo (verde-pinheiro + bordô + dourado) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#0e2a21]/92 via-[#2a1514]/80 to-[#4a121b]/75"
      />

      {/* Raios solares/estrela de Natal em SVG vetorial puro (100% GPU + mouse parallax) */}
      <motion.div
        style={{ x: rayX, y: rayY }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 -right-32 z-10 h-[680px] w-[680px] will-change-transform"
      >
        <svg
          viewBox="0 0 600 600"
          className="animate-slow-spin h-full w-full opacity-22"
        >
          <g transform="translate(300,300)" stroke="#f6dfa0" strokeLinecap="round">
            {Array.from({ length: 16 }).map((_, i) => (
              <line
                key={i}
                x1="0"
                y1="-40"
                x2="0"
                y2={i % 2 === 0 ? '-265' : '-185'}
                strokeWidth={i % 2 === 0 ? '2' : '1'}
                strokeOpacity={i % 2 === 0 ? '0.65' : '0.35'}
                transform={`rotate(${i * 22.5})`}
              />
            ))}
          </g>
        </svg>
      </motion.div>

      {/* Partículas douradas flutuantes */}
      <AmbientSunParticles />

      <div className="relative z-20 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Coluna Editorial com Letras 3D Interativas + profundidade no scroll */}
        <motion.div
          style={{ y: editorialY, opacity: editorialOpacity }}
          className="lg:col-span-6 will-change-transform"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: introDelay, ease: EASE_EDITORIAL }}
            className="mb-5 inline-flex flex-wrap items-center gap-2"
          >
            <span className="liquid-glass-dark inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide text-cream">
              <MapPin className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
              {BRAND.locationShort}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-crimson/85 px-3.5 py-1.5 text-xs font-semibold text-gold-light shadow-sm backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-gold-light" aria-hidden="true" />
              🎄 Natal · Confraternizações · Fim de Ano
            </span>
          </motion.div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.45em' }}
            animate={{ opacity: 1, letterSpacing: '0.26em' }}
            transition={{ duration: 0.85, delay: introDelay + 0.08, ease: EASE_EDITORIAL }}
            className="text-xs font-semibold text-gold-light uppercase"
          >
            Um convite para sair da rotina
          </motion.p>

          {/* Título com Animação 3D Letra por Letra + Shimmer Dourado */}
          <h1 className="mt-3 font-display text-5xl leading-[1.03] font-semibold tracking-tight text-cream sm:text-6xl lg:text-[72px]">
            <span className="block">
              <KineticText
                text="Dá vontade de ficar"
                delay={introDelay + 0.14}
                stagger={0.028}
                inView={false}
              />
            </span>
            <span className="mt-1 block">
              <em className="font-normal italic">
                <KineticText
                  text="mais um pouco."
                  delay={introDelay + 0.56}
                  stagger={0.032}
                  inView={false}
                  className="text-gold-shimmer"
                />
              </em>
            </span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: introDelay + 0.62, ease: EASE_EDITORIAL }}
            className="mt-5 max-w-xl text-base leading-relaxed text-cream/90 sm:text-lg"
          >
            O primeiro convite vem da paisagem. Depois, você descobre a piscina cercada
            por palmeiras, os jardins tropicais e os cantinhos do{' '}
            <strong className="font-semibold text-gold-light">Espaço Xodó do Papai</strong>.
            Imagine esse cenário com as suas pessoas favoritas.
          </motion.p>

          {/* Chips de atmosfera com mola interativa */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: introDelay + 0.82, ease: EASE_EDITORIAL }}
            className="mt-6 flex flex-wrap gap-2"
          >
            {ATMOSPHERE_TAGS.map(({ icon: Icon, label }, idx) => (
              <motion.span
                key={label}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.5,
                  delay: introDelay + 0.86 + idx * 0.08,
                  ease: EASE_EDITORIAL,
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -3, scale: 1.05, borderColor: 'rgba(243,213,143,0.75)' }
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 bg-cream/10 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur-sm"
              >
                <Icon className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                {label}
              </motion.span>
            ))}
          </motion.div>

          {/* Botões Magnéticos com Onda de Brilho */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: introDelay + 0.96, ease: EASE_EDITORIAL }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton>
              <motion.a
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                href="#fotos"
                className="btn-shine group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-deep-brown shadow-lg transition-colors duration-200 hover:bg-gold-light"
              >
                Deixe as fotos responderem
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
                  aria-hidden="true"
                />
              </motion.a>
            </MagneticButton>

            <MagneticButton>
              <motion.a
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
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
            </MagneticButton>
          </motion.div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: introDelay + 1.08 }}
            className="mt-6 max-w-md border-l-2 border-gold/80 pl-4 text-xs leading-relaxed text-cream/75 sm:text-sm"
          >
            Para celebrar, reunir e aproveitar o tempo juntos. Consulte formatos, períodos
            e condições diretamente com a equipe.
          </motion.p>
        </motion.div>

        {/* Foto Principal 4:5 Sem Corte dentro de TiltCard3D + Levitação Suave */}
        {coverPhoto && (
          <motion.div
            style={{ y: photoY }}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 36, scale: 0.92, rotateY: 12 }
            }
            animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
            transition={{ duration: 1.05, delay: introDelay + 0.18, ease: EASE_EDITORIAL }}
            className="lg:col-span-6"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative mx-auto max-w-md lg:ml-auto lg:max-w-[500px]"
            >
              {/* Halo pulsante dourado atrás da foto */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.45, 0.8, 0.45], scale: [0.98, 1.04, 0.98] }
                }
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-gold/35 via-transparent to-teal/40 blur-2xl"
              />

              <TiltCard3D intensity={9} className="rounded-2xl">
                <button
                  type="button"
                  data-cursor="ampliar"
                  onClick={() => onOpenPhoto(coverPhoto)}
                  aria-label="Ampliar foto 01 de 12 em tela cheia"
                  className="group relative block w-full overflow-hidden rounded-2xl border border-gold/40 bg-deep-brown shadow-[0_28px_72px_rgba(0,0,0,0.6)]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <WaterPhotoCanvas
                      src={coverPhoto.src}
                      alt={coverPhoto.alt}
                      objectFit="contain"
                      loading="eager"
                      fetchPriority="high"
                      intensity={1.15}
                      waterStartY={0.26}
                      className="brightness-[1.06] contrast-[1.08] saturate-[1.08] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <span className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-deep-brown/75 px-3.5 py-1.5 text-[11px] font-semibold text-cream backdrop-blur-md transition-colors group-hover:bg-gold group-hover:text-deep-brown">
                    <span>{coverPhoto.number}</span>
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </TiltCard3D>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Indicador sutil de rolagem */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: introDelay + 1.15, duration: 0.7 }}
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
