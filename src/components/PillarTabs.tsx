import { useRef, useState, type KeyboardEvent } from 'react';
import { pillars } from '../content/pillars';

/**
 * Club-wing switcher (spec §5.1). Plain DOM in Milestone 2; Milestone 3 drives the 3D camera from `onChange`.
 * WAI-ARIA tabs with automatic activation (arrow keys, Home, End).
 */
export function PillarTabs({ onChange }: { onChange?: (id: string) => void }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number, focus = false) => {
    setActive(i);
    onChange?.(pillars[i].id);
    if (focus) refs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = pillars.length;
    const map: Record<string, number> = { ArrowRight: (active + 1) % n, ArrowLeft: (active - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in map) {
      e.preventDefault();
      select(map[e.key], true);
    }
  };

  const p = pillars[active];
  return (
    <div className="mt-8">
      <div role="tablist" aria-label="Club wings" className="flex flex-wrap gap-2" onKeyDown={onKey}>
        {pillars.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${x.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            className={`min-h-[44px] rounded-pill border px-5 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors duration-1 ease-cine ${i === active ? 'border-accent bg-accent text-on-accent' : 'border-line text-muted hover:border-line-strong hover:text-text'}`}
          >
            <span className="font-display normal-case italic tracking-normal">{x.kicker}</span> · {x.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${p.id}`} aria-labelledby={`tab-${p.id}`} tabIndex={0} className="measure-narrow mt-5 rounded-md">
        <p key={p.id} className="text-body text-muted [animation:pillar-in_var(--dur-3)_var(--ease-cine)]">
          {p.body}
        </p>
      </div>
    </div>
  );
}
