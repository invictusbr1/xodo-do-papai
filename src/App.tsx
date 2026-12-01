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
import { PHOTOS, buildWhatsAppUrl, type PhotoItem } from './data/siteData';

export function App() {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <IntroCurtain />

      <div className="min-h-screen bg-cream text-ink">
        <Navbar />

        <main>
          <Hero onOpenPhoto={setSelectedPhoto} />
          <MarqueeBand />
          <GallerySection onOpenPhoto={setSelectedPhoto} />
          <PlanningSection />
          <FaqAndCta />
        </main>

        {/* Botão flutuante discreto de WhatsApp */}
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Conversar no WhatsApp do Espaço Xodó do Papai"
          className="fixed right-5 bottom-5 z-30 inline-flex items-center gap-2 rounded-full bg-teal px-4 py-3 text-sm font-semibold text-cream shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl sm:px-5"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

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
