import { useEffect, useRef, useState } from 'react';
import type { Edition } from '../content/editions';
import { seasonLabel } from '../content/editions';
import { useLenis } from '../lib/lenis';
import { trapFocus } from './Nav';
import { ButtonA, IconClose, IconExternal } from './ui';

/**
 * Full-screen magazine reader (spec E5): iframe + spinner + close.
 * Esc, the close button and browser Back all close it; focus is trapped and returned.
 */
export function ReaderModal({ edition, onClose }: { edition: Edition; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) trapFocus(e, ref.current);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      lenis?.start();
      prev?.focus?.();
    };
  }, [onClose, lenis]);

  const url = edition.reader.url;
  const titleId = `reader-title-${edition.slug}`;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[100] flex flex-col bg-bg/95 backdrop-blur-sm [animation:reader-in_var(--dur-3)_var(--ease-cine)]"
    >
      <style>{`@keyframes reader-in{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion: reduce){[role=dialog]{animation:none!important}}`}</style>
      <div className="container-page flex min-h-[var(--nav-h)] items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-subtle">{seasonLabel(edition)}</p>
          <h2 id={titleId} className="truncate font-display text-h3 text-text">
            {edition.title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-[44px] items-center gap-2 rounded-pill border border-line-strong px-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-text transition-colors duration-1 hover:bg-surface-2 sm:inline-flex"
          >
            Open in new tab <IconExternal width={16} height={16} />
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="inline-flex size-[44px] items-center justify-center rounded-pill bg-text text-bg transition-transform duration-1 ease-cine hover:scale-105"
          >
            <IconClose />
          </button>
        </div>
      </div>
      <div className="container-page flex-1 pb-5">
        <div className="relative h-full overflow-hidden rounded-md border border-line bg-surface-1">
          {edition.reader.type === 'embed' ? (
            <>
              {!loaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4" role="status">
                  <span className="spinner size-[32px] rounded-full border-2 border-line-strong border-t-accent" aria-hidden="true" />
                  <span className="eyebrow text-subtle">Opening {edition.title}…</span>
                </div>
              )}
              <iframe
                src={url}
                title={`${edition.title} — magazine reader`}
                className="relative h-full w-full"
                allow="fullscreen"
                allowFullScreen
                loading="eager"
                onLoad={() => setLoaded(true)}
              />
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-5 p-7 text-center">
              <p className="measure-narrow text-lead text-muted">This edition is hosted on Yumpu and opens in a new tab.</p>
              <ButtonA href={url} arrow>
                Read {edition.title}
              </ButtonA>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
