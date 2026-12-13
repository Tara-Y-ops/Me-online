import { ComponentPreview } from './screens/ComponentPreview';
import { loadCollection } from './remote/collection';
import { registerPersonalQuests } from './game/quests';
// App entry point: mounts the root React component into index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { syncToServer } from './remote/sync';
import { loadLanguage } from './storage/language';
import { getAnonymousId } from './storage/localStore';
import { setLanguage } from './text';
import './styles/index.css';

const preview = import.meta.env.DEV && new URLSearchParams(location.search).has('components');

// Show the language the player picked last time (Chinese by default).
setLanguage(loadLanguage());
registerPersonalQuests(loadCollection().quests);

// Give this device its anonymous ID on first open (PRD FR-9.2).
if (!preview) getAnonymousId();
// Upload anything not uploaded yet, in the background; the app does not wait.
// Also retry when the phone comes back online (NFR-3).
if (!preview) syncToServer();
if (!preview) window.addEventListener('online', syncToServer);

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    {preview ? <ComponentPreview /> : <App />}
  </StrictMode>,
);
