import { ButtonLink, Eyebrow } from '../components/ui';
import { useDocumentMeta } from '../lib/hooks';

export default function NotFound() {
  useDocumentMeta('Page not found');
  return (
    <section aria-labelledby="page-title" className="container-page flex min-h-[80svh] flex-col items-center justify-center pt-[var(--nav-h)] text-center">
      <Eyebrow>Error 404</Eyebrow>
      <h1 id="page-title" tabIndex={-1} className="font-opsz-max mt-5 font-display text-display text-text">
        A page left blank.
      </h1>
      <p className="measure-narrow mt-6 text-lead text-muted">This page isn’t in any of our editions. Let’s take you back to the front page.</p>
      <ButtonLink to="/" arrow className="mt-7">
        Back to the Journal
      </ButtonLink>
    </section>
  );
}
