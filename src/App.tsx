import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { IntroCurtain } from './components/IntroCurtain';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MarqueeBand } from './components/MarqueeBand';
import { GallerySection } from './components/GallerySection';
import { PlanningSection } from './components/PlanningSection';
import { FaqAndCta } from './components/FaqAndCta';
import { PhotoLightbox } from './components/PhotoLightbox';
import {
  CinematicCursor,
  CursorAura,
  MagneticButton,
} from './components/MotionPrimitives';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { ChristmasSnowfall } from './components/ChristmasAtmosphere';
import { PHOTOS, buildWhatsAppUrl, type PhotoItem } from './data/siteData';

export function App() {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider />
      <IntroCurtain />
      <ChristmasSnowfall />
      <CursorAura />
      <CinematicCursor />

      <div className="min-h-screen overflow-x-clip bg-cream text-ink">
        <Navbar />

        <main>
          <Hero onOpenPhoto={setSelectedPhoto} />
          <MarqueeBand />
          <GallerySection onOpenPhoto={setSelectedPhoto} />
          <PlanningSection />
          <FaqAndCta />
        </main>

        {/* Botão flutuante magnético de WhatsApp com pulso */}
        <div className="fixed right-5 bottom-5 z-30">
          <MagneticButton strength={0.25}>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Conversar no WhatsApp do Espaço Xodó do Papai"
              className="btn-shine relative inline-flex items-center gap-2 rounded-full bg-teal px-4 py-3 text-sm font-semibold text-cream shadow-lg transition-colors duration-200 hover:bg-teal-dark hover:shadow-xl sm:px-5"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
              </span>
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </MagneticButton>
        </div>

        <PhotoLightbox
          photos={PHOTOS}
          activePhoto={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onSelect={setSelectedPhoto}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
