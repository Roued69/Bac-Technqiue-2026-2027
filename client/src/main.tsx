import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './theme.css';
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
const root = document.getElementById('root');
if (!root) throw new Error('Missing academy root');
createRoot(root).render(<StrictMode><QueryClientProvider client={queryClient}><App /></QueryClientProvider></StrictMode>);
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const base = new URL(import.meta.env.BASE_URL, window.location.href);
    navigator.serviceWorker.register(new URL('sw.js', base)).catch(() => {});
  });
}
