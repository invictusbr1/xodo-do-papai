import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

/* =========================================================================
   1. KineticText — Animação 3D letra por letra (100% GPU: opacity/transform)
   ========================================================================= */
interface KineticTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  inView?: boolean;
  interactive?: boolean;
}

export function KineticText({
  text,
  className = '',
  delay = 0,
  stagger = 0.014,
  inView = true,
  interactive = true,
}: KineticTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  let charCounter = 0;

  return (
    <span className="inline-block [perspective:900px]">
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((char, cIdx) => {
            const index = charCounter++;
            const charDelay = delay + index * stagger;

            return (
              <motion.span
                key={`${wIdx}-${cIdx}-${char}`}
                initial={{
                  opacity: 0,
                  y: 28,
                  rotateX: -65,
                  scale: 0.9,
                }}
                {...(inView
                  ? {
                      whileInView: {
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        scale: 1,
                      },
                      viewport: { once: true, amount: 0.05 },
                    }
                  : {
                      animate: {
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        scale: 1,
                      },
                    })}
                whileHover={
                  interactive
                    ? {
                        y: -5,
                        scale: 1.12,
                        transition: { type: 'spring', stiffness: 440, damping: 16 },
                      }
                    : undefined
                }
                transition={{
                  duration: 0.4,
                  delay: charDelay,
                  ease: EASE_CINEMA,
                }}
                style={{ transformOrigin: '50% 85%' }}
                className={`inline-block will-change-transform ${className}`}
              >
                {char}
              </motion.span>
            );
          })}
          {wIdx < words.length - 1 && (
            <span className="inline-block">&nbsp;</span>
          )}
        </span>
      ))}
    </span>
  );
}

/* =========================================================================
   2. TiltCard3D — Inclinação 3D real + reflexo de sol seguindo o cursor
   ========================================================================= */
interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
}

export function TiltCard3D({
  children,
  className = '',
  intensity = 8,
  glare = true,
}: TiltCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  const springX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(springY, [0, 1], [intensity, -intensity]);
  const rotateY = useTransform(springX, [0, 1], [-intensity, intensity]);
  const glareBg = useTransform([springX, springY], ([x, y]: number[]) => {
    const px = Math.round((x ?? 0.5) * 100);
    const py = Math.round((y ?? 0.5) * 100);
    return `radial-gradient(circle at ${px}% ${py}%, rgba(255,235,178,0.28) 0%, rgba(255,235,178,0) 58%)`;
  });

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set((e.clientX - rect.left) / rect.width);
    rawY.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setHovered(false);
    rawX.set(0.5);
    rawY.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        ref={cardRef}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] mix-blend-screen"
          />
        )}
      </motion.div>
    </div>
  );
}

/* =========================================================================
   3. MagneticButton — Atração magnética suave ao cursor
   ========================================================================= */
interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.24,
}: MagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 18 });
  const springY = useSpring(y, { stiffness: 300, damping: 18 });

  if (prefersReducedMotion) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* =========================================================================
   4. AmbientSunParticles — Partículas douradas flutuantes (poeira de sol)
   ========================================================================= */
const PARTICLES = [
  { left: '8%', top: '18%', size: 5, duration: 7.5, delay: 0 },
  { left: '19%', top: '72%', size: 4, duration: 9.2, delay: 1.1 },
  { left: '31%', top: '34%', size: 6, duration: 8.4, delay: 0.4 },
  { left: '46%', top: '82%', size: 3.5, duration: 10.1, delay: 1.8 },
  { left: '58%', top: '22%', size: 5.5, duration: 7.8, delay: 0.7 },
  { left: '69%', top: '64%', size: 4.5, duration: 9.5, delay: 2.2 },
  { left: '79%', top: '28%', size: 6, duration: 8.1, delay: 1.3 },
  { left: '89%', top: '76%', size: 4, duration: 10.5, delay: 0.2 },
] as const;

export function AmbientSunParticles() {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -32, -8, -40, 0],
            x: [0, 10, -8, 6, 0],
            opacity: [0.15, 0.8, 0.35, 0.85, 0.15],
            scale: [0.85, 1.3, 0.9, 1.2, 0.85],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-gold-light shadow-[0_0_10px_rgba(243,213,143,0.85)]"
        />
      ))}
    </div>
  );
}

/* =========================================================================
   5. CursorAura — Aura solar suave seguindo o cursor em desktop
   ========================================================================= */
export function CursorAura() {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const x = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const y = useSpring(mouseY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX.set(e.clientX - 180);
      mouseY.set(e.clientY - 180);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReducedMotion, mouseX, mouseY]);

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden overflow-hidden lg:block"
    >
      <motion.div
        style={{ x, y }}
        className="h-[360px] w-[360px] rounded-full opacity-28 blur-3xl will-change-transform"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(234,196,108,0.58) 0%, rgba(7,95,97,0.18) 45%, rgba(234,196,108,0) 70%)',
          }}
        />
      </motion.div>
    </div>
  );
}

/* =========================================================================
   6. CinematicCursor — Cursor editorial contextual (desktop pointer: fine)
   ========================================================================= */
type CursorMode = 'default' | 'pointer' | 'ampliar';

export function CinematicCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="ampliar"]')) {
        setMode('ampliar');
      } else if (target.closest('a, button, [role="button"], input, select')) {
        setMode('pointer');
      } else {
        setMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  if (!enabled || prefersReducedMotion) return null;

  const isAmpliar = mode === 'ampliar';
  const isPointer = mode === 'pointer';

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: isAmpliar ? 1 : isPointer ? 1.45 : 1,
      }}
      transition={{ duration: 0.2, ease: EASE_CINEMA }}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 will-change-transform lg:flex"
    >
      {isAmpliar ? (
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-deep-brown/85 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-gold-light uppercase shadow-lg backdrop-blur-md"
        >
          ✦ Ampliar
        </motion.span>
      ) : (
        <span
          className={`block rounded-full border transition-colors duration-200 ${
            isPointer
              ? 'h-7 w-7 border-gold bg-gold/18'
              : 'h-4 w-4 border-gold/75 bg-transparent'
          }`}
        />
      )}
    </motion.div>
  );
}

/* =========================================================================
   7. LiquidGlassSurface — Iluminação especular seguindo o cursor sem re-render
   ========================================================================= */
interface LiquidGlassSurfaceProps {
  children: ReactNode;
  variant?: 'dark' | 'light';
  className?: string;
}

export function LiquidGlassSurface({
  children,
  variant = 'light',
  className = '',
}: LiquidGlassSurfaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
    ref.current.style.setProperty('--lg-active', '1');
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--lg-active', '0');
  };

  const variantClass = variant === 'dark' ? 'liquid-glass-dark' : 'liquid-glass-light';

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`${variantClass} ${className}`}
    >
      {children}
    </div>
  );
}

/* =========================================================================
   8. ScrollParallaxImage — Parallax contínuo guiado pelo scroll (100% GPU)
   ========================================================================= */
interface ScrollParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  range?: number;
}

export function ScrollParallaxImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  range = 18,
}: ScrollParallaxImageProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-range, range]
  );

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${aspectClass}`}>
      <motion.img
        style={{ y, scale: prefersReducedMotion ? 1 : 1.12 }}
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 will-change-transform ${className}`}
      />
    </div>
  );
}

/* =========================================================================
   9. WaterSurfaceOverlay — Cáusticas solares, ondulação e cintilação na água
      100% GPU (transform + opacity), zero re-render, respeita reduced-motion.
   ========================================================================= */
const WATER_SPARKLES = [
  { left: '18%', top: '62%', size: 4, dur: '2.8s', delay: '0s' },
  { left: '34%', top: '74%', size: 5, dur: '3.4s', delay: '0.6s' },
  { left: '52%', top: '66%', size: 4.5, dur: '3.0s', delay: '1.1s' },
  { left: '68%', top: '78%', size: 3.5, dur: '2.6s', delay: '0.3s' },
  { left: '79%', top: '68%', size: 5, dur: '3.6s', delay: '1.5s' },
  { left: '43%', top: '84%', size: 4, dur: '3.1s', delay: '0.9s' },
] as const;

export function WaterSurfaceOverlay() {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="water-mask pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* Camada 1: Cáusticas líquidas em movimento (ondas orgânicas) */}
      <div
        className="water-caustics-1 absolute -inset-6 opacity-45 mix-blend-screen"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 38% 18% at 22% 68%, rgba(165, 243, 252, 0.55), transparent 65%), radial-gradient(ellipse 42% 20% at 68% 76%, rgba(254, 243, 199, 0.45), transparent 65%), radial-gradient(ellipse 34% 16% at 48% 58%, rgba(125, 211, 252, 0.42), transparent 62%)',
        }}
      />

      {/* Camada 2: Contra-onda luminosa (profundidade na piscina) */}
      <div
        className="water-caustics-2 absolute -inset-6 opacity-38 mix-blend-soft-light"
        style={{
          backgroundImage:
            'repeating-radial-gradient(ellipse 26% 10% at 50% 72%, rgba(255, 255, 255, 0.34) 0px, rgba(165, 243, 252, 0.14) 16px, transparent 34px)',
        }}
      />

      {/* Camada 3: Reflexo de superfície (onda de brilho deslizando na água) */}
      <div
        className="water-sheen absolute inset-y-0 left-0 w-2/5 mix-blend-screen"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(224, 247, 250, 0.28) 45%, rgba(255, 248, 220, 0.34) 55%, transparent 100%)',
        }}
      />

      {/* Camada 4: Brilhos cintilantes do sol na superfície da água */}
      {WATER_SPARKLES.map((s, idx) => (
        <span
          key={idx}
          className="water-sparkle absolute rounded-full bg-white shadow-[0_0_10px_2px_rgba(186,230,253,0.85)]"
          style={
            {
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              '--sp-dur': s.dur,
              '--sp-delay': s.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
