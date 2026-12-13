// ==================== v18 · GALERÍA UI LAYER ====================
// Theme engine (noche / sol / oliva, persisted in localStorage `es_ui_theme_v1`),
// unified line-icon set, lesson/map cover images and small header helpers.
// Loaded synchronously in <head> so the theme is applied before first paint.
(function () {
  var THEME_KEY = 'es_ui_theme_v1';
  var THEMES = [
    { id: 'noche', name: '马德里夜色', bg: '#0b0b0c', sw: 'linear-gradient(135deg,#161618 50%,#6b96ff 50%)' },
    { id: 'sol', name: '暖阳纸感', bg: '#f4f1eb', sw: 'linear-gradient(135deg,#f4f1eb 50%,#b0432a 50%)' },
    { id: 'oliva', name: '橄榄清雅', bg: '#eceee8', sw: 'linear-gradient(135deg,#eceee8 50%,#4d6334 50%)' }
  ];
  function readTheme() {
    try { var t = localStorage.getItem(THEME_KEY); if (THEMES.some(function (x) { return x.id === t; })) return t; } catch (e) {}
    return 'noche';
  }
  function paintMeta(id) {
    var th = THEMES.find(function (x) { return x.id === id; }) || THEMES[0];
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', th.bg);
  }
  document.documentElement.setAttribute('data-theme', readTheme());
  paintMeta(readTheme());

  window.UI_THEMES = THEMES;
  window.getUiTheme = readTheme;
  window.setUiTheme = function (id) {
    if (!THEMES.some(function (x) { return x.id === id; })) return;
    try { localStorage.setItem(THEME_KEY, id); } catch (e) {}
    document.documentElement.setAttribute('data-theme', id);
    paintMeta(id);
    renderThemeMenu();
  };

  // ---------- Line icons (24px grid, 1.6 stroke, currentColor) ----------
  var P = {
    ruta: '<path d="M5 19.5c0-3.2 2.8-4.5 7-4.5s7-1.3 7-4.5S16.2 6 12 6"/><circle cx="5" cy="19.5" r="1.6"/><circle cx="12" cy="6" r="1.6"/>',
    memoria: '<rect x="4" y="7.5" width="12.5" height="12.5" rx="2"/><path d="M8 4.5h9.5a2 2 0 0 1 2 2V16"/>',
    gramatica: '<path d="M3.5 5.8C5.6 4.7 8.6 4.8 12 6.3c3.4-1.5 6.4-1.6 8.5-.5v13c-2.1-1-5.1-.9-8.5.6-3.4-1.5-6.4-1.6-8.5-.6z"/><path d="M12 6.3v13.1"/>',
    atlas: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M20.5 15.5l-4.5-4.5-8.5 8.5"/>',
    juegos: '<rect x="2.5" y="7.5" width="19" height="10.5" rx="5.25"/><path d="M7.5 10.6v4.3M5.35 12.75h4.3"/><circle cx="15.6" cy="11.6" r=".8" fill="currentColor"/><circle cx="17.6" cy="13.9" r=".8" fill="currentColor"/>',
    voz: '<path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/>',
    nube: '<path d="M7 18.5h10.2a3.8 3.8 0 0 0 .4-7.6A5.8 5.8 0 0 0 6.4 11.4 3.6 3.6 0 0 0 7 18.5z"/>',
    buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.6-4.6"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    candado: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    rayo: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    tema: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    estrella: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
    copa: '<path d="M8 4.5h8v4a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 3.5M16 6h3a3 3 0 0 1-3 3.5M12 12.5V16M8.5 19.5h7M10 16h4l.5 3.5h-5z"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    repetir: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M17.5 3.5v3.6h-3.6M6.5 20.5v-3.6h3.6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    cerrar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    atras: '<path d="M15 6l-6 6 6 6"/>',
    bocadillo: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V16.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/>',
    enlace: '<circle cx="6" cy="7" r="2"/><circle cx="18" cy="17" r="2"/><path d="M8 7h4a3 3 0 0 1 3 3v4a3 3 0 0 0 3 3"/>',
    ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
  };
  window.UI_ICON_PATHS = P;
  window.gIcon = function (name, size, cls) {
    var s = size || 18;
    return '<svg class="g-ico ' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  };

  // ---------- Game cover images (existing local assets) ----------
  var GAME_IMG = { frog: 'cover_frog', chase: 'cover_chase', aibot: 'cover_aibot', bomb: 'cover_bomb', espamon: 'cover_espamon', puzzle: 'cover_tower', simvida: 'cover_simvida' };
  window.getGameCover = function (g) { return GAME_IMG[g] ? 'assets/' + GAME_IMG[g] + '.jpg' : ''; };

  // ---------- Header: theme menu ----------
  function renderThemeMenu() {
    var menu = document.getElementById('theme-menu-list') || document.getElementById('theme-menu');
    if (!menu) return;
    var cur = readTheme();
    menu.innerHTML = THEMES.map(function (t) {
      return '<button type="button" data-theme-id="' + t.id + '" class="' + (t.id === cur ? 'on' : '') + '"><span class="sw" style="background:' + t.sw + '"></span>' + t.name + '<span class="ck">' + window.gIcon('check', 16) + '</span></button>';
    }).join('');
  }
  function wireHeader() {
    document.querySelectorAll('[data-gi]').forEach(function (el) {
      el.innerHTML = window.gIcon(el.getAttribute('data-gi'), Number(el.getAttribute('data-gs')) || 18);
    });
    var btn = document.getElementById('theme-switch-btn');
    var menu = document.getElementById('theme-menu');
    if (btn && menu) {
      renderThemeMenu();
      btn.addEventListener('click', function (e) { e.stopPropagation(); menu.classList.toggle('hidden'); });
      menu.addEventListener('click', function (e) {
        if (e.target.closest('#btn-open-mobile-sync')) { menu.classList.add('hidden'); return; }
        var b = e.target.closest('[data-theme-id]');
        if (!b) return;
        window.setUiTheme(b.getAttribute('data-theme-id'));
        menu.classList.add('hidden');
      });
      document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !btn.contains(e.target)) menu.classList.add('hidden'); });
    }
    // Sync status: legacy code writes 🟢/🟡/🔴 into #sync-dot — mirror it into a CSS dot.
    var dot = document.getElementById('sync-dot');
    if (dot && 'MutationObserver' in window) {
      var mapDot = function () {
        var t = dot.textContent || '';
        dot.setAttribute('data-s', /🔴|❌/.test(t) ? 'err' : /🟡|🟠|⏳|🔄/.test(t) ? 'warn' : 'ok');
      };
      mapDot();
      new MutationObserver(mapDot).observe(dot, { childList: true, characterData: true, subtree: true });
    }
  }
  // ---------- Emoji-as-icon cleaner for the grammar areas ----------
  // Decorative emoji in legacy templates are removed; 🔊 becomes the line speaker icon.
  // Arrows (⬅️ ➡️) stay because the subject-verb toy uses them as its diagram.
  var EMO = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|(?![\u2B05\u27A1\u2190-\u21FF])\p{Extended_Pictographic})(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*[ \u00A0]?/gu;
  function cleanEmoji(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest('svg, input, textarea, select, [data-keep-emoji]')) return NodeFilter.FILTER_REJECT;
        EMO.lastIndex = 0;
        return EMO.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var parent = n.parentElement;
      var parts = n.nodeValue.replace(EMO, function (m) { return m.indexOf('\uD83D\uDD0A') >= 0 ? '\u0000' : ''; }).split('\u0000');
      if (parts.length === 1) {
        n.nodeValue = parts[0];
      } else {
        var frag = document.createDocumentFragment();
        parts.forEach(function (t, k) {
          if (t) frag.appendChild(document.createTextNode(t));
          if (k < parts.length - 1) {
            var sp = document.createElement('span');
            sp.className = 'g-emo-spk';
            sp.innerHTML = window.gIcon('voz', 16);
            frag.appendChild(sp);
          }
        });
        parent.replaceChild(frag, n);
      }
      if (parent && !parent.children.length && !parent.textContent.trim() && !/^(BUTTON|A)$/.test(parent.tagName)) parent.style.display = 'none';
    });
  }
  // Spanish-only leaf text gets the Spanish serif (`g-es`) so example sentences read as Spanish at a glance.
  var ES_ONLY = /^[\sA-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡.,;:!?'"’“”()\/\-–—…·0-9%]+$/;
  var ES_WORD = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{3}/;
  function tagSpanish(root) {
    root.querySelectorAll('strong, b, div, span, button, p').forEach(function (el) {
      if (el.classList.contains('g-es') || el.closest('svg, .g-eyebrow, .g-emo-spk')) return;
      for (var k = 0; k < el.children.length; k++) {
        if (!el.children[k].classList.contains('g-emo-spk')) return;
      }
      var t = '';
      el.childNodes.forEach(function (n) { if (n.nodeType === 3) t += n.nodeValue; });
      t = t.trim();
      if (t.length >= 3 && ES_ONLY.test(t) && ES_WORD.test(t) && !/^(SER|ESTAR|EXP|BOSS|XP|LP)\b/.test(t)) el.classList.add('g-es');
    });
  }
  function cleanAll(root) { cleanEmoji(root); tagSpanish(root); }
  window.cleanEmojiIcons = cleanEmoji;
  function watchClean(ids) {
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !('MutationObserver' in window)) return;
      var busy = false;
      var mo = new MutationObserver(function () {
        if (busy) return;
        busy = true;
        mo.disconnect();
        try { cleanAll(el); } catch (e) {}
        mo.observe(el, { childList: true, subtree: true });
        busy = false;
      });
      try { cleanAll(el); } catch (e) {}
      mo.observe(el, { childList: true, subtree: true });
    });
  }

  function boot() {
    wireHeader();
    watchClean(['grammar-toy-stage', 'gt-a2-bonus-widgets', 'gt-vault-cards', 'gt-vault-decks', 'action-gallery-grid', 'photo-modal-body', 'grammar-toy-pills', 'memory-studio-root']);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
