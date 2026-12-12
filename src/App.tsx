import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams, type Location } from 'react-router';
import { Footer } from './components/Footer';
import { Nav } from './components/Nav';
import { Preloader, shouldShowPreloader } from './components/Preloader';
import { finishIntro } from './lib/loading';
import { ReaderModal } from './components/ReaderModal';
import { editionBySlug } from './content/editions';
import { gsap, ScrollTrigger } from './design/gsap';
import { dur, gsapEase } from './design/motion';
import { LenisProvider, useLenis } from './lib/lenis';
import About from './routes/About';
import Editions from './routes/Editions';
import Heads from './routes/Heads';
import Journal from './routes/Journal';
import NotFound from './routes/NotFound';

type BgState = { background?: Location } | null;

function ReaderRoute() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const edition = editionBySlug(slug);
  const hasBackground = Boolean((location.state as BgState)?.background);
  const close = useCallback(() => {
    if (hasBackground) navigate(-1);
    else navigate('/editions', { replace: true });
  }, [hasBackground, navigate]);
  if (!edition) return <Navigate to="/editions" replace />;
  return <ReaderModal edition={edition} onClose={close} />;
}

/** Obsidian curtain wipe + scroll reset + focus move on page change (design-system.md §6.2). */
function PageTransition({ pageKey }: { pageKey: string }) {
  const curtain = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const lenis = useLenis();

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);
    const heading = document.getElementById('page-title');
    heading?.focus({ preventScroll: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
    const el = curtain.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.fromTo(el, { clipPath: 'inset(0% 0% 0% 0%)', visibility: 'visible' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: dur[3], ease: gsapEase.inOut, onComplete: () => gsap.set(el, { visibility: 'hidden' }) });
    return () => {
      tween.kill();
    };
  }, [pageKey, lenis]);

  return <div ref={curtain} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] bg-bg" style={{ visibility: 'hidden' }} />;
}

function Shell() {
  const location = useLocation();
  const background = (location.state as BgState)?.background;
  const isReader = /^\/editions\/[^/]+\/?$/.test(location.pathname);
  // Behind the reader, show the page it was opened from — or Editions for a direct deep link.
  const pageLocation = background ?? (isReader ? { ...location, pathname: '/editions' } : location);

  const [intro, setIntro] = useState(shouldShowPreloader);
  const endIntro = useCallback(() => setIntro(false), []);
  useEffect(() => {
    document.documentElement.classList.add('js-motion');
    if (!intro) finishIntro();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <a href="#content" className="sr-only z-[200] rounded-pill bg-accent px-5 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Nav />
      <PageTransition pageKey={pageLocation.pathname} />
      <main id="content" className="relative z-10">
        <Routes location={pageLocation}>
          <Route path="/" element={<Journal />} />
          <Route path="/editions" element={<Editions />} />
          <Route path="/heads" element={<Heads />} />
          <Route path="/masthead" element={<Navigate to="/heads" replace />} />
          <Route path="/team" element={<Navigate to="/heads" replace />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {isReader && (
        <Routes>
          <Route path="/editions/:slug" element={<ReaderRoute />} />
        </Routes>
      )}
      <div className="grain" aria-hidden="true" />
      {intro && <Preloader onDone={endIntro} />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LenisProvider>
        <Shell />
      </LenisProvider>
    </BrowserRouter>
  );
}
