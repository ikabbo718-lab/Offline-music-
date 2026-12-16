import { icon } from './icons.js';
import { esc, safeUrl, trackKey } from '../utils/format.js';

/**
 * Reusable track list. `root` is a <ul>.
 */
export function createTrackList(root, ctx, options) {
  const { player, favorites, registry, playerUI } = ctx;
  const {
    getTracks,
    actions = ['fav', 'queue'],
    emptyText = '',
    onPlay = (_t, i, tracks) => {
      player.playQueue(tracks, i);
      playerUI?.expand();
    },
    isCurrent = (t) => {
      const c = player.state.track;
      return !!c && trackKey(c) === trackKey(t);
    },
  } = options;

  const providerName = (id) => {
    try { return registry.get(id).name; } catch { return id; }
  };

  const btn = 'hm-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5]';

  function row(t, i) {
    const art = safeUrl(t.artwork);
    const current = isCurrent(t, i);
    const fav = favorites.has(t);
    const buttons = actions
      .map((a) => {
        if (a === 'fav') {
          return `<button type="button" data-action="fav" aria-pressed="${fav}" aria-label="${fav ? 'Remove from favorites' : 'Add to favorites'}" class="${btn} ${fav ? '!text-rose-400' : ''}">${icon(fav ? 'heart' : 'heartOutline', 'h-5 w-5')}</button>`;
        }
        if (a === 'queue') {
          return `<button type="button" data-action="queue" aria-label="Add to queue" class="${btn}">${icon('add', 'h-5 w-5')}</button>`;
        }
        if (a === 'remove' && !current) {
          return `<button type="button" data-action="remove" aria-label="Remove from queue" class="${btn}">${icon('close', 'h-5 w-5')}</button>`;
        }
        return '';
      })
      .join('');
    return `
      <li data-index="${i}" class="flex items-center gap-2 rounded-xl px-1.5 py-1.5 transition-colors duration-150 ${current ? 'bg-[#262A36]/70' : 'hover:bg-[#13151B]'}">
        <button type="button" data-action="play" aria-label="Play ${esc(t.title)}" class="hm-press flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left">
          ${art
            ? `<img src="${esc(art)}" alt="" loading="lazy" decoding="async" class="h-12 w-12 shrink-0 rounded-lg bg-[#1C1F28] object-cover" />`
            : `<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#1C1F28] text-[#71717A]">${icon('musicNote', 'h-5 w-5')}</span>`}
          <span class="min-w-0">
            <span class="block truncate text-[15px] font-medium ${current ? 'text-amber-400' : 'text-[#F4F4F5]'}">${esc(t.title)}</span>
            <span class="block truncate text-xs text-[#A1A1AA]">${esc(t.artist)} · ${esc(providerName(t.provider))}</span>
          </span>
        </button>
        ${buttons}
      </li>`;
  }

  function render() {
    const tracks = getTracks();
    if (tracks.length) root.innerHTML = tracks.map(row).join('');
    else root.innerHTML = emptyText ? `<li class="py-12 text-center text-sm text-[#71717A]">${esc(emptyText)}</li>` : '';
  }

  function onClick(e) {
    const button = e.target.closest('button[data-action]');
    const li = button?.closest('li[data-index]');
    if (!button || !li || !root.contains(li)) return;
    const index = Number(li.dataset.index);
    const tracks = getTracks();
    const track = tracks[index];
    if (!track) return;
    switch (button.dataset.action) {
      case 'play': onPlay(track, index, tracks); break;
      case 'fav': favorites.toggle(track); break;
      case 'queue': player.enqueue(track); ctx.toast('Added to queue'); break;
      case 'remove': player.removeFromQueue(index); break;
      default:
    }
  }
  root.addEventListener('click', onClick);

  let lastSig = '';
  const offs = [
    favorites.on('change', render),
    player.on('state', (s) => {
      const sig = `${s.track ? trackKey(s.track) : ''}|${s.queueIndex}|${s.queue.length}`;
      if (sig !== lastSig) {
        lastSig = sig;
        render();
      }
    }),
  ];

  render();
  return {
    refresh: render,
    destroy() {
      root.removeEventListener('click', onClick);
      offs.forEach((off) => off());
    },
  };
    }
