import { useEffect, useState } from 'react';
import { site } from '../content/site';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Sets <title>, meta description and canonical for the current route. */
export function useDocumentMeta(title: string | null, description: string = site.description, path = '/') {
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : site.name;
    const set = (sel: string, attr: string, value: string) => {
      const el = document.head.querySelector(sel);
      if (el) el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', document.title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', site.url + path);
    set('link[rel="canonical"]', 'href', site.url + path);
  }, [title, description, path]);
}
