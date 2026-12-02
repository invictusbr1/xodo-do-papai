import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { ResortScrollCinema } from './components/ResortScrollCinema';
import { VenueGallery } from './components/VenueGallery';
import { QuoteBuilderAndFooter } from './components/QuoteBuilderAndFooter';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0e1914] text-[#f6f1e7]">
      {/* Slim Solid Editorial Header (60px — never obscures anchors) */}
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-[#14201a]/10 bg-[#f6f1e7]/95 text-[#14201a] backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <a href="#inicio" className="flex items-baseline gap-2.5">
            <span className="font-editorial text-2xl font-semibold tracking-tight text-[#114b36]">
              Xodó do Papai
            </span>
            <span className="hidden font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#536259] sm:inline-block">
              XERÉM · RJ
            </span>
          </a>

          <nav className="hidden items-center gap-7 font-mono-meta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2d3831] md:flex">
            <a href="#inicio" className="transition hover:text-[#114b36]">
              Tour Aéreo
            </a>
            <a href="#fotos" className="transition hover:text-[#114b36]">
              Fotos Reais
            </a>
            <a href="#planejar" className="transition hover:text-[#114b36]">
              Orçamento
            </a>
            <a href="#duvidas" className="transition hover:text-[#114b36]">
              Dúvidas
            </a>
          </nav>

          <a
            href="#planejar"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#114b36] px-4 py-2 font-mono-meta text-[11px] font-semibold uppercase tracking-[0.15em] text-[#f6f1e7] transition hover:bg-[#0c3928]"
          >
            Consultar Data
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main>
        <ResortScrollCinema />
        <VenueGallery />
        <QuoteBuilderAndFooter />
      </main>
    </div>
  );
}

export default App;
