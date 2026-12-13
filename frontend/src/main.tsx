// App entry point: mounts the root React component into index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { addQuests } from './game/quests';
import { syncToServer } from './remote/sync';
import { loadAiQuests } from './storage/aiQuests';
import { loadLanguage } from './storage/language';
import { getAnonymousId } from './storage/localStore';
import { setLanguage } from './text';
import './styles/index.css';

// Show the language the player picked last time (Chinese by default).
setLanguage(loadLanguage());

// Put this player's saved AI quests in the quest bank before anything draws
// from it (PRD v2 FR-12.2).
addQuests(loadAiQuests());

// Give this device its anonymous ID on first open (PRD FR-9.2).
getAnonymousId();
// Upload anything not uploaded yet, in the background; the app does not wait.
// Also retry when the phone comes back online (NFR-3).
syncToServer();
window.addEventListener('online', syncToServer);

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
