import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/app.css';
import { detectTier } from './lib/gpu';
import { expect, track } from './lib/loading';

// Real loading work behind the preloader counter
track('fonts', Promise.all([
  document.fonts.load('300 1em "Fraunces Variable"'),
  document.fonts.load('italic 300 1em "Fraunces Variable"'),
  document.fonts.load('400 1em "Inter Variable"'),
]), 2);
track('gpu', detectTier(), 1);
if (location.pathname === '/') expect('hero', 4);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
