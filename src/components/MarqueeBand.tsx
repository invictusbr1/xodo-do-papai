import { MARQUEE_ITEMS } from '../data/siteData';

export function MarqueeBand() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Destaques do Espaço Xodó do Papai"
      className="marquee-wrapper overflow-hidden border-y border-sage-border bg-sage py-3.5"
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="text-xs font-semibold tracking-[0.22em] text-leaf uppercase sm:text-[13px]">
              {item}
            </span>
            <span aria-hidden="true" className="text-sm text-ochre">
              ✳
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
