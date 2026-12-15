/* ==========================================================================
   v19 Aula Internacional Plus (A1-C1) + Nuevo DELE (C2) Structured Path Engine
   & 5-Pillar Learning Workspace for 「西语工作站」
   - Preserves Groubot v18 Galería 5-tab UI and old ELE reference intact.
   - Completely separate from 《口袋西语》 game rules/timers.
   - Supports: 5 Pillars (人名库 reference-only), Listening (real MP3 + answers),
     Reading (textbook passages + answers), Speaking (Web Speech API),
     Dialogue (A/B/C 3-option), Writing (open-ended short answer always passes),
     and Core Drills (MC, Letter Cloze, Audio Cloze; Judgment suspended).
   ========================================================================== */
(function () {
  'use strict';

  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const LEVEL_LABELS = {
    A1: 'A1 入门 · Aula Internacional Plus 1',
    A2: 'A2 进阶 · Aula Internacional Plus 2',
    B1: 'B1 中级 · Aula Internacional Plus 3',
    B2: 'B2 中高级 · Aula Internacional Plus 4 & 5',
    C1: 'C1 高级 · Aula C1',
    C2: 'C2 精通 · Nuevo DELE C2'
  };

  // All 20 animated grammar toys + 2 bonus widgets mapped directly into their exact Aula A1-C1 lessons
  const UNIT_GRAMMAR_TOYS = {
    'A1-U01': ['gender_lights', 'gt-numbers-calc', 'tu_usted_hat'],
    'A1-U02': ['gt-verb-lab', 'gt-por-para'],
    'A1-U03': ['gt-confusing-twins', 'ser_estar'],
    'A1-U04': ['gt-interrogatives'],
    'A1-U05': ['gustar_arrows'],
    'A1-U06': ['gt-clock-calendar', 'gt-reflexive-day'],
    'A1-U07': ['neg_gate'],
    'A1-U08': ['cat_preps'],
    'A1-U09': ['time_machine', 'gt-confusing-twins'],
    'A2-U01': ['gt-verb-lab', 'lo_que_bag'],
    'A2-U02': ['gt-past-cinema'],
    'A2-U03': ['gustar_arrows'],
    'A2-U04': ['bonus_comp', 'cat_preps', 'ser_estar'],
    'A2-U05': ['tu_usted_hat', 'gt-imperative-lab'],
    'A2-U06': ['time_machine'],
    'A2-U07': ['se_lo_boom'],
    'A2-U08': ['tener_estar', 'gustar_arrows', 'gt-imperative-lab'],
    'A2-U09': ['gt-past-cinema'],
    'A2-U10': ['gt-past-cinema', 'time_machine'],
    'B1-U01': ['neg_gate', 'gt-imperative-lab'],
    'B1-U02': ['gt-verb-lab'],
    'B1-U03': ['bonus_cert', 'time_machine'],
    'B1-U04': ['se_lo_boom'],
    'B1-U05': ['gt-imperative-lab', 'bonus_comp'],
    'B1-U06': ['gt-subjunctive-magic'],
    'B1-U09': ['gt-subjunctive-magic', 'tener_estar'],
    'B1-U10': ['lo_que_bag'],
    'B1-U11': ['gt-subjunctive-magic', 'bonus_cert'],
    'B1-U12': ['bonus_cert'],
    'B2-U02': ['bonus_cert', 'gt-subjunctive-magic'],
    'B2-U03': ['time_machine', 'gt-subjunctive-magic'],
    'B2-U04': ['lo_que_bag'],
    'B2-U05': ['gt-por-para'],
    'B2-U07': ['gt-reflexive-day'],
    'B2-U08': ['time_machine'],
    'B2-U12': ['gt-subjunctive-magic', 'gt-past-cinema'],
    'C1-U03': ['bonus_cert'],
    'C1-U04': ['time_machine', 'bonus_comp'],
    'C1-U09': ['gt-subjunctive-magic']
  };
  let v19ActiveUnitToy = null;

  function parkGrammarWidgetsSafely() {
    const home = document.getElementById('tab-grammar');
    if (!home) return;
    ['grammar-toy-stage', 'gt-a2-bonus-widgets'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.parentNode !== home) home.appendChild(el);
    });
  }

  function mountUnitGrammarToy(uid, toyId) {
    const host = document.getElementById('v19-unit-toy-host');
    if (!host) return;
    parkGrammarWidgetsSafely();
    host.innerHTML = '';
    if (!toyId) return;

    if (toyId === 'bonus_cert' || toyId === 'bonus_comp') {
      const bonus = document.getElementById('gt-a2-bonus-widgets');
      if (bonus) {
        bonus.classList.remove('hidden');
        bonus.open = true;
        host.appendChild(bonus);
        if (typeof renderCertainty === 'function') renderCertainty();
        if (typeof renderComparative === 'function') renderComparative();
      }
      return;
    }

    const toys = window.GRAMMAR_THEATER || [];
    const idx = toys.findIndex(t => t.id === toyId);
    const stage = document.getElementById('grammar-toy-stage');
    if (idx >= 0 && stage) {
      stage.classList.remove('hidden');
      host.appendChild(stage);
      if (typeof window._gtGoToy === 'function') {
        window._gtGoToy(idx);
      } else if (typeof renderGrammarTheater === 'function') {
        renderGrammarTheater();
        if (typeof window._gtGoToy === 'function') window._gtGoToy(idx);
      }
    }
  }
  window.selectV19UnitToy = function (uid, toyId) {
    v19ActiveUnitToy = toyId;
    document.querySelectorAll('.v19-utoy-pill').forEach(b => b.classList.toggle('acc', b.dataset.utoy === toyId));
    mountUnitGrammarToy(uid, toyId);
  };

  let v19UseLegacyEle = false;
  let v19ActiveUnitId = null;
  let v19UnitTab = 'pillars'; // 'pillars' | 'listen' | 'read' | 'speak' | 'dialogue' | 'write' | 'drills'
  let v19PillarSub = 'words'; // 'words' | 'collocs' | 'patterns' | 'grammar' | 'names'
  let v19DrillMode = 'mc';    // 'mc' | 'cloze' | 'audioCloze' | 'judge'
  let v19DrillIdx = 0;
  let v19DrillAnswered = false;
  let v19FullDbCache = {};
  let v19A1UnitBank = null;
  let v19PillarSearch = '';
  let v19PillarLimit = 60;
  let v19SpeechRec = null;

  async function ensureA1UnitBank() {
    if (v19A1UnitBank) return v19A1UnitBank;
    try {
      const r = await fetch('data/v19_a1_unit_bank.json?v=a51full-20261215-104640');
      if (r.ok) {
        v19A1UnitBank = await r.json();
        if (v19ActiveUnitId && v19ActiveUnitId.startsWith('A1-')) {
          renderV19UnitWorkspace(v19ActiveUnitId);
        }
      }
    } catch (_) {}
    return v19A1UnitBank;
  }

  const esc = s => String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
  const normEs = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:()«»"']/g, '').trim();

  function getAulaUnits(lvl) {
    return (window.V19_AULA_UNITS && window.V19_AULA_UNITS[lvl]) || [];
  }
  function findAulaUnit(uid) {
    for (const lvl of LEVELS) {
      const hit = getAulaUnits(lvl).find(u => u.id === uid);
      if (hit) return hit;
    }
    return null;
  }

  // Unit step tracking: 6 learning pillars/skills = 1..6 (each ~17%, 6/6 = 100%)
  const STEP_KEYS = ['pillars', 'listen', 'read', 'speak', 'dialogue', 'write'];
  const STEP_NUM = { pillars: 1, listen: 2, read: 3, speak: 4, dialogue: 5, write: 6 };
  const STEP_LABELS = { pillars: '五板块', listen: '听', read: '读', speak: '说', dialogue: '对话', write: '写', drills: '巩固' };

  function getV19DoneSteps(uid) {
    if (typeof state === 'undefined' || !state.unitSteps) return [];
    const arr = Array.isArray(state.unitSteps[uid]) ? state.unitSteps[uid] : [];
    return arr.filter(x => Number.isInteger(x) && x >= 1 && x <= 6);
  }
  function getV19UnitPct(uid) {
    const n = getV19DoneSteps(uid).length;
    return Math.min(100, Math.round((n / 6) * 100));
  }
  function refreshV19HeaderBadges(uid) {
    const doneSteps = getV19DoneSteps(uid);
    const pct = getV19UnitPct(uid);
    const pctEl = document.getElementById('ld-pct-badge');
    if (pctEl) pctEl.textContent = `本课 ${pct}% (${doneSteps.length}/6 环节)`;
    document.querySelectorAll('.v19-utab').forEach(b => {
      const m = (b.getAttribute('onclick') || '').match(/'([^']+)'/);
      if (m && STEP_NUM[m[1]] && doneSteps.includes(STEP_NUM[m[1]])) {
        b.classList.add('done');
        if (!b.textContent.startsWith('✓ ')) b.textContent = '✓ ' + b.textContent;
      }
    });
  }

  function markV19StepDone(uid, stepKey, silent, keepDom) {
    if (typeof state === 'undefined') return;
    if (!state.unitSteps) state.unitSteps = {};
    const num = STEP_NUM[stepKey];
    if (!num) return;
    const cur = new Set(getV19DoneSteps(uid));
    const added = !cur.has(num);
    cur.add(num);
    state.unitSteps[uid] = Array.from(cur).sort((a, b) => a - b);
    if (added) {
      const bonus = cur.size >= 6 ? 30 : 15;
      state.xp = (Number(state.xp) || 0) + bonus;
      state.xpUpdatedAt = Date.now();
      if (typeof burstConfetti === 'function' && cur.size >= 6) burstConfetti();
      if (!silent && typeof showXpFloat === 'function') showXpFloat(`+${bonus} 经验`);
    }
    if (typeof saveState === 'function') saveState();
    if (typeof updateAllUI === 'function') updateAllUI();
    if (v19ActiveUnitId === uid) {
      if (keepDom) refreshV19HeaderBadges(uid);
      else renderV19UnitWorkspace(uid);
    }
  }

  function injectV19Styles() {
    if (document.getElementById('v19-path-styles')) return;
    const st = document.createElement('style');
    st.id = 'v19-path-styles';
    st.textContent = `
      .v19-chip { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:999px; font-size:11px; font-weight:700; background:var(--content); border:1px solid var(--border); color:var(--foreground); }
      .v19-chip.acc { background:color-mix(in srgb, var(--primary) 12%, transparent); border-color:color-mix(in srgb, var(--primary) 35%, transparent); color:var(--primary); }
      .v19-chip.warn { background:rgba(217,119,6,0.12); border-color:rgba(217,119,6,0.35); color:#b45309; }
      .v19-chip.ok { background:rgba(22,163,74,0.12); border-color:rgba(22,163,74,0.35); color:#15803d; }
      .v19-pillar-bar { display:grid; grid-template-columns:repeat(5, minmax(0,1fr)); gap:8px; }
      @media (max-width:640px){ .v19-pillar-bar { grid-template-columns:repeat(3, minmax(0,1fr)); } }
      .v19-pillar-stat { padding:10px 12px; border-radius:16px; background:var(--card); border:1px solid var(--border); }
      .v19-pillar-stat b { display:block; font-size:17px; font-variant-numeric:tabular-nums; color:var(--foreground); }
      .v19-pillar-stat span { display:block; font-size:11px; color:var(--muted-foreground); margin-top:2px; }
      .v19-utabs { display:flex; gap:6px; overflow-x:auto; padding-bottom:2px; scrollbar-width:none; }
      .v19-utabs::-webkit-scrollbar { display:none; }
      .v19-utab { flex:0 0 auto; padding:8px 13px; border-radius:12px; font-size:12px; font-weight:800; border:1px solid var(--border); background:var(--content); color:var(--muted-foreground); cursor:pointer; transition:all .16s ease; }
      .v19-utab.on { background:var(--primary); color:var(--primary-foreground); border-color:var(--primary); box-shadow:0 4px 12px color-mix(in srgb, var(--primary) 24%, transparent); }
      .v19-utab.done:not(.on) { border-color:rgba(22,163,74,0.45); color:#15803d; }
      .v19-card { background:var(--card); border:1px solid var(--border); border-radius:20px; padding:16px; }
      .v19-opt { width:100%; text-align:left; padding:11px 14px; border-radius:14px; border:1px solid var(--border); background:var(--content); font-size:13px; font-weight:600; cursor:pointer; transition:all .15s ease; }
      .v19-opt:hover { border-color:var(--primary); }
      .v19-opt.ok { background:rgba(22,163,74,0.13); border-color:#16a34a; color:#15803d; }
      .v19-opt.err { background:rgba(220,38,38,0.12); border-color:#dc2626; color:#b91c1c; }
      .v19-src { font-size:11px; color:var(--muted-foreground); display:inline-flex; align-items:center; gap:4px; }
      .v19-passage { white-space:pre-line; line-height:1.8; font-size:14px; padding:14px 16px; border-radius:16px; background:var(--content); border-left:3px solid var(--primary); }
      .v19-mic-btn { display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:14px; font-weight:800; font-size:13px; cursor:pointer; border:none; background:var(--primary); color:var(--primary-foreground); transition:transform .15s ease, box-shadow .15s ease; }
      .v19-mic-btn.recording { background:#dc2626; color:#fff; box-shadow:0 0 0 6px rgba(220,38,38,0.22); animation:v19Pulse 1.2s infinite; }
      @keyframes v19Pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.03)} }
      .v19-modal-bg { position:fixed; inset:0; z-index:90; background:rgba(15,12,10,0.62); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; padding:14px; }
      .v19-modal { width:min(760px, 100%); max-height:86vh; overflow:hidden; display:flex; flex-direction:column; background:var(--card); border:1px solid var(--border); border-radius:24px; box-shadow:0 24px 60px rgba(0,0,0,0.35); }
    `;
    document.head.appendChild(st);
  }

  // Ensure C1 & C2 buttons exist in #top-cefr-pills
  function ensureSixCefrPills() {
    const bar = document.getElementById('top-cefr-pills');
    if (!bar) return;
    LEVELS.forEach(lvl => {
      if (!bar.querySelector(`[data-lvl="${lvl}"]`)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.lvl = lvl;
        btn.className = 'lvl-pill whitespace-nowrap px-2.5 sm:px-3.5 py-1.5 rounded-xl cursor-pointer transition';
        btn.textContent = lvl;
        bar.appendChild(btn);
      }
    });
    bar.querySelectorAll('.lvl-pill').forEach(b => {
      if (b.dataset.v19Bound) return;
      b.dataset.v19Bound = '1';
      // Clone to cleanly replace legacy listener with v19 setLevel
      const clone = b.cloneNode(true);
      clone.dataset.v19Bound = '1';
      clone.addEventListener('click', () => window.setLevel(clone.dataset.lvl));
      b.replaceWith(clone);
    });
  }

  // Render A1–C2 Level Summary & Path Map
  function renderV19PathMap() {
    injectV19Styles();
    const mapEl = document.getElementById('path-map-view');
    const detEl = document.getElementById('lesson-detail-view');
    if (!mapEl || !detEl) return;

    const lvl = LEVELS.includes(window.activeLevel) ? window.activeLevel : 'A1';

    // If user switched to 旧版 ELE 参考 (only available for A1/A2), delegate cleanly to original ELE renderer
    if (v19UseLegacyEle && (lvl === 'A1' || lvl === 'A2')) {
      const oldBar = detEl.querySelector('.lstep-btn') && detEl.querySelector('.lstep-btn').parentElement;
      if (oldBar) oldBar.classList.remove('hidden');
      const backBtn = detEl.querySelector('button[onclick*="closeLessonDetail"]');
      if (backBtn) {
        backBtn.textContent = '← 返回旧版 ELE 课程表';
        backBtn.onclick = () => { if (typeof closeLessonDetail === 'function') closeLessonDetail(); };
      }
      if (typeof window._legacyRenderPathMap === 'function') {
        window._legacyRenderPathMap();
      }
      injectLegacyToggleBanner(mapEl, lvl, true);
      return;
    }
    v19UseLegacyEle = false;

    if (v19ActiveUnitId) {
      mapEl.classList.add('hidden');
      detEl.classList.remove('hidden');
      renderV19UnitWorkspace(v19ActiveUnitId);
      return;
    }

    mapEl.classList.remove('hidden');
    detEl.classList.add('hidden');

    const units = getAulaUnits(lvl);
    const sum = (window.V19_FIVE_PILLARS_SUMMARY && window.V19_FIVE_PILLARS_SUMMARY.levels && window.V19_FIVE_PILLARS_SUMMARY.levels[lvl]) || {};

    // Update hero header & featured next unit card
    const badgeEl = document.getElementById('lvl-title-badge');
    if (badgeEl) badgeEl.textContent = LEVEL_LABELS[lvl] || lvl;
    const fullCnt = units.filter(u => getV19UnitPct(u.id) >= 100).length;
    const cntEl = document.getElementById('lvl-units-done');
    if (cntEl) cntEl.textContent = `${fullCnt}/${units.length} 课`;

    const nextUnit = units.find(u => getV19UnitPct(u.id) < 100) || units[0];
    if (nextUnit) {
      const fK = document.getElementById('path-feature-k');
      if (fK) fK.textContent = `${lvl} · ${nextUnit.book} · 第 ${nextUnit.unitNum} 课${getV19UnitPct(nextUnit.id) > 0 ? ' · ' + getV19UnitPct(nextUnit.id) + '%' : ''}`;
      const fT = document.getElementById('path-feature-title');
      if (fT) fT.textContent = nextUnit.title;
      const fZ = document.getElementById('path-feature-zh');
      if (fZ) fZ.textContent = nextUnit.zh;
      const fS = document.getElementById('path-feature-steps');
      if (fS) {
        const ds = getV19DoneSteps(nextUnit.id);
        const firstOpen = [1, 2, 3, 4, 5, 6].find(s => !ds.includes(s));
        fS.innerHTML = ['五板块', '听', '读', '说', '对话', '写'].map((lb, k) =>
          `<div class="${ds.includes(k + 1) ? 'done' : (k + 1 === firstOpen ? 'next' : '')}"><i></i><span>${lb}</span></div>`
        ).join('');
      }
      ['btn-continue-next-unit', 'btn-continue-next-unit-mob'].forEach(id => {
        const b = document.getElementById(id);
        if (b) {
          b.innerHTML = `进入第 ${nextUnit.unitNum} 课 ${window.gIcon ? window.gIcon('flecha', 16) : '→'}`;
          b.onclick = () => window.openV19Unit(nextUnit.id);
        }
      });
    }

    // Build 5-pillar database strip + Aula/DELE unit list + optional 旧版 ELE toggle
    const secHead = mapEl.querySelector('.g-sec');
    if (secHead) {
      secHead.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 w-full">
          <div>
            <h3>${lvl === 'C2' ? 'Nuevo DELE C2 主课程轴' : `Aula 编号课次主轴（${sum.baselineBook || lvl}）`}</h3>
            <p class="text-[11px] text-[var(--muted-foreground)] mt-0.5">每课从五板块底层数据库按 ${lvl} 级别取数 · 覆盖听/说/读/对话/写完整闭环</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" onclick="window.openV19LevelDbModal('${lvl}')" class="v19-chip acc cursor-pointer">📚 完整 ${lvl} 五板块底库 (${(sum['单词'] || 0).toLocaleString()} 词)</button>
            <button type="button" onclick="window.openAdaptivePlacementModal && window.openAdaptivePlacementModal()" class="v19-chip cursor-pointer">🧭 自适应定级 / 跳级考</button>
          </div>
        </div>
      `;
    }

    // Inject 5-pillar summary strip right above #scurve-path-nodes
    let pStrip = document.getElementById('v19-five-pillar-strip');
    if (!pStrip) {
      pStrip = document.createElement('div');
      pStrip.id = 'v19-five-pillar-strip';
      pStrip.className = 'mb-3 space-y-2';
      const nodesEl = document.getElementById('scurve-path-nodes');
      if (nodesEl && nodesEl.parentNode) nodesEl.parentNode.insertBefore(pStrip, nodesEl);
    }
    pStrip.innerHTML = `
      <div class="v19-pillar-bar">
        <div class="v19-pillar-stat"><b>${(sum['单词'] || 0).toLocaleString()}</b><span>单词 · ${lvl}</span></div>
        <div class="v19-pillar-stat"><b>${(sum['搭配'] || 0).toLocaleString()}</b><span>搭配（固定/短语/词组）</span></div>
        <div class="v19-pillar-stat"><b>${(sum['句式'] || 0).toLocaleString()}</b><span>句式（正式/随意/礼貌）</span></div>
        <div class="v19-pillar-stat"><b>${(sum['语法'] || 0).toLocaleString()}</b><span>语法 · 考试核心</span></div>
        <div class="v19-pillar-stat"><b>${(sum['人名库'] || 0).toLocaleString()}</b><span>人名库 · 仅参考不出题</span></div>
      </div>
    `;

    const wrap = document.getElementById('scurve-path-nodes');
    if (!wrap) return;
    wrap.innerHTML = '';
    const placementLv = (typeof state !== 'undefined' && state.placementLevel) || null;
    const lvOrder = ['A1','A2','B1','B2','C1','C2'];
    const isExemptLv = placementLv && lvOrder.indexOf(lvl) < lvOrder.indexOf(placementLv);
    units.forEach((u, i) => {
      const pct = getV19UnitPct(u.id);
      const isSkipped = !!(typeof state !== 'undefined' && state.skippedUnits && state.skippedUnits[u.id]);
      const isFull = pct >= 100 || isExemptLv || isSkipped;
      const isNext = !isFull && units.slice(0, i).every(prev => getV19UnitPct(prev.id) >= 100 || (typeof state !== 'undefined' && state.skippedUnits && state.skippedUnits[prev.id]));
      const trCount = (u.activities && u.activities.listening && u.activities.listening.tracks || []).length;
      const tc = (u.pillars && u.pillars.totalCounts) || {};
      const wCount = tc.words || (u.pillars && u.pillars.words || []).length;
      const qCount = tc.extractedQuestions || 0;
      const toyCnt = (UNIT_GRAMMAR_TOYS[u.id] || []).length;
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'g-row' + (isNext ? ' g-next' : '');
      row.addEventListener('click', () => window.openV19Unit(u.id));
      row.innerHTML = `
        <span class="g-thumb g-idx">${String(u.unitNum).padStart(2, '0')}</span>
        <div class="min-w-0 text-left">
          <b class="g-es">${esc(u.title)}</b>
          <em>${esc(u.zh)} · ${esc(u.book)}${trCount ? ` · 🎧 ${trCount}段原声` : ''} · ${wCount} 词${qCount ? ` · ${qCount} 题` : ''}${toyCnt ? ` · 🎭 ${toyCnt}语法机关` : ''}</em>
        </div>
        <span class="g-p ${isFull ? 'ok' : isNext ? 'acc' : ''}">${isExemptLv || isSkipped ? '定级免修' : isFull ? '已通关' : isNext ? '进行中' : pct > 0 ? pct + '%' : '进入'}</span>
      `;
      wrap.appendChild(row);
    });
  }

  function injectLegacyToggleBanner(mapEl, lvl, isLegacy) {
    let pStrip = document.getElementById('v19-five-pillar-strip');
    if (!pStrip) {
      pStrip = document.createElement('div');
      pStrip.id = 'v19-five-pillar-strip';
      const nodesEl = document.getElementById('scurve-path-nodes');
      if (nodesEl && nodesEl.parentNode) nodesEl.parentNode.insertBefore(pStrip, nodesEl);
    }
    if (isLegacy) {
      pStrip.innerHTML = `
        <div class="v19-card flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="text-xs">
            <strong class="text-[var(--primary)]">🗂️ 当前正在浏览：旧版 ELE ${lvl} 参考课程（原样保留，不删除）</strong>
            <div class="text-[var(--muted-foreground)] mt-0.5">主课程轴已按新框架切换为 Aula Internacional Plus（A1–C1）与 Nuevo DELE（C2）。</div>
          </div>
          <button type="button" onclick="window.toggleV19LegacyEle(false)" class="v19-chip acc cursor-pointer">← 返回 Aula 主课程轴</button>
        </div>
      `;
    }
  }

  window.toggleV19LegacyEle = function () {
    v19UseLegacyEle = false;
    renderV19PathMap();
  };

  window.openV19Unit = function (uid) {
    v19ActiveUnitId = uid;
    v19UnitTab = 'pillars';
    v19PillarSub = 'words';
    v19PillarSearch = '';
    v19PillarLimit = 60;
    v19DrillMode = 'mc';
    v19DrillIdx = 0;
    v19DrillAnswered = false;
    if (uid && uid.startsWith('A1-') && !v19A1UnitBank) ensureA1UnitBank();
    renderV19PathMap();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.closeV19Unit = function () {
    stopSpeechRec();
    parkGrammarWidgetsSafely();
    v19ActiveUnitId = null;
    v19ActiveUnitToy = null;
    renderV19PathMap();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.setV19UnitTab = function (tab) {
    stopSpeechRec();
    v19UnitTab = tab;
    v19DrillAnswered = false;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
  };

  window.setV19PillarSub = function (sub) {
    v19PillarSub = sub;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
  };

  window.setV19DrillMode = function (mode) {
    v19DrillMode = mode;
    v19DrillIdx = 0;
    v19DrillAnswered = false;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
  };

  function renderV19UnitWorkspace(uid) {
    const u = findAulaUnit(uid);
    if (!u) return;
    const detEl = document.getElementById('lesson-detail-view');
    const wbShell = document.getElementById('embedded-workbook-shell');
    if (wbShell) wbShell.classList.add('hidden');

    const doneSteps = getV19DoneSteps(uid);
    const pct = getV19UnitPct(uid);

    // Update top lesson card header cleanly
    const backBtn = detEl.querySelector('button[onclick*="closeLessonDetail"]');
    if (backBtn) {
      backBtn.textContent = `← 返回 ${u.level} 课程路径`;
      backBtn.onclick = () => window.closeV19Unit();
    }
    const pctEl = document.getElementById('ld-pct-badge');
    if (pctEl) pctEl.textContent = `本课 ${pct}% (${doneSteps.length}/6 环节)`;
    const metaEl = document.getElementById('ld-meta');
    if (metaEl) metaEl.textContent = `${u.level} · ${u.book} · ${u.level === 'C2' ? 'Modelo' : 'Unidad'} ${u.bookUnitNum}（来源仅标书名/音轨，不标页码）`;
    const titleEl = document.getElementById('ld-title');
    if (titleEl) titleEl.textContent = `${u.title} · ${u.zh}`;
    const subEl = document.getElementById('ld-sub');
    if (subEl) subEl.textContent = `本课目标：${(u.objectives || []).join(' ｜ ')}`;

    // Hide old 4-button row and render our clean 7-tab workspace bar inside #lesson-step-body
    const oldBar = detEl.querySelector('.lstep-btn') && detEl.querySelector('.lstep-btn').parentElement;
    if (oldBar) oldBar.classList.add('hidden');

    const body = document.getElementById('lesson-step-body');
    if (!body) return;

    const tabs = [
      { k: 'pillars', label: '① 五板块语料', step: 1 },
      { k: 'listen',  label: '② 听·教材听力', step: 2 },
      { k: 'read',    label: '③ 读·教材阅读', step: 3 },
      { k: 'speak',   label: '④ 说·语音识别', step: 4 },
      { k: 'dialogue',label: '⑤ 对话·A/B/C', step: 5 },
      { k: 'write',   label: '⑥ 写·开放简答', step: 6 },
      { k: 'drills',  label: '⚡ 四类基础巩固', step: null }
    ];

    let panelHtml = '';
    if (v19UnitTab === 'pillars') panelHtml = renderPillarsPanel(u);
    else if (v19UnitTab === 'listen') panelHtml = renderListeningPanel(u);
    else if (v19UnitTab === 'read') panelHtml = renderReadingPanel(u);
    else if (v19UnitTab === 'speak') panelHtml = renderSpeakingPanel(u);
    else if (v19UnitTab === 'dialogue') panelHtml = renderDialoguePanel(u);
    else if (v19UnitTab === 'write') panelHtml = renderWritingPanel(u);
    else if (v19UnitTab === 'drills') panelHtml = renderDrillsPanel(u);

    parkGrammarWidgetsSafely();
    body.innerHTML = `
      <div class="v19-utabs">
        ${tabs.map(t => {
          const isDone = t.step && doneSteps.includes(t.step);
          return `<button type="button" onclick="window.setV19UnitTab('${t.k}')" class="v19-utab ${v19UnitTab === t.k ? 'on' : ''} ${isDone ? 'done' : ''}">${isDone ? '✓ ' : ''}${t.label}</button>`;
        }).join('')}
      </div>
      <div id="v19-unit-panel" class="space-y-4">${panelHtml}</div>
    `;
    if (v19UnitTab === 'pillars' && v19PillarSub === 'grammar') {
      const unitToys = UNIT_GRAMMAR_TOYS[u.id] || [];
      if (unitToys.length) {
        if (!v19ActiveUnitToy || !unitToys.includes(v19ActiveUnitToy)) v19ActiveUnitToy = unitToys[0];
        mountUnitGrammarToy(u.id, v19ActiveUnitToy);
      }
    }
  }

  // ==================== 1. FIVE PILLARS PANEL (ZERO COMPRESSION, DIRECTLY REFERENCES EXTRACTED CSV) ====================
  window.setV19PillarSearch = function (val) {
    v19PillarSearch = String(val || '');
    v19PillarLimit = 60;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
    const inp = document.getElementById('v19-pillar-search');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  };
  window.moreV19PillarItems = function () {
    v19PillarLimit += 80;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
  };

  function renderPillarsPanel(u) {
    const bank = (u.level === 'A1' && v19A1UnitBank && v19A1UnitBank[u.id]) || null;
    const p = u.pillars || { words: [], collocs: [], patterns: [], grammar: [], names: [] };
    const tc = p.totalCounts || {};
    const wordsFull = bank ? bank.words : p.words;
    const collocsFull = bank ? bank.collocs : p.collocs;
    const patternsFull = bank ? bank.patterns : p.patterns;
    const grammarFull = bank ? bank.grammar : p.grammar;
    const subTabs = [
      { k: 'words',    lbl: `单词 (${wordsFull.length.toLocaleString()})` },
      { k: 'collocs',  lbl: `搭配 (${collocsFull.length.toLocaleString()})` },
      { k: 'patterns', lbl: `句式 (${patternsFull.length.toLocaleString()})` },
      { k: 'grammar',  lbl: `语法 (${grammarFull.length.toLocaleString()})` },
      { k: 'names',    lbl: `人名库·仅参考 (${p.names.length})` }
    ];

    const q = v19PillarSearch.trim().toLowerCase();
    let listHtml = '';
    if (v19PillarSub === 'words') {
      const filtered = q ? wordsFull.filter(w => ((w.es || '') + ' ' + (w.zh || '') + ' ' + (w.dom || w.domain || '')).toLowerCase().includes(q)) : wordsFull;
      const slice = filtered.slice(0, v19PillarLimit);
      listHtml = `
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="text-[var(--muted-foreground)]">本课核心词 ${wordsFull.length.toLocaleString()} 条 · 显示 ${slice.length}/${filtered.length} · <strong class="text-[var(--primary)]">💡 电脑点「+ 记」/ 手机长按卡片均可收入「每日记忆」</strong></span>
          <input id="v19-pillar-search" type="search" value="${esc(v19PillarSearch)}" oninput="window.setV19PillarSearch(this.value)" placeholder="筛选本课单词或中文…" class="px-3 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs w-48" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${slice.map(w => {
          const inMem = window.isInUnifiedMemory && window.isInUnifiedMemory(w.es);
          const wImg = w.img || (window._v21WordImgLookup ? window._v21WordImgLookup(w.es) : '');
          return `
        <div class="lp-mem-card p-3.5 rounded-2xl bg-[var(--content)] border ${inMem ? 'border-green-600/50' : 'border-[var(--border)]'} space-y-1.5 text-xs select-none transition" style="-webkit-touch-callout:none"
          data-lp-es="${esc(w.es)}" data-lp-zh="${esc(w.zh || '')}" data-lp-lvl="${esc(w.level || u.level)}" data-lp-kind="单词" data-lp-src="${esc(w.source || w.src || u.book)}" data-lp-ex="${esc(w.example || w.ex || '')}" data-lp-exzh="${esc(w.exampleZh || w.exZh || '')}" data-lp-img="${esc(wImg)}">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              ${wImg ? `<div class="w-12 h-12 rounded-xl bg-white border border-[var(--border)] overflow-hidden shrink-0 flex items-center justify-center p-0.5"><img src="${esc(wImg)}" alt="${esc(w.es)}" loading="lazy" class="${/\/wm_/.test(wImg) ? 'w-full h-full object-cover rounded-lg' : 'max-w-full max-h-full object-contain'}"/></div>` : ''}
              <div class="min-w-0">
                <span class="text-sm font-black g-es">${esc(w.es)}</span>
                <span class="ml-1.5 v19-chip acc">${esc(w.level || u.level)}</span>
                ${(w.domain || w.dom) ? `<div class="text-[10px] text-[var(--muted-foreground)] truncate mt-0.5">${esc(w.domain || w.dom)}</div>` : ''}
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" onclick="window._v22QuickAddCard(this)" class="lp-badge px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${inMem ? 'bg-green-500/15 border-green-600/45 text-green-700' : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)] text-[var(--foreground)]'}">${inMem ? '✓ 已记' : '+ 记'}</button>
              <button type="button" onclick="speakES('${escJs(w.es)}')" class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer">🔊</button>
            </div>
          </div>
          <div class="font-bold text-[var(--primary)]">${esc(w.zh || w.domain || w.dom || '')}</div>
          ${(w.example || w.ex) ? `<div class="pt-1 border-t border-[var(--border)]/60">
            <div class="flex items-center justify-between gap-1">
              <span class="italic">${esc(w.example || w.ex)}</span>
              <button type="button" onclick="speakES('${escJs(w.example || w.ex)}')" class="text-[11px] opacity-75 hover:opacity-100 cursor-pointer shrink-0">🔊</button>
            </div>
            ${(w.exampleZh || w.exZh) ? `<div class="text-[11px] text-[var(--muted-foreground)]">${esc(w.exampleZh || w.exZh)}</div>` : ''}
          </div>` : ''}
          <div class="v19-src">来源：${esc(w.source || w.src || u.book)}</div>
        </div>`;
        }).join('')}</div>
        ${filtered.length > slice.length ? `<div class="text-center pt-2"><button type="button" onclick="window.moreV19PillarItems()" class="v19-chip acc cursor-pointer">展开更多单词（还有 ${filtered.length - slice.length} 条）</button></div>` : ''}`;
    } else if (v19PillarSub === 'collocs') {
      listHtml = collocsFull.length ? `<div class="text-[11px] text-[var(--muted-foreground)] mb-2">💡 电脑点「+ 记」/ 手机长按卡片 0.5 秒即可收入「每日记忆」</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${collocsFull.map(c => {
        const inMem = window.isInUnifiedMemory && window.isInUnifiedMemory(c.es);
        return `
        <div class="lp-mem-card p-3.5 rounded-2xl bg-[var(--content)] border ${inMem ? 'border-green-600/50' : 'border-[var(--border)]'} space-y-1.5 text-xs select-none transition" style="-webkit-touch-callout:none"
          data-lp-es="${esc(c.es)}" data-lp-zh="${esc(c.zh || '')}" data-lp-lvl="${esc(u.level)}" data-lp-kind="搭配" data-lp-src="${esc(c.source || c.src || u.book)}" data-lp-ex="${esc(c.example || c.ex || '')}" data-lp-exzh="${esc(c.exampleZh || c.exZh || '')}">
          <div class="flex items-center justify-between gap-2">
            <div><span class="text-sm font-black g-es">${esc(c.es)}</span> <span class="v19-chip">${esc(c.type || '搭配')}</span></div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" onclick="window._v22QuickAddCard(this)" class="lp-badge px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${inMem ? 'bg-green-500/15 border-green-600/45 text-green-700' : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)] text-[var(--foreground)]'}">${inMem ? '✓ 已记' : '+ 记'}</button>
              <button type="button" onclick="speakES('${escJs(c.es)}')" class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer">🔊</button>
            </div>
          </div>
          <div class="font-bold text-[var(--primary)]">${esc(c.zh || c.type || '')}</div>
          ${(c.example || c.ex) ? `<div class="text-[11px] italic">${esc(c.example || c.ex)} ${(c.exampleZh || c.exZh) ? '· ' + esc(c.exampleZh || c.exZh) : ''}</div>` : ''}
          <div class="v19-src">来源：${esc(c.source || c.src || u.book)}</div>
        </div>`;
      }).join('')}</div>` : `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">本课暂无已提取搭配。</div>`;
    } else if (v19PillarSub === 'patterns') {
      const fmtPts = s => String(s || '').split(/[；;。\n]+/).map(x => x.trim()).filter(Boolean);
      listHtml = patternsFull.length ? `<div class="space-y-3">${patternsFull.map((pt, idx) => {
        const bullets = fmtPts(pt.zh);
        const exText = pt.example || pt.ex || '';
        const exZhText = pt.exampleZh || pt.exZh || '';
        return `
        <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2.5 text-xs">
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px]">句式 ${idx + 1}</span>
              <span class="v19-chip acc">语气场合：${esc(pt.register || '日常 / 通用')}</span>
            </div>
            <button type="button" onclick="speakES('${escJs(pt.es)}')" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] font-bold cursor-pointer shrink-0">🔊 读句式</button>
          </div>
          <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--primary)]/30">
            <div class="text-[10px] font-bold text-[var(--muted-foreground)] mb-0.5">📌 通用西语句式公式</div>
            <div class="text-sm sm:text-base font-black g-es leading-snug">${esc(pt.es)}</div>
          </div>
          ${bullets.length ? `
          <div class="space-y-1 pl-1">
            <div class="text-[10px] font-bold text-[var(--muted-foreground)]">🇨🇳 中文用法拆解</div>
            <ul class="space-y-1 list-disc list-inside text-[var(--primary)] font-semibold leading-relaxed">
              ${bullets.map(b => `<li>${esc(b)}</li>`).join('')}
            </ul>
          </div>` : ''}
          ${exText ? `
          <div class="p-3 rounded-xl bg-[var(--card)]/70 border border-[var(--border)] flex items-start justify-between gap-2">
            <div class="space-y-1">
              <div class="text-[10px] font-bold text-[var(--muted-foreground)]">💬 地道例句对照</div>
              <div class="italic font-semibold text-sm g-es">${esc(exText)}</div>
              ${exZhText ? `<div class="text-[var(--muted-foreground)]">${esc(exZhText)}</div>` : ''}
            </div>
            <button type="button" onclick="speakES('${escJs(exText)}')" class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
          </div>` : ''}
          <div class="v19-src">来源：${esc(pt.source || pt.src || u.book)}</div>
        </div>`;
      }).join('')}</div>` : `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">本课暂无句式条目。</div>`;
    } else if (v19PillarSub === 'grammar') {
      const unitToys = UNIT_GRAMMAR_TOYS[u.id] || [];
      const allToys = window.GRAMMAR_THEATER || [];
      const toyLabel = id => {
        if (id === 'bonus_cert') return '🌡️ 把握度 7 档温度计';
        if (id === 'bonus_comp') return '⚖️ 比较级动态跷跷板';
        const hit = allToys.find(t => t.id === id);
        return hit ? `${hit.icon || '🎭'} ${hit.title.split('（')[0].split('：')[0]}` : id;
      };
      if (unitToys.length && (!v19ActiveUnitToy || !unitToys.includes(v19ActiveUnitToy))) {
        v19ActiveUnitToy = unitToys[0];
      }
      const toyBlock = unitToys.length ? `
        <div class="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--primary)]/35 space-y-3 mb-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <strong class="text-[var(--primary)]">🎭 本课配套互动语法机关（已融入本课，随学随玩）</strong>
            <div class="flex flex-wrap gap-1.5">
              ${unitToys.map(tid => `<button type="button" data-utoy="${esc(tid)}" onclick="window.selectV19UnitToy('${u.id}','${escJs(tid)}')" class="v19-utoy-pill v19-chip cursor-pointer ${v19ActiveUnitToy === tid ? 'acc' : ''}">${esc(toyLabel(tid))}</button>`).join('')}
            </div>
          </div>
          <div id="v19-unit-toy-host"></div>
        </div>
      ` : '';
      const fmtGrm = s => String(s || '').split(/[；;。\n]+/).map(x => x.trim()).filter(Boolean);
      listHtml = toyBlock + (grammarFull.length ? `<div class="space-y-3">${grammarFull.map((g, idx) => {
        const bullets = fmtGrm(g.zh);
        const exText = g.example || g.ex || '';
        const exZhText = g.exampleZh || g.exZh || '';
        return `
        <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2.5 text-xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px]">语法 ${idx + 1}</span>
              <span class="v19-chip">${esc(g.level || u.level)} · 核心语法</span>
            </div>
            <button type="button" onclick="speakES('${escJs(g.es)}')" class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
          </div>
          <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--primary)]/25">
            <strong class="text-sm font-black g-es">${esc(g.es)}</strong>
          </div>
          ${bullets.length ? `
          <ul class="space-y-1 list-disc list-inside text-[var(--primary)] font-semibold leading-relaxed pl-1">
            ${bullets.map(b => `<li>${esc(b)}</li>`).join('')}
          </ul>` : ''}
          ${exText ? `
          <div class="p-3 rounded-xl bg-[var(--card)]/70 border border-[var(--border)] flex items-start justify-between gap-2">
            <div class="space-y-1">
              <div class="italic font-semibold text-sm g-es">${esc(exText)}</div>
              ${exZhText ? `<div class="text-[var(--muted-foreground)]">${esc(exZhText)}</div>` : ''}
            </div>
            <button type="button" onclick="speakES('${escJs(exText)}')" class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
          </div>` : ''}
          <div class="v19-src">来源：${esc(g.source || g.src || u.book)}</div>
        </div>`;
      }).join('')}</div>` : `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">本课暂无语法条目。</div>`);
    } else if (v19PillarSub === 'names') {
      listHtml = `
        <div class="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 mb-3">
          <strong>🛡️ 人名库治理规则：</strong>本栏仅作阅读/听力背景查阅，帮助判断词性与专有名词用法；<strong>绝不作为记忆目标，绝不进入任何默写或测验题目。</strong>
        </div>
        <div class="flex flex-wrap gap-2">
          ${p.names.map(n => `<span class="v19-chip">${esc(n.name)} <span class="opacity-60">(${n.count || 1}次)</span></span>`).join('') || '<span class="text-xs text-[var(--muted-foreground)]">本课暂无专有人名索引。</span>'}
        </div>
      `;
    }

    const suppHtml = (u.supplements && u.supplements.length) || (u.obsidianNotes && u.obsidianNotes.length) ? `
      <div class="v19-card space-y-2 text-xs">
        <div class="font-extrabold text-[var(--primary)]">📎 对课补充材料（Nuevo DELE / Obsidian 课堂笔记 · 保留原来源）</div>
        <div class="flex flex-wrap gap-1.5">
          ${(u.obsidianNotes || []).map(n => `<span class="v19-chip acc">📝 ${esc(n)}</span>`).join('')}
          ${(u.supplements || []).map(s => `<span class="v19-chip">📘 ${esc(s.source)} (${esc(s.channel || '补充')})</span>`).join('')}
        </div>
      </div>
    ` : '';

    const done = getV19DoneSteps(u.id).includes(1);
    return `
      <div class="v19-card space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">
            ${subTabs.map(st => `<button type="button" onclick="window.setV19PillarSub('${st.k}')" class="v19-chip cursor-pointer ${v19PillarSub === st.k ? 'acc' : ''}">${st.lbl}</button>`).join('')}
          </div>
          <button type="button" onclick="window.markV19Step('${u.id}','pillars')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 已学完五板块' : '✓ 标记五板块已学 (+15经验)'}</button>
        </div>
        ${listHtml}
      </div>
      ${suppHtml}
    `;
  }

  // ==================== 2. LISTENING PANEL (REAL TEXTBOOK MP3 + ANSWERS) ====================
  function renderListeningPanel(u) {
    const lis = (u.activities && u.activities.listening) || { tracks: [], questions: [] };
    const done = getV19DoneSteps(u.id).includes(2);
    return `
      <div class="v19-card space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">🎧 听 · 原版教材听力与精听解答</h3>
            <div class="v19-src mt-0.5">来源：${esc(lis.source || u.book)}（优先播放原版教材 MP3 音轨，无音轨自动降级西语朗读）</div>
          </div>
          <button type="button" onclick="window.markV19Step('${u.id}','listen')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 听力已完成' : '✓ 标记听力完成'}</button>
        </div>

        ${(lis.tracks || []).map((tr, ti) => `
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2.5 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <strong class="text-[var(--primary)]">🎵 音轨 ${ti + 1} · ${esc(tr.source)}</strong>
              <button type="button" onclick="speakES('${escJs((tr.transcript || '').slice(0, 260))}')" class="v19-chip cursor-pointer">🔊 慢速西语朗读对照</button>
            </div>
            ${tr.audioUrl ? `
              <audio controls preload="none" class="w-full h-10" src="${esc(tr.audioUrl)}" onerror="this.nextElementSibling.classList.remove('hidden')">
                您的浏览器不支持音频播放。
              </audio>
              <div class="hidden text-[11px] text-amber-700">⚠️ 本地原版音轨未连通（若为离线或外网访问，请点击上方「慢速西语朗读对照」听取原文）。</div>
            ` : `<div class="text-[11px] text-[var(--muted-foreground)]">点击上方按钮朗读本段教材音频文本。</div>`}
            <details class="pt-1">
              <summary class="cursor-pointer font-bold text-[var(--primary)] select-none">📄 展开/隐藏原版听力逐字稿（建议先盲听两遍再核对）</summary>
              <div class="v19-passage mt-2 text-xs">${esc(tr.transcript)}</div>
            </details>
          </div>
        `).join('') || '<div class="text-xs text-[var(--muted-foreground)]">本课暂无关联音轨。</div>'}

        <div class="space-y-3 pt-1">
          <div class="text-xs font-extrabold text-[var(--primary)]">📝 听力理解检测（含完整解析）</div>
          ${(lis.questions || []).map((q, qi) => renderChoiceCard(`v19-lq-${u.id}-${qi}`, q, u.id, 'listen')).join('')}
        </div>
      </div>
    `;
  }

  // ==================== 3. READING PANEL (TEXTBOOK PASSAGE + ANSWERS) ====================
  function renderReadingPanel(u) {
    const rd = (u.activities && u.activities.reading) || {};
    const done = getV19DoneSteps(u.id).includes(3);
    return `
      <div class="v19-card space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">📖 读 · ${esc(rd.title || u.title)}</h3>
            <div class="v19-src mt-0.5">来源：${esc(rd.source || u.book)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="speakES('${escJs((rd.passage || '').slice(0, 320))}')" class="v19-chip cursor-pointer">🔊 朗读全文</button>
            <button type="button" onclick="window.markV19Step('${u.id}','read')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 阅读已完成' : '✓ 标记阅读完成'}</button>
          </div>
        </div>
        <div class="v19-passage g-es">${esc(rd.passage || '')}</div>
        ${rd.zhGuide ? `<div class="text-xs text-[var(--muted-foreground)] leading-relaxed">🇨🇳 导读：${esc(rd.zhGuide)}</div>` : ''}
        <div class="space-y-3 pt-1">
          <div class="text-xs font-extrabold text-[var(--primary)]">📝 阅读理解题（附完整解答）</div>
          ${(rd.questions || []).map((q, qi) => renderChoiceCard(`v19-rq-${u.id}-${qi}`, q, u.id, 'read')).join('')}
        </div>
      </div>
    `;
  }

  function renderChoiceCard(domId, q, uid, stepKey) {
    return `
      <div id="${domId}" class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2.5 text-xs">
        <div class="font-bold text-sm g-es">${esc(q.q)}</div>
        ${q.qZh ? `<div class="text-[var(--muted-foreground)]">🇨🇳 ${esc(q.qZh)}</div>` : ''}
        <div class="space-y-1.5">
          ${(q.options || []).map((opt, oi) => `
            <button type="button" onclick="window.checkV19Choice('${domId}', ${oi}, ${q.ans}, '${uid}', '${stepKey}')" class="v19-opt">
              <strong class="mr-1.5">${['A', 'B', 'C', 'D'][oi]}.</strong> ${esc(opt)}
            </button>
          `).join('')}
        </div>
        <div id="${domId}-exp" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] leading-relaxed">
          <strong class="text-[var(--primary)]">💡 解答与解析：</strong> ${esc(q.exp || '')}
        </div>
      </div>
    `;
  }

  window.checkV19Choice = function (domId, picked, ans, uid, stepKey) {
    const box = document.getElementById(domId);
    if (!box) return;
    const btns = box.querySelectorAll('.v19-opt');
    btns.forEach((b, i) => {
      b.classList.remove('ok', 'err');
      if (i === ans) b.classList.add('ok');
      else if (i === picked && picked !== ans) b.classList.add('err');
    });
    const exp = document.getElementById(domId + '-exp');
    if (exp) exp.classList.remove('hidden');
    if (picked === ans) {
      if (typeof playSfx === 'function') playSfx('ok');
      markV19StepDone(uid, stepKey, false, true);
    } else if (typeof playSfx === 'function') {
      playSfx('err');
    }
  };

  // ==================== 4. SPEAKING PANEL (WEB SPEECH API VOICE RECOGNITION) ====================
  function stopSpeechRec() {
    if (v19SpeechRec) {
      try { v19SpeechRec.stop(); } catch (_) {}
      v19SpeechRec = null;
    }
  }

  function renderSpeakingPanel(u) {
    const list = (u.activities && u.activities.speaking) || [];
    const done = getV19DoneSteps(u.id).includes(4);
    const hasApi = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    return `
      <div class="v19-card space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">🗣️ 说 · 西语语音口语识别题</h3>
            <div class="v19-src mt-0.5">${hasApi ? '已就绪：浏览器西班牙语语音识别 (es-ES)' : '当前浏览器未开放 Web Speech API，支持听示范后手动自评兜底'}</div>
          </div>
          <button type="button" onclick="window.markV19Step('${u.id}','speak')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 口语已完成' : '✓ 标记口语完成'}</button>
        </div>

        ${list.map((sp, si) => `
          <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
            <div class="font-bold text-[var(--primary)]">任务 ${si + 1}：${esc(sp.prompt)}</div>
            <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">
              <div class="flex items-center justify-between gap-2">
                <div class="text-sm font-black g-es">${esc(sp.target)}</div>
                <button type="button" onclick="speakES('${escJs(sp.target)}')" class="v19-chip cursor-pointer shrink-0">🔊 听示范发音</button>
              </div>
              <div class="text-[var(--muted-foreground)]">🇨🇳 ${esc(sp.zh)}</div>
              <div class="v19-src">来源：${esc(sp.source || u.book)}</div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="v19-mic-${si}" onclick="window.startV19Speech('${u.id}', ${si})" class="v19-mic-btn">
                🎙️ 按下开口说西语
              </button>
              <button type="button" onclick="window.manualPassV19Speech('${u.id}', ${si})" class="v19-chip cursor-pointer">
                🎧 无麦克风 / 已跟读自评通过
              </button>
            </div>
            <div id="v19-spk-res-${si}" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] leading-relaxed"></div>
          </div>
        `).join('')}
      </div>
    `;
  }

  window.startV19Speech = function (uid, idx) {
    const u = findAulaUnit(uid);
    const sp = u && u.activities && u.activities.speaking && u.activities.speaking[idx];
    const btn = document.getElementById(`v19-mic-${idx}`);
    const out = document.getElementById(`v19-spk-res-${idx}`);
    if (!sp || !out) return;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      out.classList.remove('hidden');
      out.innerHTML = `<span class="text-amber-700 font-bold">当前浏览器暂不支持内置语音识别（推荐使用桌面 Chrome / Edge / Safari）。请点击「听示范发音」大声跟读后，点「已跟读自评通过」。</span>`;
      return;
    }

    stopSpeechRec();
    const rec = new SR();
    v19SpeechRec = rec;
    rec.lang = 'es-ES';
    rec.interimResults = false;
    rec.maxAlternatives = 2;

    if (btn) { btn.classList.add('recording'); btn.textContent = '🔴 正在聆听西语… 请大声说出'; }
    out.classList.remove('hidden');
    out.innerHTML = `<span class="text-[var(--muted-foreground)]">🎙️ 麦克风已开启，请朗读：<strong>${esc(sp.target)}</strong></span>`;

    rec.onresult = ev => {
      const heard = ev.results[0][0].transcript || '';
      const normHeard = normEs(heard);
      const kws = (sp.keywords || []).map(normEs).filter(Boolean);
      const hits = kws.filter(k => normHeard.includes(k));
      const score = kws.length ? Math.round((hits.length / kws.length) * 100) : 100;
      const passed = score >= 50 || normHeard.length >= 6;
      out.innerHTML = `
        <div class="font-bold ${passed ? 'text-green-700' : 'text-amber-700'}">
          ${passed ? '✅ 口语识别通过！' : '🔄 识别关键词较少，可再试一次：'}（关键词匹配 ${score}%）
        </div>
        <div class="mt-1">识别结果：<strong class="g-es">${esc(heard)}</strong></div>
        <div class="text-[11px] text-[var(--muted-foreground)] mt-0.5">目标范句：${esc(sp.target)}</div>
      `;
      if (passed) {
        if (typeof playSfx === 'function') playSfx('ok');
        markV19StepDone(uid, 'speak', false, true);
      }
    };
    rec.onerror = err => {
      out.innerHTML = `<span class="text-amber-700 font-bold">⚠️ 语音识别提示（${esc(err.error)}）：如未授予麦克风权限或处于静音环境，可直接听示范后点击「已跟读自评通过」。</span>`;
    };
    rec.onend = () => {
      if (btn) { btn.classList.remove('recording'); btn.textContent = '🎙️ 按下开口说西语'; }
      v19SpeechRec = null;
    };
    try { rec.start(); } catch (e) {
      if (btn) { btn.classList.remove('recording'); btn.textContent = '🎙️ 按下开口说西语'; }
      out.innerHTML = `<span class="text-amber-700">无法启动麦克风：${esc(e.message)}</span>`;
    }
  };

  window.manualPassV19Speech = function (uid, idx) {
    const out = document.getElementById(`v19-spk-res-${idx}`);
    if (out) {
      out.classList.remove('hidden');
      out.innerHTML = `<div class="font-bold text-green-700">✅ 已完成跟读自评！坚持开口比完美更重要。</div>`;
    }
    if (typeof playSfx === 'function') playSfx('ok');
    markV19StepDone(uid, 'speak', false, true);
  };

  // ==================== 5. DIALOGUE PANEL (A / B / C 3-OPTION) ====================
  function renderDialoguePanel(u) {
    const list = (u.activities && u.activities.dialogue) || [];
    const done = getV19DoneSteps(u.id).includes(5);
    return `
      <div class="v19-card space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">💬 对话 · 教材实景 A / B / C 三选一</h3>
            <div class="v19-src mt-0.5">根据真实交际语境选择最地道的西语回应（含原音与中文解析）</div>
          </div>
          <button type="button" onclick="window.markV19Step('${u.id}','dialogue')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 对话已完成' : '✓ 标记对话完成'}</button>
        </div>
        ${list.map((d, di) => `
          <div id="v19-dlg-${di}" class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="v19-chip acc">${esc(d.ctx)}</span>
              <span class="v19-src">${esc(d.source || u.book)}</span>
            </div>
            <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">
              <div class="flex items-center justify-between gap-2">
                <div class="font-black text-sm g-es">${esc(d.prompt)}</div>
                <button type="button" onclick="speakES('${escJs(d.prompt)}')" class="v19-chip cursor-pointer shrink-0">🔊</button>
              </div>
              <div class="text-[var(--muted-foreground)]">🇨🇳 ${esc(d.promptZh)}</div>
            </div>
            <div class="space-y-2">
              ${(d.options || []).map((op, oi) => `
                <button type="button" onclick="window.checkV19Choice('v19-dlg-${di}', ${oi}, ${d.ans}, '${u.id}', 'dialogue')" class="v19-opt">
                  <div class="font-bold g-es">${esc(op.k)}. ${esc(op.es)}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)] mt-0.5">${esc(op.zh)}</div>
                </button>
              `).join('')}
            </div>
            <div id="v19-dlg-${di}-exp" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] leading-relaxed">
              <strong class="text-[var(--primary)]">💡 对话解析：</strong> ${esc(d.exp)}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ==================== 6. WRITING PANEL (OPEN-ENDED SHORT ANSWER — ALL VALID ANSWERS PASS!) ====================
  function renderWritingPanel(u) {
    const list = (u.activities && u.activities.writing) || [];
    const done = getV19DoneSteps(u.id).includes(6);
    return `
      <div class="v19-card space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">✍️ 写 · 教材开放性简答题</h3>
            <div class="v19-src mt-0.5">规则：简答题没有唯一标准答案，只要认真作答、表达通顺合理即判定通过！</div>
          </div>
          <button type="button" onclick="window.markV19Step('${u.id}','write')" class="v19-chip ${done ? 'ok' : 'acc'} cursor-pointer">${done ? '✅ 写作已完成' : '✓ 标记写作完成'}</button>
        </div>

        ${list.map((w, wi) => `
          <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
            <div class="font-bold text-sm g-es">${esc(w.prompt)}</div>
            <div class="text-[var(--muted-foreground)] leading-relaxed">🇨🇳 ${esc(w.promptZh)}</div>
            <textarea id="v19-wrt-in-${wi}" rows="4" placeholder="请在这里输入你的西班牙语简答（开放性答案均算对，提交后可对照参考范文与要点核对）..."
              class="w-full p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--primary)]"></textarea>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="v19-src">来源：${esc(w.source || u.book)}</span>
              <button type="button" onclick="window.submitV19Writing('${u.id}', ${wi})" class="v19-mic-btn">✅ 提交开放性作答并查看参考范文</button>
            </div>
            <div id="v19-wrt-fb-${wi}" class="hidden p-3.5 rounded-xl bg-[var(--card)] border border-green-600/35 space-y-2">
              <div class="font-black text-green-700">🎉 开放性简答已通过！你的表达已记录，以下供对照打磨：</div>
              <div class="p-2.5 rounded-lg bg-[var(--content)]">
                <div class="flex items-center justify-between gap-2">
                  <strong class="text-[var(--primary)]">📘 参考范文：</strong>
                  <button type="button" onclick="speakES('${escJs(w.model)}')" class="v19-chip cursor-pointer">🔊 朗读范文</button>
                </div>
                <div class="mt-1 italic g-es text-sm">${esc(w.model)}</div>
              </div>
              <div class="space-y-1">
                <strong class="text-[var(--muted-foreground)]">✅ 自查要点清单：</strong>
                ${(w.checklist || []).map(ck => `<label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked class="accent-[var(--primary)]"/><span>${esc(ck)}</span></label>`).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  window.submitV19Writing = function (uid, idx) {
    const inp = document.getElementById(`v19-wrt-in-${idx}`);
    const fb = document.getElementById(`v19-wrt-fb-${idx}`);
    if (!inp || !fb) return;
    const val = (inp.value || '').trim();
    if (val.length < 4) {
      inp.focus();
      inp.placeholder = '请至少输入一句话或几个西语词再提交（开放性答案都算对）…';
      return;
    }
    fb.classList.remove('hidden');
    if (typeof playSfx === 'function') playSfx('ok');
    markV19StepDone(uid, 'write', false, true);
  };

  // ==================== 7. FOUR BASE DRILL TYPES (DIRECTLY REFERENCES PRE-EXTRACTED QUESTIONS; NO GAME RULES; JUDGMENT SUSPENDED) ====================
  function getExtractedQuestionsForMode(u, mode) {
    const bank = (u.level === 'A1' && v19A1UnitBank && v19A1UnitBank[u.id]) || null;
    if (!bank || !Array.isArray(bank.questions)) return null;
    if (mode === 'mc') return bank.questions.filter(q => q.type === '中译西' || q.type === '西译中');
    if (mode === 'cloze') return bank.questions.filter(q => q.type === '补全字母');
    if (mode === 'audioCloze') return bank.questions.filter(q => q.type === '听音补全');
    return [];
  }

  function getDrillPool(u) {
    const p = u.pillars || {};
    const items = [];
    (p.words || []).forEach(w => { if (w.es && w.zh) items.push({ es: w.es, zh: w.zh, kind: '单词', source: w.source || u.book }); });
    (p.collocs || []).forEach(c => { if (c.es && c.zh) items.push({ es: c.es, zh: c.zh, kind: '搭配', source: c.source || u.book }); });
    return items;
  }

  function makeClozeMask(word) {
    const clean = word.trim();
    const chars = Array.from(clean);
    const idxs = [];
    for (let i = 1; i < chars.length; i++) {
      if (/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(chars[i]) && (i % 2 === 1)) idxs.push(i);
    }
    if (!idxs.length && chars.length > 1) idxs.push(chars.length - 1);
    const pick = new Set(idxs.slice(0, Math.min(3, Math.max(1, Math.floor(chars.length / 3)))));
    return chars.map((ch, i) => pick.has(i) ? '_' : ch).join('');
  }

  function renderDrillsPanel(u) {
    const bank = (u.level === 'A1' && v19A1UnitBank && v19A1UnitBank[u.id]) || null;
    const totalBankQ = bank && bank.questions ? bank.questions.length : 0;
    const extList = getExtractedQuestionsForMode(u, v19DrillMode);
    const pool = getDrillPool(u);
    const modes = [
      { k: 'mc',         lbl: `① 单选·中译西/西译中${bank ? ' (' + bank.questions.filter(q => q.type === '中译西' || q.type === '西译中').length + ')' : ''}` },
      { k: 'cloze',      lbl: `② 补全填空${bank ? ' (' + bank.questions.filter(q => q.type === '补全字母').length + ')' : ''}` },
      { k: 'audioCloze', lbl: `③ 听音补全${bank ? ' (' + bank.questions.filter(q => q.type === '听音补全').length + ')' : ''}` },
      { k: 'judge',      lbl: '④ 判断·找语法错误（挂起）' }
    ];

    const extListRaw = extList;
    const _shuffleKey = `${u.id}:${v19DrillMode}:${extListRaw ? extListRaw.length : pool.length}`;
    if (!window._v19DrillOrderMap) window._v19DrillOrderMap = {};
    const _ensureOrder = (len) => {
      let ord = window._v19DrillOrderMap[_shuffleKey];
      if (!Array.isArray(ord) || ord.length !== len) {
        ord = Array.from({ length: len }, (_, i) => i);
        for (let i = ord.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ord[i], ord[j]] = [ord[j], ord[i]];
        }
        window._v19DrillOrderMap[_shuffleKey] = ord;
      }
      return ord;
    };

    let inner = '';
    if (v19DrillMode === 'judge') {
      inner = `
        <div class="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-2 text-xs">
          <div class="text-sm font-black text-amber-800 dark:text-amber-300">⏸️ 语法判断题（找语法错误）· 当前挂起未上线</div>
          <p class="leading-relaxed text-[var(--foreground)]">按统一课程与题库治理规则，「找语法错误」类判断题目前处于<strong>挂起待审定状态</strong>，暂不作为正式上线题型计分，待出题规范与审核标准定稿后开放。</p>
          <div class="text-[11px] text-[var(--muted-foreground)]">提示：其余三类已提取基础题（单选 / 补全填空 / 听音补全）与本课「听 / 读 / 说 / 对话 / 写」均可完整使用；人名库已严格隔离不出题。</div>
        </div>
      `;
    } else if (extListRaw && extListRaw.length > 0) {
      // Directly render verbatim pre-extracted A1 questions in randomized order (ZERO compression, NO game timer/HP!)
      const ord = _ensureOrder(extListRaw.length);
      const q = extListRaw[ord[v19DrillIdx % extListRaw.length]];
      const opts = [q.ans, ...(q.d || []).filter(Boolean)];
      const sorted = opts.map((val, idx) => ({ val, ok: idx === 0 }))
        .sort((a, b) => (a.val + String(q.id)).localeCompare(b.val + String(q.id)));
      const ansIdx = sorted.findIndex(x => x.ok);
      const isAudio = q.type === '听音补全';
      const isCloze = q.type === '补全字母' || isAudio;
      const isEsFront = !isCloze && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(q.stem || '') && !/[\u4e00-\u9fff]{3,}/.test(q.stem || '');
      const esSpeak = q.target || q.stem || q.ans || '';
      inner = `
        <div id="v19-drill-mc" class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="v19-chip acc">${esc(q.type)} · 随机原题 #${esc(q.id)}（防剧透智能发音）</span>
            <span class="text-[var(--muted-foreground)]">随机第 ${(v19DrillIdx % extListRaw.length) + 1} / ${extListRaw.length} 题（本课共 ${totalBankQ} 道原题）</span>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div ${isEsFront || isAudio ? `onclick="speakES('${escJs(esSpeak)}')" class="cursor-pointer group" title="点击朗读西语"` : ''}>
              <div class="text-lg font-black g-es ${isEsFront || isAudio ? 'group-hover:text-[var(--primary)] transition' : ''}">${isAudio ? '🎧 点击播放西语原音后补全：' : (isEsFront ? '🔊 ' : '')}${esc(q.stem)}</div>
              ${isCloze && q.zh ? `<div class="text-[var(--muted-foreground)] mt-0.5">🇨🇳 词义提示：${esc(q.zh)}</div>` : ''}
            </div>
            ${isAudio
              ? `<button type="button" onclick="speakES('${escJs(esSpeak)}')" class="v19-mic-btn">🔊 播放发音</button>`
              : (isCloze
                ? `<button type="button" onclick="speakES('${escJs(esSpeak)}')" class="v19-chip cursor-pointer">💡 卡壳听提示</button>`
                : (isEsFront ? `<button type="button" onclick="speakES('${escJs(esSpeak)}')" class="v19-chip cursor-pointer">🔊 朗读</button>` : ''))}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${sorted.map((op, oi) => `
              <button type="button" onclick="window.checkV19DrillMc(${oi}, ${ansIdx}, '${escJs(q.target || q.ans)}', '${escJs((q.zh || '') + (q.sent ? ' ｜ 例句：' + q.sent : ''))}', '${escJs(op.val)}')" class="v19-opt">
                <strong>${['A','B','C','D'][oi]}.</strong> <span class="g-es">${esc(op.val)}</span>
              </button>
            `).join('')}
          </div>
          <div id="v19-drill-fb" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]"></div>
          <div class="flex items-center justify-between pt-1">
            <span class="v19-src">来源：${esc(q.src)}（原始ID：${esc(q.rawId)}）</span>
            <button type="button" onclick="window.nextV19Drill()" class="v19-chip acc cursor-pointer">下一题 →</button>
          </div>
        </div>
      `;
    } else if (!pool.length) {
      inner = `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">本课暂无带中文释义的五板块单词/搭配用于巩固练习。</div>`;
    } else {
      const ordP = _ensureOrder(pool.length);
      const item = pool[ordP[v19DrillIdx % pool.length]];
      if (v19DrillMode === 'mc') {
        const esToZh = (v19DrillIdx % 2 === 0);
        const distractors = pool.filter(x => x.es !== item.es).slice(0, 12).sort(() => 0.5 - Math.random()).slice(0, 3);
        const opts = [item, ...distractors].sort((a, b) => (a.es + v19DrillIdx).localeCompare(b.es + v19DrillIdx));
        const ansIdx = opts.findIndex(x => x.es === item.es);
        inner = `
          <div id="v19-drill-mc" class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="v19-chip acc">${esToZh ? '西译中 · 4选1' : '中译西 · 4选1'} · ${esc(item.kind)}</span>
              <span class="text-[var(--muted-foreground)]">随机第 ${(v19DrillIdx % pool.length) + 1} / ${pool.length} 题</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <div ${esToZh ? `onclick="speakES('${escJs(item.es)}')" class="text-lg font-black g-es cursor-pointer hover:text-[var(--primary)]" title="点击朗读西语发音"` : 'class="text-lg font-black g-es"'}>${esToZh ? '🔊 ' : ''}${esc(esToZh ? item.es : item.zh)}</div>
              ${esToZh ? `<button type="button" onclick="speakES('${escJs(item.es)}')" class="v19-chip cursor-pointer">🔊 朗读</button>` : ''}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${opts.map((op, oi) => `
                <button type="button" onclick="window.checkV19DrillMc(${oi}, ${ansIdx}, '${escJs(item.es)}', '${escJs(item.zh)}', '${escJs(esToZh ? item.es : op.es)}')" class="v19-opt">
                  <strong>${['A','B','C','D'][oi]}.</strong> ${esc(esToZh ? op.zh : op.es)}
                </button>
              `).join('')}
            </div>
            <div id="v19-drill-fb" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]"></div>
            <div class="flex items-center justify-between pt-1">
              <span class="v19-src">来源：${esc(item.source)}</span>
              <button type="button" onclick="window.nextV19Drill()" class="v19-chip acc cursor-pointer">下一题 →</button>
            </div>
          </div>
        `;
      } else {
        const isAudio = (v19DrillMode === 'audioCloze');
        const masked = makeClozeMask(item.es);
        inner = `
          <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="v19-chip acc">${isAudio ? '🎧 听音补全单词' : '🧩 缺字母补全填空'} · ${esc(item.kind)}</span>
              <span class="text-[var(--muted-foreground)]">第 ${(v19DrillIdx % pool.length) + 1} / ${pool.length} 题</span>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <button type="button" onclick="speakES('${escJs(item.es)}')" class="v19-mic-btn">🔊 ${isAudio ? '播放西语原音（听音拼写）' : '听发音提示'}</button>
              <div>
                <div class="text-lg font-mono font-black tracking-widest g-es">${esc(masked)}</div>
                <div class="text-[var(--muted-foreground)] mt-0.5">🇨🇳 词义提示：${esc(item.zh)}</div>
              </div>
            </div>
            <div class="flex gap-2">
              <input id="v19-cloze-in" type="text" placeholder="请输入完整西语单词/词组…" class="flex-1 px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm g-es"
                onkeydown="if(event.key==='Enter')window.checkV19Cloze('${escJs(item.es)}')" />
              <button type="button" onclick="window.checkV19Cloze('${escJs(item.es)}')" class="v19-chip acc cursor-pointer px-4">核对</button>
            </div>
            <div id="v19-drill-fb" class="hidden p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]"></div>
            <div class="flex items-center justify-between pt-1">
              <span class="v19-src">来源：${esc(item.source)}</span>
              <button type="button" onclick="window.nextV19Drill()" class="v19-chip acc cursor-pointer">下一题 →</button>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="v19-card space-y-3.5">
        <div class="text-[11px] text-[var(--muted-foreground)]">学习模式巩固题：直接引用已提取原形词与题面，<strong>独立于口袋西语游戏规则</strong>（无倒计时扣血、无怪物战斗）。</div>
        <div class="flex flex-wrap gap-1.5">
          ${modes.map(m => `<button type="button" onclick="window.setV19DrillMode('${m.k}')" class="v19-chip cursor-pointer ${v19DrillMode === m.k ? 'acc' : (m.k === 'judge' ? 'warn' : '')}">${m.lbl}</button>`).join('')}
        </div>
        ${inner}
      </div>
    `;
  }

  window.checkV19DrillMc = function (picked, ans, es, zh, clickedEs) {
    const box = document.getElementById('v19-drill-mc');
    if (box) {
      box.querySelectorAll('.v19-opt').forEach((b, i) => {
        b.classList.remove('ok', 'err');
        if (i === ans) b.classList.add('ok');
        else if (i === picked && picked !== ans) b.classList.add('err');
      });
    }
    const toSpeak = (clickedEs && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(clickedEs)) ? clickedEs : es;
    if (toSpeak && typeof speakES === 'function') speakES(toSpeak);
    const fb = document.getElementById('v19-drill-fb');
    if (fb) {
      fb.classList.remove('hidden');
      const ok = picked === ans;
      fb.innerHTML = (ok
        ? `<strong class="text-green-700">✅ 回答正确！</strong> <span onclick="speakES('${escJs(es)}')" class="g-es font-bold cursor-pointer underline decoration-dotted">🔊 ${esc(es)}</span> = ${esc(zh)}`
        : `<strong class="text-red-700">❌ 再记一遍：</strong> <span onclick="speakES('${escJs(es)}')" class="g-es font-bold cursor-pointer underline decoration-dotted">🔊 ${esc(es)}</span> = ${esc(zh)}`);
      if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'err');
      if (ok && typeof state !== 'undefined') {
        state.xp = (Number(state.xp) || 0) + 5;
        state.xpUpdatedAt = Date.now();
        if (typeof saveState === 'function') saveState();
        if (typeof updateAllUI === 'function') updateAllUI();
      }
    }
  };

  window.checkV19Cloze = function (target) {
    const inp = document.getElementById('v19-cloze-in');
    const fb = document.getElementById('v19-drill-fb');
    if (!inp || !fb) return;
    if (target && typeof speakES === 'function') speakES(target);
    const ok = normEs(inp.value) === normEs(target);
    fb.classList.remove('hidden');
    fb.innerHTML = ok
      ? `<strong class="text-green-700">✅ 拼写准确！</strong> 标准写法：<span onclick="speakES('${escJs(target)}')" class="g-es font-bold cursor-pointer underline decoration-dotted">🔊 ${esc(target)}</span>`
      : `<strong class="text-red-700">❌ 拼写有出入：</strong> 标准写法为 <span onclick="speakES('${escJs(target)}')" class="g-es font-bold cursor-pointer underline decoration-dotted">🔊 ${esc(target)}</span>（注意西语重音符号或字母）`;
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'err');
  };

  window.nextV19Drill = function () {
    v19DrillIdx++;
    if (v19ActiveUnitId) renderV19UnitWorkspace(v19ActiveUnitId);
  };

  window.markV19Step = function (uid, stepKey) {
    markV19StepDone(uid, stepKey, false);
  };

  // ==================== FULL UNCOMPRESSED LEVEL 5-PILLAR DATABASE MODAL (A1-C2) ====================
  window.openV19LevelDbModal = async function (lvl) {
    lvl = LEVELS.includes(lvl) ? lvl : 'A1';
    injectV19Styles();
    let old = document.getElementById('v19-a1-db-modal');
    if (old) old.remove();
    const sum = (window.V19_FIVE_PILLARS_SUMMARY && window.V19_FIVE_PILLARS_SUMMARY.levels && window.V19_FIVE_PILLARS_SUMMARY.levels[lvl]) || {};
    const wrap = document.createElement('div');
    wrap.id = 'v19-a1-db-modal';
    wrap.className = 'v19-modal-bg';
    wrap.innerHTML = `
      <div class="v19-modal">
        <div class="p-4 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-black">📚 ${lvl} 完整五板块底层数据库（直接引用已提取原形，零压缩）</h3>
            <p class="text-[11px] text-[var(--muted-foreground)]">单词 ${(sum['单词']||0).toLocaleString()} · 搭配 ${(sum['搭配']||0).toLocaleString()} · 句式 ${(sum['句式']||0).toLocaleString()} · 语法 ${(sum['语法']||0).toLocaleString()} · 人名库 ${(sum['人名库']||0).toLocaleString()}（仅参考禁出题）</p>
          </div>
          <button type="button" onclick="document.getElementById('v19-a1-db-modal').remove()" class="v19-chip cursor-pointer">✕ 关闭</button>
        </div>
        <div class="p-3 border-b border-[var(--border)] flex flex-wrap items-center gap-2 text-xs">
          <button type="button" data-dbtab="words" class="v19-db-tab v19-chip acc cursor-pointer">单词 (${(sum['单词']||0).toLocaleString()})</button>
          <button type="button" data-dbtab="collocs" class="v19-db-tab v19-chip cursor-pointer">搭配 (${(sum['搭配']||0).toLocaleString()})</button>
          <button type="button" data-dbtab="patterns" class="v19-db-tab v19-chip cursor-pointer">句式 (${(sum['句式']||0).toLocaleString()})</button>
          <button type="button" data-dbtab="grammar" class="v19-db-tab v19-chip cursor-pointer">语法 (${(sum['语法']||0).toLocaleString()})</button>
          <button type="button" data-dbtab="names" class="v19-db-tab v19-chip cursor-pointer">人名库 (${(sum['人名库']||0).toLocaleString()})</button>
          <input id="v19-db-search" type="search" placeholder="搜索西语或中文…" class="ml-auto px-3 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs w-44 sm:w-56" />
        </div>
        <div id="v19-db-list" class="p-4 overflow-y-auto space-y-2 text-xs flex-1">正在加载无压缩 ${lvl} 五板块 JSON…</div>
      </div>
    `;
    document.body.appendChild(wrap);
    if (!v19FullDbCache[lvl]) {
      try {
        const res = await fetch(`data/v19_pillars_${lvl}.json?v=a51full-20261215-104640`);
        v19FullDbCache[lvl] = await res.json();
      } catch (e) {
        document.getElementById('v19-db-list').textContent = '加载失败：' + e.message;
        return;
      }
    }
    const dbObj = v19FullDbCache[lvl];
    let curTab = 'words';
    const renderList = () => {
      const q = (document.getElementById('v19-db-search').value || '').trim().toLowerCase();
      const arr = dbObj[curTab] || [];
      const filtered = q ? arr.filter(x => ((x.es || x.name || '') + ' ' + (x.zh || '') + ' ' + (x.dom || '')).toLowerCase().includes(q)) : arr;
      const slice = filtered.slice(0, 150);
      const listEl = document.getElementById('v19-db-list');
      listEl.innerHTML = `<div class="text-[11px] text-[var(--muted-foreground)] mb-2">匹配 ${filtered.length.toLocaleString()} / ${arr.length.toLocaleString()} 条（当前渲染前 ${slice.length} 条，支持实时关键词检索）</div>` +
        slice.map(it => {
          if (curTab === 'names') {
            return `<div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] flex justify-between"><strong>${esc(it.name)}</strong><span class="text-[var(--muted-foreground)]">${esc(it.role)} · 出现 ${it.count} 次</span></div>`;
          }
          return `<div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] flex items-start justify-between gap-2">
            <div><strong class="g-es">${esc(it.es)}</strong> ${it.zh ? `<span class="text-[var(--primary)] ml-1.5">${esc(it.zh)}</span>` : '<span class="text-[var(--muted-foreground)] ml-1.5">（正文词待校补中文）</span>'}
            ${it.dom ? `<div class="text-[10px] text-[var(--muted-foreground)]">${esc(it.dom)}</div>` : ''}
            ${it.src || it.source ? `<div class="text-[10px] text-[var(--muted-foreground)]">来源：${esc(it.src || it.source)}</div>` : ''}</div>
            <button type="button" onclick="speakES('${escJs(it.es)}')" class="px-2 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
          </div>`;
        }).join('');
    };
    wrap.querySelectorAll('.v19-db-tab').forEach(b => {
      b.onclick = () => {
        curTab = b.dataset.dbtab;
        wrap.querySelectorAll('.v19-db-tab').forEach(x => x.classList.toggle('acc', x === b));
        renderList();
      };
    });
    document.getElementById('v19-db-search').oninput = renderList;
    renderList();
  };
  window.openV19A1FullDbModal = () => window.openV19LevelDbModal('A1');

  // ==================== HOOK INTO EXISTING WORKSTATION LIFECYCLE ====================
  function bootstrapV19Path() {
    ensureSixCefrPills();

    // Preserve legacy ELE renderPathMap before overriding
    if (typeof window.renderPathMap === 'function' && !window._legacyRenderPathMap) {
      window._legacyRenderPathMap = window.renderPathMap;
    }
    window.renderPathMap = renderV19PathMap;

    // Override setLevel so ALL 6 CEFR levels (A1..C2) open real Aula/DELE courses instead of view-future!
    const origSetLevel = window.setLevel;
    window.setLevel = function (lvl) {
      if (!LEVELS.includes(lvl)) lvl = 'A1';
      window.activeLevel = lvl;
      if (typeof activeLevel !== 'undefined') {
        try { activeLevel = lvl; } catch (_) {}
      }
      v19ActiveUnitId = null;
      if (lvl !== 'A1' && lvl !== 'A2') v19UseLegacyEle = false;

      document.querySelectorAll('.lvl-pill').forEach(b => {
        const on = b.dataset.lvl === lvl;
        b.className = 'lvl-pill whitespace-nowrap px-2.5 sm:px-3.5 py-1.5 rounded-xl cursor-pointer transition ' +
          (on ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]');
      });

      const fut = document.getElementById('view-future');
      if (fut) fut.classList.add('hidden');
      const dock = document.getElementById('bottom-nav-dock');
      if (dock) dock.classList.remove('hidden');

      if (typeof window.setBottomTab === 'function') {
        window.setBottomTab('path');
      } else {
        renderV19PathMap();
      }
      if (typeof updateAllUI === 'function') updateAllUI();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Patch setBottomTab so returning to 'path' on B1/B2/C1/C2 does NOT force-reset activeLevel back to A2!
    const origSetBottomTab = window.setBottomTab;
    if (typeof origSetBottomTab === 'function' && !window._v19TabPatched) {
      window._v19TabPatched = true;
      window.setBottomTab = function (tab) {
        const savedLvl = window.activeLevel || 'A1';
        if (tab === 'path' && !['A1', 'A2'].includes(savedLvl)) {
          // Temporarily satisfy legacy guard, then restore real CEFR level & render Aula/DELE path
          try { if (typeof activeLevel !== 'undefined') activeLevel = 'A1'; } catch (_) {}
          origSetBottomTab.call(this, tab);
          window.activeLevel = savedLvl;
          try { if (typeof activeLevel !== 'undefined') activeLevel = savedLvl; } catch (_) {}
          document.querySelectorAll('.lvl-pill').forEach(b => {
            const on = b.dataset.lvl === savedLvl;
            b.className = 'lvl-pill whitespace-nowrap px-2.5 sm:px-3.5 py-1.5 rounded-xl cursor-pointer transition ' +
              (on ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]');
          });
          renderV19PathMap();
          return;
        }
        origSetBottomTab.call(this, tab);
      };
    }

    // Wrap updateAllUI so hero card & unit counts stay aligned with Aula/DELE (never overwritten back to old ELE!)
    const origUpdateAllUI = window.updateAllUI;
    if (typeof origUpdateAllUI === 'function' && !window._v19UiWrapped) {
      window._v19UiWrapped = true;
      window.updateAllUI = function () {
        origUpdateAllUI.apply(this, arguments);
        if (!v19UseLegacyEle) {
          const lvl = LEVELS.includes(window.activeLevel) ? window.activeLevel : 'A1';
          const units = getAulaUnits(lvl);
          const badgeEl = document.getElementById('lvl-title-badge');
          if (badgeEl) badgeEl.textContent = LEVEL_LABELS[lvl] || lvl;
          const fullCnt = units.filter(u => getV19UnitPct(u.id) >= 100).length;
          const cntEl = document.getElementById('lvl-units-done');
          if (cntEl) cntEl.textContent = `${fullCnt}/${units.length} 课`;
          const nextUnit = units.find(u => getV19UnitPct(u.id) < 100) || units[0];
          if (nextUnit) {
            const fK = document.getElementById('path-feature-k');
            if (fK) fK.textContent = `${lvl} · ${nextUnit.book} · 第 ${nextUnit.unitNum} 课${getV19UnitPct(nextUnit.id) > 0 ? ' · ' + getV19UnitPct(nextUnit.id) + '%' : ''}`;
            const fT = document.getElementById('path-feature-title');
            if (fT) fT.textContent = nextUnit.title;
            const fZ = document.getElementById('path-feature-zh');
            if (fZ) fZ.textContent = nextUnit.zh;
            const fS = document.getElementById('path-feature-steps');
            if (fS) {
              const ds = getV19DoneSteps(nextUnit.id);
              const firstOpen = [1, 2, 3, 4, 5, 6].find(s => !ds.includes(s));
              fS.innerHTML = ['五板块', '听', '读', '说', '对话', '写'].map((lb, k) =>
                `<div class="${ds.includes(k + 1) ? 'done' : (k + 1 === firstOpen ? 'next' : '')}"><i></i><span>${lb}</span></div>`
              ).join('');
            }
            ['btn-continue-next-unit', 'btn-continue-next-unit-mob'].forEach(id => {
              const b = document.getElementById(id);
              if (b) {
                b.innerHTML = `进入第 ${nextUnit.unitNum} 课 ${window.gIcon ? window.gIcon('flecha', 16) : '→'}`;
                b.onclick = () => window.openV19Unit(nextUnit.id);
              }
            });
          }
        }
      };
    }

    // Default initial path level to A1 Aula Internacional Plus 1 cleanly
    window.setLevel('A1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapV19Path, 30));
  } else {
    setTimeout(bootstrapV19Path, 30);
  }
})();
