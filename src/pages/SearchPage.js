import { createTrackList } from '../ui/TrackList.js';
import { esc } from '../utils/format.js';

const last = { provider: null, results: [], message: '' };

export function mountSearchPage(root, ctx) {
  const { registry, player, playerUI } = ctx;
  const providers = registry.list();
  let providerId = last.provider && registry.has(last.provider) ? last.provider : providers[0].id;
  let results = last.results;
  let abort = null;

  root.innerHTML = `
    <form id="search-form" role="search" class="sticky top-0 z-10 -mx-4 bg-[#0A0B0E]/95 px-4 pb-2 pt-2">
      <div class="flex gap-2">
        <label for="q" class="sr-only">Search</label>
        <input id="q" type="search" enterkeyhint="search" autocomplete="off"
          class="min-w-0 flex-1 rounded-xl border border-[#232733] bg-[#13151B] px-3.5 py-2.5 text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none transition-colors focus:border-amber-400" />
        <button type="submit" class="hm-press rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#0A0B0E]">Search</button>
      </div>
      <div id="providers" class="mt-2.5 flex gap-2"></div>
    </form>
    <p id="msg" role="status" class="px-1 py-3 text-sm text-[#A1A1AA]"></p>
    <ul id="results" class="space-y-0.5 pb-4"></ul>`;

  const form = root.querySelector('#search-form');
  const input = root.querySelector('#q');
  const chips = root.querySelector('#providers');
  const msg = root.querySelector('#msg');

  const copyFor = (id) =>
    id === 'youtube'
      ? { placeholder: 'Search songs or paste a YouTube link', empty: 'Search for a song, or paste a YouTube link.' }
      : { placeholder: `Search independent music on ${registry.get(id).name}…`, empty: `Search tracks and artists on ${registry.get(id).name}.` };

  const setMsg = (text, isError = false) => {
    last.message = text;
    msg.textContent = text;
    msg.classList.toggle('text-red-400', isError);
    msg.classList.toggle('text-[#A1A1AA]', !isError);
  };

  function renderChips() {
    const copy = copyFor(providerId);
    input.placeholder = copy.placeholder;
    if (!results.length && !last.message) setMsg(copy.empty);

    chips.innerHTML = providers
      .map((p) => {
        const on = p.id === providerId;
        return `<button type="button" data-provider="${esc(p.id)}" aria-pressed="${on}" class="hm-press rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${on ? 'border-amber-400 bg-amber-400/15 text-amber-300' : 'border-[#232733] bg-[#13151B] text-[#A1A1AA]'}">${esc(p.name)}</button>`;
      })
      .join('');
  }

  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-provider]');
    if (!b) return;
    providerId = b.dataset.provider;
    last.provider = providerId;
    if (!results.length) last.message = '';
    renderChips();
  });

  const list = createTrackList(root.querySelector('#results'), ctx, {
    getTracks: () => results,
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;

    abort?.abort();
    abort = new AbortController();
    const { signal } = abort;

    for (const p of providers) {
      const track = p.resolveInput?.(q);
      if (track) {
        results = [track];
        last.results = results;
        list.refresh();
        setMsg(`Playing link from ${p.name}.`);
        player.playQueue(results, 0);
        playerUI?.expand();
        return;
      }
    }

    const provider = registry.get(providerId);
    results = [];
    list.refresh();
    setMsg('Searching…');
    try {
      const found = await provider.search(q, { signal });
      if (signal.aborted) return;
      results = found;
      last.results = found;
      list.refresh();
      setMsg(found.length ? `${found.length} results from ${provider.name}` : 'No results. Try different words.');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setMsg(err.message || 'Search failed. Try again.', true);
    }
  });

  renderChips();
  setMsg(last.message || copyFor(providerId).empty);

  return () => {
    abort?.abort();
    list.destroy();
  };
         }
