/**
 * Pleochroma — user manual search (manual/index.html).
 * License: MIT | https://github.com/suitable-name/pleochroma
 *
 * Loads manual/search-index.json (every chapter and section with its text) and
 * lists the sections that contain every word typed. No external resources.
 */
(function () {
  const input = document.getElementById('manual-q');
  const list = document.getElementById('manual-results');
  if (!input || !list) return;

  let index = null;
  let loading = null;

  function load() {
    if (index) return Promise.resolve(index);
    if (!loading) {
      loading = fetch('search-index.json')
        .then((r) => r.json())
        .then((j) => { index = j; return j; })
        .catch(() => { index = []; return index; });
    }
    return loading;
  }

  function esc(s) {
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function snippet(text, words) {
    let at = -1;
    const low = text.toLowerCase();
    for (const w of words) {
      const i = low.indexOf(w);
      if (i >= 0 && (at < 0 || i < at)) at = i;
    }
    if (at < 0) return '';
    const from = Math.max(0, at - 50);
    let s = text.slice(from, from + 170);
    s = esc(s);
    for (const w of words) {
      s = s.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
    }
    return (from > 0 ? '…' : '') + s + '…';
  }

  function run() {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) {
      list.hidden = true;
      list.innerHTML = '';
      return;
    }
    const words = q.split(/\s+/).filter(Boolean);
    load().then((idx) => {
      const hits = [];
      for (const e of idx) {
        const hay = (e.t + ' ' + e.s + ' ' + e.x).toLowerCase();
        if (!words.every((w) => hay.includes(w))) continue;
        let score = 0;
        const head = (e.s + ' ' + e.t).toLowerCase();
        for (const w of words) {
          if (head.includes(w)) score += 10;
        }
        hits.push({ e, score });
      }
      hits.sort((a, b) => b.score - a.score);
      const shown = hits.slice(0, 12);
      list.innerHTML = shown.length
        ? shown.map(({ e }) =>
          '<li><a href="' + esc(e.u) + '"><span class="r-where">' + esc(e.t) + '</span>' +
          '<span class="r-title">' + esc(e.s || 'Introduction') + '</span>' +
          '<span class="r-snip">' + snippet(e.x, words) + '</span></a></li>').join('')
        : '<li><a href="#" tabindex="-1"><span class="r-title">Nothing found</span></a></li>';
      list.hidden = false;
    });
  }

  input.addEventListener('input', run);
  input.addEventListener('focus', load);
})();
