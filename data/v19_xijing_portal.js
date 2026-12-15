/* ==========================================================================
   v22 《口袋西语 · 西境漫游》 Point-Card Portal & Shared-Level / Isolated-XP Bridge
   - Economy Model:
     1) Shared CEFR Capability Level: Workstation A1-C2 / T1-T12 syncs into game.
     2) Isolated XP: Inside Pocket Spanish uses its own independent RPG S.xp!
     3) Point-Card Entry: Workstation XP buys Point-Card playtime
        (100 外部经验 = 1 小时 / 60 分钟，试行，按秒实时计时，退出即暂停).
   ========================================================================== */
(function () {
  'use strict';

  const GAME_URL = './games/xijing_a1.html?embed=1&v=' + encodeURIComponent(window.WS_ASSET_VER || 'a23');
  const SAVE_KEY = 'espamon.western-atlas.A1.expansion.1';
  const TARGET_ORIGIN = (location.protocol === 'file:' ? '*' : location.origin);
  const XP_PER_HOUR = 100; // 试行费率：100 外部经验 = 1 小时点卡（3600秒）
  const PACKS = [
    { hours: 0.5, sec: 1800,  xp: 50,  label: '30 分钟体验卡' },
    { hours: 1,   sec: 3600,  xp: 100, label: '1 小时标准点卡（推荐）' },
    { hours: 3,   sec: 10800, xp: 300, label: '3 小时畅玩点卡' }
  ];

  let portalEl = null;
  let iframeEl = null;
  let isOpen = false;
  let readyTimer = null;
  let slowTimer = null;
  let downloadAbort = null;
  let gameReadyReceived = false;
  let tickTimer = null;
  let tickCounter = 0;
  let a2BankCache = null;
  let a2BankLoading = null;
  let cefrBanksCache = null;
  let cefrBanksLoading = null;
  let savePushTimer = null;
  let savePushDirty = false;

  function beijingTodayStr() {
    return new Date(Date.now() + 28800000).toISOString().slice(0, 10);
  }
  function cleanText23(s) {
    return String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 540);
  }
  function mapKind23(k, es) {
    const raw = String(k || '').toLowerCase();
    if (raw.includes('colloc') || raw.includes('搭')) return 'colloc';
    if (raw.includes('sent') || raw.includes('句') || raw.includes('语')) return 'sentence';
    const toks = String(es || '').trim().split(/\s+/).filter(Boolean).length;
    if (toks >= 5 || /[¿?¡!]/.test(String(es || ''))) return 'sentence';
    if (toks >= 2) return 'colloc';
    return 'word';
  }
  function postToGame(msg) {
    if (!iframeEl || !iframeEl.contentWindow) return;
    try {
      iframeEl.contentWindow.postMessage(msg, TARGET_ORIGIN);
    } catch (_) {}
  }
  function isTrustedGameEvent(ev) {
    if (!ev || !iframeEl || ev.source !== iframeEl.contentWindow) return false;
    if (location.protocol !== 'file:' && ev.origin !== location.origin) return false;
    return true;
  }

  function getPointSeconds() {
    if (typeof state === 'undefined') return 0;
    return Math.max(0, Math.floor(Number(state.xijingPointSeconds) || 0));
  }
  function setPointSeconds(sec, persist) {
    if (typeof state === 'undefined') return;
    state.xijingPointSeconds = Math.max(0, Math.floor(sec));
    state.xijingPointUpdatedAt = Date.now();
    if (persist && typeof saveState === 'function') saveState();
  }
  function formatTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }
  function formatXp(v) {
    const n = Math.max(0, Math.round(Number(v) || 0));
    return n >= 100000 ? (n / 10000).toFixed(1) + '万' : n.toLocaleString();
  }
  window.getXijingPointCardInfo = () => ({
    seconds: getPointSeconds(),
    formatted: formatTime(getPointSeconds()),
    xpPerHour: XP_PER_HOUR
  });

  function injectPortalStyles() {
    if (document.getElementById('v19-xijing-portal-css')) return;
    const st = document.createElement('style');
    st.id = 'v19-xijing-portal-css';
    st.textContent = `
      #v19-xijing-portal {
        position: fixed; inset: 0; z-index: 120;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        background: #082332;
        opacity: 0; transform: scale(1.03); pointer-events: none;
        transition: opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1), transform 0.56s cubic-bezier(0.22, 1, 0.36, 1);
        overflow: hidden;
      }
      #v19-xijing-portal.open { opacity: 1; transform: scale(1); pointer-events: auto; }
      #v19-xijing-portal.closing { opacity: 0; transform: scale(0.975); pointer-events: none; transition: opacity 0.36s ease, transform 0.36s ease; }
      #v19-xijing-frame {
        position: relative; flex: 1 1 auto; min-height: 0; width: 100%; height: 100%; border: 0; display: block;
        opacity: 0; transform: scale(0.965); filter: blur(8px);
        transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), filter 0.65s ease;
      }
      #v19-xijing-portal.ready #v19-xijing-frame { opacity: 1; transform: scale(1); filter: blur(0); }
      #v19-xijing-veil {
        position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 14px; color: #f8f3e8; text-align: center; padding: 24px;
        background: radial-gradient(circle at 50% 45%, rgba(28, 86, 114, 0.42), rgba(7, 23, 33, 0.92));
        transition: opacity 0.55s ease, transform 0.55s ease; z-index: 3;
      }
      #v19-xijing-portal.ready #v19-xijing-veil { opacity: 0; transform: scale(1.06); pointer-events: none; }
      .v19-compass-emblem {
        width: 78px; height: 78px; border-radius: 50%; display: grid; place-items: center;
        background: radial-gradient(circle, rgba(246, 200, 112, 0.25), rgba(246, 200, 112, 0.04));
        border: 1.5px solid rgba(246, 200, 112, 0.55); box-shadow: 0 0 36px rgba(246, 200, 112, 0.26);
        animation: v19CompassFloat 2.4s ease-in-out infinite; font-size: 34px;
      }
      @keyframes v19CompassFloat { 0%,100%{transform:translateY(0) rotate(-6deg)} 50%{transform:translateY(-7px) rotate(6deg)} }
      .v19-shimmer-bar { width: 190px; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.14); overflow: hidden; }
      .v19-shimmer-bar i { display: block; height: 100%; width: 48%; border-radius: 999px; background: linear-gradient(90deg, transparent, #f6c870, #fff4d2, transparent); animation: v19Shimmer 1.15s ease-in-out infinite; }
      @keyframes v19Shimmer { 0%{transform:translateX(-120%)} 100%{transform:translateX(260%)} }
      #v19-xijing-hud {
        position: relative; flex: none; z-index: 8; display: flex; align-items: center; gap: 6px; flex-wrap: nowrap;
        overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none;
        padding: 6px 12px; background: linear-gradient(180deg, #0a2a3b, #082230);
        border-bottom: 1px solid rgba(248, 212, 136, 0.22);
        opacity: 0; transform: translateY(-6px); transition: opacity 0.45s ease 0.22s, transform 0.45s ease 0.22s;
      }
      #v19-xijing-hud::-webkit-scrollbar { display: none; }
      #v19-xijing-portal.ready #v19-xijing-hud { opacity: 1; transform: translateY(0); }
      .v19-portal-btn {
        display: inline-flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: 999px; white-space: nowrap; flex: none;
        background: rgba(16, 28, 38, 0.85); color: #faf5eb; border: 1px solid rgba(255, 240, 210, 0.28);
        backdrop-filter: blur(10px); font-size: 12px; font-weight: 800; cursor: pointer;
        box-shadow: 0 3px 10px rgba(0,0,0,0.22); transition: transform 0.15s ease, background 0.15s ease;
      }
      .v19-portal-btn:hover { background: rgba(28, 48, 64, 0.94); transform: translateY(-1px); }
      .v19-portal-pill {
        display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 999px; white-space: nowrap; flex: none;
        background: rgba(16, 28, 38, 0.78); color: #f8d488; border: 1px solid rgba(248, 212, 136, 0.34);
        backdrop-filter: blur(10px); font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums;
      }
      .v19-portal-pill.low { color: #fca5a5; border-color: rgba(248,113,113,0.6); }
      @media (max-width: 650px) {
        #v19-xijing-hud { padding: 4px 10px; gap: 5px; }
        .v19-portal-btn, .v19-portal-pill { padding: 4px 9px; font-size: 11px; }
      }
      #v22-pointcard-modal {
        position: fixed; inset: 0; z-index: 140; background: rgba(10, 12, 16, 0.72); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
    `;
    document.head.appendChild(st);
  }

  function parsePillarBankItems(data, lvl) {
    if (!data || typeof data !== 'object') return [];
    const items = [];
    const seen = new Set();
    const pushItem = (esRaw, zhRaw, kind) => {
      const es = cleanText23(esRaw);
      const zh = cleanText23(zhRaw);
      if (!es || !zh || es.length < 2 || zh.length < 1) return;
      if (/待补充|待校补|点击下方|补全西语/.test(zh)) return;
      const k = es.toLowerCase() + '|' + zh;
      if (seen.has(k)) return;
      seen.add(k);
      items.push({ es, zh, kind, level: lvl });
    };
    (data.words || []).forEach(w => pushItem(w.es, w.zh, 'word'));
    (data.collocs || []).forEach(c => pushItem(c.es, c.zh, 'colloc'));
    (data.patterns || []).concat(data.grammar || []).forEach(p => {
      const ex = cleanText23(p.ex);
      const exZh = cleanText23(p.exZh);
      if (ex && exZh) {
        const esParts = ex.split(/\s*\/\s*/);
        const zhParts = exZh.split(/\s*\/\s*/);
        if (esParts.length > 1 && esParts.length === zhParts.length) {
          esParts.forEach((ep, i) => pushItem(ep, zhParts[i], 'sentence'));
        } else {
          pushItem(ex, exZh, 'sentence');
        }
      }
    });
    return items;
  }

  async function loadAllCefrBanks() {
    if (cefrBanksCache) return cefrBanksCache;
    if (cefrBanksLoading) return cefrBanksLoading;
    const ver = encodeURIComponent(window.WS_ASSET_VER || 'a49');
    const levels = ['A2', 'B1', 'B2', 'C1', 'C2'];
    cefrBanksLoading = Promise.all(levels.map(lv =>
      fetch(`data/v19_pillars_${lv}.json?v=${ver}`)
        .then(r => (r.ok ? r.json() : null))
        .then(data => [lv, parsePillarBankItems(data, lv)])
        .catch(() => [lv, []])
    )).then(entries => {
      const map = {};
      entries.forEach(([lv, list]) => { map[lv] = list; });
      cefrBanksCache = map;
      a2BankCache = map.A2 || [];
      return map;
    }).finally(() => { cefrBanksLoading = null; });
    return cefrBanksLoading;
  }

  async function loadAulaA2Bank() {
    if (Array.isArray(a2BankCache) && a2BankCache.length) return a2BankCache;
    const all = await loadAllCefrBanks();
    return (all && all.A2) || [];
  }

  function buildWorkstationMistakeSnapshot() {
    const st = (typeof state !== 'undefined' && state) ? state : {};
    const pool = (st.v21MemoryPool && typeof st.v21MemoryPool === 'object') ? st.v21MemoryPool : {};
    const items = [];
    const seen = new Set();
    Object.values(pool).forEach(it => {
      if (!it || it._deleted || !it.isMistake) return;
      const es = cleanText23(it.es);
      const zh = cleanText23(it.zh);
      if (!es || !zh || es.length < 2) return;
      const latin = (es.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length;
      const cjk = (es.match(/[\u4e00-\u9fff]/g) || []).length;
      if (latin < 2 || cjk > latin) return;
      if (/你的笔记库|点击下方|补全西语句子|待补充|待校补/.test(zh)) return;
      const key = es.toLowerCase() + '|' + zh;
      if (seen.has(key)) return;
      seen.add(key);
      const lv = ['A1','A2','B1','B2','C1','C2'].includes(String(it.level || '').toUpperCase())
        ? String(it.level).toUpperCase() : 'A1';
      items.push({ es, zh, kind: mapKind23(it.kind, es), level: lv });
    });
    return items;
  }

  function pushLevelToGame() {
    if (!iframeEl || !iframeEl.contentWindow) return;
    const prof = window.getUnifiedSpanishProfile
      ? window.getUnifiedSpanishProfile()
      : { cefrLevel: 'A1', tier: 1, label: 'A1 入门' };
    const effVocab = typeof window.getEffectiveVocabCount === 'function'
      ? window.getEffectiveVocabCount()
      : (typeof window.getScientificVocabCount === 'function' ? window.getScientificVocabCount() : 0);
    const st = (typeof state !== 'undefined' && state) ? state : {};
    const bjToday = beijingTodayStr();
    const todayOral = (st.oralDailyDate === bjToday)
      ? Math.max(0, Math.floor(Number(st.oralDailyMissions) || 0))
      : 0;
    // ONLY sync shared CEFR capability level, effective vocab & today's valid oral missions — NEVER overwrite Pocket Spanish S.xp!
    postToGame({
      type: 'WS_LEVEL_SYNC',
      cefrLevel: prof.cefrLevel,
      tier: prof.tier,
      label: prof.label,
      sciVocab: effVocab,
      placementLevel: st.placementLevel || '',
      validOralMissions: todayOral,
      oralDate: bjToday
    });
    const lvlEl = document.getElementById('v19-portal-lvl-val');
    if (lvlEl) lvlEl.textContent = `${prof.cefrLevel} · T${prof.tier}`;
  }

  function pushSaveRestoreToGame() {
    if (!iframeEl || !iframeEl.contentWindow || typeof state === 'undefined') return;
    const xs = state.xijingSave;
    if (!xs || xs.saveKey !== SAVE_KEY || !Number.isSafeInteger(xs.updatedAt) || !xs.payload || typeof xs.payload !== 'object' || Array.isArray(xs.payload)) {
      return;
    }
    postToGame({
      type: 'WS_SAVE_RESTORE',
      saveKey: SAVE_KEY,
      updatedAt: xs.updatedAt,
      payload: xs.payload
    });
  }

  function pushMistakesToGame() {
    if (!iframeEl || !iframeEl.contentWindow) return;
    postToGame({
      type: 'WS_MISTAKES_SYNC',
      items: buildWorkstationMistakeSnapshot()
    });
  }

  async function pushA2BankToGame() {
    const banks = await loadAllCefrBanks();
    if (!iframeEl || !iframeEl.contentWindow || !banks) return;
    if (banks.A2 && banks.A2.length) {
      postToGame({ type: 'WS_A2_BANK', items: banks.A2 });
    }
    postToGame({ type: 'WS_CEFR_BANKS', banks });
  }

  // Handshake order per Codex a23 spec: 1. Level -> 2. Cloud Save -> 3. Mistakes -> 4. A2 Bank
  function runFullA23Handshake() {
    pushLevelToGame();
    pushSaveRestoreToGame();
    pushMistakesToGame();
    pushA2BankToGame();
  }

  function handleGameMistakeCleared(items) {
    if (!Array.isArray(items) || !items.length || typeof state === 'undefined') return;
    if (!state.v21MemoryPool || typeof state.v21MemoryPool !== 'object') state.v21MemoryPool = {};
    if (!state.xijingClearedKeys || typeof state.xijingClearedKeys !== 'object') state.xijingClearedKeys = {};
    const bjToday = beijingTodayStr();
    const now = Date.now();
    let clearedCount = 0;

    // Prune cleared keys older than 7 days to keep state light
    Object.keys(state.xijingClearedKeys).forEach(k => {
      if (now - Number(state.xijingClearedKeys[k] || 0) > 7 * 86400000) delete state.xijingClearedKeys[k];
    });

    items.forEach(raw => {
      const es = cleanText23(raw && raw.es);
      const zh = cleanText23(raw && raw.zh);
      if (!es) return;
      const idemKey = `${bjToday}|${es.toLowerCase()}|${zh}`;
      if (state.xijingClearedKeys[idemKey]) return;
      state.xijingClearedKeys[idemKey] = now;

      const normTarget = es.toLowerCase();
      Object.values(state.v21MemoryPool).forEach(it => {
        if (!it || it._deleted) return;
        if (cleanText23(it.es).toLowerCase() === normTarget) {
          it.isMistake = false;
          it.stage = Math.min(5, Math.max(1, (Number(it.stage) || 0) + 1));
          it.dueAt = now + 24 * 3600 * 1000;
          it.updatedAt = now;
          clearedCount++;
        }
      });
    });

    if (clearedCount > 0) {
      if (typeof saveState === 'function') saveState();
      if (typeof window.renderUnifiedMemoryTab === 'function') {
        try { window.renderUnifiedMemoryTab(); } catch (_) {}
      }
      if (typeof window.showXpFloat === 'function') {
        window.showXpFloat(`🎯 错题通缉捷报：已同步销除 ${clearedCount} 条每日记忆错题`);
      }
    }
    // Always re-send remaining mistake snapshot back to the game
    pushMistakesToGame();
  }

  function flushCloudSavePush() {
    if (savePushTimer) { clearTimeout(savePushTimer); savePushTimer = null; }
    if (savePushDirty) {
      savePushDirty = false;
      if (typeof saveState === 'function') saveState();
    }
  }

  function xijingRichness23(p) {
    if (!p || typeof p !== 'object') return -1;
    const earned = Math.max(Number(p.earned) || 0, Number(p.xp) || 0);
    const pets = Array.isArray(p.pets) ? p.pets.length : 0;
    const visited = Array.isArray(p.visited) ? p.visited.length : 0;
    const won = Array.isArray(p.won) ? p.won.length : 0;
    const total = Number(p.total) || 0;
    const made = p.made && typeof p.made === 'object' ? Object.values(p.made).filter(Boolean).length : 0;
    const skills = p.skills && typeof p.skills === 'object' ? Object.values(p.skills).reduce((s, v) => s + (Number(v) || 0), 0) : 0;
    return earned + pets * 180 + visited * 60 + won * 90 + total * 10 + made * 150 + skills * 120;
  }

  function handleGameSavePush(d) {
    if (!d || d.saveKey !== SAVE_KEY || !Number.isSafeInteger(d.updatedAt)) return;
    if (!d.payload || typeof d.payload !== 'object' || Array.isArray(d.payload)) return;
    if (d.updatedAt > Date.now() + 300000 || typeof state === 'undefined') return;
    const curPayload = state.xijingSave && state.xijingSave.payload;
    const curRich = xijingRichness23(curPayload);
    const incRich = xijingRichness23(d.payload);
    if (curRich >= 0 && curRich > incRich + 250) {
      // Never allow an empty/starter iframe save to clobber richer cloud progress! Push richer save back instead.
      pushSaveRestoreToGame();
      return;
    }
    const curTs = Number(state.xijingSave && state.xijingSave.updatedAt) || 0;
    if (d.updatedAt < curTs && incRich <= curRich + 120) return;
    state.xijingSave = {
      saveKey: SAVE_KEY,
      updatedAt: Math.max(d.updatedAt, curTs + 1),
      payload: d.payload
    };
    savePushDirty = true;
    if (savePushTimer) clearTimeout(savePushTimer);
    savePushTimer = setTimeout(flushCloudSavePush, 1200);
  }

  function updateHudTimer() {
    const sec = getPointSeconds();
    const el = document.getElementById('v19-portal-time-val');
    const pill = document.getElementById('v19-portal-time-pill');
    if (el) el.textContent = formatTime(sec);
    if (pill) pill.classList.toggle('low', sec > 0 && sec < 300);
  }

  function stopPointTimer() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  function startPointTimer() {
    stopPointTimer();
    tickCounter = 0;
    tickTimer = setInterval(() => {
      if (!isOpen) { stopPointTimer(); return; }
      const rem = getPointSeconds();
      if (rem <= 1) {
        setPointSeconds(0, true);
        updateHudTimer();
        stopPointTimer();
        window.openPointCardModal(true);
        return;
      }
      tickCounter++;
      setPointSeconds(rem - 1, tickCounter % 15 === 0);
      updateHudTimer();
    }, 1000);
  }

  // ==================== POINT-CARD EXCHANGE MODAL ====================
  window.openPointCardModal = function (resumeAfter) {
    injectPortalStyles();
    const old = document.getElementById('v22-pointcard-modal');
    if (old) old.remove();
    const xpBal = (typeof state !== 'undefined' ? Number(state.xp) : 0) || 0;
    const remSec = getPointSeconds();
    const prof = window.getUnifiedSpanishProfile ? window.getUnifiedSpanishProfile() : { cefrLevel: 'A1', tier: 1 };

    const wrap = document.createElement('div');
    wrap.id = 'v22-pointcard-modal';
    wrap.innerHTML = `
      <div class="card-elevated rounded-3xl p-5 sm:p-6 max-w-md w-full space-y-4 text-xs" style="box-shadow:0 24px 64px rgba(0,0,0,0.45)">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="text-base font-black">🎟️ 口袋西语 · 点卡兑换台</div>
            <div class="text-[var(--muted-foreground)] mt-0.5">等级全站共通（当前 <strong>${prof.cefrLevel} · T${prof.tier}</strong>）· 局内 RPG 经验独立结算</div>
          </div>
          <button type="button" onclick="window._v22ClosePointModal(${!!resumeAfter})" class="px-2.5 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">✕</button>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
            <div class="text-[var(--muted-foreground)]">⚡ 外部学习经验余额</div>
            <div id="v22-pc-xp" class="text-lg font-black text-[var(--primary)] mt-0.5 g-num">${formatXp(xpBal)}</div>
          </div>
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
            <div class="text-[var(--muted-foreground)]">⏱️ 当前点卡剩余时长</div>
            <div id="v22-pc-time" class="text-lg font-black text-green-600 mt-0.5 g-num">${formatTime(remSec)}</div>
          </div>
        </div>

        <div class="p-3 rounded-2xl bg-[var(--content)]/70 border border-[var(--border)] leading-relaxed text-[11px] text-[var(--muted-foreground)]">
          规则（试行）：每 <strong>${XP_PER_HOUR} 外部经验 = 1 小时</strong>口袋西语点卡时长，仅在游戏内按秒扣除，退出立即暂停；口袋西语内部升级、买球、买风羽均使用<strong>独立局内经验</strong>，不与外部互通。
        </div>

        <div class="space-y-2">
          ${PACKS.map((pk, idx) => {
            const canBuy = xpBal >= pk.xp;
            return `
              <button type="button" ${canBuy ? '' : 'disabled'} onclick="window._v22BuyPointPack(${idx}, ${!!resumeAfter})"
                class="w-full p-3.5 rounded-2xl border flex items-center justify-between gap-2 text-left transition ${canBuy ? 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)] cursor-pointer' : 'bg-[var(--content)]/40 border-[var(--border)] opacity-50 cursor-not-allowed'}">
                <div>
                  <div class="font-black text-sm">${pk.label}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)]">增加 ${pk.hours >= 1 ? pk.hours + ' 小时' : '30 分钟'} 点卡时长</div>
                </div>
                <span class="px-3 py-1.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black shrink-0">-${pk.xp} 经验</span>
              </button>
            `;
          }).join('')}
        </div>

        ${remSec > 0 ? `
          <button type="button" onclick="window._v22EnterNow()" class="w-full py-3 rounded-2xl bg-[var(--foreground)] text-[var(--background)] font-black text-sm cursor-pointer">
            ▶ 使用剩余点卡（${formatTime(remSec)}）进入口袋西语
          </button>
        ` : (xpBal < 50 ? `<div class="text-center text-amber-600 font-bold">外部学习经验不足 50，去「闯关 / 每日记忆 / 口语陪练」赚取经验即可兑换点卡！</div>` : '')}
      </div>
    `;
    document.body.appendChild(wrap);
  };

  window._v22ClosePointModal = function (wasForcedOut) {
    const m = document.getElementById('v22-pointcard-modal');
    if (m) m.remove();
    if (wasForcedOut && isOpen && getPointSeconds() <= 0) {
      window.closeXijingPortal();
    }
  };

  window._v22BuyPointPack = function (idx, resumeAfter) {
    const pk = PACKS[idx];
    if (!pk || typeof state === 'undefined') return;
    const curXp = Number(state.xp) || 0;
    if (curXp < pk.xp) return;
    state.xp = curXp - pk.xp;
    state.xpUpdatedAt = Date.now();
    setPointSeconds(getPointSeconds() + pk.sec, true);
    if (typeof updateAllUI === 'function') updateAllUI();
    if (typeof renderIllustratedLobby === 'function') renderIllustratedLobby();
    if (typeof showXpFloat === 'function') showXpFloat(`🎟️ 已兑换 ${pk.label}`);
    const m = document.getElementById('v22-pointcard-modal');
    if (m) m.remove();
    if (isOpen) {
      updateHudTimer();
      startPointTimer();
    } else if (resumeAfter) {
      launchPortalNow();
    }
  };

  window._v22EnterNow = function () {
    const m = document.getElementById('v22-pointcard-modal');
    if (m) m.remove();
    if (isOpen) {
      updateHudTimer();
      startPointTimer();
    } else {
      launchPortalNow();
    }
  };

  function teardownIframe(frame) {
    if (!frame) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'WS_RELEASE_GL' }, TARGET_ORIGIN);
    } catch (_) {}
    try { frame.src = 'about:blank'; } catch (_) {}
  }

  function isIframeDomReady(frame) {
    try {
      const doc = frame && frame.contentDocument;
      if (!doc) return false;
      const hdr = doc.getElementById('hdr');
      return !!(hdr && hdr.childElementCount > 0);
    } catch (_) {
      return false;
    }
  }

  function setVeilProgress(pct, label, sub) {
    const bar = document.getElementById('v19-prog-fill');
    const txt = document.getElementById('v19-prog-text');
    const st = document.getElementById('v19-veil-status');
    if (bar && typeof pct === 'number') {
      bar.style.animation = 'none';
      bar.style.transform = 'none';
      bar.style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      bar.style.background = 'linear-gradient(90deg, #f59e0b, #fde047)';
    }
    if (txt && label != null) txt.textContent = label;
    if (st && sub != null) st.innerHTML = sub;
  }

  async function findActiveSwCacheName() {
    if (typeof caches === 'undefined') return null;
    try {
      const keys = await caches.keys();
      const ws = keys.filter(k => k.startsWith('spanish-workstation-')).sort();
      return ws.length ? ws[ws.length - 1] : null;
    } catch (_) {
      return null;
    }
  }

  async function startGameLoadWithProgress(urlToLoad, revealFn) {
    if (!iframeEl || !isOpen) return;
    const isNativeLocal = location.protocol === 'capacitor:' || location.protocol === 'file:';
    const isLan = isNativeLocal || /^(localhost|127\.|10\.|192\.168\.|172\.)/.test(location.hostname);
    const absUrl = new URL(urlToLoad, location.href);
    const verParam = absUrl.searchParams.get('v') || (window.WS_ASSET_VER || '');
    const cleanUrl = absUrl.origin + absUrl.pathname + (verParam ? ('?v=' + encodeURIComponent(verParam)) : '');

    // 1. Native iOS SSD or Local/LAN opens in ~20ms -> load iframe directly
    if (isLan) {
      setVeilProgress(90, isNativeLocal ? '⚡ 本地原版 3D 引擎极速启动中…' : '局域网高速直连中…', null);
      iframeEl.src = urlToLoad;
      return;
    }

    // 2. Already cached in active Service Worker CacheStorage -> instant load!
    const cacheName = await findActiveSwCacheName();
    if (cacheName) {
      try {
        const c = await caches.open(cacheName);
        const hit = await c.match(cleanUrl);
        if (hit) {
          setVeilProgress(95, '⚡ 已命中本地缓存，正在启动 3D 引擎…', null);
          iframeEl.src = urlToLoad;
          return;
        }
      } catch (_) {}
    }

    // 3. First download over remote network: stream with REAL MB / % / speed progress bar!
    if (typeof fetch === 'function' && typeof ReadableStream !== 'undefined') {
      if (downloadAbort) { try { downloadAbort.abort(); } catch (_) {} }
      downloadAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tStart = performance.now();
      let lastPaint = 0;
      let loadedBytes = 0;
      try {
        setVeilProgress(3, '正在连接服务器拉取原版完整 3D 游戏…', '首次加载需一次性下载完整 3D 资源（下完自动缓存，下次秒开），请勿中途刷新');
        const res = await fetch(urlToLoad, { signal: downloadAbort ? downloadAbort.signal : undefined });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const hdrLen = Number(res.headers.get('Content-Length') || 0);
        // Note: res.body delivers decompressed bytes (~23.2 MB after stripping dead PNGs), while Content-Length may be gzipped (~16.4 MB)
        const estTotal = Math.max(hdrLen, 24300000);
        if (res.body && typeof res.body.getReader === 'function') {
          const reader = res.body.getReader();
          const chunks = [];
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!isOpen) { try { reader.cancel(); } catch (_) {} return; }
            if (value) {
              chunks.push(value);
              loadedBytes += value.byteLength;
              const now = performance.now();
              if (now - lastPaint > 90) {
                lastPaint = now;
                const elapsedSec = Math.max(0.2, (now - tStart) / 1000);
                const kbps = loadedBytes / 1024 / elapsedSec;
                const speedStr = kbps >= 1024 ? (kbps / 1024).toFixed(1) + ' MB/s' : Math.round(kbps) + ' KB/s';
                const mbDone = (loadedBytes / 1048576).toFixed(1);
                const mbEst = (Math.max(estTotal, loadedBytes) / 1048576).toFixed(1);
                const pct = Math.min(97, (loadedBytes / Math.max(estTotal, loadedBytes * 1.03)) * 100);
                setVeilProgress(pct, `正在下载原版 3D · ${mbDone} / ${mbEst} MB (${Math.round(pct)}%) · ${speedStr}`, null);
              }
            }
          }
          if (!isOpen) return;
          setVeilProgress(99, '✅ 下载完成，正在写入本地缓存并启动 3D…', null);
          const blob = new Blob(chunks, { type: 'text/html; charset=utf-8' });
          if (cacheName) {
            try {
              const c = await caches.open(cacheName);
              await c.put(cleanUrl, new Response(blob, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
            } catch (_) {}
          }
          if (iframeEl && isOpen) iframeEl.src = urlToLoad;
          return;
        }
      } catch (err) {
        if (!isOpen || (err && err.name === 'AbortError')) return;
        const st = document.getElementById('v19-veil-status');
        const act = document.getElementById('v19-veil-actions');
        setVeilProgress(0, '❌ 网络下载中断（' + (err && err.message ? err.message : '连接超时') + '）', '请检查网络后点击下方「重新加载游戏」重试');
        if (st) st.innerHTML = '请检查手机/电脑网络后点击下方重试；若在家里同 WiFi，推荐直接用 Mac 局域网地址 0.3 秒秒开！';
        if (act) act.style.display = 'flex';
        return;
      }
    }

    // Fallback when ReadableStream is unavailable
    if (iframeEl && isOpen) iframeEl.src = urlToLoad;
  }

  function launchPortalNow() {
    injectPortalStyles();
    if (isOpen) return;
    isOpen = true;
    gameReadyReceived = false;
    if (typeof playSfx === 'function') playSfx('jump');

    const prof = window.getUnifiedSpanishProfile ? window.getUnifiedSpanishProfile() : { cefrLevel: 'A1', tier: 1 };
    if (portalEl) {
      teardownIframe(iframeEl);
      portalEl.remove();
    }
    portalEl = document.createElement('div');
    portalEl.id = 'v19-xijing-portal';
    portalEl.innerHTML = `
      <div id="v19-xijing-veil">
        <div class="v19-compass-emblem">🧭</div>
        <div style="font-size:22px;font-weight:900;letter-spacing:0.06em;">口袋西语 · 西境漫游</div>
        <div id="v19-veil-status" style="font-size:12px;opacity:0.86;max-width:340px;line-height:1.6;">
          共通能力等级 <strong>${prof.cefrLevel} · T${prof.tier}</strong> 已同步 · 局内 RPG 经验独立结算<br/>
          当前点卡剩余 <strong>${formatTime(getPointSeconds())}</strong>（退出即暂停计时）
        </div>
        <div class="v19-shimmer-bar" style="width:240px;height:7px;"><i id="v19-prog-fill"></i></div>
        <div id="v19-prog-text" style="font-size:12px;font-weight:800;color:#fde68a;font-variant-numeric:tabular-nums;">正在准备启动…</div>
        <div id="v19-veil-actions" style="display:none;margin-top:8px;gap:10px;align-items:center;justify-content:center;">
          <button type="button" class="v19-portal-btn" onclick="window.retryXijingPortal()">🔄 重新加载游戏</button>
          <button type="button" class="v19-portal-btn" onclick="window.closeXijingPortal()">← 返回工作站</button>
        </div>
      </div>
      <div id="v19-xijing-hud">
        <button type="button" class="v19-portal-btn" onclick="window.closeXijingPortal()">← 返回西语工作站</button>
        <div class="v19-portal-pill" title="与西语工作站共通的 CEFR 能力等级">
          <span>🏅 等级</span>
          <span id="v19-portal-lvl-val">${prof.cefrLevel} · T${prof.tier}</span>
        </div>
        <button type="button" id="v19-portal-time-pill" class="v19-portal-pill" style="cursor:pointer" onclick="window.openPointCardModal(false)" title="点击用外部学习经验续费点卡（100经验/小时 试行）">
          <span>⏱️ 点卡</span>
          <span id="v19-portal-time-val">${formatTime(getPointSeconds())}</span>
          <span style="opacity:0.8;font-size:10px">+续费</span>
        </button>
      </div>
      <iframe id="v19-xijing-frame" allow="autoplay; microphone" loading="eager" title="口袋西语 · 西境漫游"></iframe>
    `;
    document.body.appendChild(portalEl);
    iframeEl = document.getElementById('v19-xijing-frame');

    requestAnimationFrame(() => { if (portalEl) portalEl.classList.add('open'); });

    const reveal = (force) => {
      if (!portalEl || !isOpen) return;
      if (!force && !gameReadyReceived && !isIframeDomReady(iframeEl)) return;
      clearTimeout(readyTimer);
      clearTimeout(slowTimer);
      runFullA23Handshake();
      portalEl.classList.add('ready');
      startPointTimer();
    };
    if (iframeEl) {
      iframeEl.addEventListener('load', () => {
        if (!isOpen || !iframeEl.getAttribute('src') || iframeEl.src === 'about:blank') return;
        runFullA23Handshake();
        clearTimeout(readyTimer);
        readyTimer = setTimeout(() => {
          if (gameReadyReceived || isIframeDomReady(iframeEl)) {
            reveal(true);
          } else {
            const st = document.getElementById('v19-veil-status');
            const act = document.getElementById('v19-veil-actions');
            if (st) st.innerHTML = '游戏脚本尚未完成初始化（可能是浏览器内存紧张）<br/>请点下方「重新加载游戏」重试';
            if (act) act.style.display = 'flex';
          }
        }, 900);
      });
    }
    clearTimeout(readyTimer);
    clearTimeout(slowTimer);
    // Generous 45s safety guard (never interrupts normal 25s remote first download!)
    slowTimer = setTimeout(() => {
      if (!portalEl || !isOpen || portalEl.classList.contains('ready')) return;
      if (gameReadyReceived || isIframeDomReady(iframeEl)) {
        reveal(true);
        return;
      }
      const act = document.getElementById('v19-veil-actions');
      if (act) act.style.display = 'flex';
    }, 45000);

    startGameLoadWithProgress(GAME_URL, reveal);
  }

  window.retryXijingPortal = function () {
    if (!portalEl || !isOpen || !iframeEl) return;
    gameReadyReceived = false;
    portalEl.classList.remove('ready');
    const act = document.getElementById('v19-veil-actions');
    if (act) act.style.display = 'none';
    setVeilProgress(2, '正在重新下载完整 3D 游戏…', '请保持网络畅通，下载完成后会自动进入');
    if (downloadAbort) { try { downloadAbort.abort(); } catch (_) {} downloadAbort = null; }
    teardownIframe(iframeEl);
    setTimeout(() => {
      if (!iframeEl || !isOpen) return;
      startGameLoadWithProgress(GAME_URL + (GAME_URL.includes('?') ? '&' : '?') + '_r=' + Date.now());
    }, 120);
  };

  window.openXijingPortal = function () {
    if (getPointSeconds() <= 0) {
      window.openPointCardModal(true);
      return;
    }
    launchPortalNow();
  };

  window.closeXijingPortal = function () {
    if (!isOpen || !portalEl) return;
    isOpen = false;
    gameReadyReceived = false;
    if (downloadAbort) { try { downloadAbort.abort(); } catch (_) {} downloadAbort = null; }
    stopPointTimer();
    if (typeof window.stopSpeakES === 'function') window.stopSpeakES();
    clearTimeout(readyTimer);
    clearTimeout(slowTimer);
    flushCloudSavePush();
    setPointSeconds(getPointSeconds(), true);
    const frameToDrop = iframeEl;
    const portalToDrop = portalEl;
    if (frameToDrop && frameToDrop.contentWindow) {
      try { frameToDrop.contentWindow.postMessage({ type: 'WS_RELEASE_GL' }, TARGET_ORIGIN); } catch (_) {}
    }
    portalToDrop.classList.add('closing');
    portalToDrop.classList.remove('open');
    if (typeof updateAllUI === 'function') updateAllUI();
    if (typeof renderIllustratedLobby === 'function') renderIllustratedLobby();
    setTimeout(() => {
      teardownIframe(frameToDrop);
      if (portalToDrop) portalToDrop.remove();
      if (portalEl === portalToDrop) portalEl = null;
      if (iframeEl === frameToDrop) iframeEl = null;
    }, 360);
  };

  window.addEventListener('message', ev => {
    if (!isTrustedGameEvent(ev)) return;
    const d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'GAME_READY') {
      gameReadyReceived = true;
      runFullA23Handshake();
      if (portalEl && isOpen) {
        clearTimeout(readyTimer);
        clearTimeout(slowTimer);
        setTimeout(() => {
          if (portalEl && isOpen) {
            portalEl.classList.add('ready');
            startPointTimer();
          }
        }, 120);
      }
    } else if (d.type === 'GAME_STAT_SYNC') {
      if (typeof state !== 'undefined' && typeof d.wonCount === 'number') {
        state.xijingWonCount = Math.max(Number(state.xijingWonCount) || 0, Math.floor(d.wonCount));
      }
    } else if (d.type === 'GAME_MISTAKE_CLEARED') {
      handleGameMistakeCleared(d.items);
    } else if (d.type === 'GAME_SAVE_PUSH') {
      handleGameSavePush(d);
    } else if (d.type === 'GAME_SPEAK_ES') {
      if (d.text && typeof window.speakES === 'function') {
        const opts = {};
        if (typeof d.pitch === 'number' && Number.isFinite(d.pitch)) opts.pitch = Math.max(0.75, Math.min(1.35, d.pitch));
        if (typeof d.rate === 'number' && Number.isFinite(d.rate)) opts.rate = Math.max(0.5, Math.min(1.35, d.rate));
        window.speakES(String(d.text), Object.keys(opts).length ? opts : undefined);
      }
    } else if (d.type === 'GAME_STOP_SPEAK') {
      if (typeof window.stopSpeakES === 'function') window.stopSpeakES();
    } else if (d.type === 'GAME_REQUEST_CLOSE') {
      window.closeXijingPortal();
    } else if (d.type === 'GAME_CLEAR_CACHE') {
      if (typeof window.clearWorkstationPwaCaches === 'function') {
        window.clearWorkstationPwaCaches();
      } else {
        location.reload();
      }
    }
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && isOpen && !['INPUT', 'TEXTAREA'].includes((document.activeElement && document.activeElement.tagName) || '')) {
      window.closeXijingPortal();
    }
  });
})();
