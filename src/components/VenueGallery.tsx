import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { REAL_PHOTOS, VENUE_HIGHLIGHTS } from '../data/venueData';

type FilterKey = 'all' | 'piscina' | 'jardins' | 'convivencia';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Tour Completo (11)' },
  { key: 'piscina', label: '01 · Piscina' },
  { key: 'jardins', label: '02 · Jardins & Serra' },
  { key: 'convivencia', label: '03 · Sinuca & Casa' },
];

const MARQUEE_ITEMS = [
  'UM DIA DE SOL EM XERÉM',
  'PISCINA COM ILHA & PALMEIRAS',
  'DIÁRIAS · FINS DE SEMANA · EVENTOS',
  '100% PRIVATIVO',
  'SINUCA COBERTA & JARDINS',
];

export function VenueGallery() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visiblePhotos =
    activeFilter === 'all'
      ? REAL_PHOTOS
      : REAL_PHOTOS.filter((p) => p.category === activeFilter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, visiblePhotos.length]);

  return (
    <section
      id="fotos"
      className="relative z-20 bg-[#f6f1e7] text-[#16201a] pt-20 pb-24 md:pt-28"
    >
      {/* Editorial Marquee */}
      <div className="mb-16 overflow-hidden border-y border-[#16201a]/10 bg-[#ede6d8] py-4">
        <div className="animate-marquee-slow flex items-center gap-10 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (text, i) => (
              <span
                key={i}
                className="flex items-center gap-10 font-mono-meta text-xs uppercase tracking-[0.25em] text-[#114b36]/75"
              >
                <span>{text}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#b8892d]" />
              </span>
            )
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-6 md:px-14">
        {/* Highlights Spec Bar */}
        <div className="grid grid-cols-2 gap-6 border-b border-[#16201a]/12 pb-14 lg:grid-cols-4">
          {VENUE_HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <p className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[#114b36]">
                {item.label}
              </p>
              <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#16201a] md:text-4xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#505b54]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Gallery Header + Filter Pills */}
        <div className="mt-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#114b36]">
              FOTOS REAIS DO ESPAÇO · SEM FILTROS ARTIFICIAIS
            </p>
            <h2 className="mt-2 font-editorial text-[clamp(2.8rem,5.5vw,5rem)] font-semibold leading-[0.95] text-[#16201a]">
              Deixe as fotos{' '}
              <span className="italic font-medium text-[#114b36]">
                responderem.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const isActive = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setActiveFilter(f.key);
                    setLightboxIdx(null);
                  }}
                  className={`rounded-full px-4 py-2 font-mono-meta text-[11px] uppercase tracking-[0.14em] transition cursor-pointer ${
                    isActive
                      ? 'bg-[#114b36] text-[#f6f1e7]'
                      : 'border border-[#16201a]/15 bg-white/60 text-[#2d3831] hover:border-[#114b36]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Photo Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          {visiblePhotos.map((photo, idx) => {
            const isWide =
              activeFilter === 'all' && photo.span === 'wide';
            return (
              <figure
                key={photo.id}
                onClick={() => setLightboxIdx(idx)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-[#16201a] ${
                  isWide ? 'md:col-span-8' : 'md:col-span-4'
                }`}
              >
                <div
                  className={`w-full overflow-hidden ${
                    isWide ? 'h-[340px] md:h-[440px]' : 'h-[340px] md:h-[440px]'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1712]/80 via-transparent to-transparent" />
                <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#0e1914]/55 text-[#f6f1e7] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </div>
                <figcaption className="absolute bottom-0 left-0 right-0 p-5 text-[#f6f1e7]">
                  <p className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[#e5ba53]">
                    {photo.categoryLabel} · {photo.id}/11
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-semibold leading-tight">
                    {photo.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#f6f1e7]/80">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox (closes on Esc or backdrop click) */}
      {lightboxIdx !== null && visiblePhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a120e]/95 p-4 backdrop-blur-md md:p-10"
        >
          <button
            type="button"
            aria-label="Fechar galeria"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#0e1914] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Foto anterior"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(
                (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
              );
            }}
            className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#0e1914] cursor-pointer md:left-8"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] max-w-5xl flex-col items-center"
          >
            <img
              src={visiblePhotos[lightboxIdx].src}
              alt={visiblePhotos[lightboxIdx].title}
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="mt-4 text-center text-[#f6f1e7]">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#e5ba53]">
                {visiblePhotos[lightboxIdx].categoryLabel} ·{' '}
                {String(lightboxIdx + 1).padStart(2, '0')}/
                {String(visiblePhotos.length).padStart(2, '0')}
              </p>
              <p className="mt-1 font-editorial text-2xl">
                {visiblePhotos[lightboxIdx].title}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Próxima foto"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length);
            }}
            className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#0e1914] cursor-pointer md:right-8"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
