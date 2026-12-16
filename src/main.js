import './styles.css';
import { env } from './config/env.js';
import { ProviderRegistry } from './providers/registry.js';
import { createYouTubeProvider } from './providers/youtube.js';
import { createAudiusProvider } from './providers/audius.js';
import { Player } from './player/Player.js';
import { bindMediaSession } from './player/mediaSession.js';
import { FavoritesService } from './services/favorites.js';
import { HistoryService } from './services/history.js';
import { mountPlayerPanel } from './ui/playerPanel.js';
import { mountNav } from './ui/nav.js';
import { toast } from './ui/toast.js';
import { routes, DEFAULT_ROUTE } from './pages/index.js';

async function boot() {
  const registry = new ProviderRegistry();
  registry.register(createYouTubeProvider({ apiKey: env.ytApiKey }));
  registry.register(createAudiusProvider({ appName: env.appName }));

  const favorites = new FavoritesService();
  const history = new HistoryService();
  await favorites.init();

  const ctx = { registry, player: null, favorites, history, toast, playerUI: null };
  const playerPanel = document.getElementById('player-panel');

  // Mount playerPanel first so #yt-mount exists in the DOM before Player initializes
  const player = new Player({ registry, youtubeMount: null });
  ctx.player = player;
  ctx.playerUI = mountPlayerPanel(playerPanel, ctx);
  player.youtubeMount = document.getElementById('yt-mount');

  player.on('trackstart', (track) => history.add(track));
  bindMediaSession(player);

  const setActive = mountNav(document.getElementById('nav'));

  const view = document.getElementById('view');
  let unmount = null;
  function navigate() {
    const hash = routes[location.hash] ? location.hash : DEFAULT_ROUTE;
    unmount?.();
    view.innerHTML = '';
    view.classList.remove('hm-page-enter');
    void view.offsetWidth;
    view.classList.add('hm-page-enter');
    unmount = routes[hash](view, ctx);
    view.scrollTop = 0;
    setActive(hash);
  }
  window.addEventListener('hashchange', navigate);
  navigate();

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((err) => console.warn('Service worker registration failed', err));
  }
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('view').textContent = 'The app failed to start. Check the console for details.';
});
