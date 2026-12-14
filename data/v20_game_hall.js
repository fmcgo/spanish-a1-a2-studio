/* ==========================================================================
   v20 Focused 5-Game Hall + Tactical Mistake Sweeper Game + Unified Match/Flip
   - Prunes 游戏大厅 strictly to 5 distinct, non-overlapping games:
     1. 口袋西语 · 西境漫游 (espamon) — real 2.5D map cover, unified level & wallet
     2. 错题排雷战 (quiz) — upgraded to a visual 3x3 tactical minesweeper game
     3. 西语筑城盖楼 (puzzle) — sentence/block tower builder
     4. 超级数字盲听 (listen) — cardinal/ordinal/decimal/fraction blind listening
     5. 图文翻牌 · 连连看 (memory) — unified matching game (toggle 3D图文翻牌 / 西汉连线)
   - Removes deleted/duplicate games (薄弱卡、老虎机、对话馆、人机擂台、拆弹、模拟人生、青蛙、追捕)
     and removes the redundant "对话与快练" text list.
   - Guarantees 100% visual style consistency between lobby covers & actual game UIs.
   ========================================================================== */
(function () {
  'use strict';

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  const KEPT_GAMES = [
    {
      id: 'espamon',
      title: '口袋西语 · 西境漫游',
      sub: '等级全站共通 · 局内经验独立 · 外部经验兑点卡入场（100经验/小时 试行）',
      img: 'assets/cover_xijing_pets_promo.jpg',
      tier: '点卡 RPG',
      fee: '100经验/小时'
    },
    {
      id: 'quiz',
      title: '错题排雷战',
      sub: '3×3 战术雷区连击排雷 · 专克个人错题本与易错坑',
      img: 'assets/cover_mine_v20.svg',
      tier: '错题专克',
      fee: '免费排雷'
    },
    {
      id: 'puzzle',
      title: '西语筑城盖楼',
      sub: '词块拼句逐层盖起马德里地标 · 句法输出专练',
      img: 'assets/cover_tower_v20.svg',
      tier: '句法建造',
      fee: '免费筑城'
    },
    {
      id: 'listen',
      title: '超级数字盲听',
      sub: '基数词(1~百万) · 序数词 · 小数 · 分数 · 星期年月日 · 具体时间',
      img: 'assets/cover_listen_v20.svg',
      tier: '听力反应',
      fee: '免费盲听'
    },
    {
      id: 'memory',
      title: '图文翻牌 · 连连看',
      sub: '同类型二合一：内含 3D 图文翻牌 与 西汉连线消消乐',
      img: 'assets/cover_memory_v20.svg',
      tier: '双模配对',
      fee: '免费畅玩'
    }
  ];

  // Clean weekly bonus rotation using ONLY the 5 kept games!
  const CLEAN_SCHEDULE = [
    { id: 'mon', days: [1, 3, 5], label: '周一/三/五', mult: 2, games: ['espamon', 'quiz'],   primaryGame: 'espamon', icon: '🧭' },
    { id: 'tue', days: [2, 4],    label: '周二/四',    mult: 2, games: ['puzzle', 'listen'],  primaryGame: 'puzzle',  icon: '🏗️' },
    { id: 'wkd', days: [0, 6],    label: '周末狂欢',   mult: 2, games: ['espamon', 'memory'], primaryGame: 'espamon', icon: '🧭' }
  ];

  let schedPreviewIdx = null;

  // ==================== 1. UNIFIED 5-GAME LOBBY & BANNER ====================
  function getCleanSchedule() {
    if (schedPreviewIdx !== null) return CLEAN_SCHEDULE[schedPreviewIdx % CLEAN_SCHEDULE.length];
    const dow = new Date().getDay();
    return CLEAN_SCHEDULE.find(s => s.days.includes(dow)) || CLEAN_SCHEDULE[0];
  }

  function renderCleanWeeklyBanner() {
    const sc = getCleanSchedule();
    const g0 = KEPT_GAMES.find(g => g.id === sc.games[0]) || KEPT_GAMES[0];
    const others = sc.games.slice(1).map(id => (KEPT_GAMES.find(g => g.id === id) || {}).title).filter(Boolean);
    const img = document.getElementById('lim-ev-img');
    if (img) img.src = g0.img;
    const lbl = document.getElementById('lim-ev-label');
    if (lbl) lbl.textContent = `${schedPreviewIdx !== null ? sc.label : '今日'} ${sc.mult}× 经验`;
    const tt = document.getElementById('lim-ev-title');
    if (tt) tt.textContent = g0.title;
    const sb = document.getElementById('lim-ev-sub');
    if (sb) sb.textContent = others.length ? `${g0.sub} · 同场双倍：${others.join('、')}` : g0.sub;
    const pills = document.getElementById('weekly-sched-pills');
    if (pills) {
      const curIdx = CLEAN_SCHEDULE.findIndex(x => x.id === sc.id);
      const nxt = CLEAN_SCHEDULE[(curIdx + 1) % CLEAN_SCHEDULE.length];
      pills.innerHTML = `<button type="button" onclick="window._v20NextSched(${(curIdx + 1) % CLEAN_SCHEDULE.length})" class="text-[13px] cursor-pointer inline-flex items-center gap-1" style="color:rgba(246,245,241,.82)">切换${nxt.label}场次 ›</button>`;
    }
    const playBtn = document.getElementById('btn-play-event');
    if (playBtn) {
      playBtn.onclick = ev => {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        window.openLobbyGame(g0.id);
      };
    }
  }
  window._v20NextSched = idx => {
    schedPreviewIdx = idx;
    renderCleanWeeklyBanner();
    renderClean5GameLobby();
  };

  function renderClean5GameLobby() {
    const lobby = document.getElementById('games-lobby-view');
    const stageBar = document.getElementById('game-active-backbar');
    if (!lobby || !stageBar) return;

    renderCleanWeeklyBanner();

    // Update top leak-radar strip: remove deleted 薄弱卡, add Point-Card recharge shortcut
    const radar = document.getElementById('leak-radar-strip');
    if (radar) {
      const wQ = (typeof state !== 'undefined' && Array.isArray(state.quizWrong)) ? state.quizWrong.length : 0;
      const pc = window.getXijingPointCardInfo ? window.getXijingPointCardInfo() : { formatted: '00:00' };
      radar.innerHTML = `
        <button type="button" onclick="window.openPointCardModal && window.openPointCardModal(false)">🎟️ 口袋西语点卡 <span class="g-num">${pc.formatted}</span></button>
        <button type="button" onclick="window.openLobbyGame('quiz')">💣 错题排雷 <span class="g-num">${wQ}</span></button>
        <button type="button" onclick="window.openLobbyGame('listen')">🔢 数字盲听</button>
      `;
    }

    // Update economy drawer copy to reflect Shared Level + Isolated RPG XP + Point-Card model
    const econDl = document.querySelector('#economy-mode-bar dl:last-of-type');
    if (econDl) {
      const pc = window.getXijingPointCardInfo ? window.getXijingPointCardInfo() : { formatted: '00:00', xpPerHour: 100 };
      econDl.innerHTML = `
        <dt>能力等级（全站共通）</dt><dd>工作站与口袋西语实时共享 CEFR 等级</dd>
        <dt>口袋西语点卡（试行）</dt><dd>${pc.xpPerHour} 外部经验 = 1 小时 · 剩余 ${pc.formatted}</dd>
        <dt>口袋西语内部经验</dt><dd>完全独立结算，不与外部经验互通</dd>
        <dt>排雷 / 筑城 / 盲听 / 配对</dt><dd>免费畅玩 · 赚取外部学习经验</dd>
      `;
    }

    if (!window.inGameLobby) {
      lobby.classList.add('hidden');
      stageBar.classList.remove('hidden');
      return;
    }
    lobby.classList.remove('hidden');
    stageBar.classList.add('hidden');
    document.querySelectorAll('.gpanel').forEach(el => el.classList.add('hidden'));

    // Section heading
    const secH = lobby.querySelector('.g-sec');
    if (secH) {
      secH.innerHTML = `<h3>精选游戏（5 款无重复）</h3><span>封面与游戏内界面统一视觉</span>`;
    }

    // Render ONLY the 5 kept games (excluding whichever one is featured in the top banner so there's zero duplicate!)
    const featuredId = getCleanSchedule().games[0];
    const cards = KEPT_GAMES.filter(g => g.id !== featuredId);
    const featuredGrid = document.getElementById('lobby-featured-grid');
    if (featuredGrid) {
      featuredGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3.5';
      featuredGrid.innerHTML = cards.map(g => {
        const mult = getCleanSchedule().games.includes(g.id) ? 2 : 1;
        return `
          <button type="button" onclick="window.openLobbyGame('${g.id}')" class="g-game tap-card" style="aspect-ratio:16/9">
            <img src="${g.img}" alt="${esc(g.title)}" loading="lazy"/>
            ${mult > 1 ? `<span class="g-tag hot">今日 ${mult}×</span>` : ''}
            <div class="g-cap">
              <b>${esc(g.title)}</b>
              <span>${esc(g.tier)} · ${esc(g.sub)}</span>
            </div>
          </button>
        `;
      }).join('');
    }

    // Hide redundant "对话与快练" text rows completely so 游戏大厅 focuses purely on games!
    const classicGrid = document.getElementById('lobby-classic-grid');
    if (classicGrid) {
      classicGrid.innerHTML = '';
      classicGrid.classList.add('hidden');
    }
    const drillsGrid = document.getElementById('lobby-drills-grid');
    if (drillsGrid && drillsGrid.closest('.card-elevated')) {
      drillsGrid.closest('.card-elevated').classList.add('hidden');
    }
    if (window.renderRankUI) window.renderRankUI();
  }

  // ==================== 2. TACTICAL 3x3 MISTAKE SWEEPER GAME (UPGRADES #gpanel-quiz) ====================
  let mineBoard = [];
  let mineActiveIdx = -1;
  let mineLives = 3;
  let mineCombo = 0;
  let mineEarned = 0;

  function buildMinePool() {
    const out = [];
    const seen = new Set();
    const pushItem = (it) => {
      if (!it || !it.stem || !it.opts || it.opts.length < 2) return;
      const k = it.stem.slice(0, 60);
      if (seen.has(k)) return;
      seen.add(k);
      out.push(it);
    };

    // 1. Pull strictly CLEAN personal mistakes from v21MemoryPool (NEVER raw dirty legacy mistakeBank prompts!)
    const isCleanEs = s => {
      s = String(s || '').trim();
      return s.length >= 2 && !/[\u4e00-\u9fff]/.test(s) && (s.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length >= 2;
    };
    const isCleanZh = z => {
      z = String(z || '').trim();
      return z.length >= 1 && z.length <= 14 && /[\u4e00-\u9fff]/.test(z) &&
        !/(补全|____|点击下方|盲听|看实拍图|【|如何用|对应哪一条|用哪个|还是|动词变位：|翻译：|怎么说|\?|？)/.test(z);
    };
    // Build rich distractor pool from v22MasterPool or V19_AULA_UNITS (never hardcoded 3 strings!)
    const zhDistractorBank = [];
    if (Array.isArray(v22MasterPool) && v22MasterPool.length > 20) {
      v22MasterPool.forEach(x => { if (x && isCleanZh(x.zh) && x.zh.length <= 10) zhDistractorBank.push(x.zh); });
    } else if (window.V19_AULA_UNITS) {
      Object.values(window.V19_AULA_UNITS).forEach(arr => (arr || []).forEach(u => ((u.pillars && u.pillars.words) || []).forEach(w => {
        if (w && isCleanZh(w.zh) && w.zh.length <= 10) zhDistractorBank.push(w.zh);
      })));
    }
    const pickDistractors = (targetZh) => {
      const ds = [];
      const used = new Set([targetZh]);
      let guard = 0;
      while (ds.length < 3 && guard < 160 && zhDistractorBank.length > 10) {
        guard++;
        const c = zhDistractorBank[Math.floor(Math.random() * zhDistractorBank.length)];
        if (c && !used.has(c)) { used.add(c); ds.push(c); }
      }
      const backup = ['图书馆', '火腿', '星期三', '厨房', '旅行', '天气', '公园', '医生', '衣服', '火车站'];
      for (const b of backup) { if (ds.length < 3 && !used.has(b)) { used.add(b); ds.push(b); } }
      return ds;
    };

    if (typeof state !== 'undefined' && state.v21MemoryPool && typeof state.v21MemoryPool === 'object') {
      const personalItems = Object.values(state.v21MemoryPool)
        .filter(m => m && !m._deleted && m.isMistake && isCleanEs(m.es) && isCleanZh(m.zh))
        .sort(() => Math.random() - 0.5);
      personalItems.forEach(m => {
        const distractors = pickDistractors(m.zh);
        const opts = [m.zh, ...distractors].sort(() => Math.random() - 0.5);
        pushItem({
          id: m.id || ('mb_' + m.es),
          tag: m.es.slice(0, 14),
          isPersonal: true,
          stem: `个人错题排雷：西语「${m.es}」的准确含义是？`,
          esSpeak: m.es,
          opts,
          ans: opts.indexOf(m.zh),
          exp: `「${m.es}」= ${m.zh}${m.ex ? `（例：${m.ex}）` : ''}。排雷成功后自动巩固！`
        });
      });
    }

    // 2. Classic quizWrong + high-frequency Spanish trap questions from window.QUIZ_BANK / V19_AULA_UNITS
    const allQuiz = (typeof QUIZ_BANK !== 'undefined' && Array.isArray(QUIZ_BANK)) ? QUIZ_BANK
      : (Array.isArray(window.QUIZ_BANK) ? window.QUIZ_BANK : []);
    const wrongIds = new Set((typeof state !== 'undefined' && Array.isArray(state.quizWrong)) ? state.quizWrong : []);

    allQuiz.filter(q => wrongIds.has(q.id)).forEach(q => {
      pushItem({
        id: q.id,
        tag: (q.tag || q.q || '').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 /]/g, '').trim().slice(0, 14) || '个人错题',
        isPersonal: true,
        stem: q.q,
        esSpeak: q.es || '',
        opts: q.options || q.opts || [],
        ans: q.ans,
        exp: q.exp || q.explain || '牢记该易错考点！'
      });
    });

    // 3. Built-in high-trap Spanish grammar/vocab mines so the 3x3 board is ALWAYS full & playable even with 0 mistakes!
    const fallbackTraps = [
      { id: 't1', tag: 'el idioma', stem: '「一门语言」应该怎么说？（高频阴阳性陷阱）', esSpeak: 'un idioma', opts: ['una idioma', 'un idioma', 'la idioma', 'unas idiomas'], ans: 1, exp: '源自希腊语的 -ma 名词（el idioma, el problema, el tema, el mapa）多为阳性，配 un / el！' },
      { id: 't2', tag: 'ser / estar', stem: '「马德里在西班牙中部」应该用哪个动词？', esSpeak: 'Madrid está en el centro de España', opts: ['es', 'está', 'hay', 'tiene'], ans: 1, exp: '具体地点的地理位置一律用 estar（Madrid está en...），不用 ser 或 hay。' },
      { id: 't3', tag: 'me duele(n)', stem: '「我双耳疼（los oídos）」应该怎么表达？', esSpeak: 'Me duelen los oídos', opts: ['Me duele los oídos', 'Me duelen los oídos', 'Tengo duele oídos', 'Estoy dolor oídos'], ans: 1, exp: 'doler 随后面的身体部位变单复数：复数 los oídos 必须配 duelen！' },
      { id: 't4', tag: 'por / para', stem: '「我学西语是为了去旅行」选哪个介词？', esSpeak: 'Estudio español para viajar', opts: ['por', 'para', 'de', 'en'], ans: 1, exp: '表示目的（为了做某事）用 para + 动词原形；por 表示原因或经过。' },
      { id: 't5', tag: 'a mí tampoco', stem: '朋友说 «No me gusta el calor»，你也不喜欢，怎么回应？', esSpeak: 'A mí tampoco', opts: ['A mí también', 'A mí tampoco', 'Yo también no', 'A mí sí'], ans: 1, exp: '赞同对方的否定喜好，西语必须用 A mí tampoco！' },
      { id: 't6', tag: 'saber / conocer', stem: '「你会开车吗？」应用哪个动词？', esSpeak: '¿Sabes conducir?', opts: ['¿Conoces conducir?', '¿Sabes conducir?', '¿Puedes saber conducir?', '¿Tienes conducir?'], ans: 1, exp: '表示掌握某项技能一律用 saber + 动词原形（saber conducir / nadar / cocinar）。' },
      { id: 't7', tag: 'tener dolor', stem: '「我头痛」用 tener dolor 结构时，cabeza 前加冠词吗？', esSpeak: 'Tengo dolor de cabeza', opts: ['Tengo dolor de la cabeza', 'Tengo dolor de cabeza', 'Tengo un dolor la cabeza', 'Me tengo dolor cabeza'], ans: 1, exp: '固定结构 tener dolor de + 裸部位名词，不加定冠词；而 me duele + el/la + 部位必须加定冠词。' },
      { id: 't8', tag: 'hay / está', stem: '「这附近有药店吗？」泛指存在用哪个词？', esSpeak: '¿Hay una farmacia por aquí?', opts: ['¿Está una farmacia?', '¿Hay una farmacia?', '¿Es una farmacia?', '¿Tiene una farmacia?'], ans: 1, exp: '泛指某处“有”某物（配 un/una 或无冠词复数）一律用无人称 hay。' },
      { id: 't9', tag: 'el agua', stem: '「冷水（单数）」的正确写法是？', esSpeak: 'el agua fría', opts: ['la agua fría', 'el agua frío', 'el agua fría', 'un agua frío'], ans: 2, exp: 'agua 是阴性名词，但因重音在词首 a- 上，单数配 el 避免连读拗口，后面形容词仍保持阴性 fría！' }
    ];
    allQuiz.forEach(q => {
      if (out.length < 18) {
        pushItem({
          id: q.id,
          tag: (q.tag || '高频雷').slice(0, 12),
          isPersonal: false,
          stem: q.q,
          esSpeak: q.es || '',
          opts: q.options || q.opts || [],
          ans: q.ans,
          exp: q.exp || q.explain || ''
        });
      }
    });
    fallbackTraps.forEach(t => pushItem({ ...t, isPersonal: false }));
    return out.slice(0, 9);
  }

  function initMineGame() {
    const items = buildMinePool();
    mineBoard = items.map((q, idx) => ({ idx, q, status: 'armed', picked: -1 })); // armed | cleared | blown
    mineActiveIdx = 0;
    mineLives = 3;
    mineCombo = 0;
    mineEarned = 0;
    renderMineGame();
  }

  function renderMineGame() {
    const panel = document.getElementById('gpanel-quiz');
    if (!panel) return;
    const clearedCnt = mineBoard.filter(c => c.status === 'cleared').length;
    const blownCnt = mineBoard.filter(c => c.status === 'blown').length;
    const personalCnt = mineBoard.filter(c => c.q.isPersonal).length;
    const finished = (clearedCnt + blownCnt >= mineBoard.length) || mineLives <= 0;
    const cur = mineBoard[mineActiveIdx];

    panel.innerHTML = `
      <div class="rounded-2xl p-4 space-y-3 text-white" style="background:linear-gradient(135deg,#191c22 0%,#2b1d1c 60%,#14171c 100%);border:1px solid rgba(244,199,148,0.22)">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <div class="text-base font-black tracking-wide text-[#fde68a]">💣 错题排雷战 · 3×3 战术扫雷</div>
            <div class="text-white/70 mt-0.5">本局含个人错题雷 <strong>${personalCnt}</strong> 枚 · 高频易错雷 <strong>${mineBoard.length - personalCnt}</strong> 枚（拆完赢统一经验）</div>
          </div>
          <div class="flex items-center gap-2 font-mono">
            <span class="px-2.5 py-1 rounded-lg bg-white/10">生命 ${'❤️'.repeat(Math.max(0, mineLives))}${'🖤'.repeat(Math.max(0, 3 - mineLives))}</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/10 text-[#86efac]">已拆 ${clearedCnt}/${mineBoard.length}</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/10 text-[#fde68a]">连击 ×${mineCombo}</span>
            <button type="button" onclick="window._v20InitMine()" class="px-2.5 py-1 rounded-lg bg-[#c85a32] text-white font-bold cursor-pointer">🔄 新雷区</button>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          ${mineBoard.map((cell, i) => {
            const active = i === mineActiveIdx && cell.status === 'armed' && !finished;
            const stStyle = cell.status === 'cleared'
              ? 'background:#1b4332;border:1.5px solid #4ade80;color:#d1fae5'
              : cell.status === 'blown'
              ? 'background:#5b1f1c;border:1.5px solid #f87171;color:#fee2e2'
              : active
              ? 'background:#b44a27;border:2px solid #fde68a;color:#fff;transform:scale(1.02)'
              : 'background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.16);color:#e2e8f0';
            const badge = cell.status === 'cleared' ? '✓ 已排雷'
              : cell.status === 'blown' ? '💥 触雷'
              : active ? '⚡ 拆除中'
              : (cell.q.isPersonal ? '🔥 个人错题' : `💣 雷区 #${i + 1}`);
            return `
              <button type="button" onclick="window._v20SelectMine(${i})" class="p-2.5 rounded-xl text-center transition cursor-pointer" style="${stStyle}">
                <div class="text-[11px] font-black">${badge}</div>
                <div class="text-xs font-bold mt-1 truncate g-es">${esc(cell.q.tag)}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${finished ? `
        <div class="p-5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-center space-y-3">
          <div class="text-xl font-black">${mineLives > 0 ? '🏆 排雷任务完成！' : '💥 护盾耗尽，复盘后再战！'}</div>
          <div class="text-xs text-[var(--muted-foreground)]">本局成功拆除 <strong>${clearedCnt}/${mineBoard.length}</strong> 枚错题雷 · 最高连击 <strong>${mineCombo}</strong> · 获得统一经验 <strong class="text-[var(--primary)]">+${mineEarned}</strong></div>
          <button type="button" onclick="window._v20InitMine()" class="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold text-xs cursor-pointer">🔄 再开一局排雷战</button>
        </div>
      ` : (cur ? `
        <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3 text-xs">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full font-extrabold ${cur.q.isPersonal ? 'bg-red-500/20 text-red-400' : 'bg-[var(--primary)]/15 text-[var(--primary)]'}">
              ${cur.q.isPersonal ? '🔥 个人错题雷' : '⚡ 高频语法/词汇雷'} · 第 ${mineActiveIdx + 1} 号引信
            </span>
            ${cur.q.esSpeak ? `<button type="button" onclick="speakES('${escJs(cur.q.esSpeak)}')" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] font-bold cursor-pointer">🔊 听发音</button>` : ''}
          </div>
          <div class="text-base font-black leading-snug">${esc(cur.q.stem)}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${(cur.q.opts || []).map((op, oi) => {
              let cls = 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]';
              if (cur.status !== 'armed') {
                if (oi === cur.q.ans) cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300';
                else if (oi === cur.picked) cls = 'bg-red-500/15 border-red-600 text-red-800 dark:text-red-300';
              }
              return `
                <button type="button" ${cur.status !== 'armed' ? 'disabled' : ''} onclick="window._v20DefuseMine(${mineActiveIdx}, ${oi})"
                  class="text-left p-3 rounded-xl border font-bold text-sm transition cursor-pointer ${cls}">
                  <strong class="mr-1">${['A','B','C','D'][oi]}.</strong> <span class="g-es">${esc(op)}</span>
                </button>
              `;
            }).join('')}
          </div>
          ${cur.status !== 'armed' ? `
            <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
              <div class="leading-relaxed"><strong>${cur.status === 'cleared' ? '✅ 排雷成功！' : '💥 触雷解析：'}</strong>${esc(cur.q.exp)}</div>
              <button type="button" onclick="window._v20NextArmedMine()" class="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold cursor-pointer shrink-0">下一枚雷 →</button>
            </div>
          ` : ''}
        </div>
      ` : '')}
    `;
  }

  window._v20InitMine = () => initMineGame();
  window._v20SelectMine = i => { mineActiveIdx = i; renderMineGame(); };
  window._v20NextArmedMine = () => {
    const nxt = mineBoard.findIndex(c => c.status === 'armed');
    if (nxt >= 0) mineActiveIdx = nxt;
    renderMineGame();
  };
  window._v20DefuseMine = (idx, picked) => {
    const cell = mineBoard[idx];
    if (!cell || cell.status !== 'armed') return;
    cell.picked = picked;
    const ok = picked === cell.q.ans;
    if (ok) {
      cell.status = 'cleared';
      mineCombo++;
      const pts = 12 + Math.min(18, mineCombo * 3);
      mineEarned += pts;
      if (typeof state !== 'undefined') {
        state.xp = (Number(state.xp) || 0) + pts;
        state.xpUpdatedAt = Date.now();
        if (Array.isArray(state.quizWrong)) state.quizWrong = state.quizWrong.filter(x => x !== cell.q.id);
        if (state.mistakeBank && state.mistakeBank[cell.q.id]) delete state.mistakeBank[cell.q.id];
        if (typeof saveState === 'function') saveState();
        if (typeof updateAllUI === 'function') updateAllUI();
      }
      if (typeof playSfx === 'function') playSfx('ok');
      if (mineBoard.every(c => c.status !== 'armed') && typeof burstConfetti === 'function') burstConfetti();
    } else {
      cell.status = 'blown';
      mineCombo = 0;
      mineLives = Math.max(0, mineLives - 1);
      if (typeof state !== 'undefined') {
        if (!Array.isArray(state.quizWrong)) state.quizWrong = [];
        if (cell.q.id && !state.quizWrong.includes(cell.q.id)) state.quizWrong.push(cell.q.id);
        if (window.enqueueMemoryMistake) {
          window.enqueueMemoryMistake(cell.q.esSpeak || cell.q.tag || cell.q.stem, cell.q.opts[cell.q.ans] || '', {
            source: '错题排雷战',
            ex: cell.q.exp,
            level: (window.getUnifiedSpanishProfile && window.getUnifiedSpanishProfile().cefrLevel) || 'A1'
          });
        }
        if (typeof saveState === 'function') saveState();
      }
      if (typeof playSfx === 'function') playSfx('err');
    }
    renderMineGame();
  };

  // ==================== 3. UNIFY MEMORY FLIP & MATCH COLUMNS WITH FULL A1–C2 LIVE CORPUS + DIFFICULTY ====================
  let v22MasterPool = null; // Full merged A1-C2 Core + Atlas words with .webp images & Chinese
  let v22MasterLoading = null;

  let v22MemLvl = 'ALL';      // 'ALL' | 'A1'..'C2'
  let v22MemDiff = 'normal';  // 'easy'(3) | 'normal'(6) | 'hard'(8) | 'hell'(10)
  let v22MemCards = [], v22MemFlipped = [], v22MemMatched = 0, v22MemMoves = 0, v22MemLocked = false;

  let v22MatLvl = 'ALL';      // 'ALL' | 'A1'..'C2'
  let v22MatDiff = 'normal';  // 'easy'(4) | 'normal'(6) | 'hard'(8) | 'hell'(10)
  let v22MatPairs = [], v22MatLeft = [], v22MatRight = [], v22MatSelL = null, v22MatCleared = 0;

  const MEM_DIFFS = {
    easy:   { label: '🌱 简单 (3对)', pairs: 3,  cols: 'grid-cols-3', xp: 8 },
    normal: { label: '⚡ 中等 (6对)', pairs: 6,  cols: 'grid-cols-3 sm:grid-cols-4', xp: 14 },
    hard:   { label: '🔥 困难 (8对)', pairs: 8,  cols: 'grid-cols-4', xp: 20 },
    hell:   { label: '👑 地狱 (10对)', pairs: 10, cols: 'grid-cols-4 sm:grid-cols-5', xp: 30 }
  };
  const MAT_DIFFS = {
    easy:   { label: '🌱 简单 (4组)', pairs: 4,  xp: 8 },
    normal: { label: '⚡ 中等 (6组)', pairs: 6,  xp: 12 },
    hard:   { label: '🔥 困难 (8组)', pairs: 8,  xp: 18 },
    hell:   { label: '👑 地狱 (10组)', pairs: 10, xp: 26 }
  };

  function normKey(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '').replace(/\s*\([^)]*\)/g, '')
      .replace(/[^a-z0-9\s\-]/g, '').replace(/\s+/g, ' ').trim();
  }

  function ensureV22MasterPool() {
    if (v22MasterPool) return Promise.resolve(v22MasterPool);
    if (v22MasterLoading) return v22MasterLoading;
    const lvls = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    v22MasterLoading = Promise.all([
      fetch('./data/v20_atlas_20domains.json?v=a42full-20261214-222101').then(r => r.ok ? r.json() : { items: [] }).catch(() => ({ items: [] })),
      fetch('./data/v21_word_img_map.json?v=a42full-20261214-222101').then(r => r.ok ? r.json() : {}).catch(() => ({})),
      ...lvls.map(lv => fetch(`./data/v19_pillars_${lv}.json?v=a42full-20261214-222101`).then(r => r.ok ? r.json() : { words: [] }).catch(() => ({ words: [] })))
    ]).then(([atlasData, imgMap, ...pillarsArr]) => {
      const byKey = new Map();
      // 1. Add all 6,416 PCIC Atlas illustrated words first
      (atlasData.items || []).forEach(it => {
        if (!it || !it.es || !it.zh) return;
        const k = normKey(it.es);
        if (!k) return;
        byKey.set(k, {
          id: 'at_' + k,
          es: String(it.es).trim(),
          zh: String(it.zh).trim(),
          lvl: it.lvl || 'A1',
          img: it.img || imgMap[k] || ''
        });
      });
      // 2. Union all 7,498 Core A1-C2 words (resolving .webp images from v21_word_img_map.json)
      pillarsArr.forEach((pData, i) => {
        const lv = lvls[i];
        (pData.words || []).forEach(w => {
          if (!w || !w.es || !w.zh) return;
          const k = normKey(w.es);
          if (!k) return;
          const img = imgMap[k] || '';
          if (!byKey.has(k)) {
            byKey.set(k, { id: 'co_' + k, es: String(w.es).trim(), zh: String(w.zh).trim(), lvl: lv, img });
          } else {
            const cur = byKey.get(k);
            if (!cur.img && img) cur.img = img;
          }
        });
      });
      // 3. Also union legacy 137 real-life photos if not present
      (window.ENCYCLOPEDIA_ITEMS || []).forEach(it => {
        if (!it || !it.es || !it.zh || !it.img) return;
        const k = normKey(it.es);
        if (k && !byKey.has(k)) {
          byKey.set(k, { id: 'ph_' + k, es: String(it.es).split(' (')[0].trim(), zh: String(it.zh).split('（')[0].trim(), lvl: 'A1', img: it.img });
        }
      });
      v22MasterPool = Array.from(byKey.values());
      return v22MasterPool;
    });
    return v22MasterLoading;
  }

  function renderSwitcherHtml(isMem) {
    return `
      <div class="v20-match-switcher flex items-center gap-2 pb-2.5 border-b border-[var(--border)] text-xs">
        <button type="button" onclick="window._v20SwitchMatchSub('memory')" class="flex-1 py-2 rounded-xl font-extrabold cursor-pointer transition ${isMem ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--content)] text-[var(--muted-foreground)]'}">🖼️ 3D 图文翻牌模式</button>
        <button type="button" onclick="window._v20SwitchMatchSub('match')" class="flex-1 py-2 rounded-xl font-extrabold cursor-pointer transition ${!isMem ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--content)] text-[var(--muted-foreground)]'}">🔗 西汉连线消消乐模式</button>
      </div>
    `;
  }

  // ---- MODE A: FULL A1-C2 3D MEMORY FLIP ----
  function startV22MemoryGame() {
    const panel = document.getElementById('gpanel-memory');
    if (!panel) return;
    if (!v22MasterPool) {
      panel.innerHTML = `${renderSwitcherHtml(true)}<div class="py-10 text-center text-xs text-[var(--muted-foreground)]">⏳ 正在同步 A1–C2 全量词图库…</div>`;
      ensureV22MasterPool().then(() => startV22MemoryGame());
      return;
    }
    const withImg = v22MasterPool.filter(x => x.img);
    const pool = v22MemLvl === 'ALL' ? withImg : withImg.filter(x => x.lvl === v22MemLvl);
    const cfg = MEM_DIFFS[v22MemDiff] || MEM_DIFFS.normal;
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(cfg.pairs, pool.length));
    v22MemCards = [];
    picked.forEach(it => {
      v22MemCards.push({ key: it.id, type: 'img', img: it.img, es: it.es, zh: it.zh, lvl: it.lvl, flipped: false, matched: false });
      v22MemCards.push({ key: it.id, type: 'txt', img: it.img, es: it.es, zh: it.zh, lvl: it.lvl, flipped: false, matched: false });
    });
    v22MemCards.sort(() => Math.random() - 0.5);
    v22MemFlipped = []; v22MemMatched = 0; v22MemMoves = 0; v22MemLocked = false;
    renderV22MemoryPanel(withImg.length, pool.length);
  }

  function renderV22MemoryPanel(totalImgCount, filteredCount) {
    const panel = document.getElementById('gpanel-memory');
    if (!panel) return;
    const cfg = MEM_DIFFS[v22MemDiff] || MEM_DIFFS.normal;
    const targetPairs = Math.floor(v22MemCards.length / 2);
    const won = targetPairs > 0 && v22MemMatched >= targetPairs;
    panel.innerHTML = `
      ${renderSwitcherHtml(true)}
      <div class="space-y-2.5 pt-1 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-sm font-black">🖼️ 3D 图文翻牌连连看 · 全量 A1–C2 同步</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">已同步全量带图词库 <strong>${totalImgCount.toLocaleString()}</strong> 张（当前筛选 <strong>${filteredCount.toLocaleString()}</strong> 词）</div>
          </div>
          <div class="flex items-center gap-2 font-mono font-bold">
            <span class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)]">配对 ${v22MemMatched}/${targetPairs}</span>
            <span class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)]">步数 ${v22MemMoves}</span>
            <button type="button" onclick="window._v22MemRestart()" class="px-3 py-1 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold cursor-pointer">🔄 换一批</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-[var(--muted-foreground)]">级别：</span>
          ${['ALL','A1','A2','B1','B2','C1','C2'].map(lv => `<button type="button" onclick="window._v22MemSetLvl('${lv}')" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${v22MemLvl === lv ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lv === 'ALL' ? '全部 A1–C2' : lv}</button>`).join('')}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-[var(--muted-foreground)]">难度：</span>
          ${Object.entries(MEM_DIFFS).map(([k, d]) => `<button type="button" onclick="window._v22MemSetDiff('${k}')" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${v22MemDiff === k ? 'bg-[var(--foreground)] text-[var(--background)] border-[var(--foreground)]' : 'bg-[var(--content)] border-[var(--border)]'}">${d.label}</button>`).join('')}
        </div>
        ${won ? `<div class="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-extrabold text-center">🎉 完美通关！仅用 ${v22MemMoves} 步配对全部 ${targetPairs} 组图文（+${cfg.xp} 经验）！点“换一批”继续刷词！</div>` : ''}
        <div class="grid ${cfg.cols} gap-2.5 pt-1">
          ${v22MemCards.map((c, idx) => `
            <div onclick="window._v22MemFlip(${idx})" class="mem-card cursor-pointer" style="height:112px">
              <div class="mem-inner ${c.flipped || c.matched ? 'flipped' : ''}">
                <div class="mem-face bg-[var(--content)] border-2 border-[var(--border)] rounded-2xl flex flex-col items-center justify-center font-black text-base text-[var(--primary)] shadow-sm">
                  <span>🇪🇸</span><span class="text-[10px] text-[var(--muted-foreground)] mt-0.5">${esc(c.lvl)}</span>
                </div>
                <div class="mem-face mem-back rounded-2xl border-2 ${c.matched ? 'border-emerald-500 bg-emerald-500/15' : 'border-[var(--primary)] bg-[var(--card)]'} overflow-hidden flex flex-col items-center justify-center p-2 text-center shadow-sm" ${c.type === 'img' ? 'style="background:#ffffff"' : ''}>
                  ${c.type === 'img'
                    ? `<img src="${esc(c.img)}" alt="${esc(c.es)}" class="w-full h-full object-contain rounded-lg"/>`
                    : `<div class="text-sm sm:text-base font-black text-[var(--foreground)] leading-tight g-es">${esc(c.es)}</div><div class="text-[11px] font-semibold text-[var(--muted-foreground)] mt-1 line-clamp-2">${esc(c.zh)}</div>`}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window._v22MemSetLvl = lv => { v22MemLvl = lv; startV22MemoryGame(); };
  window._v22MemSetDiff = d => { v22MemDiff = d; startV22MemoryGame(); };
  window._v22MemRestart = () => startV22MemoryGame();
  window._v22MemFlip = idx => {
    if (v22MemLocked) return;
    const c = v22MemCards[idx];
    if (!c || c.flipped || c.matched) return;
    c.flipped = true;
    v22MemFlipped.push(idx);
    const withImg = (v22MasterPool || []).filter(x => x.img);
    const filtLen = v22MemLvl === 'ALL' ? withImg.length : withImg.filter(x => x.lvl === v22MemLvl).length;
    renderV22MemoryPanel(withImg.length, filtLen);
    if (v22MemFlipped.length === 2) {
      v22MemMoves++;
      v22MemLocked = true;
      const [i1, i2] = v22MemFlipped;
      const a = v22MemCards[i1], b = v22MemCards[i2];
      if (a.key === b.key) {
        a.matched = b.matched = true;
        v22MemMatched++;
        if (typeof speakES === 'function') speakES(a.es);
        if (typeof playSfx === 'function') playSfx('ok');
        v22MemFlipped = []; v22MemLocked = false;
        const targetPairs = Math.floor(v22MemCards.length / 2);
        if (v22MemMatched >= targetPairs) {
          const cfg = MEM_DIFFS[v22MemDiff] || MEM_DIFFS.normal;
          if (typeof addXP === 'function') addXP(cfg.xp);
          if (typeof markGameStar === 'function') markGameStar('memory');
          if (typeof burstConfetti === 'function') burstConfetti();
        }
        renderV22MemoryPanel(withImg.length, filtLen);
      } else {
        setTimeout(() => {
          a.flipped = b.flipped = false;
          v22MemFlipped = []; v22MemLocked = false;
          renderV22MemoryPanel(withImg.length, filtLen);
        }, 720);
      }
    }
  };

  // ---- MODE B: FULL A1-C2 SPANISH-CHINESE MATCH COLUMNS ----
  function startV22MatchGame() {
    const panel = document.getElementById('gpanel-match');
    if (!panel) return;
    if (!v22MasterPool) {
      panel.innerHTML = `${renderSwitcherHtml(false)}<div class="py-10 text-center text-xs text-[var(--muted-foreground)]">⏳ 正在同步 A1–C2 全量核心词库…</div>`;
      ensureV22MasterPool().then(() => startV22MatchGame());
      return;
    }
    const pool = v22MatLvl === 'ALL' ? v22MasterPool : v22MasterPool.filter(x => x.lvl === v22MatLvl);
    const cfg = MAT_DIFFS[v22MatDiff] || MAT_DIFFS.normal;
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(cfg.pairs, pool.length));
    v22MatPairs = picked.map((p, i) => ({ id: i, es: p.es, zh: p.zh, lvl: p.lvl, img: p.img, done: false }));
    v22MatLeft = [...v22MatPairs].sort(() => Math.random() - 0.5);
    v22MatRight = [...v22MatPairs].sort(() => Math.random() - 0.5);
    v22MatSelL = null; v22MatCleared = 0;
    renderV22MatchPanel(v22MasterPool.length, pool.length, '');
  }

  function renderV22MatchPanel(totalCnt, filtCnt, fbHtml) {
    const panel = document.getElementById('gpanel-match');
    if (!panel) return;
    const won = v22MatPairs.length > 0 && v22MatCleared >= v22MatPairs.length;
    panel.innerHTML = `
      ${renderSwitcherHtml(false)}
      <div class="space-y-2.5 pt-1 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-sm font-black">🔗 西汉连线消消乐 · 全量 A1–C2 同步</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">已同步 A1–C2 核心词库 <strong>${totalCnt.toLocaleString()}</strong> 词（当前筛选 <strong>${filtCnt.toLocaleString()}</strong> 词）</div>
          </div>
          <div class="flex items-center gap-2 font-mono font-bold">
            <span class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)]">已消 ${v22MatCleared}/${v22MatPairs.length}</span>
            <button type="button" onclick="window._v22MatRestart()" class="px-3 py-1 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold cursor-pointer">🔄 换一批</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-[var(--muted-foreground)]">级别：</span>
          ${['ALL','A1','A2','B1','B2','C1','C2'].map(lv => `<button type="button" onclick="window._v22MatSetLvl('${lv}')" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${v22MatLvl === lv ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lv === 'ALL' ? '全部 A1–C2' : lv}</button>`).join('')}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-[var(--muted-foreground)]">难度：</span>
          ${Object.entries(MAT_DIFFS).map(([k, d]) => `<button type="button" onclick="window._v22MatSetDiff('${k}')" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${v22MatDiff === k ? 'bg-[var(--foreground)] text-[var(--background)] border-[var(--foreground)]' : 'bg-[var(--content)] border-[var(--border)]'}">${d.label}</button>`).join('')}
        </div>
        ${fbHtml ? `<div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold">${fbHtml}</div>` : ''}
        <div class="grid grid-cols-2 gap-3 pt-1">
          <div class="space-y-2">
            ${v22MatLeft.map(item => `
              <button type="button" ${item.done ? 'disabled' : ''} onclick="window._v22MatPickL(${item.id})"
                class="w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition ${item.done ? 'opacity-30 bg-[var(--content)] border-[var(--success)] line-through' : v22MatSelL === item.id ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow' : 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)] cursor-pointer'}">
                <span class="font-extrabold g-es">${esc(item.es)}</span>
                <span class="text-[10px] opacity-75 shrink-0">${esc(item.lvl)} 🔊</span>
              </button>
            `).join('')}
          </div>
          <div class="space-y-2">
            ${v22MatRight.map(item => `
              <button type="button" ${item.done ? 'disabled' : ''} onclick="window._v22MatPickR(${item.id})"
                class="w-full p-2.5 rounded-xl border text-left font-bold transition ${item.done ? 'opacity-30 bg-[var(--content)] border-[var(--success)] line-through' : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)] cursor-pointer'}">
                ${esc(item.zh)}
              </button>
            `).join('')}
          </div>
        </div>
        ${won ? `<div class="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-extrabold text-center">🎉 全部 ${v22MatPairs.length} 组西汉连线消除完成！点“换一批”继续刷！</div>` : ''}
      </div>
    `;
  }

  window._v22MatSetLvl = lv => { v22MatLvl = lv; startV22MatchGame(); };
  window._v22MatSetDiff = d => { v22MatDiff = d; startV22MatchGame(); };
  window._v22MatRestart = () => startV22MatchGame();
  window._v22MatPickL = id => {
    v22MatSelL = id;
    const item = v22MatPairs.find(x => x.id === id);
    if (item && typeof speakES === 'function') speakES(item.es);
    const pool = v22MatLvl === 'ALL' ? (v22MasterPool || []) : (v22MasterPool || []).filter(x => x.lvl === v22MatLvl);
    renderV22MatchPanel((v22MasterPool || []).length, pool.length, '');
  };
  window._v22MatPickR = id => {
    if (v22MatSelL === null) return;
    const pool = v22MatLvl === 'ALL' ? (v22MasterPool || []) : (v22MasterPool || []).filter(x => x.lvl === v22MatLvl);
    const leftIt = v22MatPairs.find(x => x.id === v22MatSelL);
    const rightIt = v22MatPairs.find(x => x.id === id);
    if (v22MatSelL === id && leftIt) {
      leftIt.done = true;
      v22MatLeft.find(x => x.id === id).done = true;
      v22MatRight.find(x => x.id === id).done = true;
      v22MatSelL = null; v22MatCleared++;
      if (typeof playSfx === 'function') playSfx('ok');
      if (v22MatCleared >= v22MatPairs.length) {
        const cfg = MAT_DIFFS[v22MatDiff] || MAT_DIFFS.normal;
        if (typeof addXP === 'function') addXP(cfg.xp);
        if (typeof markGameStar === 'function') markGameStar('match');
        if (typeof burstConfetti === 'function') burstConfetti();
      }
      renderV22MatchPanel((v22MasterPool || []).length, pool.length, `<span class="text-emerald-400 font-bold">✅ 配对消除！${esc(leftIt.es)} = ${esc(leftIt.zh)}</span>`);
    } else {
      if (typeof playSfx === 'function') playSfx('err');
      if (leftIt && window.enqueueMemoryMistake) {
        window.enqueueMemoryMistake(leftIt.es, leftIt.zh, { source: '西汉连线消消乐', level: leftIt.lvl, img: leftIt.img });
      }
      renderV22MatchPanel((v22MasterPool || []).length, pool.length, `<span class="text-red-600">❌ 还没配对上（「${esc(leftIt ? leftIt.es : '')}」≠「${esc(rightIt ? rightIt.zh : '')}」），已自动记入每日记忆错题！</span>`);
    }
  };

  function ensureUnifiedMatchBar() { /* Replaced by live v22 synced panels above */ }
  window._v20SwitchMatchSub = sub => {
    document.querySelectorAll('.gpanel').forEach(el => el.classList.toggle('hidden', el.id !== ('gpanel-' + sub)));
    const lbl = document.getElementById('game-active-title');
    if (lbl) lbl.textContent = sub === 'match' ? '图文翻牌 · 西汉连线消消乐' : '图文翻牌 · 3D 图文翻牌';
    if (sub === 'match') startV22MatchGame();
    else startV22MemoryGame();
  };

  // ==================== 4. DEDICATED FULL-SCREEN STAGE MODE FOR ALL LOBBY GAMES ====================
  function setDedicatedGameMode(active) {
    const gamesTab = document.getElementById('tab-games');
    if (gamesTab) {
      Array.from(gamesTab.children).forEach(el => {
        if (!el.id) { el.classList.toggle('hidden', active); return; }
        if (el.id === 'game-active-backbar' || el.classList.contains('gpanel')) return;
        el.classList.toggle('hidden', active);
      });
    }
    const lobby = document.getElementById('games-lobby-view');
    const bar = document.getElementById('game-active-backbar');
    if (lobby) lobby.classList.toggle('hidden', active);
    if (bar) {
      bar.classList.toggle('hidden', !active);
      if (active) {
        bar.style.cssText = 'position:sticky;top:56px;z-index:35;background:var(--background);padding:10px 0 8px;border-bottom:1px solid var(--border);margin-bottom:10px;';
      }
    }
  }

  function polishKeptStageHeaders() {
    // Harmonize cover images returned by v18_ui_theme.js getGameCover()
    window.getGameCover = id => {
      const hit = KEPT_GAMES.find(g => g.id === id);
      return hit ? hit.img : 'assets/cover_xijing_pets_promo.jpg';
    };
    const lisPanel = document.getElementById('gpanel-listen');
    if (lisPanel && !lisPanel.dataset.v20Styled) {
      lisPanel.dataset.v20Styled = '1';
      lisPanel.style.borderColor = 'rgba(29, 111, 114, 0.35)';
    }
    const pzPanel = document.getElementById('gpanel-puzzle');
    if (pzPanel && !pzPanel.dataset.v20Styled) {
      pzPanel.dataset.v20Styled = '1';
      pzPanel.style.borderColor = 'rgba(200, 90, 50, 0.35)';
    }
  }

  // ==================== 5. BOOTSTRAP & HOOK ====================
  function bootstrapV20GameHall() {
    polishKeptStageHeaders();
    ensureUnifiedMatchBar();

    // Override weekly schedule & illustrated lobby cleanly
    window.WEEKLY_SCHEDULE = CLEAN_SCHEDULE;
    window.getTodayWeeklySchedule = getCleanSchedule;
    window.renderWeeklyScheduleBanner = renderCleanWeeklyBanner;
    window.renderIllustratedLobby = renderClean5GameLobby;

    // Hook backToGameLobby / closeLobbyGame so exiting restores full lobby cleanly!
    const prevBack = window.backToGameLobby || window.closeLobbyGame;
    window.backToGameLobby = window.closeLobbyGame = function () {
      if (window.AntiAiTimer) window.AntiAiTimer.stop();
      setDedicatedGameMode(false);
      document.querySelectorAll('.gpanel').forEach(el => el.classList.add('hidden'));
      if (typeof prevBack === 'function') {
        try { prevBack.apply(this, arguments); } catch (_) {}
      }
      renderCleanWeeklyBanner();
      renderClean5GameLobby();
    };

    // Hook openLobbyGame so EVERY game opens in its own dedicated immersive screen (hiding the lobby & Pocket Spanish banner!)
    const prevOpen = window.openLobbyGame;
    window.openLobbyGame = function (gKey) {
      if (gKey === 'espamon' && window.openXijingPortal) {
        window.openXijingPortal();
        return;
      }
      window.inGameLobby = false;
      setDedicatedGameMode(true);
      const backBtn = document.querySelector('#game-active-backbar button');
      if (backBtn) {
        backBtn.textContent = '← 返回游戏大厅';
        backBtn.onclick = () => window.backToGameLobby();
      }
      if (gKey === 'quiz') {
        const lbl = document.getElementById('game-active-title');
        if (lbl) lbl.textContent = '💣 错题排雷战';
        document.querySelectorAll('.gpanel').forEach(el => el.classList.toggle('hidden', el.id !== 'gpanel-quiz'));
        initMineGame();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (gKey === 'memory' || gKey === 'match') {
        window._v20SwitchMatchSub(gKey);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (typeof prevOpen === 'function') prevOpen.apply(this, arguments);
      setDedicatedGameMode(true);
      const found = KEPT_GAMES.find(x => x.id === gKey);
      const lbl = document.getElementById('game-active-title');
      if (lbl && found) lbl.textContent = found.title;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Re-render lobby immediately if Games tab is active
    renderCleanWeeklyBanner();
    renderClean5GameLobby();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapV20GameHall, 95));
  } else {
    setTimeout(bootstrapV20GameHall, 95);
  }
})();
