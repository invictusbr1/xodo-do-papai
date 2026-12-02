import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/venueData';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 136;

function frameUrl(index: number) {
  const num = String(Math.min(Math.max(index + 1, 1), TOTAL_FRAMES)).padStart(
    4,
    '0'
  );
  return `${import.meta.env.BASE_URL}frames/frame_${num}.webp`;
}

const ARCHITECTURAL_CALLOUTS = [
  {
    id: 'piscina',
    tag: '01 · ÁREA MOLHADA',
    title: 'Piscina Ampla & Ilha Tropical',
    desc: 'Sol o dia inteiro, água cristalina e palmeiras ao redor.',
  },
  {
    id: 'privacidade',
    tag: '02 · EXCLUSIVIDADE',
    title: '100% Privativo em Xerém',
    desc: 'O refúgio inteiro reservado apenas para sua família ou evento.',
  },
  {
    id: 'lazer',
    tag: '03 · CONVIVÊNCIA',
    title: 'Sinuca Coberta & Sala Completa',
    desc: 'Estrutura confortável para curtir com sol, sombra ou pernoite.',
  },
];

export function ResortScrollCinema() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const currentFrameRef = useRef(0);
  const [heroReady, setHeroReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);

  const act1Ref = useRef<HTMLDivElement | null>(null);
  const act2Ref = useRef<HTMLDivElement | null>(null);
  const act3Ref = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let destroyed = false;

    const drawFrame = (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(index)));
      let img = framesRef.current[clamped];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < 12; offset++) {
          const prev = framesRef.current[clamped - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = framesRef.current[clamped + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw === 0 || ch === 0) return;

      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = targetW / targetH;
      let drawW = targetW;
      let drawH = targetH;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imgRatio) {
        drawW = targetW;
        drawH = targetW / imgRatio;
        offsetY = (targetH - drawH) / 2;
      } else {
        drawH = targetH;
        drawW = targetH * imgRatio;
        offsetX = (targetW - drawW) / 2;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const order: number[] = [0];
    for (let i = 1; i < TOTAL_FRAMES; i += 5) order.push(i);
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 5 !== 1) order.push(i);
    }

    let loaded = 0;
    const loadOne = (idx: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(idx);
      img.onload = () => {
        if (destroyed) return;
        framesRef.current[idx] = img;
        loaded++;
        if (idx === 0) {
          setHeroReady(true);
          drawFrame(0);
        }
        if (loaded % 6 === 0 || loaded === TOTAL_FRAMES) {
          setLoadPct(Math.round((loaded / TOTAL_FRAMES) * 100));
        }
        if (Math.round(currentFrameRef.current) === idx) {
          drawFrame(idx);
        }
      };
    };

    let cursor = 0;
    const batch = 16;
    const pump = () => {
      if (destroyed || cursor >= order.length) return;
      order.slice(cursor, cursor + batch).forEach(loadOne);
      cursor += batch;
      if (cursor < order.length) window.setTimeout(pump, 55);
    };
    pump();

    const onResize = () => drawFrame(currentFrameRef.current);
    window.addEventListener('resize', onResize);

    const gsapCtx = gsap.context(() => {
      const state = { frame: 0 };

      gsap.to(state, {
        frame: TOTAL_FRAMES - 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
          onUpdate: (self) => {
            currentFrameRef.current = state.frame;
            drawFrame(state.frame);
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (pctLabelRef.current) {
              pctLabelRef.current.textContent = `${String(Math.round(self.progress * 100)).padStart(2, '0')}%`;
            }
          },
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // Act 1 exits cleanly
      tl.to(
        act1Ref.current,
        { opacity: 0, y: -36, duration: 0.14, ease: 'power2.in' },
        0.12
      );

      // Act 2: Architectural Callouts over the pool & palms flight
      tl.fromTo(
        act2Ref.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.08, ease: 'power2.out' },
        0.34
      );
      const cards = section.querySelectorAll('.resort-callout');
      tl.fromTo(
        cards,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.08, stagger: 0.03, ease: 'power2.out' },
        0.36
      );
      tl.to(
        act2Ref.current,
        { opacity: 0, y: -20, duration: 0.08, ease: 'power2.in' },
        0.60
      );

      // Act 3: Sunset Finale over the pink/golden sky
      tl.fromTo(
        act3Ref.current,
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        0.72
      );
    }, section);

    return () => {
      destroyed = true;
      window.removeEventListener('resize', onResize);
      gsapCtx.revert();
    };
  }, []);

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative h-[540vh] w-full bg-[#0e1914]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#0e1914]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Tour aéreo cinematográfico pelo Espaço Xodó do Papai"
        />

        {/* Atmospheric gradient scrim for crisp editorial legibility */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1511]/85 via-[#0b1511]/20 to-[#0b1511]/45"
          aria-hidden="true"
        />

        {!heroReady && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0e1914] text-[#f6f1e7]">
            <p className="font-editorial text-4xl italic">Xodó do Papai</p>
            <p className="mt-2 font-mono-meta text-[11px] uppercase tracking-[0.26em] text-[#e5ba53]">
              Preparando tour aéreo · {loadPct}%
            </p>
          </div>
        )}

        {/* ============================================================
            ACT 1: HERO (AMANHECER NA PISCINA)
           ============================================================ */}
        <div
          ref={act1Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-6 pb-12 pt-24 md:px-14 md:pb-14 md:pt-28"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0e1914]/55 px-4 py-1.5 backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#e5ba53]" />
              <span className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#f6f1e7]">
                XERÉM · DUQUE DE CAXIAS · RJ
              </span>
            </div>

            <span className="hidden rounded-full border border-[#e5ba53]/40 bg-[#0e1914]/55 px-4 py-1.5 font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[#e5ba53] backdrop-blur-md md:inline-block">
              DIÁRIAS · FINS DE SEMANA · EVENTOS
            </span>
          </div>

          <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#e5ba53]">
                REFÚGIO PRIVATIVO EM MEIO À NATUREZA
              </p>
              <h1 className="mt-3 font-editorial text-[clamp(3.2rem,6.8vw,6.4rem)] font-semibold leading-[0.94] text-[#f6f1e7] drop-shadow-[0_6px_32px_rgba(0,0,0,0.55)]">
                Dá vontade de ficar
                <br />
                <span className="italic font-medium text-[#e5ba53]">
                  mais um pouco.
                </span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#f6f1e7]/85 md:text-base">
                Piscina ampla com ilha e palmeiras, jardins tropicais, sinuca
                coberta e privacidade total para a sua família, confraternização
                ou fim de semana em Xerém.
              </p>

              <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#planejar"
                  className="inline-flex items-center gap-2 rounded-full bg-[#e5ba53] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#11211a] transition hover:bg-[#f0ca6d]"
                >
                  Consultar Minha Data
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#fotos"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#0e1914]/50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#f6f1e7] backdrop-blur-md transition hover:border-white hover:bg-[#0e1914]/75"
                >
                  Ver Fotos Reais
                </a>
              </div>
            </div>

            <div className="hidden justify-end md:col-span-5 md:flex">
              <div className="flex items-center gap-3 text-[#f6f1e7]/85">
                <span className="font-mono-meta text-[11px] uppercase tracking-[0.22em]">
                  ROLE PARA SOBREVOAR O ESPAÇO
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#0e1914]/45 backdrop-blur-sm">
                  <ArrowDown className="h-4 w-4 animate-bounce" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            ACT 2: ARCHITECTURAL CALLOUTS OVER THE POOL FLIGHT
           ============================================================ */}
        <div
          ref={act2Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-6 pb-14 pt-24 opacity-0 md:px-14 md:pb-16 md:pt-28"
        >
          <div className="max-w-md">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.26em] text-[#e5ba53]">
              UM DIA DE SOL NO XODÓ DO PAPAI
            </p>
            <h2 className="mt-2 font-editorial text-[clamp(2.6rem,5vw,4.6rem)] font-semibold leading-[0.96] text-[#f6f1e7] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
              Água cristalina,
              <br />
              <span className="italic font-medium text-[#e5ba53]">
                verde em volta.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {ARCHITECTURAL_CALLOUTS.map((item) => (
              <div
                key={item.id}
                className="resort-callout rounded-2xl border border-white/18 bg-[#0e1914]/70 p-5 backdrop-blur-md"
              >
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[#e5ba53]">
                  {item.tag}
                </p>
                <h3 className="mt-1.5 font-editorial text-2xl font-semibold text-[#f6f1e7]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#f6f1e7]/80">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================
            ACT 3: SUNSET FINALE OVER THE HILLS OF XERÉM
           ============================================================ */}
        <div
          ref={act3Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-14 opacity-0 md:px-14 md:pb-16"
        >
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#e5ba53]">
                ENTARDECER NA SERRA DE XERÉM
              </p>
              <h2 className="mt-2 font-editorial text-[clamp(2.8rem,5.8vw,5.4rem)] font-semibold leading-[0.94] text-[#f6f1e7] drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)]">
                E quando o céu muda de cor,
                <br />
                <span className="italic font-medium text-[#e5ba53]">
                  o resto pode esperar.
                </span>
              </h2>
            </div>

            <a
              href={buildWhatsAppUrl(
                'Olá! Vi o site do Espaço Xodó do Papai e gostaria de consultar datas e valores disponíveis.'
              )}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#e5ba53] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#11211a] transition hover:bg-[#f0ca6d]"
            >
              Reservar Minha Data
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Bottom Cinema Progress Track */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex items-center px-6 pb-3 md:px-14">
          <div className="h-[2px] flex-1 overflow-hidden bg-white/20">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0 bg-[#e5ba53]"
            />
          </div>
          <span
            ref={pctLabelRef}
            className="ml-4 font-mono-meta text-[10px] tracking-[0.2em] text-[#f6f1e7]/75"
          >
            00%
          </span>
        </div>
      </div>
    </section>
  );
}
