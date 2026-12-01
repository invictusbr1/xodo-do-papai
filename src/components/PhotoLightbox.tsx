import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PhotoItem } from '../data/siteData';

interface PhotoLightboxProps {
  photos: readonly PhotoItem[];
  activePhoto: PhotoItem | null;
  onClose: () => void;
  onSelect: (photo: PhotoItem) => void;
}

export function PhotoLightbox({
  photos,
  activePhoto,
  onClose,
  onSelect,
}: PhotoLightboxProps) {
  const currentIndex = activePhoto
    ? photos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  useEffect(() => {
    if (!activePhoto) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex >= 0) {
        const next = photos[(currentIndex + 1) % photos.length];
        if (next) onSelect(next);
      } else if (e.key === 'ArrowLeft' && currentIndex >= 0) {
        const prev = photos[(currentIndex - 1 + photos.length) % photos.length];
        if (prev) onSelect(prev);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePhoto, currentIndex, onClose, onSelect, photos]);

  const goPrev = () => {
    if (currentIndex < 0) return;
    const prev = photos[(currentIndex - 1 + photos.length) % photos.length];
    if (prev) onSelect(prev);
  };

  const goNext = () => {
    if (currentIndex < 0) return;
    const next = photos[(currentIndex + 1) % photos.length];
    if (next) onSelect(next);
  };

  return (
    <AnimatePresence>
      {activePhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada da foto ${activePhoto.number}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-brown/92 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream/15 text-cream transition-colors hover:bg-cream/25 sm:top-6 sm:right-6"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Foto anterior"
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream/15 text-cream transition-colors hover:bg-cream/25 sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Próxima foto"
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream/15 text-cream transition-colors hover:bg-cream/25 sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] max-w-5xl flex-col items-center"
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="max-h-[76vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-center">
              <span className="rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-deep-brown">
                {activePhoto.number}
              </span>
              <p className="text-sm font-medium text-cream sm:text-base">
                {activePhoto.caption}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
