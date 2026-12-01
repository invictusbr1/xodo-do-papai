import type { CSSProperties } from 'react';

const SNOWFLAKES = [
  { left: '4%', size: 11, duration: '13s', delay: '-2s', drift: '28px', opacity: 0.65, char: '❄' },
  { left: '12%', size: 8, duration: '16s', delay: '-8s', drift: '-22px', opacity: 0.5, char: '✦' },
  { left: '21%', size: 13, duration: '14s', delay: '-4s', drift: '34px', opacity: 0.6, char: '❄' },
  { left: '30%', size: 9, duration: '18s', delay: '-11s', drift: '-18px', opacity: 0.55, char: '•' },
  { left: '41%', size: 12, duration: '15s', delay: '-1s', drift: '26px', opacity: 0.6, char: '❄' },
  { left: '52%', size: 8, duration: '17s', delay: '-6s', drift: '-26px', opacity: 0.5, char: '✦' },
  { left: '63%', size: 13, duration: '13.5s', delay: '-9s', drift: '30px', opacity: 0.65, char: '❄' },
  { left: '74%', size: 9, duration: '16.5s', delay: '-3s', drift: '-20px', opacity: 0.55, char: '•' },
  { left: '84%', size: 12, duration: '14.5s', delay: '-12s', drift: '24px', opacity: 0.6, char: '❄' },
  { left: '93%', size: 10, duration: '15.5s', delay: '-5s', drift: '-28px', opacity: 0.55, char: '✦' },
] as const;

const FAIRY_LIGHTS = [
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '2.6s', delay: '0s' },
  { color: '#d9464f', glow: 'rgba(217,70,79,0.85)', duration: '3.1s', delay: '0.4s' },
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '2.8s', delay: '0.8s' },
  { color: '#4ade80', glow: 'rgba(74,222,128,0.75)', duration: '3.3s', delay: '1.1s' },
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '2.5s', delay: '0.2s' },
  { color: '#d9464f', glow: 'rgba(217,70,79,0.85)', duration: '3.0s', delay: '0.7s' },
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '2.7s', delay: '1.3s' },
  { color: '#4ade80', glow: 'rgba(74,222,128,0.75)', duration: '3.2s', delay: '0.5s' },
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '2.9s', delay: '0.9s' },
  { color: '#d9464f', glow: 'rgba(217,70,79,0.85)', duration: '2.6s', delay: '1.5s' },
  { color: '#f6dfa0', glow: 'rgba(246,223,160,0.85)', duration: '3.4s', delay: '0.3s' },
  { color: '#4ade80', glow: 'rgba(74,222,128,0.75)', duration: '2.8s', delay: '1.0s' },
] as const;

export function ChristmasSnowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake absolute top-0 select-none text-gold-light drop-shadow-[0_0_6px_rgba(246,223,160,0.7)]"
          style={
            {
              left: flake.left,
              fontSize: `${flake.size}px`,
              '--flake-duration': flake.duration,
              '--flake-delay': flake.delay,
              '--flake-drift': flake.drift,
              '--flake-opacity': flake.opacity,
            } as CSSProperties
          }
        >
          {flake.char}
        </span>
      ))}
    </div>
  );
}

export function ChristmasGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex h-4 w-full items-center justify-around overflow-hidden border-b border-gold/25 bg-teal-dark/95 px-2"
    >
      {/* Fio sutil do cordão */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-gold/25" />
      {FAIRY_LIGHTS.map((bulb, idx) => (
        <span
          key={idx}
          className="fairy-bulb relative z-10 h-2 w-2 rounded-full"
          style={
            {
              backgroundColor: bulb.color,
              boxShadow: `0 0 8px 2px ${bulb.glow}`,
              '--bulb-duration': bulb.duration,
              '--bulb-delay': bulb.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
