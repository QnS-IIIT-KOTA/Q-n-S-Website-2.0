import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type SVGProps } from 'react';
import { Link, type LinkProps } from 'react-router';

/* ---------- Icons (Lucide paths, 1.5 stroke) ---------- */
const Svg = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    {children}
  </svg>
);
export const IconArrowRight = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Svg>);
export const IconArrowLeft = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></Svg>);
export const IconExternal = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Svg>);
export const IconMenu = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></Svg>);
export const IconClose = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>);
export const IconMail = (p: SVGProps<SVGSVGElement>) => (<Svg {...p}><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></Svg>);

/* ---------- Buttons ---------- */
type Variant = 'primary' | 'ghost';
const base =
  'group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-pill px-6 text-[13px] font-semibold uppercase tracking-[0.16em] transition-[background-color,border-color,color,transform] duration-1 ease-cine active:scale-[0.98] select-none';
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-press',
  ghost: 'border border-line-strong text-text hover:border-text hover:bg-surface-2',
};
export const buttonClass = (v: Variant = 'primary', extra = '') => `${base} ${variants[v]} ${extra}`;

const Arrow = ({ external }: { external?: boolean }) =>
  external ? (
    <IconExternal width={16} height={16} className="transition-transform duration-1 ease-cine group-hover:translate-x-1" />
  ) : (
    <IconArrowRight width={16} height={16} className="transition-transform duration-1 ease-cine group-hover:translate-x-1" />
  );

export function Button({ variant = 'primary', arrow, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; arrow?: boolean }) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...p}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}

export function ButtonLink({ variant = 'primary', arrow, children, className = '', ...p }: LinkProps & { variant?: Variant; arrow?: boolean }) {
  return (
    <Link className={buttonClass(variant, className)} {...p}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

/** For mailto: and external URLs. External http(s) links open in a new tab safely. */
export const ButtonA = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; arrow?: boolean }>(function ButtonA({ variant = 'primary', arrow, children, className = '', href = '', ...p }, ref) {
  const external = /^https?:/.test(href);
  return (
    <a ref={ref} href={href} className={buttonClass(variant, className)} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...p}>
      {children}
      {arrow && <Arrow external={external} />}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
});

/** Inline text link: ivory with a growing underline — never orange. */
export function TextLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      className={`bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-bottom-left bg-no-repeat [background-size:30%_1px] transition-[background-size] duration-2 ease-cine hover:[background-size:100%_1px] ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export function Eyebrow({ children, className = '', as: Tag = 'p' }: { children: ReactNode; className?: string; as?: 'p' | 'span' | 'div' }) {
  return <Tag className={`eyebrow text-subtle ${className}`}>{children}</Tag>;
}
