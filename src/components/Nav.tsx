import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { nav, site } from '../content/site';
import { useLenis } from '../lib/lenis';
import { IconArrowRight, IconClose, IconMenu, buttonClass } from './ui';

function Brand() {
  return (
    <Link to="/" aria-label={`${site.name} — home`} className="group flex items-center gap-3 rounded-md">
      <img src="/q-n-s.webp" alt="" width={40} height={40} className="size-[40px] object-contain transition-transform duration-3 ease-cine group-hover:scale-110" />
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-display text-[1.125rem] font-semibold tracking-wide text-text">{site.name}</span>
        <span className="eyebrow mt-1 text-[10px] text-subtle">{site.established}</span>
      </span>
    </Link>
  );
}

export function Nav() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 240 && y > last.current);
      last.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-3 ease-cine ${hidden && !open ? '-translate-y-full' : 'translate-y-0'} ${scrolled ? 'bg-bg/70 backdrop-blur-md' : 'bg-transparent'}`}
      >
        <nav aria-label="Primary" className="container-page flex h-[var(--nav-h)] items-center justify-between gap-5">
          <Brand />
          <ul className="hidden items-center gap-1 rounded-pill border border-line bg-surface-1/70 px-2 py-1 backdrop-blur-md md:flex">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative flex min-h-[44px] items-center px-5 text-[12px] font-semibold uppercase tracking-[0.18em] transition-colors duration-1 ease-cine ${isActive ? 'text-text' : 'text-muted hover:text-text'}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-[6px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent transition-[opacity,transform] duration-2 ease-cine ${isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <a href={site.mailto} className={`${buttonClass('ghost', 'min-h-[44px] px-5 text-[12px] max-md:hidden')}`}>
            Submit <IconArrowRight width={16} height={16} className="transition-transform duration-1 ease-cine group-hover:translate-x-1" />
          </a>
          <button
            type="button"
            className="inline-flex size-[44px] items-center justify-center rounded-pill border border-line text-text md:hidden!"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <IconMenu />
          </button>
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    el.querySelector<HTMLElement>('button, a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') trapFocus(e, el);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      lenis?.start();
      prev?.focus();
    };
  }, [open, onClose, lenis]);

  return (
    <div
      id="mobile-menu"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      hidden={!open}
      className="fixed inset-0 z-[60] flex flex-col bg-bg px-5 pb-7 md:hidden!"
    >
      <div className="flex h-[var(--nav-h)] items-center justify-end">
        <button type="button" onClick={onClose} aria-label="Close menu" className="inline-flex size-[44px] items-center justify-center rounded-pill border border-line text-text">
          <IconClose />
        </button>
      </div>
      <ul className="mt-7 flex flex-1 flex-col gap-4">
        {nav.map((item, i) => (
          <li key={item.to} style={{ transitionDelay: `${i * 80}ms` }} className={`transition-[opacity,transform] duration-3 ease-cine ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `flex items-baseline gap-4 font-display text-[clamp(2.5rem,12vw,4rem)] leading-none ${isActive ? 'text-text' : 'text-muted'}`}
            >
              {({ isActive }) => (
                <>
                  <span className={`h-2 w-2 shrink-0 self-center rounded-full ${isActive ? 'bg-accent' : 'bg-transparent'}`} aria-hidden="true" />
                  {item.mobileLabel ?? item.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
      <a href={site.mailto} className={buttonClass('primary', 'w-full')}>
        Submit Your Work <IconArrowRight width={16} height={16} />
      </a>
    </div>
  );
}

export function trapFocus(e: KeyboardEvent, container: HTMLElement) {
  const items = [...container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.hasAttribute('hidden'));
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
