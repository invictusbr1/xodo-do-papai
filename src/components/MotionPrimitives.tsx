import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

/* =========================================================================
   1. KineticText — Animação 3D letra por letra (ou palavra por palavra)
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
  stagger = 0.028,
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
    <span className={`inline-block [perspective:900px] ${className}`}>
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
                  y: 36,
                  rotateX: -72,
                  scale: 0.88,
                  filter: 'blur(6px)',
                }}
                {...(inView
                  ? {
                      whileInView: {
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        scale: 1,
                        filter: 'blur(0px)',
                      },
                      viewport: { once: true, amount: 0.25 },
                    }
                  : {
                      animate: {
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        scale: 1,
                        filter: 'blur(0px)',
                      },
                    })}
                whileHover={
                  interactive
                    ? {
                        y: -5,
                        scale: 1.12,
                        color: '#f3d58f',
                        transition: { type: 'spring', stiffness: 460, damping: 16 },
                      }
                    : undefined
                }
                transition={{
                  duration: 0.65,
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
   3. MagneticButton — Atração magnética suave ao cursor + brilho deslizante
   ========================================================================= */
interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.26,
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
  { left: '94%', top: '42%', size: 5, duration: 8.9, delay: 1.6 },
  { left: '14%', top: '48%', size: 3.5, duration: 11.0, delay: 2.5 },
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
            y: [0, -34, -8, -44, 0],
            x: [0, 12, -10, 8, 0],
            opacity: [0.15, 0.85, 0.35, 0.9, 0.15],
            scale: [0.8, 1.35, 0.9, 1.25, 0.8],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-gold-light shadow-[0_0_12px_rgba(243,213,143,0.9)]"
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
        className="h-[360px] w-[360px] rounded-full opacity-30 blur-3xl"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(234,196,108,0.6) 0%, rgba(7,95,97,0.2) 45%, rgba(234,196,108,0) 70%)',
          }}
        />
      </motion.div>
    </div>
  );
}
