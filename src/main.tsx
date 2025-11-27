import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppMVP from './AppMVP.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppMVP />
  </StrictMode>
);

console.log('✅ Diretrix MVP initialized - Mobile-First Seller App');
