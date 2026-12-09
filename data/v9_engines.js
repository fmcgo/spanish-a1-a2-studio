// ==================== V9 ULTIMATE ENGINES ====================
// 1. 🧠 Baicizhan Visual + Ebbinghaus Forgetting Curve Memory Studio (Words + Grammar)
// 2. 🎮 Illustrated Pixar-Cover Game Lobby + Weekly Live-Ops Schedule (MWF / TueThu / Weekend)
// 3. 🐉 EspaMon Pokémon-Style Spanish RPG (4 Maps, 12 Monsters, Catching, EspaDex, 4 Gear Slots)
// 4. 🏗️ Madrid Tower Builder (Upgraded Sentence Builder) + 3-Stage Adaptive Chase + Speed-Buzzer AI Bot

(function () {
  const SRS_INTERVALS_DAYS = [0, 1, 2, 4, 7, 15, 30];
  const SRS_STAGE_LABELS = ['新词', '1天', '2天', '4天', '7天', '15天', '30天🏆'];

  function getLvl() {
    return (window.activeLevel === 'A1' || window.activeLevel === 'A2') ? window.activeLevel : 'A2';
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escJs(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
  }

  // ==================== 1. 🧠 EBBINGHAUS + BAICIZHAN MEMORY STUDIO (错词/易错本 + 生词 + 艾宾浩斯全库!) ====================
  let memSubMode = 'review'; // 'mistakes' | 'review' | 'preview' | 'curve'
  let memTypeFilter = 'all'; // 'all' | 'photo' | 'grammar'
  let memQueue = [];
  let memCurIdx = 0;
  let memRevealed = false;
  let memLastPickOk = null;

  function ensureMistakeBank() {
    if (typeof state === 'undefined' || !state) return {};
    if (!state.mistakeBank || typeof state.mistakeBank !== 'object') state.mistakeBank = {};
    return state.mistakeBank;
  }

  window.recordWeakMistake = function (key, es, zh, exp, kind) {
    const bank = ensureMistakeBank();
    const id = String(key || es || '').slice(0, 80);
    if (!id) return;
    const prev = bank[id] || { id, es: es || id, zh: zh || '', exp: exp || '', kind: kind || 'word', wrongCount: 0, lastWrong: 0 };
    prev.wrongCount = (prev.wrongCount || 0) + 1;
    prev.lastWrong = Date.now();
    if (es) prev.es = es;
    if (zh) prev.zh = zh;
    if (exp) prev.exp = exp;
    bank[id] = prev;
    if (typeof saveState === 'function') saveState();
  };

  window.clearWeakMistake = function (id) {
    const bank = ensureMistakeBank();
    if (bank[id]) {
      delete bank[id];
      if (typeof saveState === 'function') saveState();
    }
  };

  function ensureSrsState() {
    if (typeof state === 'undefined' || !state) return {};
    if (!state.srs || typeof state.srs !== 'object') state.srs = {};
    return state.srs;
  }

  function buildExpandExamples(item) {
    if (item.kind === 'photo') {
      const cleanEs = (item.es || '').split(' (')[0].split(' / ')[0];
      const baseEx = item.ex || `Me gusta mucho ${cleanEs}.`;
      const baseZh = item.exZh || `我非常喜欢${item.zh}。`;
      const ext2Es = item.cat === 'veg' || item.cat === 'fruit' || item.cat === 'meat' || item.cat === 'sausage'
        ? `¿Cuánto cuesta ${cleanEs}? Quiero comprar un poco.`
        : item.cat === 'city' || item.cat === 'home'
        ? `¿Dónde está ${cleanEs}? Está muy cerca de aquí.`
        : item.cat === 'jobs'
        ? `Mi amigo trabaja como ${cleanEs.replace(/^(el|la|el \/ la)\s+/i, '')}.`
        : `Hoy voy a usar / ver ${cleanEs} en Madrid.`;
      const ext2Zh = item.cat === 'veg' || item.cat === 'fruit' || item.cat === 'meat' || item.cat === 'sausage'
        ? `举一反三（买菜问价）：${item.zh}多少钱？我想买一点。`
        : item.cat === 'city' || item.cat === 'home'
        ? `举一反三（问路定位）：${item.zh}在哪里？离这儿很近。`
        : item.cat === 'jobs'
        ? `举一反三（介绍职业）：我朋友的工作是${item.zh}。`
        : `举一反三（日常造句）：今天在马德里会用到/看到${item.zh}。`;
      return [
        { es: baseEx, zh: baseZh },
        { es: ext2Es, zh: ext2Zh }
      ];
    }
    const tts = item.tts || item.es || '';
    return [
      { es: tts, zh: item.zh || '点击右侧 0.5× 慢速听读加深语感！' },
      { es: `Repite despacio: ${tts}`, zh: '举一反三：先盲听跟读两遍，再合上卡片自己造一个同结构句子！' }
    ];
  }

  function getMemoryPoolForLevel(scope) {
    const isAll = !scope || scope === 'ALL';
    const photos = (window.ENCYCLOPEDIA_ITEMS || [])
      .filter(x => isAll || (x.level || '').includes(scope))
      .map(x => ({
        id: 'srs_' + x.id, kind: 'photo', level: x.level || 'A1/A2', cat: x.cat,
        es: x.es, zh: x.zh, img: x.img, badge: x.badge,
        memory: x.memory || '结合图片画面与慢速读音反复联想！',
        ex: x.ex, exZh: x.exZh, tts: (x.es || '').split(' (')[0].split(' / ')[0]
      }));
    const decks = ((window.OBSIDIAN_VAULT_DATA || { decks: [] }).decks || []).filter(d => isAll || d.level === scope);
    const grams = [];
    decks.forEach(d => {
      (d.cards || []).slice(0, 8).forEach(c => {
        grams.push({
          id: 'srs_g_' + c.id, kind: 'grammar', level: d.level || 'A1/A2', deckTitle: d.title || d.name,
          es: c.tts || c.q, prompt: c.q,
          zh: (c.a || '').replace(/\*\*/g, ''),
          memory: `归属 ${d.level || '全库'} 语法专题《${d.title || d.name}》· 艾宾浩斯周期复习`,
          tts: c.tts || ''
        });
      });
    });
    return [...photos, ...grams];
  }

  function getSrsStats(scope) {
    const srs = ensureSrsState();
    const pool = getMemoryPoolForLevel(scope || 'ALL');
    const now = Date.now();
    let due = [], fresh = [], mastered = 0;
    const stageCounts = [0, 0, 0, 0, 0, 0, 0];
    pool.forEach(it => {
      const rec = srs[it.id];
      if (!rec) {
        fresh.push(it);
        stageCounts[0]++;
      } else {
        const st = Math.max(1, Math.min(6, Number(rec.stage) || 1));
        stageCounts[st]++;
        if (st >= 6) mastered++;
        if ((rec.nextDue || 0) <= now) due.push(it);
      }
    });
    return { pool, due, fresh, mastered, stageCounts };
  }

  function getMistakeList() {
    const srs = ensureSrsState();
    const bank = ensureMistakeBank();
    const allPool = getMemoryPoolForLevel('ALL');
    const out = [];
    const seen = new Set();
    // 1. Explicit mistakes recorded across drills, spelling, quizzes, games
    Object.values(bank).sort((a, b) => (b.wrongCount || 0) - (a.wrongCount || 0)).forEach(m => {
      seen.add(m.id);
      out.push({
        id: m.id, kind: 'grammar', isMistakeBank: true, wrongCount: m.wrongCount || 1,
        deckTitle: `🚨 易错记录（错 ${m.wrongCount || 1} 次）`,
        es: m.es, prompt: m.es, zh: m.zh || m.exp || '点击下方语音跟读并斩除该易错点！',
        memory: m.exp || '来自你在练习/游戏中的真实失误记录，攻克后自动移出易错本！',
        tts: m.es
      });
    });
    // 2. SRS cards with lapses > 0 ("😵 忘了")
    allPool.forEach(it => {
      const rec = srs[it.id];
      if (rec && (rec.lapses || 0) > 0 && !seen.has(it.id)) {
        seen.add(it.id);
        out.push({ ...it, wrongCount: rec.lapses });
      }
    });
    return out;
  }

  window.updateMemoryBadges = function () {
    const { due, fresh } = getSrsStats('ALL');
    const mistakes = getMistakeList();
    const heroBtn = document.getElementById('hero-srs-badge');
    if (heroBtn) {
      heroBtn.textContent = mistakes.length > 0 ? `🧠 易错攻坚 ${mistakes.length} 项` : due.length > 0 ? `🧠 待复习 ${due.length} 项` : `🧠 每日记忆 (${fresh.length})`;
    }
  };

  window.renderMemoryStudio = function () {
    const wrap = document.getElementById('memory-studio-root');
    if (!wrap) return;
    const { pool, due, fresh, mastered, stageCounts } = getSrsStats('ALL');
    const mistakes = getMistakeList();
    const scopeLabel = '🌐 全西语综合记忆库（错词 + 生词 + 语法）';

    const filterFn = x => memTypeFilter === 'all' || x.kind === memTypeFilter;
    const dueFilt = due.filter(filterFn);
    const freshFilt = fresh.filter(filterFn);

    if (memSubMode === 'mistakes') {
      memQueue = mistakes;
    } else if (memSubMode === 'review') {
      memQueue = dueFilt;
    } else if (memSubMode === 'preview') {
      memQueue = freshFilt.slice(0, 15);
    }

    const headerHtml = `
      <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)] text-white text-xs font-extrabold">${scopeLabel}</span>
            <h2 class="text-base sm:text-lg font-black mt-1">🧠 每日记忆 · 错词易错攻坚 × 百词斩生词艾宾浩斯</h2>
            <p class="text-xs text-[var(--muted-foreground)]">自动收录全站答错的易错词/易错语法，与全库生词一起按 1→2→4→7→15→30 天遗忘曲线智能排期！</p>
          </div>
          <div class="flex items-center gap-1.5 text-xs font-mono font-bold">
            <span class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)]">🚨 易错 <strong class="text-[var(--error)]">${mistakes.length}</strong></span>
            <span class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)]">🔥 待复习 <strong class="text-[var(--primary)]">${due.length}</strong></span>
            <span class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)]">🏆 掌握 <strong class="text-[var(--success)]">${mastered}</strong></span>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)] text-xs">
          <div class="flex gap-1.5 font-extrabold flex-wrap">
            <button type="button" onclick="window._setMemMode('mistakes')" class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${memSubMode === 'mistakes' ? 'bg-[#dc2626] text-white border-[#dc2626]' : 'bg-[var(--content)] border-[var(--border)]'}">🚨 错词/易错 (${mistakes.length})</button>
            <button type="button" onclick="window._setMemMode('review')" class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${memSubMode === 'review' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">🔥 今日复习 (${dueFilt.length})</button>
            <button type="button" onclick="window._setMemMode('preview')" class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${memSubMode === 'preview' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">🌱 生词斩词 (${Math.min(freshFilt.length, 15)})</button>
            <button type="button" onclick="window._setMemMode('curve')" class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${memSubMode === 'curve' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">📈 曲线</button>
          </div>
          <div class="flex gap-1 font-bold">
            <button type="button" onclick="window._setMemType('all')" class="px-2 py-1 rounded-lg border cursor-pointer ${memTypeFilter === 'all' ? 'bg-[var(--foreground)] text-[var(--card)]' : 'bg-[var(--content)] border-[var(--border)]'}">全部</button>
            <button type="button" onclick="window._setMemType('photo')" class="px-2 py-1 rounded-lg border cursor-pointer ${memTypeFilter === 'photo' ? 'bg-[var(--foreground)] text-[var(--card)]' : 'bg-[var(--content)] border-[var(--border)]'}">📷 图词</button>
            <button type="button" onclick="window._setMemType('grammar')" class="px-2 py-1 rounded-lg border cursor-pointer ${memTypeFilter === 'grammar' ? 'bg-[var(--foreground)] text-[var(--card)]' : 'bg-[var(--content)] border-[var(--border)]'}">📘 语法</button>
          </div>
        </div>
      </div>
    `;

    let bodyHtml = '';
    if (memSubMode === 'curve') {
      const maxC = Math.max(1, ...stageCounts);
      bodyHtml = `
        <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-xs">
          <div class="font-black text-sm text-[var(--primary)]">📈 ${scopeLabel} 艾宾浩斯记忆曲线分布（总词库 ${pool.length} 项）</div>
          <div class="grid grid-cols-7 gap-1.5 items-end h-40 p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
            ${stageCounts.map((cnt, i) => {
              const hPct = Math.max(12, Math.round((cnt / maxC) * 100));
              const col = i === 0 ? '#94a3b8' : i === 6 ? '#16a34a' : '#c84b2c';
              return `<div class="flex flex-col items-center justify-end h-full gap-1">
                <span class="font-mono font-black text-[11px]">${cnt}</span>
                <div class="w-full rounded-t-xl transition-all" style="height:${hPct}%;background:${col}"></div>
                <span class="text-[10px] font-bold text-[var(--muted-foreground)] whitespace-nowrap">${SRS_STAGE_LABELS[i]}</span>
              </div>`;
            }).join('')}
          </div>
          <div class="p-3 rounded-2xl bg-[var(--content)] border-l-4 border-[var(--primary)] leading-relaxed">
            🧠 <strong>科学复习规律：</strong>每次点「⚔️ 斩了！太熟」自动推进到下一个艾宾浩斯间隔（1天→2天→4天→7天→15天→30天永久记忆）；点「😵 忘了」会立刻回退并在明天优先出现！
          </div>
        </div>
      `;
    } else if (!memQueue.length) {
      bodyHtml = `
        <div class="card-elevated rounded-3xl p-6 text-center space-y-3 text-xs">
          <div class="text-4xl anim-float">🎉</div>
          <div class="text-base font-black text-[var(--success)]">${memSubMode === 'mistakes' ? '🎉 易错本已彻底清零！全站暂无未攻克的错词！' : memSubMode === 'review' ? '今日到期复习任务已全部清零！' : '当前筛选的生词已全部预习完毕！'}</div>
          <div class="text-[var(--muted-foreground)]">${memSubMode === 'mistakes' ? '在任意闯关拼写、盲听或游戏中答错的词会自动收录到这里！先去背一批生词吧~' : '点击下方按钮去预习下一批新图词/语法，自动加入全西语艾宾浩斯遗忘曲线！'}</div>
          <button type="button" onclick="window._setMemMode('${memSubMode === 'preview' ? 'curve' : 'preview'}')" class="px-5 py-2.5 rounded-2xl duo-btn font-black cursor-pointer">${memSubMode === 'preview' ? '📈 查看我的记忆曲线 →' : '🌱 开始百词斩生词预习 (15 词) →'}</button>
        </div>
      `;
    } else {
      if (memCurIdx >= memQueue.length) memCurIdx = 0;
      const cur = memQueue[memCurIdx];
      const rec = ensureSrsState()[cur.id];
      const stageIdx = rec ? Math.min(6, Number(rec.stage) || 1) : 0;
      const exs = buildExpandExamples(cur);

      if (cur.kind === 'photo' && !memRevealed) {
        // Baicizhan 4-Photo Chop Quiz from ENTIRE Spanish Encyclopedia!
        const allPhotos = (window.ENCYCLOPEDIA_ITEMS || []).filter(x => x.es !== cur.es);
        const dists = [...allPhotos].sort(() => Math.random() - 0.5).slice(0, 3);
        const opts = [cur, ...dists].sort(() => Math.random() - 0.5);
        bodyHtml = `
          <div id="baicizhan-card-host" class="card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-xs anim-pop">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[var(--content)] border border-[var(--border)] font-extrabold text-[var(--primary)]">📷 百词斩四图斩词 · 曲线阶段：${SRS_STAGE_LABELS[stageIdx]}</span>
              <span class="font-mono text-[var(--muted-foreground)]">${memCurIdx + 1}/${memQueue.length}</span>
            </div>
            <div class="text-center space-y-2 py-1">
              <div class="text-2xl font-black text-[var(--primary)]">${escHtml(cur.es)}</div>
              <button type="button" onclick="speakES('${escJs(cur.tts)}')" class="px-4 py-1.5 rounded-2xl duo-btn-ghost font-extrabold cursor-pointer">🔊 0.5× 慢速听音辨图</button>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              ${opts.map(o => `
                <button type="button" onclick="window._pickBaicizhan('${escJs(o.es)}','${escJs(cur.es)}')" class="tap-card rounded-2xl overflow-hidden border-2 border-[var(--border)] hover:border-[var(--primary)] bg-[var(--content)] cursor-pointer text-left">
                  <div class="h-28 sm:h-32 overflow-hidden"><img src="${o.img}" alt="" class="w-full h-full object-cover"/></div>
                </button>
              `).join('')}
            </div>
            <div class="text-center">
              <button type="button" onclick="window._revealMemCard(false)" class="text-[var(--muted-foreground)] underline cursor-pointer">不太确定？直接看中文详解与举一反三 →</button>
            </div>
          </div>
        `;
      } else if (cur.kind === 'grammar' && !memRevealed) {
        bodyHtml = `
          <div class="card-elevated rounded-3xl p-5 space-y-4 text-xs anim-pop">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[var(--content)] border border-[var(--border)] font-extrabold text-[var(--primary)]">📘 语法曲线卡 · ${escHtml(cur.deckTitle)} · ${SRS_STAGE_LABELS[stageIdx]}</span>
              <span class="font-mono text-[var(--muted-foreground)]">${memCurIdx + 1}/${memQueue.length}</span>
            </div>
            <div class="p-5 rounded-2xl bg-[var(--content)] border-2 border-[var(--border)] text-center space-y-3">
              <div class="text-lg font-black">${escHtml(cur.prompt)}</div>
              ${cur.tts ? `<button type="button" onclick="speakES('${escJs(cur.tts)}')" class="px-4 py-1.5 rounded-xl duo-btn-ghost font-extrabold cursor-pointer">🔊 听西语例句提示</button>` : ''}
            </div>
            <button type="button" onclick="window._revealMemCard(true)" class="w-full py-3 rounded-2xl duo-btn font-black text-sm cursor-pointer">👁️ 揭晓中文拆解 & 举一反三例句</button>
          </div>
        `;
      } else {
        // Revealed Rich Study Card + Ebbinghaus 3-Button Grading!
        bodyHtml = `
          <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-3.5 text-xs anim-pop">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-white font-extrabold" style="background:${memLastPickOk === false ? '#dc2626' : '#16a34a'}">${memLastPickOk === false ? '💦 没关系，趁热记住它！' : '✅ 精讲拆解 & 举一反三'}</span>
              <span class="font-mono font-bold text-[var(--primary)]">当前阶段：${SRS_STAGE_LABELS[stageIdx]}</span>
            </div>
            ${cur.img ? `<div class="h-40 rounded-2xl overflow-hidden border border-[var(--border)]"><img src="${cur.img}" class="w-full h-full object-cover"/></div>` : ''}
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-xl font-black text-[var(--primary)]">${escHtml(cur.es)}</div>
                <div class="text-sm font-bold mt-0.5">🇨🇳 ${escHtml(cur.zh)}</div>
              </div>
              ${cur.tts ? `<button type="button" onclick="speakES('${escJs(cur.tts)}')" class="px-3 py-1.5 rounded-xl duo-btn-ghost font-bold cursor-pointer shrink-0">🔊 0.5×</button>` : ''}
            </div>
            <div class="p-3 rounded-2xl bg-[var(--content)] border-l-4 border-[var(--primary)] leading-relaxed">
              <strong>🧠 联想记忆口诀：</strong>${escHtml(cur.memory)}
            </div>
            <div class="space-y-2">
              <div class="font-extrabold text-[var(--foreground)]">💡 举一反三 · 双语实战例句（点喇叭慢速跟读）：</div>
              ${exs.map((e, i) => `
                <div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] flex items-center justify-between gap-2">
                  <div><div class="font-extrabold">${i + 1}. ${escHtml(e.es)}</div><div class="text-[var(--muted-foreground)] mt-0.5">🇨🇳 ${escHtml(e.zh)}</div></div>
                  <button type="button" onclick="speakES('${escJs(e.es)}')" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
                </div>
              `).join('')}
            </div>
            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border)]">
              <button type="button" onclick="window._gradeSrs('${escJs(cur.id)}', 0)" class="py-2.5 px-2 rounded-2xl bg-[#fee2e2] text-[#b91c1c] border-2 border-[#fca5a5] font-black cursor-pointer">😵 忘了<div class="text-[10px] font-normal">明天重背</div></button>
              <button type="button" onclick="window._gradeSrs('${escJs(cur.id)}', 1)" class="py-2.5 px-2 rounded-2xl bg-[#fef3c7] text-[#b45309] border-2 border-[#fcd34d] font-black cursor-pointer">🤔 模糊<div class="text-[10px] font-normal">1-2天后复查</div></button>
              <button type="button" onclick="window._gradeSrs('${escJs(cur.id)}', 2)" class="py-2.5 px-2 rounded-2xl duo-btn-green font-black cursor-pointer">⚔️ 斩了！<div class="text-[10px] font-normal">升下一周期+10XP</div></button>
            </div>
          </div>
        `;
      }
    }
    wrap.innerHTML = headerHtml + bodyHtml;
    window.updateMemoryBadges();
    if (window.AntiAiTimer) {
      window.AntiAiTimer.stop();
      if (document.getElementById('baicizhan-card-host') && !memRevealed) {
        window.AntiAiTimer.start('baicizhan-card-host', 10, () => {
          if (!memRevealed) { playSfx('err'); window._revealMemCard(false); }
        }, '10秒看图斩词（超时揭晓）');
      }
    }
  };

  window._setMemMode = m => { memSubMode = m; memCurIdx = 0; memRevealed = false; memLastPickOk = null; window.renderMemoryStudio(); };
  window._setMemType = t => { memTypeFilter = t; memCurIdx = 0; memRevealed = false; window.renderMemoryStudio(); };
  window._setMemScope = sc => { memScopeFilter = sc; memCurIdx = 0; memRevealed = false; window.renderMemoryStudio(); };
  window._revealMemCard = ok => { memRevealed = true; memLastPickOk = ok; window.renderMemoryStudio(); };
  window._pickBaicizhan = (picked, target) => {
    if (window.AntiAiTimer) window.AntiAiTimer.stop();
    const ok = picked === target;
    memRevealed = true; memLastPickOk = ok;
    if (ok) { playSfx('ok'); speakES(target.split(' (')[0]); }
    else { playSfx('err'); }
    window.renderMemoryStudio();
  };
  window._gradeSrs = (id, quality) => {
    const srs = ensureSrsState();
    const prev = srs[id] || { stage: 0, lapses: 0 };
    let nextStage = prev.stage || 0;
    if (quality === 0) { nextStage = 1; prev.lapses = (prev.lapses || 0) + 1; }
    else if (quality === 1) { nextStage = Math.max(1, nextStage); }
    else { nextStage = Math.min(6, nextStage + 1); prev.lapses = 0; window.clearWeakMistake(id); addXP(10); playSfx('ok'); }
    const days = SRS_INTERVALS_DAYS[nextStage] || 1;
    srs[id] = { stage: nextStage, nextDue: Date.now() + days * 86400000, lastSeen: Date.now(), lapses: prev.lapses || 0 };
    saveState(); updateAllUI();
    showDuoReaction(quality > 0, quality === 2 ? `⚔️ 斩词成功！已排入 ${days} 天后复习` : quality === 1 ? `🤔 已标记模糊，${days} 天后提醒你` : '🔁 已排入明日优先复习！', '艾宾浩斯记忆曲线已更新~', quality === 2 ? 10 : 0);
    memRevealed = false; memLastPickOk = null; memCurIdx++;
    window.renderMemoryStudio();
  };

  // ==================== 2. 📅 WEEKLY LIVE-OPS SCHEDULE + ILLUSTRATED GAME LOBBY ====================
  let previewScheduleOverride = null; // null = auto real weekday!

  window.getTodayWeeklySchedule = function () {
    const list = window.WEEKLY_SCHEDULE || [];
    if (previewScheduleOverride !== null) return list[previewScheduleOverride % list.length];
    const dow = new Date().getDay(); // 0 Sun .. 6 Sat
    return list.find(s => (s.days || []).includes(dow)) || list[0];
  };
  window.isWeeklyBonusGame = function (gKey) {
    const sc = window.getTodayWeeklySchedule();
    return sc && (sc.games || []).includes(gKey);
  };
  window.getWeeklyMultiplier = function (gKey) {
    const sc = window.getTodayWeeklySchedule();
    return (sc && (sc.games || []).includes(gKey)) ? (sc.mult || 2) : 1;
  };
  window.renderWeeklyScheduleBanner = function () {
    const sc = window.getTodayWeeklySchedule();
    const list = window.WEEKLY_SCHEDULE || [];
    if (!sc) return;
    const b = document.getElementById('limited-event-banner');
    if (b) b.style.background = `linear-gradient(135deg, ${sc.color}, #ea580c)`;
    const ic = document.getElementById('lim-ev-icon'); if (ic) ic.textContent = sc.icon;
    const tt = document.getElementById('lim-ev-title'); if (tt) tt.textContent = sc.title;
    const sb = document.getElementById('lim-ev-sub'); if (sb) sb.textContent = sc.sub;
    const pills = document.getElementById('weekly-sched-pills');
    if (pills) {
      pills.innerHTML = list.map((item, i) => {
        const active = item.id === sc.id;
        return `<button type="button" onclick="window._previewSched(${i})" class="px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer transition ${active ? 'bg-white text-[var(--primary)] shadow' : 'bg-black/25 text-white hover:bg-black/35'}">${item.icon} ${item.label} (${item.mult}×)</button>`;
      }).join('');
    }
  };
  window._previewSched = idx => {
    previewScheduleOverride = idx;
    window.renderWeeklyScheduleBanner();
    window.renderIllustratedLobby();
    playSfx('jump');
  };

  // PURE 10 RANKED ARCADE GAMES — 100% Illustrated 16:9 Cover Cards!
  const LOBBY_GAMES = [
    { id: 'espamon', title: '🐉 口袋西语 4.0 硬核RPG', sub: '108宠 · 108神装(白→红) · 碎片合装升星 · 全笔记库7题型', img: 'assets/cover_espamon.jpg',  tier: '👑 硬核T1–T10', fee: '防AI≤10s' },
    { id: 'frog',    title: '🐸 荷塘青蛙大冒险',     sub: '实景荷塘动画填空 · 连对回血 · 飞虫连击',     img: 'assets/cover_frog.jpg',     tier: '🥉 青铜+',   fee: '门票 -20' },
    { id: 'chase',   title: '🚓 马德里 3 阶段大追捕', sub: '线索→障碍氮气→终极收网 · 警衔自适应',       img: 'assets/cover_chase.jpg',    tier: '🥈 白银+',   fee: '门票 -40' },
    { id: 'puzzle',  title: '🏗️ 西语筑城盖楼',        sub: '铺地基拼砖块 · 吊车逐层盖起5层马德里高楼',   img: 'assets/cover_tower.jpg',    tier: '🥈 白银+',   fee: '免费筑城' },
    { id: 'simvida', title: '🏡 马德里模拟人生',       sub: '点击卡通街景实体填词 · 嵌入实景互动对话',     img: 'assets/cover_simvida.jpg',  tier: '🥈 白银+',   fee: '门票 -40' },
    { id: 'bomb',    title: '💣 连贯 5 步拆弹',        sub: '3格引信危急挽回 · 剪断唯一正确语法线',      img: 'assets/cover_bomb.jpg',     tier: '🥇 黄金+',   fee: '门票 -60' },
    { id: 'aibot',   title: '🤖 抢答人机擂台',         sub: '毫秒级抢答比手速 · AI随排位自动升降档',     img: 'assets/cover_aibot.jpg',    tier: '💎 钻石+',   fee: '门票 -80' },
    { id: 'memory',  title: '🃏 图文翻牌连连看',       sub: '全西语 137 张实拍图 3D 翻牌极速配对',       img: 'assets/cover_memory.svg',   tier: '🌐 全库',    fee: '免费排位' },
    { id: 'conj',    title: '🎰 动词变位老虎机',       sub: '多时态人称霓虹拉杆 · 随段位自动升阶',       img: 'assets/cover_slot.svg',     tier: '🌐 全库',    fee: '免费排位' },
    { id: 'match',   title: '🔗 西汉连线消消乐',       sub: '全库 1,165+ 词卡池动态极速连消',            img: 'assets/cover_match.svg',    tier: '🌐 全库',    fee: '免费排位' }
  ];
  // Standalone Real-Life Free Dialogue Hall (featured separately in Lobby, while per-lesson dialogues live inside 🗺️ 闯关 Step ③!)
  const STANDALONE_DIALOGUE = {
    id: 'chat', title: '🗣️ 马德里自由实景对话馆（独立专区）',
    sub: '每课闯关 Step ③ 已嵌入专属实景对话；这里独立拎出全套 8 大马德里真实生活场景（餐厅/看病/问路/购物/租房），随时自由开口畅聊！',
    img: 'assets/cover_dialogue.svg', tier: '🗣️ 独立口语馆', fee: '免费自由练'
  };
  const CLASSIC_MINI_GAMES = [STANDALONE_DIALOGUE];
  // Universal Cross-Level Core Fundamental Drills (Now hosted inside 🎬 语法与特训 -> 🎯 专项查漏补缺特训营!)
  const TRAINING_DRILLS = [
    { id: 'listen',    icon: '🔢', title: '超级数字与句子盲听', sub: '基数词(0–9999)·序数词·小数点coma·分数·场景句' },
    { id: 'gender',    icon: '⚖️', title: '名词阴阳性全库特训', sub: 'el / la 规则与高频例外词极速辨析' },
    { id: 'blitz',     icon: '⚡', title: '全库高频语法快闪',   sub: '按王者排位 T1–T10 自适应2选1排坑' },
    { id: 'quiz',      icon: '🚨', title: '个人错题本定向排雷', sub: '精准消灭全站答错记录与高频盲点' }
  ];

  window.inGameLobby = true;
  window.renderIllustratedLobby = function () {
    const lvl = getLvl();
    const lobby = document.getElementById('games-lobby-view');
    const stageBar = document.getElementById('game-active-backbar');
    if (!lobby || !stageBar) return;
    if (!window.inGameLobby) {
      lobby.classList.add('hidden');
      stageBar.classList.remove('hidden');
      return;
    }
    lobby.classList.remove('hidden');
    stageBar.classList.add('hidden');
    document.querySelectorAll('.gpanel').forEach(el => el.classList.add('hidden'));

    const featuredGrid = document.getElementById('lobby-featured-grid');
    if (featuredGrid) {
      featuredGrid.innerHTML = LOBBY_GAMES.map(g => {
        const mult = window.getWeeklyMultiplier(g.id);
        return `
          <button type="button" onclick="window.openLobbyGame('${g.id}')" class="tap-card rounded-2xl overflow-hidden bg-[var(--card)] border-2 ${mult > 1 ? 'border-[var(--primary)] shadow-md' : 'border-[var(--border)]'} text-left cursor-pointer flex flex-col">
            <div class="relative h-28 sm:h-32 overflow-hidden bg-[var(--content)]">
              <img src="${g.img}" alt="${g.title}" class="w-full h-full object-cover"/>
              <span class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-black">${g.tier}</span>
              ${mult > 1 ? `<span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#dc2626] text-white text-[10px] font-black shadow animate-pulse">🔥 限时 ${mult}×</span>` : `<span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-bold">${g.fee}</span>`}
            </div>
            <div class="p-2.5 space-y-0.5">
              <div class="text-xs sm:text-sm font-black text-[var(--foreground)] truncate">${g.title}</div>
              <div class="text-[11px] text-[var(--muted-foreground)] leading-snug line-clamp-2">${g.sub}</div>
            </div>
          </button>
        `;
      }).join('');
    }
    const classicGrid = document.getElementById('lobby-classic-grid');
    if (classicGrid) {
      classicGrid.className = 'pt-2';
      classicGrid.classList.remove('hidden');
      const d = STANDALONE_DIALOGUE;
      classicGrid.innerHTML = `
        <button type="button" onclick="window.openLobbyGame('${d.id}')" class="w-full tap-card rounded-3xl overflow-hidden bg-[var(--card)] border-2 border-[var(--primary)]/45 hover:border-[var(--primary)] text-left cursor-pointer grid grid-cols-1 sm:grid-cols-12 shadow-sm">
          <div class="sm:col-span-5 relative h-36 sm:h-full min-h-[132px] overflow-hidden bg-[var(--content)]">
            <img src="${d.img}" alt="${d.title}" class="w-full h-full object-cover"/>
            <span class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-black">${d.tier}</span>
            <span class="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#16a34a] text-white text-[10px] font-black">${d.fee}</span>
          </div>
          <div class="sm:col-span-7 p-3.5 sm:p-4 flex flex-col justify-center space-y-1.5">
            <div class="text-sm sm:text-base font-black text-[var(--primary)]">${d.title}</div>
            <div class="text-xs text-[var(--muted-foreground)] leading-relaxed">${d.sub}</div>
            <div class="pt-1"><span class="inline-block px-3 py-1 rounded-xl duo-btn text-[11px] font-black">🎤 进入独立实景对话馆 →</span></div>
          </div>
        </button>
      `;
    }
    const drillsGrid = document.getElementById('lobby-drills-grid');
    if (drillsGrid) {
      // Training Drills have moved cleanly to 🎬 语法与特训 -> 🎯 专项查漏补缺特训营!
      const drillsCard = drillsGrid.closest('.card-elevated');
      if (drillsCard) drillsCard.classList.add('hidden');
    }
    if (window.renderGrammarDrillsPortal) window.renderGrammarDrillsPortal();
    if (window.renderRankUI) window.renderRankUI();
  };

  window.renderGrammarDrillsPortal = function () {
    const portal = document.getElementById('grammar-drills-portal');
    if (!portal) return;
    portal.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        ${TRAINING_DRILLS.map(g => `
          <button type="button" onclick="window.openDrillFromGrammar('${g.id}')" class="tap-card p-3.5 rounded-2xl bg-[var(--content)] border-2 border-[var(--border)] hover:border-[var(--primary)] text-left cursor-pointer flex items-center gap-3">
            <span class="w-11 h-11 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-2xl shrink-0">${g.icon}</span>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-black text-[var(--foreground)]">${g.title}</div>
              <div class="text-[11px] text-[var(--muted-foreground)] leading-snug mt-0.5">${g.sub}</div>
            </div>
            <span class="text-[var(--primary)] font-black shrink-0">开刷 →</span>
          </button>
        `).join('')}
      </div>
    `;
  };
  window.openDrillFromGrammar = function (gKey) {
    window._returnToGrammarAfterDrill = true;
    setBottomTab('games');
    window.openLobbyGame(gKey);
    const backBtn = document.querySelector('#game-active-backbar button');
    if (backBtn) backBtn.textContent = '← 返回语法特训营';
  };

  window.openLobbyGame = function (gKey) {
    window.inGameLobby = false;
    const allMeta = [...LOBBY_GAMES, ...CLASSIC_MINI_GAMES, ...TRAINING_DRILLS];
    const found = allMeta.find(x => x.id === gKey);
    const lbl = document.getElementById('game-active-title');
    if (lbl && found) lbl.textContent = found.title;
    const backBtn = document.querySelector('#game-active-backbar button');
    if (backBtn) backBtn.textContent = window._returnToGrammarAfterDrill ? '← 返回语法特训营' : '← 返回游戏大厅';
    document.getElementById('games-lobby-view').classList.add('hidden');
    document.getElementById('game-active-backbar').classList.remove('hidden');
    setGameMode(gKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.backToGameLobby = function () {
    window.inGameLobby = true;
    if (window._stopAiBuzzer) window._stopAiBuzzer();
    if (window._stopEspaMonTimers) window._stopEspaMonTimers();
    if (window.AntiAiTimer) window.AntiAiTimer.stop();
    if (window._returnToGrammarAfterDrill) {
      window._returnToGrammarAfterDrill = false;
      setBottomTab('grammar');
      if (window._setGtSubMode) window._setGtSubMode('drills');
      return;
    }
    window.renderIllustratedLobby();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==================== 3. 🐉 ESPAMON POKEMON-STYLE SPANISH RPG ====================
  let emSubTab = 'map'; // 'map' | 'battle' | 'dex' | 'gear'
  let emBattle = null;  // { mapId, mon, monHp, monMaxHp, myHp, myMaxHp, q, locked, log }

  function ensureEmState() {
    if (!state.espamon || typeof state.espamon !== 'object') {
      state.espamon = { lv: 1, exp: 0, caught: ['mon_tomato'], partner: 'mon_tomato', gear: { weapon: 1, armor: 1, ball: 1, boots: 1 }, wins: 0 };
    }
    if (!state.espamon.gear) state.espamon.gear = { weapon: 1, armor: 1, ball: 1, boots: 1 };
    if (!Array.isArray(state.espamon.caught)) state.espamon.caught = [];
    return state.espamon;
  }

  function getEmStats() {
    const em = ensureEmState();
    const gData = window.ESPAMON_GEAR || [];
    const getTier = (slot) => {
      const g = gData.find(x => x.slot === slot);
      const lv = em.gear[slot] || 1;
      return (g && g.tiers[lv - 1]) || {};
    };
    const w = getTier('weapon'), a = getTier('armor'), b = getTier('ball'), bt = getTier('boots');
    const pMon = (window.ESPAMON_DEX || []).find(m => m.id === em.partner);
    const partnerAtk = pMon ? (pMon.rarity === 'legendary' ? 18 : pMon.rarity === 'epic' ? 10 : pMon.rarity === 'rare' ? 6 : 3) : 0;
    const maxHp = 90 + (em.lv - 1) * 18 + (a.hp || 0);
    const atk = 22 + (em.lv - 1) * 5 + (w.atk || 0) + partnerAtk;
    const def = (em.lv - 1) * 2 + (a.def || 0);
    const crit = bt.crit || 0.10;
    const catchAdd = b.catchAdd || 0;
    const expNeed = em.lv * 100;
    return { em, maxHp, atk, def, crit, catchAdd, expNeed, pMon };
  }

  function pickEmQuestion() {
    const bPool = (window.getRankedBlitzPool ? window.getRankedBlitzPool() : (window.BLITZ_QUESTIONS || []))
      .map(x => ({ q: x.q, opts: [x.a, x.b], ansText: x.ans === 'a' ? x.a : x.b, exp: x.exp }));
    const cPool = (window.getRankedConjPool ? window.getRankedConjPool() : (window.CONJ_SLOTS || []))
      .map(x => ({ q: `释放招式！${x.verb}（${x.pronoun} · ${x.tense}）`, opts: [...x.opts], ansText: x.ans, exp: x.tip }));
    const all = [...bPool, ...cPool];
    return all[Math.floor(Math.random() * all.length)] || { q: '“早上好”怎么说？', opts: ['Buenos días', 'Buenas días'], ansText: 'Buenos días', exp: 'el día 为阳性！' };
  }

  window.initEspaMon = function () {
    ensureEmState();
    window.renderEspaMon();
  };

  window.renderEspaMon = function () {
    const box = document.getElementById('espamon-root');
    if (!box) return;
    const { em, maxHp, atk, def, crit, catchAdd, expNeed, pMon } = getEmStats();
    const dex = window.ESPAMON_DEX || [];
    const expPct = Math.min(100, Math.round((em.exp / expNeed) * 100));

    const hdr = `
      <div class="relative rounded-2xl overflow-hidden border border-[var(--border)]">
        <img src="assets/cover_espamon.jpg" class="w-full h-32 object-cover"/>
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 flex flex-col justify-end text-white">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm sm:text-base font-black">🐉 口袋西语 EspaMon · 训练师 Lv.${em.lv}</div>
              <div class="text-[11px] opacity-90">出战伙伴：${pMon ? `${pMon.emoji} ${pMon.name} (${pMon.buff})` : '🦜 小辣椒 Loro'} · 攻 ${atk} · 防 ${def} · 暴击 ${Math.round(crit * 100)}%</div>
            </div>
            <span class="px-2.5 py-1 rounded-xl bg-white/20 backdrop-blur text-xs font-mono font-black">图鉴 ${em.caught.length}/${dex.length}</span>
          </div>
          <div class="mt-1.5 flex items-center gap-2 text-[10px]">
            <span class="font-mono">EXP ${em.exp}/${expNeed}</span>
            <div class="flex-1 h-2 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#facc15]" style="width:${expPct}%"></div></div>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-1.5 text-xs font-extrabold">
        <button type="button" onclick="window._setEmTab('map')" class="py-2 rounded-xl border cursor-pointer ${emSubTab === 'map' || emSubTab === 'battle' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">🗺️ 冒险地图</button>
        <button type="button" onclick="window._setEmTab('dex')" class="py-2 rounded-xl border cursor-pointer ${emSubTab === 'dex' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">📖 怪物图鉴 (${em.caught.length}/${dex.length})</button>
        <button type="button" onclick="window._setEmTab('gear')" class="py-2 rounded-xl border cursor-pointer ${emSubTab === 'gear' ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">⚔️ 升级装备</button>
      </div>
    `;

    let body = '';
    if (emSubTab === 'map') {
      const maps = window.ESPAMON_MAPS || [];
      body = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          ${maps.map(m => {
            const unlocked = em.lv >= m.reqLv || state.xp >= m.reqLv * 200;
            const mList = m.monsters.map(id => dex.find(x => x.id === id)).filter(Boolean);
            return `
              <div class="rounded-2xl p-3.5 border-2 ${unlocked ? 'border-[var(--border)]' : 'border-dashed border-[var(--border)] opacity-75'} space-y-2" style="background:${m.bg}">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2 py-0.5 rounded-full bg-black/70 text-white font-black">${m.name}</span>
                  <span class="px-2 py-0.5 rounded-full bg-white/90 text-[var(--foreground)] font-mono font-bold">${m.badge}</span>
                </div>
                <div class="p-2 rounded-xl bg-white/85 text-[var(--foreground)] space-y-1">
                  <div class="font-medium">${m.desc}</div>
                  <div class="flex flex-wrap gap-1 pt-0.5">${mList.map(mon => `<span class="px-1.5 py-0.5 rounded-md bg-[var(--content)] font-bold text-[10px]">${mon.emoji} ${mon.name} ${mon.rLabel.split(' ')[0]}</span>`).join('')}</div>
                </div>
                <button type="button" onclick="window._enterEmMap('${m.id}')" class="w-full py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 进入探索遇怪！</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (emSubTab === 'battle' && emBattle) {
      const b = emBattle;
      const monPct = Math.max(0, Math.round((b.monHp / b.monMaxHp) * 100));
      const myPct = Math.max(0, Math.round((b.myHp / b.myMaxHp) * 100));
      const catchChance = Math.min(0.95, b.mon.catchBase + (1 - b.monHp / b.monMaxHp) * 0.45 + catchAdd);
      const q = b.q;
      const opts = [...q.opts].sort(() => Math.random() - 0.5);

      body = `
        <div class="p-4 rounded-2xl bg-[var(--content)] border-2 border-[var(--primary)]/40 space-y-3 text-xs">
          <!-- Battle Arena Top: Enemy Monster -->
          <div class="p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-3">
            <div class="flex-1 space-y-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-black text-sm">${b.mon.name}</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--content)] text-[10px] font-bold">${b.mon.rLabel}</span>
                ${em.caught.includes(b.mon.id) ? '<span class="text-[10px] text-[var(--success)] font-bold">🔴已收服</span>' : ''}
              </div>
              <div class="text-[11px] text-[var(--muted-foreground)]">${b.mon.es} · ${b.mon.skill}</div>
              <div class="flex items-center gap-2"><div class="flex-1 h-2.5 rounded-full bg-[var(--content)] overflow-hidden"><div class="h-full bg-[#dc2626] transition-all" style="width:${monPct}%"></div></div><span class="font-mono font-bold">${b.monHp}/${b.monMaxHp}</span></div>
            </div>
            <div id="em-enemy-spr" class="text-5xl anim-float shrink-0">${b.mon.emoji}</div>
          </div>

          <!-- Battle Log -->
          <div class="px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] font-bold text-[var(--primary)]">${b.log}</div>

          <!-- Battle Arena Bottom: Player HP -->
          <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-3">
            <span class="font-black">🙋 训练师 Lv.${em.lv} & ${pMon ? pMon.emoji : '🦜'}</span>
            <div class="flex-1 h-2.5 rounded-full bg-[var(--content)] overflow-hidden"><div class="h-full bg-[#16a34a] transition-all" style="width:${myPct}%"></div></div>
            <span class="font-mono font-bold">❤️ ${b.myHp}/${b.myMaxHp}</span>
          </div>

          ${b.monHp <= 0 || b.caughtOk ? `
            <div class="p-4 rounded-2xl bg-[#dcfce7] border-2 border-[#16a34a] text-center space-y-2">
              <div class="text-base font-black text-[#15803d]">${b.caughtOk ? `🔴 叮咚！成功收服【${b.mon.emoji} ${b.mon.name}】收入图鉴！` : `🏆 击败了野生【${b.mon.emoji} ${b.mon.name}】！`}</div>
              <div class="flex justify-center gap-2">
                <button type="button" onclick="window._enterEmMap('${b.mapId}')" class="px-4 py-2 rounded-xl duo-btn-green font-black cursor-pointer">⚔️ 继续探索本图</button>
                <button type="button" onclick="window._setEmTab('map')" class="px-4 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🗺️ 换张地图</button>
              </div>
            </div>
          ` : b.myHp <= 0 ? `
            <div class="p-4 rounded-2xl bg-[#fee2e2] border-2 border-[#dc2626] text-center space-y-2">
              <div class="text-base font-black text-[#b91c1c]">😵 体力耗尽，被小辣椒拖回马德里精灵中心啦！</div>
              <button type="button" onclick="window._setEmTab('gear')" class="px-4 py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 去升级装备再来挑战！</button>
            </div>
          ` : `
            <!-- Spanish Battle Question + Catch / Heal Controls -->
            <div class="p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
              <div class="font-black text-sm">⚔️ 答题发动西语攻击：${escHtml(q.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${opts.map(o => `<button type="button" onclick="window._emAttack('${escJs(o)}')" class="p-2.5 rounded-xl duo-btn-ghost font-extrabold cursor-pointer">${escHtml(o)}</button>`).join('')}
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                <button type="button" onclick="window._emThrowBall()" class="flex-1 py-2 rounded-xl duo-btn font-black cursor-pointer">🔴 扔精灵球捕捉 (成功率 ${Math.round(catchChance * 100)}%)</button>
                <button type="button" onclick="window._emHeal()" class="px-3 py-2 rounded-xl duo-btn-green font-bold cursor-pointer">🧪 喝药 +35HP</button>
                <button type="button" onclick="window._setEmTab('map')" class="px-3 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🏃 撤退</button>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (emSubTab === 'dex') {
      body = `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          ${dex.map(m => {
            const has = em.caught.includes(m.id);
            const isP = em.partner === m.id;
            const rareBd = m.rarity === 'legendary' ? 'border-[#f59e0b] bg-[#fefce8]' : m.rarity === 'epic' ? 'border-[#9333ea]' : m.rarity === 'rare' ? 'border-[#2563eb]' : 'border-[var(--border)]';
            return `
              <div class="p-3 rounded-2xl border-2 ${has ? rareBd : 'border-dashed border-[var(--border)] opacity-60'} bg-[var(--content)] space-y-1.5 text-center">
                <div class="text-3xl ${has ? '' : 'grayscale'}">${m.emoji}</div>
                <div class="font-black">${has ? m.name : '??? (未收服)'}</div>
                <div class="text-[10px] font-bold text-[var(--primary)]">${m.rLabel} · ${m.buff}</div>
                <div class="text-[10px] text-[var(--muted-foreground)]">${has ? m.skill : '前往对应地图遭遇捕捉'}</div>
                ${has ? `<button type="button" onclick="window._setEmPartner('${m.id}')" class="w-full py-1 rounded-lg font-extrabold cursor-pointer ${isP ? 'bg-[#16a34a] text-white' : 'bg-[var(--card)] border border-[var(--border)]'}">${isP ? '⭐ 当前出战伙伴' : '设为出战'}</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (emSubTab === 'gear') {
      const gears = window.ESPAMON_GEAR || [];
      body = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          ${gears.map(g => {
            const curLv = em.gear[g.slot] || 1;
            const curT = g.tiers[curLv - 1];
            const nextT = g.tiers[curLv];
            return `
              <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-black text-sm">${g.icon} ${g.name}</span>
                  <span class="px-2 py-0.5 rounded-full bg-[var(--primary)] text-white font-mono text-[10px] font-black">Lv.${curLv}/4</span>
                </div>
                <div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                  <div class="font-extrabold text-[var(--primary)]">当前：${curT.title}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)]">属性：${curT.bonus}</div>
                </div>
                ${nextT ? `<button type="button" onclick="window._upgradeEmGear('${g.slot}')" class="w-full py-2 rounded-xl duo-btn-green font-black cursor-pointer">⬆️ 升级至 ${nextT.title} (-${nextT.cost} XP · ${nextT.bonus})</button>`
                  : `<div class="text-center font-black text-[var(--success)] py-1.5">👑 已锻造至传说满级！</div>`}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    box.innerHTML = hdr + body;
  };

  window._setEmTab = t => { emSubTab = t; window.renderEspaMon(); };
  window._enterEmMap = mapId => {
    const map = (window.ESPAMON_MAPS || []).find(m => m.id === mapId);
    if (!map) return;
    const { maxHp } = getEmStats();
    const monId = map.monsters[Math.floor(Math.random() * map.monsters.length)];
    const mon = (window.ESPAMON_DEX || []).find(m => m.id === monId) || (window.ESPAMON_DEX || [])[0];
    emBattle = { mapId, mon, monHp: mon.hp, monMaxHp: mon.hp, myHp: maxHp, myMaxHp: maxHp, q: pickEmQuestion(), caughtOk: false, log: `⚡ 野生【${mon.emoji} ${mon.name} (${mon.rLabel})】跳了出来！` };
    emSubTab = 'battle';
    playSfx('jump');
    window.renderEspaMon();
  };
  function grantEmExp(amt) {
    const em = ensureEmState();
    const mult = window.getWeeklyMultiplier('espamon');
    const gain = Math.round(amt * mult);
    em.exp += gain;
    while (em.exp >= em.lv * 100) {
      em.exp -= em.lv * 100;
      em.lv++;
      playSfx('win'); burstConfetti();
      showDuoReaction(true, `🎉 训练师升级到 Lv.${em.lv}！`, '攻击力、防御力与生命上限大幅提升！', 30);
    }
    addXP(Math.round(35 * mult));
    saveState(); updateAllUI();
  }
  window._emAttack = chosen => {
    if (!emBattle || emBattle.monHp <= 0 || emBattle.myHp <= 0) return;
    const { atk, def, crit } = getEmStats();
    const ok = chosen === emBattle.q.ansText;
    if (ok) {
      const isCrit = Math.random() < crit;
      const dmg = Math.round(atk * (isCrit ? 1.6 : 1));
      emBattle.monHp = Math.max(0, emBattle.monHp - dmg);
      playSfx('ok'); speakES(emBattle.q.ansText);
      emBattle.log = `${isCrit ? '💥 会心暴击！' : '⚔️ 精准命中！'}你对 ${emBattle.mon.name} 造成 ${dmg} 点伤害！`;
      if (emBattle.monHp <= 0) {
        ensureEmState().wins++;
        markGameStar('espamon');
        if (window.recordRankMatch) window.recordRankMatch(true, 'espamon');
        grantEmExp(emBattle.mon.exp);
        playSfx('win'); burstConfetti();
      } else {
        emBattle.q = pickEmQuestion();
      }
    } else {
      const hit = Math.max(5, emBattle.mon.atk - def);
      emBattle.myHp = Math.max(0, emBattle.myHp - hit);
      playSfx('err');
      emBattle.log = `💥 招式失误（正解：${emBattle.q.ansText}）！${emBattle.mon.name} 反击扣了你 ${hit} HP！`;
      showDuoReaction(false, `正解：${emBattle.q.ansText}`, emBattle.q.exp, 0);
      emBattle.q = pickEmQuestion();
    }
    window.renderEspaMon();
  };
  window._emThrowBall = () => {
    if (!emBattle || emBattle.monHp <= 0 || emBattle.myHp <= 0) return;
    const { catchAdd, def } = getEmStats();
    const chance = Math.min(0.95, emBattle.mon.catchBase + (1 - emBattle.monHp / emBattle.monMaxHp) * 0.45 + catchAdd);
    if (Math.random() < chance) {
      emBattle.caughtOk = true;
      const em = ensureEmState();
      if (!em.caught.includes(emBattle.mon.id)) em.caught.push(emBattle.mon.id);
      markGameStar('espamon');
      if (window.recordRankMatch) window.recordRankMatch(true, 'espamon');
      grantEmExp(emBattle.mon.exp + 25);
      playSfx('win'); burstConfetti();
      emBattle.log = `🔴 摇一摇…叮！成功收服【${emBattle.mon.name}】！`;
      showDuoReaction(true, `🔴 收服成功：${emBattle.mon.emoji} ${emBattle.mon.name}！`, `已永久收录进怪物图鉴 (${em.caught.length}/12)！`, 40);
    } else {
      const hit = Math.max(4, Math.round((emBattle.mon.atk - def) * 0.7));
      emBattle.myHp = Math.max(0, emBattle.myHp - hit);
      playSfx('splash');
      emBattle.log = `💨 差一点！${emBattle.mon.name} 挣脱了精灵球并反击 -${hit} HP（先打残血或升级精灵球更容易抓！）`;
    }
    window.renderEspaMon();
  };
  window._emHeal = () => {
    if (!emBattle) return;
    emBattle.myHp = Math.min(emBattle.myMaxHp, emBattle.myHp + 35);
    playSfx('jump');
    emBattle.log = '🧪 喝下西班牙橙汁药水，恢复 35 HP！';
    window.renderEspaMon();
  };
  window._setEmPartner = id => {
    ensureEmState().partner = id; saveState(); playSfx('ok'); window.renderEspaMon();
  };
  window._upgradeEmGear = slot => {
    const em = ensureEmState();
    const g = (window.ESPAMON_GEAR || []).find(x => x.slot === slot);
    const curLv = em.gear[slot] || 1;
    const nextT = g && g.tiers[curLv];
    if (!nextT) return;
    if ((state.xp || 0) < nextT.cost) {
      playSfx('err');
      showDuoReaction(false, `积分不足！升级需要 ${nextT.cost} XP`, '先去每日签到或免费局赚点积分再来锻造吧~', 0);
      return;
    }
    state.xp -= nextT.cost; state.xpUpdatedAt = Date.now();
    em.gear[slot] = curLv + 1;
    saveState(); updateAllUI(); playSfx('win'); burstConfetti();
    showDuoReaction(true, `⚒️ 锻造成功：${nextT.title}！`, `获得新属性：${nextT.bonus}`, 0);
    window.renderEspaMon();
  };

  // ==================== 4. 🏗️ MADRID TOWER BUILDER (UPGRADED SENTENCE BUILDER) ====================
  const TOWER_FLOORS = [
    { name: '🧱 1层 · 花岗岩地基', bg: '#78716c', emoji: '🧱' },
    { name: '☕ 2层 · 街角咖啡馆', bg: '#d97706', emoji: '☕' },
    { name: '🌺 3层 · 铁艺花阳台', bg: '#e11d48', emoji: '🌺' },
    { name: '🏛️ 4层 · 拱门图书馆', bg: '#2563eb', emoji: '🏛️' },
    { name: '👑 5层 · 太阳门金顶', bg: '#eab308', emoji: '👑' }
  ];
  window.towerFloorsBuilt = 0;
  window.towerCracks = 0;
  window.renderTowerVisual = function () {
    const box = document.getElementById('tower-visual-stage');
    if (!box) return;
    const built = window.towerFloorsBuilt || 0;
    const cracks = window.towerCracks || 0;
    box.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden border-2 border-[var(--border)] bg-gradient-to-b from-[#bae6fd] via-[#e0f2fe] to-[#fde68a] p-3">
        <img src="assets/cover_tower.jpg" class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"/>
        <div class="relative flex items-center justify-between text-xs font-black mb-2">
          <span class="px-2.5 py-0.5 rounded-full bg-white/90 text-[var(--primary)]">🏗️ 已盖楼层：${built}/5 层</span>
          <span class="px-2.5 py-0.5 rounded-full bg-white/90 ${cracks >= 2 ? 'text-[var(--error)]' : 'text-[var(--foreground)]'}">🧱 地基裂纹：${cracks}/3</span>
        </div>
        <div class="relative flex flex-col-reverse items-center justify-start min-h-[126px] gap-1 pt-2">
          ${built === 0 ? '<div class="text-xs font-bold text-[var(--muted-foreground)] bg-white/80 px-3 py-1.5 rounded-xl">👇 拼好下方西语砖块，铺下第 1 层地基！</div>' : ''}
          ${TOWER_FLOORS.slice(0, built).map((fl, i) => `
            <div class="w-4/5 max-w-[260px] py-1.5 px-3 rounded-xl text-white text-xs font-black text-center shadow anim-pop border-b-2 border-black/25" style="background:${fl.bg}">${fl.name}</div>
          `).join('')}
        </div>
      </div>
    `;
  };
})();
