import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { ArrowUpRight, Expand } from 'lucide-react';
import {
  CHAPTERS,
  PHOTOS,
  buildWhatsAppUrl,
  type ChapterId,
  type PhotoItem,
} from '../data/siteData';
import {
  AmbientSunParticles,
  KineticText,
  MagneticButton,
  TiltCard3D,
} from './MotionPrimitives';
import { WaterPhotoCanvas } from './WaterPhotoCanvas';

interface GallerySectionProps {
  onOpenPhoto: (photo: PhotoItem) => void;
}

const FILTER_TABS: readonly { id: ChapterId; label: string }[] = [
  { id: 'todos', label: 'Tour completo' },
  { id: 'piscina', label: '01 · Piscina' },
  { id: 'jardins', label: '02 · Jardins' },
  { id: 'convivencia', label: '03 · Convivência' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function GallerySection({ onOpenPhoto }: GallerySectionProps) {
  const [activeTab, setActiveTab] = useState<ChapterId>('todos');
  const prefersReducedMotion = useReducedMotion();
  const sunsetRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: sunsetProgress } = useScroll({
    target: sunsetRef,
    offset: ['start end', 'end start'],
  });
  const sunsetImgY = useTransform(
    sunsetProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-26, 26]
  );

  const visibleChapters =
    activeTab === 'todos' ? CHAPTERS : CHAPTERS.filter((c) => c.id === activeTab);
  const sunsetPhoto = PHOTOS.find((p) => p.id === 'vista-entardecer');

  return (
    <section id="fotos" className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Introdução da Galeria com Letras 3D */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.4em' }}
              whileInView={{ opacity: 1, letterSpacing: '0.22em' }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="text-xs font-semibold text-ochre uppercase"
            >
              Conheça o Xodó, foto a foto
            </motion.p>
            <h2 className="mt-2 font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
              <KineticText text="Primeiro você olha. Depois," stagger={0.02} />{' '}
              <em className="font-normal italic">
                <KineticText
                  text="já se imagina aqui."
                  delay={0.35}
                  stagger={0.024}
                  className="text-ochre-shimmer"
                />
              </em>
            </h2>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: 0.25, ease: EASE }}
              className="mt-3 text-base text-muted"
            >
              Todas as fotos são reais do nosso espaço em Xerém. Passe o mouse para
              sentir o relevo 3D ou clique em qualquer imagem para ampliar.
            </motion.p>
          </div>

          {/* Filtros interativos com indicador spring */}
          <div
            role="tablist"
            aria-label="Filtrar capítulos da galeria"
            className="inline-flex shrink-0 flex-wrap gap-1.5 rounded-2xl border border-sand-border bg-sand/80 p-1.5 lg:flex-nowrap lg:rounded-full"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive ? 'text-cream' : 'text-ink/80 hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="gallery-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-teal shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Capítulos Fotográficos com transição coreografada entre filtros */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mt-16 space-y-24"
          >
            {visibleChapters.map((chapter) => {
            const chapterPhotos = PHOTOS.filter((p) => p.chapter === chapter.id);

            return (
              <div key={chapter.id} className="space-y-8">
                <div className="grid gap-4 border-t border-sand-border pt-8 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-7">
                    <motion.p
                      initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="text-xs font-semibold tracking-[0.22em] text-leaf uppercase"
                    >
                      {chapter.eyebrow}
                    </motion.p>
                    <h3 className="mt-2 font-display text-3xl leading-tight font-semibold text-ink sm:text-4xl">
                      <KineticText text={chapter.title} stagger={0.022} />{' '}
                      <em className="font-normal italic">
                        <KineticText
                          text={chapter.highlight}
                          delay={0.28}
                          stagger={0.024}
                          className="text-ochre-shimmer"
                        />
                      </em>
                    </h3>
                  </div>
                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.65, delay: 0.2, ease: EASE }}
                    className="text-sm leading-relaxed text-muted md:col-span-5 sm:text-base"
                  >
                    {chapter.description}
                  </motion.p>
                </div>

                {/* Grid editorial assimétrico com Clip-Path Reveal + TiltCard3D */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
                  {chapterPhotos.map((photo, idx) => {
                    const isFeature =
                      chapterPhotos.length === 4
                        ? idx === 0 || idx === 3
                        : idx === 0;
                    const colSpan =
                      chapterPhotos.length === 4
                        ? isFeature
                          ? 'lg:col-span-7'
                          : 'lg:col-span-5'
                        : idx === 0
                          ? 'sm:col-span-2 lg:col-span-12'
                          : 'lg:col-span-6';
                    const aspectClass =
                      chapterPhotos.length === 3 && idx === 0
                        ? 'aspect-[16/9] sm:aspect-[21/10]'
                        : isFeature
                          ? 'aspect-[16/11]'
                          : 'aspect-[4/3]';

                    return (
                      <motion.div
                        key={photo.id}
                        initial={
                          prefersReducedMotion
                            ? false
                            : {
                                opacity: 0,
                                y: 22,
                                clipPath: 'inset(6% 0% 6% 0% round 20px)',
                              }
                        }
                        whileInView={{
                          opacity: 1,
                          y: 0,
                          clipPath: 'inset(0% 0% 0% 0% round 16px)',
                        }}
                        viewport={{ once: true, amount: 0.05 }}
                        transition={{
                          duration: 0.48,
                          delay: idx * 0.04,
                          ease: EASE,
                        }}
                        className={colSpan}
                      >
                        <TiltCard3D intensity={6} className="h-full rounded-2xl">
                          <figure className="group h-full overflow-hidden rounded-2xl border border-sand-border/80 bg-sand/60 shadow-sm transition-shadow duration-300 hover:shadow-2xl">
                            <button
                              type="button"
                              data-cursor="ampliar"
                              onClick={() => onOpenPhoto(photo)}
                              aria-label={`Ampliar foto ${photo.number}: ${photo.caption}`}
                              className="relative block w-full overflow-hidden text-left"
                            >
                              {photo.id === 'piscina-palmeiras' ? (
                                <div className={`w-full overflow-hidden ${aspectClass}`}>
                                  <WaterPhotoCanvas
                                    src={photo.src}
                                    alt={photo.alt}
                                    loading="eager"
                                    waterHorizonY={0.635}
                                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                  />
                                </div>
                              ) : (
                                <div className={`w-full overflow-hidden ${aspectClass}`}>
                                  <img
                                    src={photo.src}
                                    alt={photo.alt}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                  />
                                </div>
                              )}

                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep-brown/55 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85"
                              />

                              <span className="absolute top-3.5 left-3.5 rounded-full bg-cream/92 px-3 py-1 text-[11px] font-bold tracking-wider text-ink backdrop-blur-sm">
                                {photo.number}
                              </span>

                              <span
                                aria-hidden="true"
                                className="absolute top-3.5 right-3.5 flex h-9 w-9 scale-90 items-center justify-center rounded-full bg-cream/92 text-ink opacity-0 shadow-sm backdrop-blur-sm transition-all duration-200 group-hover:scale-100 group-hover:opacity-100"
                              >
                                <Expand className="h-4 w-4" />
                              </span>
                            </button>

                            <figcaption className="flex items-center justify-between gap-3 px-4 py-3.5">
                              <span className="text-sm font-medium text-ink">
                                {photo.caption}
                              </span>
                              <span className="shrink-0 text-xs text-muted transition-colors group-hover:text-teal">
                                Ampliar ↗
                              </span>
                            </figcaption>
                          </figure>
                        </TiltCard3D>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Pausa editorial após o Capítulo 01 */}
                {chapter.id === 'piscina' && activeTab === 'todos' && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.65, ease: EASE }}
                    className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand-border bg-sand px-6 py-6 sm:flex-row sm:items-center sm:px-8"
                  >
                    <p className="font-display text-2xl font-medium text-ink sm:text-[28px]">
                      Tem coisa boa que começa com um simples{' '}
                      <em className="text-ochre-shimmer italic">“vamos?”</em>
                    </p>
                    <MagneticButton>
                      <a
                        href={buildWhatsAppUrl(
                          'Olá! Vi as fotos da piscina do Espaço Xodó do Papai e gostaria de conhecer as condições e datas disponíveis.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-shine inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-teal-dark"
                      >
                        Quero conhecer as condições
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </MagneticButton>
                  </motion.div>
                )}
              </div>
            );
          })}
          </motion.div>
        </AnimatePresence>

        {/* Fechamento da Galeria — Foto 12 / 12 (Entardecer com Parallax + Partículas) */}
        {sunsetPhoto && (
          <motion.div
            ref={sunsetRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 36, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: EASE }}
            className="relative mt-24 overflow-hidden rounded-3xl border border-sand-border bg-deep-brown text-cream shadow-2xl"
          >
            <AmbientSunParticles />
            <div className="relative z-20 grid lg:grid-cols-12">
              <button
                type="button"
                onClick={() => onOpenPhoto(sunsetPhoto)}
                aria-label="Ampliar foto 12 de 12: Vista do entardecer na varanda"
                className="group relative overflow-hidden lg:col-span-7"
              >
                <div className="aspect-[16/11] h-full w-full overflow-hidden lg:aspect-auto">
                  <motion.img
                    style={{ y: sunsetImgY, scale: 1.09 }}
                    src={sunsetPhoto.src}
                    alt={sunsetPhoto.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-112"
                  />
                </div>
                <span className="absolute top-4 left-4 rounded-full bg-gold px-3.5 py-1 text-xs font-bold tracking-wider text-deep-brown shadow">
                  {sunsetPhoto.number}
                </span>
              </button>

              <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5 lg:p-12">
                <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">
                  A última foto. A próxima lembrança.
                </p>
                <h3 className="mt-3 font-display text-3xl leading-tight font-semibold text-cream sm:text-4xl">
                  <KineticText text="E quando o céu" stagger={0.025} />{' '}
                  <em className="font-normal italic">
                    <KineticText
                      text="muda de cor…"
                      delay={0.32}
                      stagger={0.028}
                      className="text-gold-shimmer"
                    />
                  </em>
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-cream/80 sm:text-base">
                  O mesmo lugar ganha outra luz. E aquela pergunta da primeira foto faz um
                  pouco mais de sentido.
                </p>
                <div className="mt-7">
                  <MagneticButton>
                    <a
                      href={buildWhatsAppUrl(
                        'Olá! Vi todas as fotos do Espaço Xodó do Papai e quero viver um momento aí. Pode me passar disponibilidade e formatos?'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shine inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-deep-brown shadow-md transition-colors hover:bg-gold-light"
                    >
                      Quero viver um momento aqui
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </MagneticButton>
                  <p className="mt-4 text-xs leading-relaxed text-cream/65">
                    Conte o período que você imagina. A equipe informa disponibilidade,
                    formatos e o que está incluído.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
