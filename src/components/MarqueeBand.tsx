import { MARQUEE_ITEMS } from '../data/siteData';

const SECOND_ROW = [
  'PISCINA & PALMEIRAS',
  'JARDINS TROPICAIS',
  'SINUCA & CONVERSA',
  'VARANDA AO ENTARDECER',
  'XERÉM · DUQUE DE CAXIAS',
  'DÁ VONTADE DE FICAR MAIS UM POUCO',
] as const;

export function MarqueeBand() {
  const row1 = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const row2 = [...SECOND_ROW, ...SECOND_ROW];

  return (
    <div
      aria-label="Destaques do Espaço Xodó do Papai"
      className="marquee-wrapper space-y-2 overflow-hidden border-y border-sage-border bg-sage py-3.5"
    >
      {/* Linha 1 para a esquerda */}
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {row1.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="text-xs font-bold tracking-[0.22em] text-leaf uppercase sm:text-[13px]">
              {item}
            </span>
            <span aria-hidden="true" className="text-sm text-ochre">
              ✳
            </span>
          </div>
        ))}
      </div>

      {/* Linha 2 em direção oposta (efeito cinético duplo) */}
      <div className="animate-marquee-reverse flex items-center gap-8 whitespace-nowrap opacity-75">
        {row2.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-display text-sm font-semibold tracking-[0.16em] text-ink italic sm:text-base">
              {item}
            </span>
            <span aria-hidden="true" className="text-xs text-teal">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
