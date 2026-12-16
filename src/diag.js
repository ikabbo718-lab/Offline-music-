// Hybrid Music: background-playback diagnostics. Dev only, no dependencies.
// Enable: open the site with ?debug=1 (remembered for the tab session). Disable: ?debug=0
// Tap the green log box to clear it. The log survives reloads (sessionStorage).
(() => {
  if (location.search.includes('debug=0')) sessionStorage.removeItem('hm.debug');
  if (location.search.includes('debug=1')) sessionStorage.setItem('hm.debug', '1');
  if (sessionStorage.getItem('hm.debug') !== '1') return;

  const KEY = 'hm.debug.log';
  let lines = [];
  try { lines = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { /* ignore */ }

  const box = document.createElement('pre');
  box.style.cssText =
    'position:fixed;left:0;right:0;top:0;max-height:30vh;overflow:auto;margin:0;padding:4px;' +
    'font:10px/1.3 monospace;background:#000d;color:#9f9;z-index:99999;white-space:pre-wrap';
  box.onclick = () => { lines = []; sessionStorage.removeItem(KEY); box.textContent = ''; };
  const mount = () => document.body.appendChild(box);
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);

  const vis = () => document.visibilityState;
  const ms = () => (navigator.mediaSession ? navigator.mediaSession.playbackState : 'n/a');
  function log(msg) {
    lines.push(`${new Date().toLocaleTimeString()} ${msg}`);
    if (lines.length > 200) lines.shift();
    try { sessionStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
    box.textContent = lines.slice(-40).join('\n');
    box.scrollTop = box.scrollHeight;
  }
  log(`--- load vis=${vis()} ua=${navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0] ?? '?'}`);

  document.addEventListener('visibilitychange', () =>
    log(`visibility=${vis()} mediaSession=${ms()} ytIframe=${!!document.querySelector('iframe[src*="youtube"]')}`));
  addEventListener('pagehide', (e) => log(`pagehide persisted=${e.persisted}`));
  addEventListener('pageshow', (e) => log(`pageshow persisted=${e.persisted}`));
  document.addEventListener('freeze', () => log('FROZEN by browser'));
  document.addEventListener('resume', () => log('resumed from freeze'));
  setInterval(() => log(`tick vis=${vis()}`), 10000); // gaps in ticks = JS was throttled or frozen

  // Wrap play()/pause() on every media element, whatever the app structure is.
  let jsPauseAt = 0;
  const seen = new WeakSet();
  const watch = (el) => {
    if (seen.has(el)) return;
    seen.add(el);
    ['playing', 'pause', 'waiting', 'stalled', 'ended', 'error', 'emptied'].forEach((name) =>
      el.addEventListener(name, () => {
        let extra = '';
        if (name === 'error') extra = ` code=${el.error && el.error.code}`;
        if (name === 'pause' && !el.ended && Date.now() - jsPauseAt > 300) extra = ' <== NOT from app code (browser/OS paused it)';
        log(`audio ${name} t=${el.currentTime.toFixed(1)} vis=${vis()}${extra}`);
      }));
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { watch(this); log(`app called play() vis=${vis()}`); return origPlay.apply(this, a); };
  const origPause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function (...a) { jsPauseAt = Date.now(); log(`app called pause() vis=${vis()}`); return origPause.apply(this, a); };
})();
