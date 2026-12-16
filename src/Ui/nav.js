import { icon } from './icons.js';

const ITEMS = [
  { hash: '#/search', label: 'Search', icon: 'search' },
  { hash: '#/queue', label: 'Queue', icon: 'queue' },
  { hash: '#/favorites', label: 'Favorites', icon: 'heartOutline' },
  { hash: '#/history', label: 'History', icon: 'history' },
];

export function mountNav(root) {
  root.innerHTML = `<ul class="flex">${ITEMS.map(
    (i) => `<li class="flex-1"><a href="${i.hash}" data-hash="${i.hash}" class="hm-press flex min-h-[54px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] transition-colors duration-150">${icon(i.icon, 'h-5 w-5 transition-transform duration-150')}<span>${i.label}</span></a></li>`
  ).join('')}</ul>`;

  return function setActive(hash) {
    root.querySelectorAll('a[data-hash]').forEach((a) => {
      const active = a.dataset.hash === hash;
      a.classList.toggle('!text-amber-400', active);
      a.classList.toggle('font-semibold', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };
        }
