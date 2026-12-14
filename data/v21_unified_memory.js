/* ==========================================================================
   v21 Rebuilt Unified 「每日记忆 · 错题与新词艾宾浩斯中心」
   - Completely replaces the old fragmented memory/vocab/vault UI.
   - Single Ebbinghaus SRS pool combining:
     1) Mistakes (🔥 最高优先): Auto-ingested from 闯关巩固题, 错题排雷战, 口袋西语, and legacy mistakeBank.
     2) New Words / Expressions (✨ 按课次筛选导入): Filter by CEFR & Aula/DELE unit (e.g. A1 第1课..C2 第4课),
        plus one-click additions from 口语陪练 & 百科图鉴 (人名库 strictly excluded!).
   - Clean 6-stage Ebbinghaus schedule: 1d -> 2d -> 4d -> 7d -> 15d -> 30d.
   ========================================================================== */
(function () {
  'use strict';

  const INTERVALS_DAYS = [0, 1, 2, 4, 7, 15, 30];
  const DAY_MS = 86400000;
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  let queueFilter = 'all';   // 'all' | 'mistake' | 'new' | 'due'
  let kindFilter = 'all';    // 'all' | '单词' | '搭配' | '句式' | '语法'
  let studyMode = 'bcz_mix'; // 'bcz_mix' | 'bcz_img' | 'bcz_zh' | 'flash'
  let importLvl = 'A1';
  let importUnitId = 'A1-U01';
  let pickerOpen = false;
  let pickerLetter = 'ALL';
  let pickerSearch = '';
  let revealed = false;
  let activeCardId = null;   // Locked card ID so clicking "查看释义" or background sync NEVER jumps to another word!
  let activeQuiz = null;     // Locked Baicizhan options { cardId, mode, opts, pickedIdx, isCorrect }
  let sourcesSyncedOnce = false;
  let wordImgMapCache = null;
  let wordImgMapLoading = false;
  let atlasPoolCache = null;
  let atlasPoolLoading = false;

  function normWordKey(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '').replace(/\s*\([^)]*\)/g, '')
      .replace(/[^a-z0-9\s\-]/g, '').replace(/\s+/g, ' ').trim();
  }
  function ensureWordImgMap() {
    if (!wordImgMapCache && !wordImgMapLoading) {
      wordImgMapLoading = true;
      fetch('./data/v21_word_img_map.json?v=a42full-20261214-224110').then(r => r.ok ? r.json() : {}).then(d => {
        wordImgMapCache = d || {};
        if (document.getElementById('v21-memory-unified')) window.renderV21UnifiedMemory();
      }).catch(() => { wordImgMapCache = {}; });
    }
    if (!atlasPoolCache && !atlasPoolLoading) {
      atlasPoolLoading = true;
      fetch('./data/v20_atlas_20domains.json?v=a42full-20261214-224110').then(r => r.ok ? r.json() : { items: [] }).then(d => {
        atlasPoolCache = (d && Array.isArray(d.items)) ? d.items.filter(x => x && x.es && x.zh && x.img) : [];
        if (document.getElementById('v21-memory-unified')) window.renderV21UnifiedMemory();
      }).catch(() => { atlasPoolCache = []; });
    }
  }
  window._v21WordImgLookup = function (es) {
    if (!wordImgMapCache || !es) return '';
    return wordImgMapCache[normWordKey(es)] || '';
  };
  // Strictly distinguish standalone vocabulary words/short phrases from full sentences & grammar items!
  function isVocabWordOrPhrase(cur) {
    if (!cur || !cur.es) return false;
    const k = String(cur.kind || '单词');
    if (k === '句式' || k === '语法') return false;
    const s = String(cur.es).trim();
    if (/[.?!¿¡,]/.test(s)) return false;
    const words = s.split(/\s+/).filter(Boolean);
    return words.length >= 1 && words.length <= 3;
  }

  function resolveCardImg(cur) {
    // NEVER show pictures on full sentences or grammar rules — pictures are strictly for words & short phrases!
    if (!isVocabWordOrPhrase(cur)) return '';
    if (cur && cur.img) return cur.img;
    if (!wordImgMapCache || !cur || !cur.es) return '';
    const full = normWordKey(cur.es);
    if (wordImgMapCache[full]) return wordImgMapCache[full];
    // Only allow singular fallback on single words (never grab random nouns out of a sentence!)
    if (!full.includes(' ') && full.endsWith('s') && wordImgMapCache[full.slice(0, -1)]) {
      return wordImgMapCache[full.slice(0, -1)];
    }
    return '';
  }

  function buildBaicizhanQuiz(cur, desiredMode) {
    // Full sentences & grammar rules NEVER enter Baicizhan picture/word multiple-choice — always clean flashcard!
    if (!isVocabWordOrPhrase(cur)) {
      return { cardId: cur.id, mode: 'flash', opts: [], pickedIdx: -1, isCorrect: false };
    }
    const img = resolveCardImg(cur);
    const hasCleanZh = isCleanVocabGloss(cur && cur.zh);
    let mode = desiredMode;
    if (mode === 'bcz_mix') {
      if (img && hasCleanZh) {
        const h = (cur.id.charCodeAt(cur.id.length - 1) + (cur.stage || 0)) % 2;
        mode = h === 0 ? 'bcz_img' : 'bcz_zh';
      } else if (hasCleanZh) {
        mode = 'bcz_zh';
      } else {
        mode = 'flash';
      }
    }
    if (mode === 'bcz_img' && !img) mode = hasCleanZh ? 'bcz_zh' : 'flash';
    if (mode === 'bcz_zh' && !hasCleanZh) mode = 'flash';
    if (mode === 'flash') return { cardId: cur.id, mode: 'flash', opts: [], pickedIdx: -1, isCorrect: false };

    const srcPool = (atlasPoolCache && atlasPoolCache.length >= 20) ? atlasPoolCache : Object.values(ensurePool()).filter(x => x && !x._deleted && isCleanVocabGloss(x.zh));
    const curKey = normWordKey(cur.es);
    const curZhNorm = String(cur.zh || '').trim();
    const usedImgs = new Set(img ? [img] : []);
    const usedZhs = new Set(curZhNorm ? [curZhNorm] : []);
    const distractors = [];
    let guard = 0;
    while (distractors.length < 3 && guard < 220 && srcPool.length > 4) {
      guard++;
      const cand = srcPool[Math.floor(Math.random() * srcPool.length)];
      if (!cand || normWordKey(cand.es) === curKey) continue;
      const cImg = cand.img || (wordImgMapCache && wordImgMapCache[normWordKey(cand.es)]) || '';
      const cZh = String(cand.zh || '').trim();
      if (mode === 'bcz_img') {
        if (!cImg || usedImgs.has(cImg)) continue;
        usedImgs.add(cImg);
        distractors.push({ es: cand.es, zh: cZh, img: cImg, correct: false });
      } else {
        if (!isCleanVocabGloss(cZh) || cZh.length > 10 || usedZhs.has(cZh)) continue;
        usedZhs.add(cZh);
        distractors.push({ es: cand.es, zh: cZh, img: cImg, correct: false });
      }
    }
    if (distractors.length < 3) return { cardId: cur.id, mode: 'flash', opts: [], pickedIdx: -1, isCorrect: false };
    const opts = [{ es: cur.es, zh: curZhNorm, img, correct: true }, ...distractors].sort(() => Math.random() - 0.5);
    return { cardId: cur.id, mode, opts, pickedIdx: -1, isCorrect: false };
  }

  function ensurePool() {
    if (typeof state === 'undefined') return {};
    if (!state.v21MemoryPool || typeof state.v21MemoryPool !== 'object') {
      state.v21MemoryPool = {};
    }
    if (!state.v21DailyQuota) state.v21DailyQuota = 20;
    return state.v21MemoryPool;
  }

  // Strictly enforce Spanish-only front cards (ZERO Chinese characters allowed on card front!)
  function isValidSpanishFront(es) {
    const s = String(es || '').trim();
    if (s.length < 2) return false;
    if (/[\u4e00-\u9fff]/.test(s)) return false;
    const latin = (s.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length;
    return latin >= 2;
  }

  // Strictly validate whether a Chinese string is a clean concise gloss suitable for 4-choice Baicizhan options
  function isCleanVocabGloss(zh) {
    const z = String(zh || '').trim();
    if (!z || z.length > 14) return false;
    if (!/[\u4e00-\u9fff]/.test(z)) return false;
    if (/(补全|____|看实拍图|【|如何用|对应哪一条|用哪个|还是|动词变位：|翻译：|怎么说|\?|？)/.test(z)) return false;
    return true;
  }

  // Global floating toast (fixes missing showXpFloat across Atlas / Memory / Oral / Portal!)
  if (typeof window.showXpFloat !== 'function') {
    window.showXpFloat = function (msg) {
      let host = document.getElementById('v21-toast-host');
      if (!host) {
        host = document.createElement('div');
        host.id = 'v21-toast-host';
        host.style.cssText = 'position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:200;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;';
        document.body.appendChild(host);
      }
      const el = document.createElement('div');
      el.style.cssText = 'padding:8px 16px;border-radius:999px;background:rgba(24,22,20,0.92);color:#fde68a;border:1px solid rgba(253,230,138,0.4);font-size:12px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.35);transition:opacity .35s ease,transform .35s ease;';
      el.textContent = String(msg || '');
      host.appendChild(el);
      setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(-10px)'; }, 1500);
      setTimeout(() => { el.remove(); }, 1900);
    };
  }

  function makeId(es) {
    return 'm_' + String(es || '').toLowerCase().trim().replace(/\s+/g, '_').slice(0, 48);
  }

  window.isInUnifiedMemory = function (es) {
    const pool = ensurePool();
    const it = pool[makeId(es)];
    return !!(it && !it._deleted);
  };

  window.getScientificVocabCount = function () {
    const pool = ensurePool();
    // Strictly count ONLY standalone words (kind === '单词') so custom phrases/sentences NEVER inflate CEFR vocab!
    return Object.values(pool).filter(it => it && !it._deleted && it.kind === '单词' && isVocabWordOrPhrase(it) && isValidSpanishFront(it.es) && ((it.stage >= 3 && !it.isMistake) || it.instantMastered)).length;
  };

  window.removeWordFromUnifiedMemory = function (es, silent) {
    if (!es) return false;
    const pool = ensurePool();
    const id = makeId(es);
    const prev = pool[id];
    if (!prev || prev._deleted) return false;
    pool[id] = { id, es: prev.es || String(es).trim(), _deleted: true, updatedAt: Date.now() };
    if (activeCardId === id) { activeCardId = null; revealed = false; }
    if (typeof saveState === 'function') saveState();
    if (!silent && typeof window.showXpFloat === 'function') {
      window.showXpFloat(`↩️ 已取消加入每日记忆：${es}`);
    }
    return true;
  };

  // Global entry point: ANY module (口语陪练 / 百科图鉴 / 闯关 / 错题排雷战) pushes Spanish items straight here!
  window.addWordToUnifiedMemory = function (item, silent) {
    if (!item || !isValidSpanishFront(item.es)) return;
    const pool = ensurePool();
    const id = makeId(item.es);
    const now = Date.now();
    const prev = pool[id];
    pool[id] = {
      id,
      es: String(item.es).trim(),
      _deleted: false,
      zh: String(item.zh || (prev && prev.zh) || '').trim(),
      kind: item.kind || (prev && prev.kind) || '单词',
      level: item.level || (prev && prev.level) || 'A1',
      unitId: item.unitId || (prev && prev.unitId) || '',
      source: item.source || (prev && prev.source) || '五板块语料',
      ex: item.ex || (prev && prev.ex) || '',
      exZh: item.exZh || (prev && prev.exZh) || '',
      img: item.img || (prev && prev.img) || '',
      isMistake: !!(item.isMistake || (prev && prev.isMistake)),
      mistakeCount: (prev ? (prev.mistakeCount || 0) : 0) + (item.isMistake ? 1 : 0),
      instantMastered: !!(prev && prev.instantMastered && !item.isMistake),
      stage: item.isMistake ? 0 : (prev ? (prev.stage || 0) : 0),
      streak: item.isMistake ? 0 : (prev ? (prev.streak || 0) : 0),
      dueAt: item.isMistake ? now : (prev ? (prev.dueAt || now) : now),
      lastGradedAt: prev ? (prev.lastGradedAt || 0) : 0,
      addedAt: prev ? (prev.addedAt || now) : now,
      updatedAt: now
    };
    if (typeof saveState === 'function') saveState();
    if (!silent && typeof window.showXpFloat === 'function') {
      window.showXpFloat(item.isMistake ? `🔥 错题已归入每日记忆：${item.es}` : `✅ 已加入每日记忆：${item.es}`);
    }
  };

  window.enqueueMemoryMistake = function (es, zh, meta) {
    if (!es) return;
    window.addWordToUnifiedMemory(Object.assign({ es, zh: zh || '', isMistake: true }, meta || {}), true);
  };

  // Sync legacy mistakeBank & customDailyVocab into unified pool ONCE (strictly Spanish-only front cards; prune any old Chinese-front items!)
  function syncSourcesIntoPool() {
    if (sourcesSyncedOnce || typeof state === 'undefined') return;
    sourcesSyncedOnce = true;
    const pool = ensurePool();
    let changed = false;
    // Purge old Chinese-containing fronts & sanitize any dirty quiz-prompt zh strings from localStorage!
    Object.keys(pool).forEach(k => {
      const it = pool[k];
      if (!it || it._deleted) return;
      if (!isValidSpanishFront(it.es)) {
        pool[k] = { id: k, es: it.es || '', _deleted: true, updatedAt: Date.now() };
        changed = true;
        return;
      }
      if (it.zh && /(补全西语句子|看实拍图|【你的笔记库】|如何用地道西语表达|对应哪一条笔记含义)/.test(it.zh)) {
        const mParen = String(it.zh).match(/（([^）]+)）/);
        it.zh = mParen ? mParen[1].trim() : String(it.zh).replace(/^【.*?】/, '').trim();
        if (!isCleanVocabGloss(it.zh)) it.kind = '语法';
        it.updatedAt = Date.now();
        changed = true;
      }
    });
    if (state.mistakeBank && typeof state.mistakeBank === 'object') {
      Object.values(state.mistakeBank).forEach(m => {
        if (m && isValidSpanishFront(m.es) && isCleanVocabGloss(m.zh) && !pool[makeId(m.es)]) {
          window.addWordToUnifiedMemory({ es: m.es, zh: m.zh || '', isMistake: true, source: '历史错题本', level: m.level || 'A1' }, true);
          changed = true;
        }
      });
    }
    if (Array.isArray(state.customDailyVocab)) {
      state.customDailyVocab.forEach(c => {
        if (c && isValidSpanishFront(c.es) && !pool[makeId(c.es)]) {
          window.addWordToUnifiedMemory({ es: c.es, zh: c.zh || '', kind: c.cat || '口语生词', level: c.level || 'A1', source: '口语/收藏' }, true);
          changed = true;
        }
      });
    }
    if (Object.keys(pool).length === 0) {
      importFromAulaUnit('A1', 'A1-U01', 12, true);
      changed = true;
    }
    if (changed && typeof saveState === 'function') saveState();
  }

  function importFromAulaUnit(lvl, uid, count, silent) {
    const units = (window.V19_AULA_UNITS && window.V19_AULA_UNITS[lvl]) || [];
    const u = units.find(x => x.id === uid) || units[0];
    if (!u || !u.pillars) return 0;
    const candidates = [];
    (u.pillars.words || []).forEach(w => { if (w.es && w.zh) candidates.push({ es: w.es, zh: w.zh, kind: '单词', ex: w.example, exZh: w.exampleZh, level: lvl, unitId: u.id, source: `${u.book} · 第${u.unitNum}课` }); });
    (u.pillars.collocs || []).forEach(c => { if (c.es && c.zh) candidates.push({ es: c.es, zh: c.zh, kind: '搭配', ex: c.example, exZh: c.exampleZh, level: lvl, unitId: u.id, source: `${u.book} · 第${u.unitNum}课` }); });
    (u.pillars.patterns || []).forEach(p => { if (p.es) candidates.push({ es: p.es, zh: p.zh || '核心句式', kind: '句式', ex: p.example, exZh: p.exampleZh, level: lvl, unitId: u.id, source: `${u.book} · 第${u.unitNum}课` }); });
    (u.pillars.grammar || []).forEach(g => { if (g.es) candidates.push({ es: g.es, zh: g.zh || '核心语法', kind: '语法', ex: g.example, exZh: g.exampleZh, level: lvl, unitId: u.id, source: `${u.book} · 第${u.unitNum}课` }); });

    const pool = ensurePool();
    let added = 0;
    for (const c of candidates) {
      if (added >= count) break;
      if (!pool[makeId(c.es)]) {
        window.addWordToUnifiedMemory(c, true);
        added++;
      }
    }
    if (!silent && typeof showXpFloat === 'function') {
      showXpFloat(added > 0 ? `✨ 已从 ${lvl} 第 ${u.unitNum} 课导入 ${added} 条新词/考点` : `该课核心词均已在记忆池中`);
    }
    return added;
  }

  function getActiveQueue() {
    const pool = ensurePool();
    const now = Date.now();
    // Purge any legacy Chinese-only front items strictly before building queue
    Object.keys(pool).forEach(k => {
      if (!pool[k] || !isValidSpanishFront(pool[k].es)) delete pool[k];
    });
    const all = Object.values(pool).filter(it => it && !it._deleted);
    const filtered = all.filter(it => {
      if (kindFilter === '单词' && it.kind !== '单词') return false;
      if (kindFilter === '自定义' && it.kind === '单词') return false;
      const isDue = (it.dueAt || 0) <= now;
      if (!isDue) return false; // Once reviewed today (dueAt in future), strictly leave today's queue!
      if (queueFilter === 'mistake') return !!it.isMistake;
      if (queueFilter === 'new') return (it.stage || 0) === 0 && !it.isMistake;
      return true; // 'all' & 'due'
    });
    // When user picks dedicated picture/word Baicizhan modes, focus strictly on words/phrases (never sentences!)
    if (studyMode === 'bcz_img') {
      const withImg = filtered.filter(it => isVocabWordOrPhrase(it) && !!resolveCardImg(it));
      if (withImg.length) {
        filtered.length = 0;
        withImg.forEach(x => filtered.push(x));
      }
    } else if (studyMode === 'bcz_zh') {
      const vocabOnly = filtered.filter(it => isVocabWordOrPhrase(it) && isCleanVocabGloss(it.zh));
      if (vocabOnly.length) {
        filtered.length = 0;
        vocabOnly.forEach(x => filtered.push(x));
      }
    }
    // Stable deterministic priority:
    // 1) Never-graded items before "忘了" retried items (so "忘了" moves cleanly to the back instead of looping!)
    // 2) Mistakes first, then overdue reviews, then new words
    // 3) Stable tie-breaker by id so sort order NEVER jitters!
    filtered.sort((a, b) => {
      const ra = a.lastGradedAt || 0;
      const rb = b.lastGradedAt || 0;
      if (ra !== rb) return ra - rb;
      const pa = a.isMistake ? 0 : (a.stage > 0 ? 1 : 2);
      const pb = b.isMistake ? 0 : (b.stage > 0 ? 1 : 2);
      if (pa !== pb) return pa - pb;
      return String(a.id).localeCompare(String(b.id));
    });
    return filtered;
  }

  window.renderV21UnifiedMemory = function () {
    syncSourcesIntoPool();
    const memSec = document.getElementById('tab-memory');
    if (!memSec) return;

    // Completely replace old fragmented memory bars & studio roots!
    Array.from(memSec.children).forEach(el => {
      if (el.id !== 'v21-memory-unified') el.classList.add('hidden');
    });
    let root = document.getElementById('v21-memory-unified');
    if (!root) {
      root = document.createElement('div');
      root.id = 'v21-memory-unified';
      root.className = 'space-y-4';
      memSec.insertBefore(root, memSec.firstChild);
    }

    const pool = ensurePool();
    const all = Object.values(pool).filter(x => x && !x._deleted && isValidSpanishFront(x.es));
    const now = Date.now();
    const mistakeDueCnt = all.filter(x => x.isMistake && (x.dueAt || 0) <= now).length;
    const dueCnt = all.filter(x => (x.dueAt || 0) <= now).length;
    const wordOnlyTotal = all.filter(x => x.kind === '单词' && isVocabWordOrPhrase(x)).length;
    const customMasteredCnt = all.filter(x => x.kind !== '单词' && ((x.stage >= 3 && !x.isMistake) || x.instantMastered)).length;
    const vocabBk = typeof window.getEffectiveVocabBreakdown === 'function'
      ? window.getEffectiveVocabBreakdown()
      : { total: window.getScientificVocabCount(), baseline: 0, newlyMastered: window.getScientificVocabCount(), ignoredLowLevel: 0, placementLevel: '' };
    const sciVocabCnt = vocabBk.total;
    const queue = getActiveQueue();
    // LOCK activeCardId: keep showing the exact same card while user reads/reveals it!
    let cur = activeCardId ? queue.find(x => x.id === activeCardId) : null;
    if (!cur) {
      cur = queue[0] || null;
      activeCardId = cur ? cur.id : null;
      revealed = false;
    }

    const unitsForLvl = (window.V19_AULA_UNITS && window.V19_AULA_UNITS[importLvl]) || [];
    if (unitsForLvl.length && !unitsForLvl.some(u => u.id === importUnitId)) {
      importUnitId = unitsForLvl[0].id;
    }
    const selUnitObj = unitsForLvl.find(u => u.id === importUnitId) || unitsForLvl[0] || null;
    const unitWordsSorted = ((selUnitObj && selUnitObj.pillars && selUnitObj.pillars.words) || [])
      .filter(w => w && isValidSpanishFront(w.es))
      .slice()
      .sort((a, b) => String(a.es).localeCompare(String(b.es), 'es', { sensitivity: 'base' }));
    const unitSavedCnt = unitWordsSorted.filter(w => window.isInUnifiedMemory && window.isInUnifiedMemory(w.es)).length;

    const firstLetterOf = es => {
      const ch = String(es || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toUpperCase();
      return /[A-Z]/.test(ch) ? ch : '#';
    };
    const availLetters = Array.from(new Set(unitWordsSorted.map(w => firstLetterOf(w.es)))).sort();
    if (pickerLetter !== 'ALL' && !availLetters.includes(pickerLetter)) pickerLetter = 'ALL';
    const pq = pickerSearch.trim().toLowerCase();
    const pickerList = unitWordsSorted.filter(w => {
      if (pickerLetter !== 'ALL' && firstLetterOf(w.es) !== pickerLetter) return false;
      if (pq && !((w.es || '') + ' ' + (w.zh || '')).toLowerCase().includes(pq)) return false;
      return true;
    });

    root.innerHTML = `
      <div class="g-head">
        <div>
          <div class="g-eyebrow">错题自动归集 · 按课 A–Z 自由勾选词表 · 艾宾浩斯遗忘曲线统一调度</div>
          <h2 class="g-large mt-1">每日记忆</h2>
        </div>
      </div>

      <!-- 3-METRIC CLEAN DASHBOARD -->
      <div class="grid grid-cols-3 gap-2.5 text-xs">
        <div class="card-elevated rounded-2xl p-3.5">
          <div class="text-[var(--muted-foreground)]">🔥 今日待清错题</div>
          <div class="text-2xl font-black mt-1 text-red-500 g-num">${mistakeDueCnt}</div>
        </div>
        <div class="card-elevated rounded-2xl p-3.5">
          <div class="text-[var(--muted-foreground)]">⏰ 今日待复习</div>
          <div class="text-2xl font-black mt-1 text-[var(--primary)] g-num">${dueCnt}</div>
        </div>
        <div class="card-elevated rounded-2xl p-3.5" title="有效掌握词汇量 = 定级认证基线 + 本级及更高阶新掌握独立单词（低阶免修词与自定义短语不重复叠加）">
          <div class="text-[var(--muted-foreground)]">🧠 有效掌握词汇量</div>
          <div class="text-2xl font-black mt-1 text-green-600 g-num">${sciVocabCnt} <span class="text-xs font-normal text-[var(--muted-foreground)]">词</span></div>
          ${vocabBk.baseline > 0
            ? `<div class="text-[10px] text-[var(--primary)] mt-0.5">含 ${esc(vocabBk.placementLevel)} 定级基线 ${vocabBk.baseline} + 新掌握 ${vocabBk.newlyMastered}</div>`
            : `<div class="text-[10px] text-[var(--muted-foreground)] mt-0.5">词池 ${wordOnlyTotal} 词${customMasteredCnt > 0 ? ` · 自定义已熟 ${customMasteredCnt}` : ''}</div>`}
        </div>
      </div>

      <!-- CUSTOM MEMORY BAR (自由输入 / 连词自记 -> AI 自动翻译 + 匹配例句) -->
      <div class="card-elevated rounded-2xl p-3.5 flex flex-wrap items-center gap-2 text-xs">
        <span class="font-extrabold text-[var(--primary)]">✨ 自定义记忆：</span>
        <input id="v21-custom-es-in" type="text" placeholder="输入想记的词或连词短语（如 tener ganas de / dar un paseo），或在任意课文里直接鼠标划选…"
          class="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs g-es focus:outline-none focus:border-[var(--primary)]"
          onkeydown="if(event.key==='Enter')window._v21AddCustomMemory()" />
        <button id="v21-custom-add-btn" type="button" onclick="window._v21AddCustomMemory()" class="px-3.5 py-1.5 rounded-xl bg-[var(--foreground)] text-[var(--background)] font-extrabold cursor-pointer shrink-0">✨ 自动识别中文与例句并存入</button>
      </div>

      <!-- LESSON A-Z WORD PICKER (100% SYNCED WITH 闯关 A1-C2 UNITS) -->
      <div class="card-elevated rounded-2xl p-3.5 space-y-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-extrabold text-[var(--primary)]">📥 按课选词（A–Z）：</span>
          <select onchange="window._v21MemPickLvl(this.value)" class="px-2.5 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold">
            ${['A1','A2','B1','B2','C1','C2'].map(l => `<option value="${l}" ${l === importLvl ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <select onchange="window._v21MemPickUnit(this.value)" class="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold">
            ${unitsForLvl.map(u => {
              const cnt = (u.pillars && u.pillars.words) ? u.pillars.words.length : 0;
              return `<option value="${u.id}" ${u.id === importUnitId ? 'selected' : ''}>第 ${u.unitNum} 课 · ${esc(u.title)} (${esc(u.zh)} · ${cnt}词)</option>`;
            }).join('')}
          </select>
          <button type="button" onclick="window._v21MemTogglePicker()" class="px-3.5 py-1.5 rounded-xl font-extrabold cursor-pointer shrink-0 ${pickerOpen ? 'bg-[var(--foreground)] text-[var(--background)]' : 'bg-[var(--primary)] text-[var(--primary-foreground)]'}">
            ${pickerOpen ? '▲ 收起词表' : `📋 展开选词 (${unitSavedCnt}/${unitWordsSorted.length})`}
          </button>
        </div>

        ${pickerOpen ? `
          <div class="pt-2.5 border-t border-[var(--border)] space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-[11px] text-[var(--muted-foreground)]">
                与「闯关 · ${esc(importLvl)} 第 ${selUnitObj ? selUnitObj.unitNum : 1} 课」100% 同步，按 <strong>A → Z</strong> 排列（共 <strong>${unitWordsSorted.length}</strong> 词，已勾选 <strong>${unitSavedCnt}</strong> 词；单击勾选/再点取消）
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="window._v21MemSelectAllUnit(true)" class="px-2.5 py-1 rounded-lg bg-green-600 text-white font-bold cursor-pointer">☑ 本课全选加入</button>
                <button type="button" onclick="window._v21MemSelectAllUnit(false)" class="px-2.5 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">☐ 取消本课已选</button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-1">
              <button type="button" onclick="window._v21MemPickLetter('ALL')" class="px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${pickerLetter === 'ALL' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">全部</button>
              ${availLetters.map(ch => `<button type="button" onclick="window._v21MemPickLetter('${ch}')" class="px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${pickerLetter === ch ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${ch}</button>`).join('')}
              <input id="v21-picker-q" type="search" value="${esc(pickerSearch)}" oninput="window._v21MemPickSearch(this.value)" placeholder="搜词/中文…" class="ml-auto px-2.5 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] text-[11px] w-32" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1">
              ${pickerList.map(w => {
                const saved = window.isInUnifiedMemory && window.isInUnifiedMemory(w.es);
                const wImg = w.img || (window._v21WordImgLookup ? window._v21WordImgLookup(w.es) : '');
                return `
                  <div onclick="window._v21MemToggleUnitWord('${escJs(w.es)}')" class="p-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition select-none ${saved ? 'bg-green-500/12 border-green-600/50' : 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)]'}">
                    <div class="flex items-center gap-2 min-w-0">
                      ${wImg ? `<div class="w-9 h-9 rounded-lg bg-white border border-[var(--border)] shrink-0 flex items-center justify-center overflow-hidden p-0.5"><img src="${esc(wImg)}" alt="${esc(w.es)}" loading="lazy" class="max-w-full max-h-full object-contain"/></div>` : ''}
                      <div class="min-w-0">
                        <div class="font-black g-es truncate">${esc(w.es)}</div>
                        <div class="text-[11px] text-[var(--primary)] font-bold truncate">${esc(w.zh || '')}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" onclick="event.stopPropagation(); speakES('${escJs(w.es)}')" class="px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[10px] cursor-pointer">🔊</button>
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold ${saved ? 'bg-green-600 text-white' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]'}">${saved ? '✓ 已选' : '+ 选'}</span>
                    </div>
                  </div>`;
              }).join('') || '<div class="col-span-full py-6 text-center text-[var(--muted-foreground)]">当前字母/筛选下暂无词条</div>'}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- STUDY MODE SWITCHER (BAICIZHAN PICTURE-WORD + FLASHCARD) -->
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <span class="font-extrabold text-[var(--muted-foreground)]">记忆模式：</span>
        ${[
          ['bcz_mix', '🎯 百词斩图词混刷'],
          ['bcz_img', '🖼️ 看西语选图'],
          ['bcz_zh',  '🇨🇳 看图词选中文'],
          ['flash',   '🃏 经典闪卡']
        ].map(([k, lb]) => `<button type="button" onclick="window._v21MemMode('${k}')" class="px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer ${studyMode === k ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--card)] border-[var(--border)]'}">${lb}</button>`).join('')}
      </div>

      <!-- FILTER BAR -->
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap gap-1.5">
          ${[['all', `全部队列 (${queue.length})`], ['mistake', `🔥 仅清错题 (${mistakeDueCnt})`], ['due', `⏰ 今日待复习 (${dueCnt})`], ['new', '✨ 今日新词']].map(([k, lb]) =>
            `<button type="button" onclick="window._v21MemFilter('${k}')" class="px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${queueFilter === k ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--card)] border-[var(--border)]'}">${lb}</button>`
          ).join('')}
        </div>
        <div class="flex flex-wrap gap-1">
          ${[['all','全部'],['单词','词'],['自定义','自定义']].map(([k, lb]) =>
            `<button type="button" onclick="window._v21MemKind('${k}')" class="px-3 py-1 rounded-lg font-bold border cursor-pointer ${kindFilter === k ? 'bg-[var(--foreground)] text-[var(--background)] border-[var(--foreground)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lb}</button>`
          ).join('')}
        </div>
      </div>

      <!-- SINGLE-FOCUS EBBINGHAUS + BAICIZHAN REVIEW CARD -->
      ${cur ? (() => {
        if (!activeQuiz || activeQuiz.cardId !== cur.id || (studyMode !== 'bcz_mix' && activeQuiz.mode !== studyMode && activeQuiz.pickedIdx === -1)) {
          activeQuiz = buildBaicizhanQuiz(cur, studyMode);
        }
        const qz = activeQuiz;
        const _img = resolveCardImg(cur);
        const answered = qz.pickedIdx >= 0;
        const isImgQuiz = qz.mode === 'bcz_img';
        const isZhQuiz = qz.mode === 'bcz_zh';
        const showAnswerBlock = revealed || answered;
        return `
        <div class="card-elevated rounded-3xl p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-1.5 flex-wrap">
              ${cur.isMistake ? `<span class="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-600 font-black">🔥 错题高优（错 ${cur.mistakeCount || 1} 次）</span>` : `<span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-extrabold">✨ 艾宾浩斯 第 ${cur.stage || 0}/6 阶</span>`}
              <span class="px-2 py-0.5 rounded-full bg-[var(--content)] border border-[var(--border)] font-bold">${esc(cur.level)} · ${esc(cur.kind)}</span>
              ${isImgQuiz ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 font-extrabold">🖼️ 百词斩 · 听词选图</span>` : isZhQuiz ? `<span class="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 font-extrabold">🇨🇳 百词斩 · 看图词选中文</span>` : ''}
            </div>
            <button type="button" onclick="speakES('${escJs(cur.es)}')" class="px-3 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">🔊 朗读</button>
          </div>

          ${(!isImgQuiz && _img) ? `<div class="h-40 rounded-2xl bg-white border border-[var(--border)] flex items-center justify-center overflow-hidden p-1.5"><img src="${esc(_img)}" alt="${esc(cur.es)}" class="max-h-full max-w-full object-contain"/></div>` : ''}

          <div class="text-center py-1 space-y-1">
            <div class="text-2xl sm:text-3xl font-black g-es">${esc(cur.es)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">${isImgQuiz ? '👇 请选出与该西语单词对应的图片' : isZhQuiz ? '👇 结合上方配图与西语，选出正确中文释义' : `来源：${esc(cur.source)} · 队列剩余 ${queue.length} 项`}</div>
          </div>

          ${isImgQuiz ? `
            <div class="grid grid-cols-2 gap-3">
              ${qz.opts.map((o, oi) => {
                const isPicked = qz.pickedIdx === oi;
                const cls = !answered
                  ? 'border-[var(--border)] hover:border-[var(--primary)] cursor-pointer'
                  : (o.correct ? 'border-green-600 ring-2 ring-green-500/35' : (isPicked ? 'border-red-500 ring-2 ring-red-500/30 opacity-85' : 'border-[var(--border)] opacity-50'));
                const isPhoto = /\/wm_/.test(o.img || '');
                return `
                  <button type="button" ${answered ? 'disabled' : ''} onclick="window._v21MemPickOpt(${oi})"
                    class="rounded-2xl bg-white border-2 overflow-hidden transition flex flex-col ${cls}">
                    <div class="h-32 w-full flex items-center justify-center overflow-hidden ${isPhoto ? '' : 'p-1.5'}">
                      <img src="${esc(o.img)}" alt="选项${oi + 1}" class="${isPhoto ? 'w-full h-full object-cover' : 'max-h-full max-w-full object-contain'}"/>
                    </div>
                    ${answered ? `<div class="px-2 py-1.5 text-[11px] font-extrabold text-center border-t ${o.correct ? 'bg-green-500/15 text-green-700' : 'bg-[var(--content)] text-[var(--muted-foreground)]'}">${o.correct ? '✅ ' : ''}${esc(o.es)} · ${esc(o.zh)}</div>` : ''}
                  </button>`;
              }).join('')}
            </div>
          ` : ''}

          ${isZhQuiz ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              ${qz.opts.map((o, oi) => {
                const isPicked = qz.pickedIdx === oi;
                const cls = !answered
                  ? 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)] cursor-pointer'
                  : (o.correct ? 'bg-green-500/15 border-green-600 text-green-700' : (isPicked ? 'bg-red-500/15 border-red-500 text-red-600' : 'bg-[var(--content)] border-[var(--border)] opacity-55'));
                return `
                  <button type="button" ${answered ? 'disabled' : ''} onclick="window._v21MemPickOpt(${oi})"
                    class="p-3.5 rounded-2xl border-2 font-black text-sm text-left transition flex items-center justify-between gap-2 ${cls}">
                    <span>${esc(o.zh)}</span>
                    ${answered && o.correct ? '<span>✅</span>' : (answered && isPicked ? '<span>❌</span>' : '')}
                  </button>`;
              }).join('')}
            </div>
          ` : ''}

          ${showAnswerBlock ? `
            <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2 text-xs">
              <div class="flex items-center justify-between gap-2">
                <div class="text-base font-black text-[var(--primary)]">${esc(cur.zh || '（待补充中文释义）')}</div>
                <span class="text-[11px] text-[var(--muted-foreground)]">${esc(cur.source)}</span>
              </div>
              ${cur.ex ? `<div class="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)]/60">
                <div><div class="italic text-sm g-es">${esc(cur.ex)}</div>${cur.exZh ? `<div class="text-[var(--muted-foreground)] mt-0.5">${esc(cur.exZh)}</div>` : ''}</div>
                <button type="button" onclick="speakES('${escJs(cur.ex)}')" class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
              </div>` : ''}
            </div>
            ${answered ? `<div class="text-xs font-extrabold ${qz.isCorrect ? 'text-green-600' : 'text-red-500'}">${qz.isCorrect ? '✅ 选对了！请确认本题熟练度：' : '❌ 选错了，记住释义后再确认本题熟练度：'}</div>` : ''}
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <button type="button" onclick="window._v21MemGrade('${cur.id}', 0)" class="py-3 px-2 rounded-2xl bg-red-500/12 border ${answered && !qz.isCorrect ? 'border-red-500 ring-2 ring-red-500/35' : 'border-red-500/35'} text-red-600 font-black cursor-pointer">
                <div>😵 忘了</div><div class="text-[10px] opacity-80 mt-0.5">标错题 · 排至队尾</div>
              </button>
              <button type="button" onclick="window._v21MemGrade('${cur.id}', 1)" class="py-3 px-2 rounded-2xl bg-amber-500/12 border border-amber-500/35 text-amber-700 font-black cursor-pointer">
                <div>🤔 模糊</div><div class="text-[10px] opacity-80 mt-0.5">停留本阶 · 1天后</div>
              </button>
              <button type="button" onclick="window._v21MemGrade('${cur.id}', 2)" class="py-3 px-2 rounded-2xl bg-green-500/15 border ${answered && qz.isCorrect ? 'border-green-600 ring-2 ring-green-500/35' : 'border-green-600/40'} text-green-700 font-black cursor-pointer">
                <div>✅ 记住了</div><div class="text-[10px] opacity-80 mt-0.5">${INTERVALS_DAYS[Math.min(6, (cur.stage || 0) + 1)]}天后复习 (+10)</div>
              </button>
              <button type="button" onclick="window._v21MemGrade('${cur.id}', 3)" class="py-3 px-2 rounded-2xl bg-sky-500/12 border border-sky-500/40 text-sky-700 dark:text-sky-300 font-black cursor-pointer">
                <div>⚡ 本来就很熟</div><div class="text-[10px] opacity-80 mt-0.5">${cur.kind === '单词' ? '掌握词+1 · 30天后' : '标熟 · 30天后复检'}</div>
              </button>
            </div>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <button type="button" onclick="window._v21MemReveal()" class="sm:col-span-2 py-3 rounded-2xl ${qz.mode === 'flash' ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm' : 'bg-[var(--content)] border border-[var(--border)] font-bold text-[var(--muted-foreground)]'} cursor-pointer">
                ${qz.mode === 'flash' ? '👀 查看中文释义与例句' : '👀 不确定？直接看答案'}
              </button>
              <button type="button" onclick="window._v21MemGrade('${cur.id}', 3)" class="py-3 rounded-2xl bg-sky-500/12 border border-sky-500/40 text-sky-700 dark:text-sky-300 font-black cursor-pointer">
                ${cur.kind === '单词' ? '⚡ 本来就很熟 (+1词)' : '⚡ 本来就很熟'}
              </button>
            </div>
          `}
        </div>`;
      })() : `
        <div class="card-elevated rounded-3xl p-8 text-center space-y-3 text-xs">
          <div class="text-3xl">🎉</div>
          <div class="text-base font-black">当前队列的错题与到期复习已全部清空！</div>
          <div class="text-[var(--muted-foreground)]">你可以从上方按课次导入下一批新词，或者去「闯关 / 口语陪练 / 错题排雷战」继续推进。</div>
          <button type="button" onclick="window._v21MemTogglePicker(true)" class="px-5 py-2.5 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold cursor-pointer">📋 打开本课 A–Z 词表自由选词</button>
        </div>
      `}
    `;
  };

  window._v21MemPickLvl = l => { importLvl = l; pickerLetter = 'ALL'; pickerSearch = ''; window.renderV21UnifiedMemory(); };
  window._v21MemPickUnit = u => { importUnitId = u; pickerLetter = 'ALL'; pickerSearch = ''; window.renderV21UnifiedMemory(); };
  window._v21MemTogglePicker = forceOpen => { pickerOpen = forceOpen === true ? true : !pickerOpen; window.renderV21UnifiedMemory(); };
  window._v21MemPickLetter = ch => { pickerLetter = ch; window.renderV21UnifiedMemory(); };
  window._v21MemPickSearch = v => {
    pickerSearch = String(v || '');
    window.renderV21UnifiedMemory();
    const inp = document.getElementById('v21-picker-q');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  };
  window._v21MemToggleUnitWord = es => {
    const units = (window.V19_AULA_UNITS && window.V19_AULA_UNITS[importLvl]) || [];
    const u = units.find(x => x.id === importUnitId) || units[0];
    const w = u && u.pillars && (u.pillars.words || []).find(x => x.es === es);
    if (!w) return;
    if (window.isInUnifiedMemory && window.isInUnifiedMemory(w.es)) {
      window.removeWordFromUnifiedMemory(w.es, false);
      if (typeof playSfx === 'function') playSfx('jump');
    } else {
      window.addWordToUnifiedMemory({
        es: w.es, zh: w.zh || '', kind: '单词', level: importLvl, unitId: u.id,
        source: `${importLvl} 第${u.unitNum}课 · ${u.book || 'Aula'}`,
        ex: w.example || w.ex || '', exZh: w.exampleZh || w.exZh || '',
        img: w.img || (window._v21WordImgLookup ? window._v21WordImgLookup(w.es) : '')
      }, false);
      if (typeof playSfx === 'function') playSfx('ok');
    }
    window.renderV21UnifiedMemory();
  };
  window._v21MemSelectAllUnit = selectAll => {
    const units = (window.V19_AULA_UNITS && window.V19_AULA_UNITS[importLvl]) || [];
    const u = units.find(x => x.id === importUnitId) || units[0];
    const ws = (u && u.pillars && u.pillars.words) || [];
    let cnt = 0;
    ws.forEach(w => {
      if (!w || !isValidSpanishFront(w.es)) return;
      if (selectAll) {
        if (!window.isInUnifiedMemory(w.es)) {
          window.addWordToUnifiedMemory({
            es: w.es, zh: w.zh || '', kind: '单词', level: importLvl, unitId: u.id,
            source: `${importLvl} 第${u.unitNum}课 · ${u.book || 'Aula'}`,
            ex: w.example || w.ex || '', exZh: w.exampleZh || w.exZh || '',
            img: w.img || (window._v21WordImgLookup ? window._v21WordImgLookup(w.es) : '')
          }, true);
          cnt++;
        }
      } else {
        if (window.isInUnifiedMemory(w.es)) {
          window.removeWordFromUnifiedMemory(w.es, true);
          cnt++;
        }
      }
    });
    if (typeof window.showXpFloat === 'function') {
      window.showXpFloat(selectAll ? `✅ 已将本课 ${cnt} 个未记单词全部加入每日记忆` : `↩️ 已取消本课 ${cnt} 个已选单词`);
    }
    window.renderV21UnifiedMemory();
  };
  window._v21MemImportBatch = () => { pickerOpen = true; window.renderV21UnifiedMemory(); };
  window._v21MemMode = m => { studyMode = m; activeCardId = null; activeQuiz = null; revealed = false; window.renderV21UnifiedMemory(); };
  window._v21MemPickOpt = oi => {
    if (!activeQuiz || activeQuiz.pickedIdx >= 0) return;
    activeQuiz.pickedIdx = oi;
    const chosen = activeQuiz.opts[oi];
    activeQuiz.isCorrect = !!(chosen && chosen.correct);
    revealed = true;
    if (activeQuiz.isCorrect) {
      if (typeof playSfx === 'function') playSfx('ok');
      const pool = ensurePool();
      const it = pool[activeQuiz.cardId];
      if (it && typeof speakES === 'function') speakES(it.es);
    } else {
      if (typeof playSfx === 'function') playSfx('err');
    }
    window.renderV21UnifiedMemory();
  };
  window._v21MemFilter = f => { queueFilter = f; activeCardId = null; activeQuiz = null; revealed = false; window.renderV21UnifiedMemory(); };
  window._v21MemKind = k => { kindFilter = k; activeCardId = null; activeQuiz = null; revealed = false; window.renderV21UnifiedMemory(); };
  window._v21MemReveal = () => { revealed = true; window.renderV21UnifiedMemory(); };

  window._v21MemGrade = (id, quality) => {
    const pool = ensurePool();
    const it = pool[id];
    if (!it) return;
    const now = Date.now();
    it.lastGradedAt = now;
    it.updatedAt = now;
    if (quality === 0) {
      it.stage = 0;
      it.streak = 0;
      it.isMistake = true;
      it.mistakeCount = (it.mistakeCount || 0) + 1;
      it.dueAt = now; // Stays in today's due count, moves cleanly to back of queue via lastGradedAt (NO delayed count jump!)
      if (typeof playSfx === 'function') playSfx('err');
    } else if (quality === 1) {
      it.stage = Math.max(1, it.stage || 1);
      it.dueAt = now + DAY_MS;
      if (typeof playSfx === 'function') playSfx('jump');
    } else if (quality === 3) {
      it.stage = 6;
      it.streak = Math.max(3, (it.streak || 0) + 1);
      it.isMistake = false;
      it.instantMastered = true;
      it.dueAt = now + 30 * DAY_MS;
      if (typeof state !== 'undefined') {
        state.xp = (Number(state.xp) || 0) + 10;
        state.xpUpdatedAt = now;
        if (!state.srs) state.srs = {};
        state.srs[id] = { stage: 6, lastSeen: now };
      }
      if (typeof playSfx === 'function') playSfx('ok');
      if (typeof window.showXpFloat === 'function') {
        window.showXpFloat(it.kind === '单词' ? '⚡ 已直接计入科学掌握词汇量 +1！' : '⚡ 已标为熟透（自定义表达不计入词汇量，30天后复检）');
      }
    } else {
      it.stage = Math.min(6, (it.stage || 0) + 1);
      it.streak = (it.streak || 0) + 1;
      if (it.isMistake && it.streak >= 2) it.isMistake = false;
      it.dueAt = now + (INTERVALS_DAYS[it.stage] || 1) * DAY_MS;
      if (typeof state !== 'undefined') {
        state.xp = (Number(state.xp) || 0) + 10;
        state.xpUpdatedAt = now;
        if (!state.srs) state.srs = {};
        state.srs[id] = { stage: it.stage, lastSeen: now };
      }
      if (typeof playSfx === 'function') playSfx('ok');
      if (typeof showXpFloat === 'function') showXpFloat(`+10 经验 · ${INTERVALS_DAYS[it.stage]}天后复习`);
    }
    // Advance strictly to next card and unlock so next card is freshly locked!
    const nextQueue = getActiveQueue().filter(x => x.id !== id);
    activeCardId = nextQueue.length ? nextQueue[0].id : null;
    activeQuiz = null;
    revealed = false;
    if (typeof saveState === 'function') saveState();
    if (typeof updateAllUI === 'function') updateAllUI();
    window.renderV21UnifiedMemory();
  };

  // Auto-hook wrong answers from 闯关基础题 & 错题排雷战 & 口语陪练 directly into unified Memory pool!
  function hookMistakeSources() {
    if (typeof window.checkV19DrillMc === 'function' && !window._v21DrillHooked) {
      window._v21DrillHooked = true;
      const orig = window.checkV19DrillMc;
      window.checkV19DrillMc = function (picked, ans, es, zh) {
        if (picked !== ans && es) {
          window.enqueueMemoryMistake(es, zh, { source: '闯关巩固错题', level: window.activeLevel || 'A1' });
        }
        return orig.apply(this, arguments);
      };
    }
    if (typeof window._oralAddToMemory === 'function' && !window._v21OralMemHooked) {
      window._v21OralMemHooked = true;
      window._oralAddToMemory = (es, zh) => {
        window.addWordToUnifiedMemory({ es, zh, kind: '口语表达', source: '口语陪练', level: (window.getUnifiedSpanishProfile && window.getUnifiedSpanishProfile().cefrLevel) || 'A1' }, false);
      };
    }
  }

  // Global Long-Press (0.45s touch or mouse hold) on ANY .lp-mem-card -> instant add to 「每日记忆」!
  function bindGlobalLongPressToMemory() {
    if (window._v22LongPressBound) return;
    window._v22LongPressBound = true;
    let timer = null;
    let startX = 0, startY = 0;
    let activeCard = null;

    function clearLP() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (activeCard) {
        activeCard.style.transform = '';
        activeCard = null;
      }
    }

    function applyCardMemVisual(card, saved) {
      if (!card) return;
      card.style.borderColor = saved ? '#16a34a' : '';
      card.style.boxShadow = saved ? '0 0 0 2px rgba(22,163,74,0.32)' : '';
      const badge = card.querySelector('.lp-badge');
      if (badge) {
        badge.textContent = saved ? '✓ 已记' : '+ 记';
        badge.className = saved
          ? 'lp-badge px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition bg-green-500/15 border-green-600/45 text-green-700'
          : 'lp-badge px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)] text-[var(--foreground)]';
      }
      const addBtn = card.querySelector('button[onclick*="_v21AtlasAddMem"]');
      if (addBtn) {
        addBtn.textContent = saved ? '✓ 已在每日记忆（再点取消）' : '+ 加入每日记忆';
        addBtn.style.background = saved ? 'rgba(22,163,74,0.16)' : '';
        addBtn.style.borderColor = saved ? 'rgba(22,163,74,0.55)' : '';
        addBtn.style.color = saved ? '#15803d' : '';
      }
      if (saved) setTimeout(() => { card.style.boxShadow = ''; }, 700);
    }

    function triggerLP(card, allowToggleOff) {
      if (!card || !card.dataset) return;
      const es = card.dataset.lpEs || '';
      if (!es) return;
      const already = window.isInUnifiedMemory && window.isInUnifiedMemory(es);
      if (already && allowToggleOff) {
        window.removeWordFromUnifiedMemory(es, false);
        if (typeof playSfx === 'function') playSfx('jump');
        applyCardMemVisual(card, false);
        return;
      }
      const zh = card.dataset.lpZh || '';
      const level = card.dataset.lpLvl || 'A1';
      const kind = card.dataset.lpKind || '单词';
      const source = card.dataset.lpSrc || '长按收藏';
      const ex = card.dataset.lpEx || '';
      const exZh = card.dataset.lpExzh || '';
      const img = card.dataset.lpImg || '';
      if (typeof window.addWordToUnifiedMemory === 'function') {
        window.addWordToUnifiedMemory({ es, zh, level, kind, source, ex, exZh, img }, true);
      }
      if (typeof window.showXpFloat === 'function') {
        window.showXpFloat(`📌 已收入每日记忆：${es}`);
      }
      if (typeof playSfx === 'function') playSfx('ok');
      if (navigator.vibrate) { try { navigator.vibrate(25); } catch (_) {} }
      applyCardMemVisual(card, true);
    }

    // 1-click desktop/mobile button handler: click once = save, click again = cancel/unsave!
    window._v22QuickAddCard = function (btn) {
      const card = btn && btn.closest('.lp-mem-card[data-lp-es]');
      if (card) triggerLP(card, true);
    };

    document.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target && e.target.closest('button, input, select, a')) return;
      const card = e.target && e.target.closest('.lp-mem-card[data-lp-es]');
      if (!card) return;
      clearLP();
      activeCard = card;
      startX = e.clientX;
      startY = e.clientY;
      card.style.transform = 'scale(0.985)';
      timer = setTimeout(() => {
        const target = activeCard;
        clearLP();
        triggerLP(target, true);
      }, 450);
    }, { passive: true });

    document.addEventListener('pointermove', (e) => {
      if (!timer) return;
      if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) clearLP();
    }, { passive: true });

    ['pointerup', 'pointercancel', 'scroll'].forEach(ev => {
      window.addEventListener(ev, clearLP, { passive: true, capture: true });
    });
  }

  // ==================== CUSTOM MEMORY (AI AUTO-TRANSLATE + EXAMPLE MATCH) & HIGHLIGHT-TO-SAVE ====================
  window._v21AddCustomMemory = async function (rawEs) {
    const inp = document.getElementById('v21-custom-es-in');
    const btn = document.getElementById('v21-custom-add-btn');
    const es = String(rawEs != null ? rawEs : (inp ? inp.value : '')).trim();
    if (!isValidSpanishFront(es)) {
      if (typeof window.showXpFloat === 'function') window.showXpFloat('⚠️ 请输入或划选有效的西班牙语单词/连词短语');
      return;
    }
    const lvl = (window.getUnifiedSpanishProfile && window.getUnifiedSpanishProfile().cefrLevel) || 'A1';
    if (btn && rawEs == null) { btn.disabled = true; btn.textContent = '⏳ 识别翻译与例句中…'; }
    if (typeof window.showXpFloat === 'function') window.showXpFloat(`✨ 正在为「${es.slice(0, 26)}」识别中文并匹配例句…`);

    let zh = '', ex = '', exZh = '';
    try {
      const r = await fetch('/api/memory/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ es, level: lvl })
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.ok) {
          zh = d.zh || '';
          ex = d.ex || '';
          exZh = d.exZh || '';
        }
      }
    } catch (_) {}

    // Offline fallback: check local Atlas / V19 units if Mac server unreachable (e.g. pure 4G/5G offline)
    if (!zh && atlasPoolCache) {
      const hit = atlasPoolCache.find(x => normWordKey(x.es) === normWordKey(es));
      if (hit) { zh = hit.zh || ''; ex = ex || hit.ex || ''; }
    }

    window.addWordToUnifiedMemory({
      es,
      zh: zh || '自定义西语表达（连网后可补全释义）',
      kind: '自定义',
      level: lvl,
      source: '✨ 自定义记忆（连词/划词）',
      ex,
      exZh
    }, true);
    if (typeof playSfx === 'function') playSfx('ok');
    if (typeof window.showXpFloat === 'function') {
      window.showXpFloat(`✨ 已加入自定义记忆：${es}${zh ? ' → ' + zh : ''}`);
    }
    if (inp && rawEs == null) inp.value = '';
    if (btn && rawEs == null) { btn.disabled = false; btn.textContent = '✨ 自动识别中文与例句并存入'; }
    if (document.getElementById('v21-memory-unified')) window.renderV21UnifiedMemory();
  };

  function bindGlobalSelectionToCustomMemory() {
    if (window._v22SelMemBound) return;
    window._v22SelMemBound = true;
    let pill = null;

    function hidePill() {
      if (pill) { pill.style.display = 'none'; pill.dataset.es = ''; }
    }

    function ensurePill() {
      if (pill) return pill;
      pill = document.createElement('button');
      pill.type = 'button';
      pill.id = 'v22-sel-custom-pill';
      pill.style.cssText = 'display:none;position:fixed;z-index:210;padding:7px 14px;border-radius:999px;background:#1c1917;color:#fde68a;border:1.5px solid rgba(253,230,138,0.65);font-size:12px;font-weight:800;box-shadow:0 10px 28px rgba(0,0,0,0.42);cursor:pointer;max-width:88vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      pill.addEventListener('mousedown', e => e.preventDefault());
      pill.addEventListener('click', () => {
        const es = pill.dataset.es || '';
        hidePill();
        try { window.getSelection().removeAllRanges(); } catch (_) {}
        if (es) window._v21AddCustomMemory(es);
      });
      document.body.appendChild(pill);
      return pill;
    }

    function checkSelection() {
      const sel = window.getSelection && window.getSelection();
      if (!sel || sel.isCollapsed) { hidePill(); return; }
      const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
      if (anchorEl && anchorEl.closest('input, textarea')) { hidePill(); return; }
      const txt = String(sel.toString() || '').replace(/\s+/g, ' ').trim();
      if (txt.length < 2 || txt.length > 90 || !isValidSpanishFront(txt)) { hidePill(); return; }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (!rect || (rect.width === 0 && rect.height === 0)) { hidePill(); return; }
        const p = ensurePill();
        p.dataset.es = txt;
        p.textContent = `✨ 记入自定义记忆：「${txt.length > 26 ? txt.slice(0, 26) + '…' : txt}」`;
        p.style.display = 'block';
        const top = Math.max(12, rect.top - 42);
        const left = Math.min(window.innerWidth - 240, Math.max(12, rect.left + rect.width / 2 - 110));
        p.style.top = top + 'px';
        p.style.left = left + 'px';
      } catch (_) { hidePill(); }
    }

    document.addEventListener('mouseup', () => setTimeout(checkSelection, 30));
    document.addEventListener('touchend', () => setTimeout(checkSelection, 120));
    document.addEventListener('mousedown', e => {
      if (pill && e.target !== pill) hidePill();
    });
    window.addEventListener('scroll', hidePill, { passive: true, capture: true });
  }

  function bootstrapV21Memory() {
    ensureWordImgMap();
    hookMistakeSources();
    bindGlobalLongPressToMemory();
    bindGlobalSelectionToCustomMemory();
    window.renderMemoryStudio = () => window.renderV21UnifiedMemory();
    const prevSetTab = window.setBottomTab;
    if (typeof prevSetTab === 'function' && !window._v21MemTabHooked) {
      window._v21MemTabHooked = true;
      window.setBottomTab = function (tab) {
        prevSetTab.apply(this, arguments);
        if (tab === 'memory') window.renderV21UnifiedMemory();
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapV21Memory, 120));
  } else {
    setTimeout(bootstrapV21Memory, 120);
  }
})();
