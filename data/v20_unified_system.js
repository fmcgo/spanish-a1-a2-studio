/* ==========================================================================
   v20 Unified Workstation Architecture (Plan A 5-Tab + 20-Domain Atlas +
   Unified Memory 4-Pillar Review + Global Capability Level & Wallet Bridge)
   - Bottom 5 tabs: 闯关 · 每日记忆 · 口语陪练 · 百科图鉴 · 游戏大厅
   - Old 「语法特训」 dissolved cleanly with ZERO feature loss:
     * Grammar animated toys / thermometer / comparative scale -> drawer inside 「闯关」
     * 4-Pillar SRS review (单词 / 搭配 / 句式 / 语法) + Obsidian vault cards -> inside 「每日记忆」
     * Action gallery (8 groups) + Full A1-C2 20-Domain PCIC Encyclopedia (6,416 words, 2,324 ARASAAC images) -> inside 「百科图鉴」
   - Unified Capability Profile (getUnifiedSpanishProfile) connects Workstation & 《口袋西语》!
   ========================================================================== */
(function () {
  'use strict';

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  let atlas20Cache = null;
  let atlas20Dom = 1; // Default Ch.01 人体与外貌
  let atlas20Lvl = 'ALL';
  let atlas20OnlyImg = false;
  let atlas20Query = '';
  let atlas20Limit = 48;

  let memReviewMode = 'cards'; // 'cards' | 'pillars' | 'vault'
  let memPillarFilter = 'all'; // 'all' | 'words' | 'collocs' | 'patterns' | 'grammar'
  let memPillarIdx = 0;
  let memPillarReveal = false;

  // ==================== 1. GLOBAL UNIFIED CAPABILITY PROFILE (WORKSTATION -> ALL 5 TABS + POCKET SPANISH) ====================
  const CEFR_META = {
    A1: { tier: 1, label: 'A1 入门', rank: 0 },
    A2: { tier: 3, label: 'A2 进阶', rank: 1 },
    B1: { tier: 6, label: 'B1 中级', rank: 2 },
    B2: { tier: 8, label: 'B2 中高级', rank: 3 },
    C1: { tier: 10, label: 'C1 高级', rank: 4 },
    C2: { tier: 12, label: 'C2 精通', rank: 5 }
  };

  window.getUnifiedSpanishProfile = function () {
    const st = (typeof state !== 'undefined' && state) ? state : {};
    const doneUnits = Object.keys(st.unitSteps || {}).filter(k => Array.isArray(st.unitSteps[k]) && st.unitSteps[k].length >= 4).length;
    const srsCount = Object.keys(st.srs || {}).length;
    const oralTurns = Number(st.oralTurns) || 0;
    const validOralMissions = Number(st.validOralMissions) || 0;
    const rk = (st.rank && typeof st.rank === 'object') ? st.rank : {};
    const gameWins = (Number(st.arcadeWins) || 0) + (Number(st.xijingWonCount) || 0) + (Number(rk.wins) || 0);
    const effVocab = typeof window.getEffectiveVocabCount === 'function'
      ? window.getEffectiveVocabCount()
      : (typeof window.getScientificVocabCount === 'function' ? window.getScientificVocabCount() : 0);
    const totalScore = doneUnits * 22 + srsCount * 3 + validOralMissions * 25 + oralTurns * 4 + gameWins * 12 + Math.round(effVocab * 0.4);

    let cefr = 'A1', tier = 1, label = 'A1 启蒙';
    if (totalScore >= 1600 || effVocab >= 5600)      { cefr = 'C2'; tier = 12; label = 'C2 精通'; }
    else if (totalScore >= 1100 || effVocab >= 3800) { cefr = 'C1'; tier = 10; label = 'C1 高级'; }
    else if (totalScore >= 700 || effVocab >= 2200)  { cefr = 'B2'; tier = 8;  label = 'B2 中高级'; }
    else if (totalScore >= 380 || effVocab >= 1200)  { cefr = 'B1'; tier = 6;  label = 'B1 中级'; }
    else if (totalScore >= 140 || effVocab >= 550)   { cefr = 'A2'; tier = 3;  label = 'A2 进阶'; }
    else                                             { cefr = 'A1'; tier = Math.max(1, Math.min(2, 1 + Math.floor(totalScore / 70))); label = 'A1 入门'; }

    // Respect software-level certified adaptive placement floor!
    const pl = String(st.placementLevel || '').toUpperCase();
    if (pl && CEFR_META[pl] && CEFR_META[pl].rank > CEFR_META[cefr].rank) {
      cefr = pl;
      tier = CEFR_META[pl].tier;
      label = CEFR_META[pl].label + '（定级认证）';
    }

    return {
      cefrLevel: cefr,
      tier,
      label,
      totalScore,
      effVocab,
      placementLevel: pl,
      validOralMissions,
      xp: Number(st.xp) || 0,
      testMode: !!st.testMode,
      doneUnits,
      srsCount,
      oralTurns,
      gameWins
    };
  };

  function syncUnifiedRankChip() {
    const chip = document.getElementById('top-rank-chip');
    if (!chip) return;
    const prof = window.getUnifiedSpanishProfile();
    chip.style.maxWidth = 'none';
    chip.style.whiteSpace = 'nowrap';
    chip.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:var(--primary);flex-shrink:0"></span><span style="white-space:nowrap;font-weight:700">${prof.cefrLevel} · ${prof.effVocab}词 · 自适应</span>`;
    chip.title = `全站自适应能力中心（点击定级/跳级）：${prof.label} · 有效词汇 ${prof.effVocab} 词 · 有效口语达标 ${prof.validOralMissions} 次 · 闯关 ${prof.doneUnits} 课`;
  }

  // ==================== 2. PLAN A 5-TAB UPGRADE (REPLACE 语法特训 -> 口语陪练) ====================
  function upgradeBottomNavToPlanA() {
    const btn = document.querySelector('#bottom-nav-dock button[data-btab="grammar"]');
    if (btn) {
      btn.dataset.btab = 'oral';
      btn.innerHTML = `${window.gIcon ? window.gIcon('bocadillo', 24) : '<span data-gi="bocadillo" data-gs="24"></span>'}<span>口语陪练</span>`;
    }
    // Create dedicated #tab-oral section right before #tab-atlas
    if (!document.getElementById('tab-oral')) {
      const atlasSec = document.getElementById('tab-atlas');
      const oralSec = document.createElement('section');
      oralSec.id = 'tab-oral';
      oralSec.className = 'app-tab hidden space-y-4';
      oralSec.innerHTML = `<div id="oral-studio-root" class="space-y-4"></div>`;
      if (atlasSec && atlasSec.parentNode) atlasSec.parentNode.insertBefore(oralSec, atlasSec);
    }
    // Rebind bottom tab buttons cleanly
    document.querySelectorAll('.btab-btn').forEach(b => {
      if (b.dataset.v20Bound) return;
      const clone = b.cloneNode(true);
      clone.dataset.v20Bound = '1';
      clone.addEventListener('click', () => window.setBottomTab(clone.dataset.btab));
      b.replaceWith(clone);
    });
  }

  // Grammar animated toys are now mapped directly inside each matching A1-C1 Aula lesson (no global drawer at bottom of 闯关!)
  function mountGrammarToysDrawerInPath() {
    const old = document.getElementById('v20-path-grammar-drawer');
    if (old) old.remove();
  }

  // ==================== 4. INTEGRATE 4-PILLAR REVIEW (单词/搭配/句式/语法) + VAULT INTO 「每日记忆」 ====================
  function collectFourPillarReviewPool(filterKind) {
    const unitsObj = window.V19_AULA_UNITS || {};
    const out = [];
    Object.values(unitsObj).forEach(arr => {
      (arr || []).forEach(u => {
        const p = u.pillars || {};
        if (filterKind === 'all' || filterKind === 'words') {
          (p.words || []).slice(0, 8).forEach(w => { if (w.es && w.zh) out.push({ kind: '单词', es: w.es, zh: w.zh, ex: w.example, exZh: w.exampleZh, lvl: u.level, src: w.source || u.book }); });
        }
        if (filterKind === 'all' || filterKind === 'collocs') {
          (p.collocs || []).slice(0, 6).forEach(c => { if (c.es && c.zh) out.push({ kind: '搭配', es: c.es, zh: c.zh, ex: c.example, exZh: c.exampleZh, lvl: u.level, src: c.source || u.book }); });
        }
        if (filterKind === 'all' || filterKind === 'patterns') {
          (p.patterns || []).forEach(pt => { if (pt.es) out.push({ kind: '句式', es: pt.es, zh: pt.zh || '句式框架', ex: pt.example, exZh: pt.exampleZh, lvl: u.level, src: pt.source || u.book }); });
        }
        if (filterKind === 'all' || filterKind === 'grammar') {
          (p.grammar || []).forEach(g => { if (g.es) out.push({ kind: '语法', es: g.es, zh: g.zh || '核心语法', ex: g.example, exZh: g.exampleZh, lvl: u.level, src: g.source || u.book }); });
        }
      });
    });
    // Also prepend custom oral/daily vocab at the very front!
    if ((filterKind === 'all' || filterKind === 'words') && typeof state !== 'undefined' && Array.isArray(state.customDailyVocab)) {
      state.customDailyVocab.forEach(c => {
        if (c && c.es) out.unshift({ kind: c.cat || '口语生词', es: c.es, zh: c.zh || '', ex: '', exZh: '', lvl: c.level || 'A1', src: '口语陪练 / 个人收藏' });
      });
    }
    return out;
  }

  function enhanceMemoryTabWithPillars() {
    const memSec = document.getElementById('tab-memory');
    if (!memSec) return;
    let bar = document.getElementById('v20-mem-mode-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v20-mem-mode-bar';
      bar.className = 'card-elevated rounded-2xl p-2 flex flex-wrap gap-1.5 text-xs';
      memSec.insertBefore(bar, memSec.firstChild);
    }
    bar.innerHTML = [
      { k: 'cards',   lbl: '🧠 图文斩词记忆' },
      { k: 'pillars', lbl: '📚 五板块混合温故（词·搭·句·语法）' },
      { k: 'vault',   lbl: '🗂️ 课堂笔记卡库' }
    ].map(t => `<button type="button" onclick="window._v20SetMemMode('${t.k}')" class="flex-1 py-2 px-3 rounded-xl font-extrabold cursor-pointer transition ${memReviewMode === t.k ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--content)] text-[var(--muted-foreground)]'}">${t.lbl}</button>`).join('');

    const origRoot = document.getElementById('memory-studio-root');
    let extraBox = document.getElementById('v20-mem-extra-root');
    if (!extraBox) {
      extraBox = document.createElement('div');
      extraBox.id = 'v20-mem-extra-root';
      extraBox.className = 'space-y-4';
      memSec.appendChild(extraBox);
    }

    if (memReviewMode === 'cards') {
      if (origRoot) origRoot.classList.remove('hidden');
      extraBox.classList.add('hidden');
      return;
    }

    if (origRoot) origRoot.classList.add('hidden');
    extraBox.classList.remove('hidden');

    if (memReviewMode === 'pillars') {
      const pool = collectFourPillarReviewPool(memPillarFilter);
      const item = pool.length ? pool[memPillarIdx % pool.length] : null;
      extraBox.innerHTML = `
        <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-sm font-black">📚 五板块温故（单词 · 搭配 · 句式 · 语法）</div>
              <div class="text-[var(--muted-foreground)] mt-0.5">原「语法特训」已融入此处统一复习；人名库仅作查阅不出题 · 当前队列 ${pool.length} 条</div>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${[['all','全部四类'],['words','单词'],['collocs','搭配'],['patterns','句式'],['grammar','语法']].map(([k, lb]) =>
              `<button type="button" onclick="window._v20MemPillarFilter('${k}')" class="px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${memPillarFilter === k ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lb}</button>`
            ).join('')}
          </div>
          ${item ? `
            <div class="p-5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-extrabold">${esc(item.lvl)} · ${esc(item.kind)}</span>
                <button type="button" onclick="speakES('${escJs(item.es)}')" class="px-3 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] font-bold cursor-pointer">🔊 朗读</button>
              </div>
              <div class="text-xl font-black g-es leading-snug">${esc(item.es)}</div>
              ${memPillarReveal ? `
                <div class="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1.5">
                  <div class="text-sm font-bold text-[var(--primary)]">${esc(item.zh)}</div>
                  ${item.ex ? `<div class="italic g-es">${esc(item.ex)}</div>` : ''}
                  ${item.exZh ? `<div class="text-[var(--muted-foreground)]">${esc(item.exZh)}</div>` : ''}
                  <div class="text-[11px] text-[var(--muted-foreground)]">来源：${esc(item.src)}</div>
                </div>
                <div class="grid grid-cols-3 gap-2 pt-1">
                  <button type="button" onclick="window._v20GradePillar(0)" class="py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 font-extrabold cursor-pointer">😵 没记住</button>
                  <button type="button" onclick="window._v20GradePillar(1)" class="py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 font-extrabold cursor-pointer">🤔 有点模糊</button>
                  <button type="button" onclick="window._v20GradePillar(2)" class="py-2.5 rounded-xl bg-green-500/15 border border-green-500/40 text-green-700 font-extrabold cursor-pointer">⚔️ 已掌握 (+10)</button>
                </div>
              ` : `
                <button type="button" onclick="window._v20RevealPillar()" class="w-full py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold cursor-pointer">👀 查看中文解析与例句</button>
              `}
            </div>
          ` : '<div class="text-center py-6 text-[var(--muted-foreground)]">暂无可复习条目。</div>'}
        </div>
      `;
    } else if (memReviewMode === 'vault') {
      extraBox.innerHTML = `<div id="v20-vault-host" class="space-y-3"></div>`;
      const host = document.getElementById('v20-vault-host');
      const vaultCard = document.getElementById('gt-vault-q') && document.getElementById('gt-vault-q').closest('details');
      if (host && vaultCard) {
        vaultCard.open = true;
        host.appendChild(vaultCard);
        if (typeof renderGrammarVault === 'function') renderGrammarVault();
      }
    }
  }

  window._v20SetMemMode = m => { memReviewMode = m; memPillarReveal = false; enhanceMemoryTabWithPillars(); };
  window._v20MemPillarFilter = f => { memPillarFilter = f; memPillarIdx = 0; memPillarReveal = false; enhanceMemoryTabWithPillars(); };
  window._v20RevealPillar = () => { memPillarReveal = true; enhanceMemoryTabWithPillars(); };
  window._v20GradePillar = q => {
    if (q === 2 && typeof state !== 'undefined') {
      state.xp = (Number(state.xp) || 0) + 10;
      state.xpUpdatedAt = Date.now();
      if (!state.srs) state.srs = {};
      state.srs['p_' + memPillarFilter + '_' + memPillarIdx] = { stage: 2, lastSeen: Date.now() };
      if (typeof saveState === 'function') saveState();
      if (typeof updateAllUI === 'function') updateAllUI();
      if (typeof showXpFloat === 'function') showXpFloat('+10 经验');
    }
    memPillarIdx++;
    memPillarReveal = false;
    enhanceMemoryTabWithPillars();
  };

  // ==================== 5. UPGRADE 「百科图鉴」 WITH A1-C2 20 PCIC DOMAINS + 2,324 ARASAAC IMAGES + ACTION GALLERY ====================
  async function ensureAtlas20() {
    if (atlas20Cache) return atlas20Cache;
    try {
      const r = await fetch('data/v20_atlas_20domains.json');
      if (r.ok) atlas20Cache = await r.json();
    } catch (_) {}
    return atlas20Cache;
  }

  async function mountAtlas20Section() {
    const atlasSec = document.getElementById('tab-atlas');
    if (!atlasSec) return;

    // Relocate Action Gallery (8 groups) from dissolved Grammar tab into Atlas
    const actGrid = document.getElementById('action-gallery-grid');
    const actDetails = actGrid && actGrid.closest('details');
    if (actDetails && !atlasSec.contains(actDetails)) {
      atlasSec.appendChild(actDetails);
    }

    let box = document.getElementById('v20-atlas-20domains');
    if (!box) {
      box = document.createElement('div');
      box.id = 'v20-atlas-20domains';
      box.className = 'card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-xs mt-4';
      atlasSec.appendChild(box);
    }
    if (!atlas20Cache) {
      box.innerHTML = `<div class="text-center py-4 text-[var(--muted-foreground)]">正在加载 A1–C2 塞万提斯 20 大语义类百科图鉴（6,416 词 · 2,324 张实图）…</div>`;
      await ensureAtlas20();
    }
    if (!atlas20Cache) return;

    const doms = atlas20Cache.domains || [];
    const curDom = doms.find(d => d.id === atlas20Dom) || doms[0];
    const q = atlas20Query.trim().toLowerCase();
    const filtered = (atlas20Cache.items || []).filter(it => {
      if (atlas20Dom && it.d !== atlas20Dom) return false;
      if (atlas20Lvl !== 'ALL' && it.lvl !== atlas20Lvl) return false;
      if (atlas20OnlyImg && !it.img) return false;
      if (q && !((it.es || '') + ' ' + (it.zh || '') + ' ' + (it.sub || '')).toLowerCase().includes(q)) return false;
      return true;
    });
    const slice = filtered.slice(0, atlas20Limit);

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-base font-black">🌐 A1–C2 全库 20 大类百科图鉴（塞万提斯 PCIC 官方语义分类）</div>
          <div class="text-[11px] text-[var(--muted-foreground)] mt-0.5">
            全库收录 <strong>${atlas20Cache.totalItems.toLocaleString()}</strong> 条分类词 · 已挂载 <strong>${atlas20Cache.totalWithImg.toLocaleString()}</strong> 张 ARASAAC 视觉图卡（含人体/头发/牙齿/蔬果/体育/医疗/科技等 20 大类，缺图词暂留占位）
          </div>
        </div>
        <input id="v20-a20-search" type="search" value="${esc(atlas20Query)}" oninput="window._v20AtlasSearch(this.value)"
          placeholder="搜全身部位、蔬菜、运动…" class="px-3 py-1.5 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs w-48 sm:w-56" />
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${doms.map(d => `
          <button type="button" onclick="window._v20AtlasDom(${d.id})"
            class="px-2.5 py-1.5 rounded-xl font-bold border cursor-pointer transition ${d.id === atlas20Dom ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">
            ${d.icon} ${esc(d.zh)} <span class="opacity-70 text-[10px]">${d.total}</span>
          </button>
        `).join('')}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
        <div class="flex flex-wrap items-center gap-1">
          ${['ALL','A1','A2','B1','B2','C1','C2'].map(l => `
            <button type="button" onclick="window._v20AtlasLvl('${l}')"
              class="px-2.5 py-1 rounded-lg font-bold cursor-pointer ${atlas20Lvl === l ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--card)] text-[var(--muted-foreground)]'}">${l === 'ALL' ? 'A1–C2 全部' : l}</button>
          `).join('')}
        </div>
        <label class="flex items-center gap-1.5 font-bold cursor-pointer select-none">
          <input type="checkbox" ${atlas20OnlyImg ? 'checked' : ''} onchange="window._v20AtlasOnlyImg(this.checked)" class="accent-[var(--primary)]"/>
          <span>仅看已配图 (${curDom ? curDom.withImg : 0})</span>
        </label>
      </div>

      ${curDom ? `<div class="text-[11px] text-[var(--muted-foreground)]">${curDom.icon} <strong>${esc(curDom.zh)}（${esc(curDom.es)}）</strong>：${esc(curDom.desc)} · 当前匹配 ${filtered.length} 条</div>` : ''}

      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        ${slice.map(it => `
          <div class="rounded-2xl bg-[var(--content)] border border-[var(--border)] overflow-hidden flex flex-col">
            ${it.img
              ? `<div class="h-28 bg-white flex items-center justify-center p-2 border-b border-[var(--border)]/50"><img src="${esc(it.img)}" alt="${esc(it.es)}" loading="lazy" class="max-h-full max-w-full object-contain"/></div>`
              : `<div class="h-20 bg-[var(--card)]/70 flex flex-col items-center justify-center text-[var(--muted-foreground)] border-b border-[var(--border)]/50"><span class="text-lg opacity-60">${curDom ? curDom.icon : '🖼️'}</span><span class="text-[10px]">图片占位·待补图</span></div>`}
            <div class="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-1">
                  <strong class="text-sm g-es leading-tight">${esc(it.es)}</strong>
                  <button type="button" onclick="speakES('${escJs(it.es)}')" class="px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[11px] cursor-pointer shrink-0">🔊</button>
                </div>
                <div class="text-[var(--primary)] font-bold text-[11px] mt-0.5">${esc(it.zh || it.sub || '')}</div>
              </div>
              <div class="flex items-center justify-between text-[10px] text-[var(--muted-foreground)] pt-1">
                <span>${esc(it.lvl)} · ${esc(it.sub || '')}</span>
              </div>
            </div>
          </div>
        `).join('') || '<div class="col-span-full text-center py-6 text-[var(--muted-foreground)]">当前筛选无匹配词条。</div>'}
      </div>
      ${filtered.length > slice.length ? `<div class="text-center pt-1"><button type="button" onclick="window._v20AtlasMore()" class="px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-bold cursor-pointer">展开更多（还有 ${filtered.length - slice.length} 条）</button></div>` : ''}
    `;
  }

  window._v20AtlasDom = id => { atlas20Dom = id; atlas20Limit = 48; mountAtlas20Section(); };
  window._v20AtlasLvl = l => { atlas20Lvl = l; atlas20Limit = 48; mountAtlas20Section(); };
  window._v20AtlasOnlyImg = f => { atlas20OnlyImg = !!f; atlas20Limit = 48; mountAtlas20Section(); };
  window._v20AtlasSearch = v => {
    atlas20Query = String(v || '');
    atlas20Limit = 48;
    mountAtlas20Section().then(() => {
      const inp = document.getElementById('v20-a20-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
  };
  window._v20AtlasMore = () => { atlas20Limit += 64; mountAtlas20Section(); };

  // ==================== 6. BOOTSTRAP & HOOK INTO WORKSTATION ====================
  function bootstrapV20() {
    upgradeBottomNavToPlanA();
    mountGrammarToysDrawerInPath();

    // Hook setBottomTab to support 'oral', enhanced 'memory', and 20-domain 'atlas'
    const prevSetTab = window.setBottomTab;
    if (typeof prevSetTab === 'function' && !window._v20TabHooked) {
      window._v20TabHooked = true;
      window.setBottomTab = function (tab) {
        if (tab === 'grammar') tab = 'path'; // Redirect any legacy grammar jump cleanly into 闯关!
        prevSetTab.call(this, tab);
        if (tab === 'oral' && window.renderOralStudio) window.renderOralStudio();
        if (tab === 'memory') enhanceMemoryTabWithPillars();
        if (tab === 'atlas') mountAtlas20Section();
        syncUnifiedRankChip();
      };
    }

    // Keep unified capability rank chip synced on every UI update
    const prevUpdate = window.updateAllUI;
    if (typeof prevUpdate === 'function' && !window._v20UiHooked) {
      window._v20UiHooked = true;
      window.updateAllUI = function () {
        prevUpdate.apply(this, arguments);
        syncUnifiedRankChip();
      };
    }

    // Listen for unified Pocket Spanish stats sync back into Workstation capability profile
    window.addEventListener('message', ev => {
      const d = ev && ev.data;
      if (d && d.type === 'GAME_STAT_SYNC' && typeof state !== 'undefined') {
        if (typeof d.wonCount === 'number') state.xijingWonCount = Math.max(Number(state.xijingWonCount) || 0, d.wonCount);
        if (typeof saveState === 'function') saveState();
        syncUnifiedRankChip();
      }
    });

    syncUnifiedRankChip();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapV20, 75));
  } else {
    setTimeout(bootstrapV20, 75);
  }
})();
