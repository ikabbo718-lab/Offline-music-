import { icon } from './icons.js';
import { formatTime, safeUrl, trackKey } from '../utils/format.js';

const VOLUME_KEY = 'hm.volume';

export function mountPlayerPanel(root, { player, favorites, registry }) {
  const iconBtn =
    'hm-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-30';

  root.innerHTML = `
    <!-- MINI PLAYER BAR (visible when track loaded & collapsed) -->
    <div id="mini-bar" class="hidden border-t border-[#232733] bg-[#1C1F28] transition-opacity duration-200">
      <div class="h-0.5 w-full bg-[#262A36]">
        <div id="mp-progress" class="h-full w-0 bg-amber-400 transition-[width] duration-150"></div>
      </div>
      <div class="flex h-[58px] items-center gap-2.5 px-3">
        <button id="mp-expand" type="button" data-pp="expand" aria-label="Open player"
          class="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left">
          <div id="mp-art-wrap" class="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#262A36] text-[#71717A]">
            <img id="mp-art" alt="" class="hidden h-full w-full object-cover" />
            <span id="mp-art-fallback">${icon('musicNote', 'h-5 w-5')}</span>
          </div>
          <div class="min-w-0 flex-1">
            <p id="mp-title" class="truncate text-sm font-medium text-[#F4F4F5]">Nothing playing</p>
            <p id="mp-artist" class="truncate text-xs text-[#A1A1AA]">Pick a song to start</p>
          </div>
        </button>
        <button id="mp-fav" type="button" data-pp="fav" class="${iconBtn} max-[340px]:hidden" aria-label="Add to favorites"></button>
        <button id="mp-toggle" type="button" data-pp="toggle"
          class="hm-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#F4F4F5] disabled:opacity-30"
          aria-label="Play"></button>
        <button id="mp-next" type="button" data-pp="next" class="${iconBtn}" aria-label="Next"></button>
      </div>
    </div>

    <!-- EXPANDED IN-APP PLAYER (100dvh overlay) -->
    <div id="exp-shell" aria-hidden="true"
      class="fixed inset-0 z-40 hidden h-dvh flex-col bg-[#0A0B0E] pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] will-change-transform">
      <!-- Top Drag Handle & Header -->
      <div id="ep-header" class="flex shrink-0 flex-col items-center px-4 pb-1">
        <div class="mb-1 h-1 w-9 rounded-full bg-[#262A36]" aria-hidden="true"></div>
        <div class="flex w-full max-w-2xl items-center justify-between">
          <button id="ep-collapse" type="button" data-pp="collapse" class="${iconBtn}" aria-label="Minimize player">
            ${icon('collapse', 'h-6 w-6')}
          </button>
          <span id="ep-source" class="truncate px-2 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">Now Playing</span>
          <a href="#/queue" data-pp="collapse" class="${iconBtn}" aria-label="Open queue">
            ${icon('queue', 'h-5 w-5')}
          </a>
        </div>
      </div>

      <!-- Adaptive Body: Portrait (column) / Short Landscape (2-column) -->
      <div class="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col justify-between px-6 py-2 [@media(max-height:500px)_and_(orientation:landscape)]:flex-row [@media(max-height:500px)_and_(orientation:landscape)]:items-center [@media(max-height:500px)_and_(orientation:landscape)]:gap-6">
        <!-- Center Artwork / Video Stage -->
        <div id="ep-stage" class="flex min-h-0 flex-1 items-center justify-center py-2 [@media(max-height:500px)_and_(orientation:landscape)]:h-full [@media(max-height:500px)_and_(orientation:landscape)]:w-5/12 [@media(max-height:500px)_and_(orientation:landscape)]:flex-none">
          <div id="ep-art-box" class="relative flex aspect-square max-h-full w-full max-w-[min(78vw,340px)] items-center justify-center overflow-hidden rounded-2xl border border-[#232733] bg-[#13151B] text-[#71717A] transition-transform duration-200">
            <img id="ep-art" alt="" class="hidden h-full w-full object-cover" />
            <span id="ep-art-fallback">${icon('musicNote', 'h-16 w-16')}</span>
          </div>
          <!-- YouTube's terms require the player to stay visible while playing. -->
          <div id="video-dock" class="hidden w-full max-w-md overflow-hidden rounded-xl border border-[#232733] bg-black">
            <div id="yt-mount" class="relative aspect-video w-full"></div>
          </div>
        </div>

        <!-- Controls Stack -->
        <div id="ep-controls" class="flex shrink-0 flex-col gap-3 pb-2 [@media(max-height:500px)_and_(orientation:landscape)]:w-7/12">
          <!-- Title, Artist & Favorite -->
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0 flex-1">
              <p id="ep-title" class="truncate text-xl font-bold tracking-tight text-[#F4F4F5]">Nothing playing</p>
              <p id="ep-artist" class="truncate text-sm text-[#A1A1AA]">Pick a song to start</p>
            </div>
            <button id="ep-fav" type="button" data-pp="fav" class="${iconBtn}" aria-label="Add to favorites"></button>
          </div>

          <!-- Error Banner -->
          <div id="pp-error" role="alert" class="hidden items-center justify-between gap-2 rounded-xl border border-red-900/50 bg-red-950/60 px-3 py-2 text-xs text-red-300">
            <span id="pp-error-text" class="truncate"></span>
            <span class="flex shrink-0 gap-3 font-semibold">
              <button type="button" data-pp="retry" class="underline">Retry</button>
              <button type="button" data-pp="next" class="underline">Skip</button>
            </span>
          </div>

          <!-- Progress Scrubber -->
          <div>
            <div class="flex h-9 items-center">
              <input id="pp-seek" type="range" min="0" max="1000" value="0" step="1" disabled aria-label="Seek"
                class="hm-range w-full" />
            </div>
            <div class="flex justify-between text-xs tabular-nums text-[#A1A1AA]">
              <span id="pp-pos">0:00</span>
              <span id="pp-dur">0:00</span>
            </div>
          </div>

          <!-- Transport Controls -->
          <div class="flex items-center justify-between">
            <button id="ep-shuffle" type="button" data-pp="shuffle" class="${iconBtn} relative" aria-label="Shuffle" aria-pressed="false">
              ${icon('shuffle', 'h-5 w-5')}
              <span id="ep-shuffle-dot" class="absolute bottom-1.5 hidden h-1 w-1 rounded-full bg-amber-400"></span>
            </button>
            <button id="ep-prev" type="button" data-pp="prev" class="${iconBtn}" aria-label="Previous">
              ${icon('prev', 'h-7 w-7')}
            </button>
            <button id="pp-toggle" type="button" data-pp="toggle"
              class="hm-press flex h-15 w-15 items-center justify-center rounded-full bg-amber-400 text-[#0A0B0E] shadow-lg shadow-black/40 disabled:opacity-40"
              aria-label="Play"></button>
            <button id="ep-next" type="button" data-pp="next" class="${iconBtn}" aria-label="Next">
              ${icon('next', 'h-7 w-7')}
            </button>
            <button id="pp-repeat" type="button" data-pp="repeat" class="${iconBtn} relative" aria-label="Repeat off" aria-pressed="false">
              ${icon('repeat', 'h-5 w-5')}
              <span id="pp-repeat-one" class="absolute right-2 top-2 hidden text-[9px] font-bold text-amber-400">1</span>
            </button>
          </div>

          <!-- Volume (Desktop / Tablet) -->
          <div class="hidden items-center justify-center gap-3 pt-1 sm:flex">
            <span class="text-[#A1A1AA]">${icon('volume', 'h-4 w-4')}</span>
            <input id="pp-volume" type="range" min="0" max="100" step="1" aria-label="Volume" class="hm-range w-44" />
          </div>
        </div>
      </div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const el = {
    miniBar: $('#mini-bar'),
    mpProgress: $('#mp-progress'),
    mpArt: $('#mp-art'),
    mpArtFallback: $('#mp-art-fallback'),
    mpTitle: $('#mp-title'),
    mpArtist: $('#mp-artist'),
    mpFav: $('#mp-fav'),
    mpToggle: $('#mp-toggle'),
    mpNext: $('#mp-next'),
    mpExpand: $('#mp-expand'),

    expShell: $('#exp-shell'),
    epSource: $('#ep-source'),
    epArtBox: $('#ep-art-box'),
    epArt: $('#ep-art'),
    epArtFallback: $('#ep-art-fallback'),
    epTitle: $('#ep-title'),
    epArtist: $('#ep-artist'),
    epFav: $('#ep-fav'),
    epCollapse: $('#ep-collapse'),
    epShuffle: $('#ep-shuffle'),
    epShuffleDot: $('#ep-shuffle-dot'),
    epPrev: $('#ep-prev'),
    epNext: $('#ep-next'),
    epRepeat: $('#pp-repeat'),
    epRepeatOne: $('#pp-repeat-one'),
    epToggle: $('#pp-toggle'),
    epControls: $('#ep-controls'),
    videoDock: $('#video-dock'),

    error: $('#pp-error'),
    errorText: $('#pp-error-text'),
    pos: $('#pp-pos'),
    dur: $('#pp-dur'),
    seek: $('#pp-seek'),
    volume: $('#pp-volume'),
  };

  let isExpanded = false;
  let lastTrackSig = '';

  const providerName = (id) => {
    try { return registry.get(id).name; } catch { return id; }
  };

  function syncShellVisibility(hasTrack) {
    root.dataset.state = !hasTrack ? 'idle' : isExpanded ? 'expanded' : 'mini';
    el.miniBar.classList.toggle('hidden', !hasTrack || isExpanded);

    if (hasTrack && isExpanded) {
      el.expShell.classList.remove('hidden');
      el.expShell.classList.add('flex');
      el.expShell.setAttribute('aria-hidden', 'false');
    } else {
      el.expShell.classList.add('hidden');
      el.expShell.classList.remove('flex');
      el.expShell.setAttribute('aria-hidden', 'true');
    }
  }

  function expand() {
    if (!player.state.track && player.state.queue.length === 0) return;
    if (isExpanded) return;
    isExpanded = true;
    syncShellVisibility(true);
    el.expShell.style.transition = 'none';
    el.expShell.style.transform = 'translateY(100%)';
    el.expShell.style.opacity = '0.85';
    requestAnimationFrame(() => {
      el.expShell.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out';
      el.expShell.style.transform = 'translateY(0)';
      el.expShell.style.opacity = '1';
    });
    el.epCollapse.focus();
  }

  function collapse() {
    if (!isExpanded) return;
    isExpanded = false;
    el.expShell.style.transition = 'transform 240ms cubic-bezier(0.4, 0, 0.2, 1), opacity 180ms ease-out';
    el.expShell.style.transform = 'translateY(100%)';
    el.expShell.style.opacity = '0.85';
    const onDone = () => {
      el.expShell.style.transform = '';
      el.expShell.style.opacity = '';
      el.expShell.style.transition = '';
      syncShellVisibility(Boolean(player.state.track || player.state.queue.length));
      el.mpExpand.focus();
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) onDone();
    else setTimeout(onDone, 240);
  }

  function render(s) {
    const t = s.track;
    const hasTrack = Boolean(t || s.queue.length > 0);
    if (!hasTrack) isExpanded = false;
    syncShellVisibility(hasTrack);

    const title = t?.title ?? 'Nothing playing';
    const sub = s.status === 'loading'
      ? 'Loading…'
      : t
        ? [t.artist, providerName(t.provider)].filter(Boolean).join(' · ')
        : 'Pick a song to start';

    el.mpTitle.textContent = title;
    el.mpArtist.textContent = sub;
    el.epTitle.textContent = title;
    el.epArtist.textContent = sub;
    el.epSource.textContent = t ? `Playing from ${providerName(t.provider)}` : 'Now Playing';

    const art = t ? safeUrl(t.artwork) : '';
    const sig = t ? trackKey(t) : '';
    const trackChanged = sig !== lastTrackSig;
    lastTrackSig = sig;

    if (art) {
      el.mpArt.src = art;
      el.mpArt.classList.remove('hidden');
      el.mpArtFallback.classList.add('hidden');

      el.epArt.src = art;
      el.epArt.classList.remove('hidden');
      el.epArtFallback.classList.add('hidden');
      if (trackChanged) {
        el.epArt.classList.remove('hm-art-in');
        void el.epArt.offsetWidth;
        el.epArt.classList.add('hm-art-in');
      }
    } else {
      el.mpArt.removeAttribute('src');
      el.mpArt.classList.add('hidden');
      el.mpArtFallback.classList.remove('hidden');
      el.epArt.removeAttribute('src');
      el.epArt.classList.add('hidden');
      el.epArtFallback.classList.remove('hidden');
    }

    // Video dock vs artwork visibility
    el.videoDock.classList.toggle('hidden', !s.videoVisible);
    el.epArtBox.classList.toggle('hidden', s.videoVisible);
    // If YouTube video is active and user hasn't opened expanded view, keep expanded view open so video stays visible
    if (s.videoVisible && hasTrack && !isExpanded) {
      expand();
    }

    const playing = s.status === 'playing';
    const loading = s.status === 'loading';
    const spinner = '<span class="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true"></span>';

    el.mpToggle.innerHTML = loading ? spinner : icon(playing ? 'pause' : 'play', 'h-6 w-6');
    el.mpToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    el.mpToggle.disabled = !hasTrack;

    el.epToggle.innerHTML = loading ? spinner : icon(playing ? 'pause' : 'play', 'h-7 w-7');
    el.epToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    el.epToggle.disabled = !hasTrack;

    // Consistent disabled states when idle
    el.mpNext.disabled = !hasTrack;
    el.epPrev.disabled = !hasTrack;
    el.epNext.disabled = !hasTrack;
    el.epShuffle.disabled = !hasTrack;
    el.epRepeat.disabled = !hasTrack;
    el.volume.disabled = !hasTrack;

    const failed = s.status === 'error';
    el.error.classList.toggle('hidden', !failed);
    el.error.classList.toggle('flex', failed);
    el.errorText.textContent = s.error?.message ?? '';

    const fav = t ? favorites.has(t) : false;
    const heartSvg = icon(fav ? 'heart' : 'heartOutline', 'h-5 w-5');
    [el.mpFav, el.epFav].forEach((btn) => {
      btn.innerHTML = heartSvg;
      btn.classList.toggle('!text-rose-400', fav);
      btn.disabled = !t;
      btn.setAttribute('aria-label', fav ? 'Remove from favorites' : 'Add to favorites');
    });

    el.epShuffle.setAttribute('aria-pressed', String(s.shuffle));
    el.epShuffle.classList.toggle('!text-amber-400', s.shuffle);
    el.epShuffleDot.classList.toggle('hidden', !s.shuffle);

    el.epRepeat.setAttribute('aria-pressed', String(s.repeat !== 'off'));
    el.epRepeat.setAttribute('aria-label', `Repeat ${s.repeat}`);
    el.epRepeat.classList.toggle('!text-amber-400', s.repeat !== 'off');
    el.epRepeatOne.classList.toggle('hidden', s.repeat !== 'one');

    if (document.activeElement !== el.volume) el.volume.value = Math.round(s.volume * 100);
  }

  let seeking = false;
  function renderProgress({ position, duration }) {
    const pct = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;
    el.mpProgress.style.width = `${pct}%`;

    if (!seeking) {
      el.seek.value = duration > 0 ? Math.round((position / duration) * 1000) : 0;
      el.pos.textContent = formatTime(position);
    }
    el.dur.textContent = formatTime(duration);
    el.seek.disabled = !(duration > 0);
    el.seek.setAttribute('aria-valuetext', `${formatTime(position)} of ${formatTime(duration)}`);
  }

  // --- Swipe-Down Gesture Engine (Expanded Player) ---
  let drag = null;

  el.expShell.addEventListener('pointerdown', (e) => {
    if (!isExpanded || e.button !== 0) return;
    if (e.target.closest('input, button, a, [data-no-drag]')) return;
    drag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      dy: 0,
      locked: null,
    };
  });

  el.expShell.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.locked) {
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.2 || dy < 0) {
        drag = null;
        return;
      }
      drag.locked = 'vertical';
      el.expShell.style.transition = 'none';
      el.epArtBox.style.transition = 'none';
    }

    drag.dy = Math.max(0, dy);
    const ratio = Math.min(1, drag.dy / window.innerHeight);
    el.expShell.style.transform = `translateY(${drag.dy}px)`;
    el.expShell.style.opacity = String(1 - ratio * 0.25);
    el.epArtBox.style.transform = `scale(${1 - ratio * 0.08})`;
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { dy, startTime, locked } = drag;
    drag = null;
    if (locked !== 'vertical') return;

    const dt = Math.max(1, performance.now() - startTime);
    const velocity = dy / dt; // px per ms
    const threshold = Math.min(110, window.innerHeight * 0.25);

    el.epArtBox.style.transition = 'transform 200ms ease-out';
    el.epArtBox.style.transform = '';

    if (dy > threshold || (dy > 40 && velocity > 0.45)) {
      collapse();
    } else {
      el.expShell.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out';
      el.expShell.style.transform = 'translateY(0)';
      el.expShell.style.opacity = '1';
    }
  }

  el.expShell.addEventListener('pointerup', endDrag);
  el.expShell.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isExpanded) collapse();
  });

  el.seek.addEventListener('input', () => {
    seeking = true;
    el.pos.textContent = formatTime((el.seek.value / 1000) * player.progress.duration);
  });
  el.seek.addEventListener('change', () => {
    const d = player.progress.duration;
    if (d > 0) player.seek((el.seek.value / 1000) * d);
    seeking = false;
  });

  el.volume.addEventListener('input', () => {
    const v = el.volume.value / 100;
    player.setVolume(v);
    try { localStorage.setItem(VOLUME_KEY, String(v)); } catch { /* ignore */ }
  });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pp]');
    if (!b) return;
    switch (b.dataset.pp) {
      case 'expand': expand(); break;
      case 'collapse': collapse(); break;
      case 'toggle': player.toggle(); break;
      case 'next': player.next(); break;
      case 'prev': player.prev(); break;
      case 'shuffle': player.toggleShuffle(); break;
      case 'repeat': player.cycleRepeat(); break;
      case 'retry': player.retry(); break;
      case 'fav':
        if (player.state.track) {
          const added = !favorites.has(player.state.track);
          favorites.toggle(player.state.track);
          if (added) {
            [el.mpFav, el.epFav].forEach((btn) => {
              btn.classList.remove('hm-fav-pop');
              void btn.offsetWidth;
              btn.classList.add('hm-fav-pop');
            });
          }
        }
        break;
      default:
    }
  });

  player.on('state', render);
  player.on('progress', renderProgress);
  favorites.on('change', () => render(player.state));

  try {
    const saved = Number(localStorage.getItem(VOLUME_KEY));
    if (localStorage.getItem(VOLUME_KEY) !== null && Number.isFinite(saved)) player.setVolume(saved);
  } catch { /* ignore */ }

  render(player.state);
  renderProgress(player.progress);

  return { expand, collapse };
}
