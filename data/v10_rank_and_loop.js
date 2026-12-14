// ==================== V10 RANKED GLOBAL ENGINE + SUPER NUMBER LISTENING + LESSON DIALOGUE LOOP ====================
(function () {
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escJs(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
  }

  // ==================== 1. 🏆 王者荣耀式 10 大段位硬核排位系统（胜点 LP + 真实升星 + 防刷机制） ====================
  const RANK_TIERS = [
    { tier: 1,  id: 'bronze',    icon: '🥉', name: '倔强青铜', minTotal: 0,   span: 6,  cefr: 'A1 入门', color: '#92400e', grad: 'linear-gradient(135deg,#92400e,#d97706)', desc: 'A1 高频问候、基础名词与生活词（新手期输局不掉星）', protected: true },
    { tier: 2,  id: 'silver',    icon: '🥈', name: '秩序白银', minTotal: 6,   span: 8,  cefr: 'A1 基础', color: '#475569', grad: 'linear-gradient(135deg,#475569,#94a3b8)', desc: 'A1 阴阳性辨析、数字星期与日常实拍词（白银保护段）', protected: true },
    { tier: 3,  id: 'gold',      icon: '🥇', name: '荣耀黄金', minTotal: 14,  span: 10, cefr: 'A1 核心', color: '#b45309', grad: 'linear-gradient(135deg,#ca8a04,#facc15)', desc: 'A1 规则现在时变位、ser/estar/hay 核心句型（输局扣胜点）' },
    { tier: 4,  id: 'platinum',  icon: '💠', name: '尊贵铂金', minTotal: 24,  span: 12, cefr: 'A1 进阶', color: '#0284c7', grad: 'linear-gradient(135deg,#0369a1,#38bdf8)', desc: 'A1 不规则动词、gustar、反身动词与购物点餐' },
    { tier: 5,  id: 'diamond',   icon: '💎', name: '永恒钻石', minTotal: 36,  span: 15, cefr: 'A1→A2',   color: '#4f46e5', grad: 'linear-gradient(135deg,#4338ca,#818cf8)', desc: 'A1 全量 + A2 过渡：健康身体、比较级与正在进行时' },
    { tier: 6,  id: 'starlight', icon: '✨', name: '至尊星耀', minTotal: 51,  span: 20, cefr: 'A2 核心', color: '#9333ea', grad: 'linear-gradient(135deg,#7e22ce,#c084fc)', desc: 'A2 三大过去时（完成时/简单过去/未完成时）混战' },
    { tier: 7,  id: 'king',      icon: '👑', name: '最强王者', minTotal: 71,  span: 25, cefr: 'A2 满配', color: '#dc2626', grad: 'linear-gradient(135deg,#b91c1c,#f59e0b)', desc: 'A2 全量复合句、双宾语代词与命令式（王者无限加星 ★）', kingBase: 71 },
    { tier: 8,  id: 'glory',     icon: '🔥', name: '荣耀王者', minTotal: 96,  span: 25, cefr: 'A2→B1',   color: '#ea580c', grad: 'linear-gradient(135deg,#c2410c,#facc15)', desc: '王者 25★ 晋升 · 解锁 B1 虚拟式入门与条件式高阶池', kingBase: 71 },
    { tier: 9,  id: 'legend',    icon: '⚡', name: '传奇王者', minTotal: 121, span: 50, cefr: 'B1 进阶', color: '#be185d', grad: 'linear-gradient(135deg,#9d174d,#f43f5e)', desc: '王者 50★ 晋升 · B1-B2 长难句与极速 AI 反应压迫', kingBase: 71 },
    { tier: 10, id: 'mythic',    icon: '🌌', name: '百星传说', minTotal: 171, span: 999,cefr: 'B2 巅峰', color: '#1e1b4b', grad: 'linear-gradient(135deg,#1e1b4b,#7c3aed,#f59e0b)', desc: '王者 100★+ 封神 · 全西语知识库大师级终极试炼', kingBase: 71 }
  ];
  window.RANK_TIERS = RANK_TIERS;

  // High-tier B1/B2 reserve questions for Glory / Legend / Mythic tiers (T8-T10)!
  const B1_B2_RESERVE_BLITZ = [
    { q: '【B1 虚拟式入门】我希望你明天能来参加派对：Espero que ____ a la fiesta mañana.', a: 'vengas', b: 'vienes', ans: 'a', exp: '表达愿望/希望 (esperar que + 主语不同) 必须用虚拟式现在时：venir → vengas！', level: 'B1', tier: 8 },
    { q: '【B1 虚拟式】我不认为今天会下雨：No creo que ____ hoy.', a: 'llueva', b: 'llueve', ans: 'a', exp: 'no creer que 否定观点触发虚拟式：llover → llueva。', level: 'B1', tier: 8 },
    { q: '【B1 简单条件式】如果我有钱，我会买栋海边房子：Si tuviera dinero, ____ una casa en la playa.', a: 'compraría', b: 'compraré', ans: 'a', exp: '非真实假设句：Si + 虚拟式过去未完成时，主句用简单条件式 -ría！', level: 'B1', tier: 8 },
    { q: '【B1 por vs para】为了通过 DELE 考试，我每天学习：Estudio todos los días ____ aprobar el DELE.', a: 'para', b: 'por', ans: 'a', exp: '表目的/目标（为了……）用 para + 动词原形。', level: 'B1', tier: 8 },
    { q: '【B1 过去完成时】我到车站时，火车已经开走了：Cuando llegué, el tren ya ____.', a: 'había salido', b: 'ha salido', ans: 'a', exp: '“过去的过去”用过去完成时：había + 过去分词。', level: 'B1', tier: 9 },
    { q: '【B1 虚拟式时间从句】当你到马德里时给我打电话：Llámame cuando ____ a Madrid.', a: 'llegues', b: 'llegas', ans: 'a', exp: 'cuando 引导尚未发生的将来时间从句必须用虚拟式：llegues！', level: 'B1', tier: 9 },
    { q: '【B2 让步从句】虽然很贵（即使可能贵），我还是想买：Aunque ____ caro, lo compraré.', a: 'sea', b: 'es', ans: 'a', exp: 'aunque + 虚拟式表尚未证实/假设的让步（“就算贵我也买”）。', level: 'B2', tier: 9 },
    { q: '【B2 双宾语 le→se】我把钥匙给他了：____ la di ayer.', a: 'Se', b: 'Le', ans: 'a', exp: '间接宾语 le/les 遇到直接宾语 lo/la/los/las 必须变音为 se！', level: 'B2', tier: 8 },
    { q: '【B2 虚拟式情感】很遗憾你不能来：Qué pena que no ____ venir.', a: 'puedas', b: 'puedes', ans: 'a', exp: '情感评价句型（Qué pena que / Me alegra que）后必须接虚拟式！', level: 'B2', tier: 9 },
    { q: '【B2 被动语态】这本书是塞万提斯写的：Este libro ____ por Cervantes.', a: 'fue escrito', b: 'estuvo escrito', ans: 'a', exp: '动作被动语态用 ser + 过去分词 + por 施事者（escribir 不规则分词 escrito）。', level: 'B2', tier: 10 },
    { q: '【B2 条件完成时】早知道我就带伞了：Si lo hubiera sabido, ____ paraguas.', a: 'habría traído', b: 'traería', ans: 'a', exp: '与过去事实相反的虚拟条件句：Si + hubiera/hubiese + pp，主句用 habría + pp！', level: 'B2', tier: 10 },
    { q: '【B2 高级连词】只要你提前告诉我，我就等你：Te espero con tal de que me ____ antes.', a: 'avises', b: 'avisas', ans: 'a', exp: 'con tal de que（只要）、antes de que、sin que 永远接虚拟式！', level: 'B2', tier: 10 }
  ];
  window.B1_B2_RESERVE_BLITZ = B1_B2_RESERVE_BLITZ;

  let sessionPreviewTier = undefined; // undefined = read from state.rank; null/1..10 = authoritative local choice
  function ensureRankState() {
    if (typeof state === 'undefined' || !state) return { totalStars: 0, lp: 0, streak: 0, bestStars: 0, previewTier: null, updatedAt: 0 };
    if (!state.rank || typeof state.rank !== 'object') {
      state.rank = { totalStars: 0, lp: 0, streak: 0, bestStars: 0, previewTier: null, updatedAt: 0 };
    }
    if (typeof state.rank.lp !== 'number' || isNaN(state.rank.lp)) state.rank.lp = 0;
    if (sessionPreviewTier !== undefined) state.rank.previewTier = sessionPreviewTier;
    return state.rank;
  }

  window.getRankInfo = function () {
    const r = ensureRankState();
    const total = Math.max(0, Number(r.totalStars) || 0);
    const lp = Math.max(0, Math.min(99, Number(r.lp) || 0));
    let actual = RANK_TIERS[0];
    for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
      if (total >= RANK_TIERS[i].minTotal) { actual = RANK_TIERS[i]; break; }
    }
    const isKing = actual.tier >= 7;
    const displayStars = isKing ? (total - 71) : (total - actual.minTotal);
    const nextTier = RANK_TIERS[actual.tier] || null;
    const needStars = isKing ? (nextTier ? (nextTier.minTotal - 71) : 100) : actual.span;
    const effectiveTier = r.previewTier ? (RANK_TIERS.find(t => t.tier === r.previewTier) || actual) : actual;
    return {
      actual,
      effective: effectiveTier,
      isPreview: Boolean(r.previewTier && r.previewTier !== actual.tier),
      totalStars: total,
      lp,
      displayStars,
      needStars,
      isKing,
      streak: r.streak || 0,
      bestStars: Math.max(total, r.bestStars || 0),
      labelShort: isKing ? `${actual.icon} ${actual.name} ${displayStars}★ (${lp}LP)` : `${actual.icon} ${actual.name} ${displayStars}/${actual.span}★ (${lp}LP)`
    };
  };

  window.recordRankMatch = function (won, gameName, opts) {
    const r = ensureRankState();
    const before = window.getRankInfo();
    const o = opts || {};
    if (won) {
      r.streak = (r.streak || 0) + 1;
      // Realistic LP system (100 LP = +1★): NO fake instant multi-star jumps from farming low-level mobs!
      let lpGain = typeof o.lpGain === 'number' ? o.lpGain : 32;
      if (gameName === 'espamon') {
        const mIdx = Number(o.mapIdx) || 1;
        if (o.isBoss) lpGain = 70 + mIdx * 6;
        else if (o.isMythic) lpGain = 85;
        else lpGain = 14 + mIdx * 3; // Normal wild battle: ~17..38 LP (takes 3~6 real wins per star!)
        // Anti-farm decay: farming low maps when already high-tier yields tiny LP!
        if (!o.isBoss && !o.isMythic && mIdx < before.actual.tier - 1) {
          lpGain = Math.max(4, Math.round(lpGain * 0.25));
        }
      } else {
        // Other ranked games: +32..+48 LP per win; small streak bonus (max +12 LP)
        lpGain = 32 + Math.min(12, Math.max(0, r.streak - 2) * 4);
      }
      // High-tier scaling: Platinum+ requires more consistent wins per star
      if (before.actual.tier >= 5 && !o.isBoss && !o.isMythic) {
        lpGain = Math.max(5, Math.round(lpGain * 0.8));
      }
      r.lp = (r.lp || 0) + lpGain;
      let starsGained = 0;
      while (r.lp >= 100) {
        r.lp -= 100;
        r.totalStars = (r.totalStars || 0) + 1;
        starsGained++;
      }
      r.bestStars = Math.max(r.bestStars || 0, r.totalStars);
      r.updatedAt = Date.now();
      saveState();
      const after = window.getRankInfo();
      window.renderRankUI();
      if (after.actual.tier > before.actual.tier) {
        playSfx('win'); burstConfetti();
        showDuoReaction(true, `🎊 硬核晋级！${after.actual.icon} ${after.actual.name}！`, `已通过真实实力解锁【${after.actual.cefr}】排位题库！`, 60);
      } else if (starsGained > 0) {
        showDuoReaction(true, `⭐ 胜点满 100！排位 +${starsGained}★`, `当前段位：${after.labelShort}`, 15);
      }
      return { lpGain, starsGained, decayed: gameName === 'espamon' && !o.isBoss && !o.isMythic && (Number(o.mapIdx)||1) < before.actual.tier - 1 };
    } else {
      r.streak = 0;
      if (!before.actual.protected) {
        r.lp = (r.lp || 0) - 45;
        if (r.lp < 0) {
          if ((r.totalStars || 0) > before.actual.minTotal || before.actual.tier > 3) {
            r.totalStars = Math.max(0, (r.totalStars || 0) - 1);
            r.lp = 55;
          } else {
            r.lp = 0;
          }
        }
      } else {
        r.lp = Math.max(0, (r.lp || 0) - 15);
      }
      r.updatedAt = Date.now();
      saveState();
      window.renderRankUI();
      return { lpGain: -45, starsGained: 0, decayed: false };
    }
  };

  window.setRankPreviewTier = function (tierNum) {
    const val = tierNum ? Number(tierNum) : null;
    sessionPreviewTier = val;
    const r = ensureRankState();
    r.previewTier = val;
    r.updatedAt = Date.now();
    saveState();
    window.renderRankUI();
    playSfx('jump');
    if (window.renderIllustratedLobby) window.renderIllustratedLobby();
  };

  // Global Adaptive Question Pool Selector by Current Effective Tier (T1-T10)!
  window.getRankedBlitzPool = function () {
    const info = window.getRankInfo();
    const t = info.effective.tier;
    const all = window.BLITZ_QUESTIONS || [];
    const a1 = all.filter(x => (x.level || x.lvl || '').includes('A1'));
    const a2 = all.filter(x => (x.level || x.lvl || '').includes('A2'));
    if (t <= 2) return a1.slice(0, Math.max(12, Math.ceil(a1.length * 0.6)));
    if (t <= 4) return a1.length ? a1 : all;
    if (t === 5) return [...a1.slice(-15), ...a2.slice(0, 20)];
    if (t === 6) return a2.length ? a2 : all;
    if (t === 7) return [...a1, ...a2];
    // T8-T10: Mix B1/B2 reserve questions heavily with A2 high-level questions!
    const bPool = B1_B2_RESERVE_BLITZ.filter(x => x.tier <= t);
    return [...bPool, ...bPool, ...a2, ...a1.slice(-10)];
  };

  window.getRankedConjPool = function () {
    const t = window.getRankInfo().effective.tier;
    const all = window.CONJ_SLOTS || [];
    const a1 = all.filter(x => x.level === 'A1');
    const a2 = all.filter(x => x.level === 'A2');
    if (t <= 4) return a1.length ? a1 : all;
    if (t === 5) return [...a1, ...a2.slice(0, 12)];
    if (t === 6) return a2.length ? a2 : all;
    return [...a1, ...a2];
  };

  window.getRankedEncycPool = function () {
    // Encyclopedia / Memory / Flip / Photo games use the ENTIRE Spanish photo library (A1+A2)!
    const t = window.getRankInfo().effective.tier;
    const all = window.ENCYCLOPEDIA_ITEMS || [];
    if (t <= 2) return all.filter(x => (x.level || '').includes('A1'));
    return all;
  };

  window.renderRankUI = function () {
    const info = window.getRankInfo();
    const ef = info.effective;

    // 1. Update Top Header Global Rank Chip (defer to unified CEFR system when loaded to avoid bronze flash)
    const chip = document.getElementById('top-rank-chip');
    if (chip) {
      if (typeof window.refreshUnifiedSystemUI === 'function') {
        window.refreshUnifiedSystemUI();
      } else if (typeof window.getUnifiedSpanishProfile !== 'function') {
        chip.style.background = '';
        chip.innerHTML = `<span class="inline-block w-2 h-2 rounded-full shrink-0" style="background:${ef.color};box-shadow:0 0 0 2px var(--card)"></span><span class="truncate">${ef.name}</span><span class="g-num" style="color:var(--muted-foreground)">${info.isPreview ? '试玩 T' + ef.tier : info.isKing ? info.displayStars : info.displayStars + '/' + info.actual.span}</span>${window.gIcon ? window.gIcon('estrella', 12) : '★'}`;
      }
    }

    // 2. Update Game Lobby Ranked Banner
    const banner = document.getElementById('rank-lobby-banner');
    if (banner) {
      const pct = info.isKing
        ? Math.min(100, Math.round((info.displayStars / Math.max(info.needStars, 1)) * 100))
        : Math.min(100, Math.round((info.displayStars / Math.max(info.actual.span, 1)) * 100));
      const extra = info.isPreview ? ' · 试玩中' : info.streak >= 2 ? ` · ${info.streak} 连胜` : '';
      banner.innerHTML = `
        <button type="button" onclick="window.openRankLadderModal()" class="w-full flex items-center gap-3 px-1 py-1 text-left cursor-pointer" style="color:var(--muted-foreground)">
          <span class="text-[13px] shrink-0">${ef.cefr}${extra}</span>
          <span class="g-meter flex-1"><i style="width:${Math.max(2, info.lp)}%"></i></span>
          <span class="g-num text-[13px] shrink-0">${info.lp} / 100 LP</span>
          ${window.gIcon ? window.gIcon('chevron', 16) : ''}
        </button>
      `;
    }
  };

  window.openRankLadderModal = function () {
    let modal = document.getElementById('rank-ladder-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rank-ladder-modal';
      modal.className = 'fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3';
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
      document.body.appendChild(modal);
    }
    const info = window.getRankInfo();
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="bg-[var(--card)] border border-[var(--border)] rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-4 sm:p-5 space-y-3 shadow-2xl text-xs">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div>
            <div class="text-base font-black text-[var(--primary)]">🏆 西语王者荣耀 10 大排位天梯</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">全局知识库自动按段位调难 · 达到最强王者后无限加星 ★</div>
          </div>
          <button type="button" onclick="document.getElementById('rank-ladder-modal').classList.add('hidden')" class="w-8 h-8 rounded-full bg-[var(--content)] font-black cursor-pointer">✕</button>
        </div>
        <div class="p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <div>当前真实段位：<strong>${info.labelShort}</strong>（历史最高 ${info.bestStars}★）</div>
          ${info.isPreview
            ? `<button type="button" onclick="window.setRankPreviewTier(null); window.openRankLadderModal()" class="px-2.5 py-1 rounded-xl bg-[var(--primary)] text-white font-black cursor-pointer">🔄 恢复自动自适应</button>`
            : '<span class="text-[11px] text-[var(--success)] font-bold">✅ 自动自适应已开启</span>'}
        </div>
        <div class="space-y-1.5">
          ${RANK_TIERS.map(t => {
            const isActual = t.tier === info.actual.tier;
            const isEff = t.tier === info.effective.tier;
            return `
              <div class="p-2.5 rounded-2xl border-2 ${isEff ? 'border-[var(--primary)] bg-[var(--content)]' : 'border-[var(--border)] bg-[var(--card)]'} flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-9 h-9 rounded-xl text-white flex items-center justify-center text-lg shrink-0" style="background:${t.grad}">${t.icon}</span>
                  <div class="min-w-0">
                    <div class="font-black flex items-center gap-1.5 flex-wrap">
                      <span>T${t.tier} ${t.name}</span>
                      <span class="px-1.5 py-0.5 rounded bg-[var(--content)] border border-[var(--border)] text-[10px] font-bold">${t.cefr}</span>
                      ${isActual ? '<span class="px-1.5 py-0.5 rounded bg-[#16a34a] text-white text-[10px]">我的段位</span>' : ''}
                    </div>
                    <div class="text-[11px] text-[var(--muted-foreground)] leading-snug">${t.desc}</div>
                  </div>
                </div>
                <button type="button" onclick="window.setRankPreviewTier(${t.tier}); window.openRankLadderModal()" class="px-2.5 py-1.5 rounded-xl font-bold cursor-pointer shrink-0 ${isEff ? 'bg-[var(--primary)] text-white' : 'bg-[var(--content)] border border-[var(--border)] hover:border-[var(--primary)]'}">${isEff ? '生效中' : '试玩此段'}</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  };

  // ==================== 2. 🔢 超级全能数字盲听引擎（纯数字：基数 1~100万+ · 序数 · 随机小数 · 分数） ====================
  function numToSpanish(n, apocope) {
    n = Math.floor(Math.abs(Number(n) || 0));
    const units = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
    const unitsApo = ['cero','un','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiún','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
    const tens = ['','','veinte','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
    const hundreds = ['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
    if (n < 30) return (apocope ? unitsApo : units)[n];
    if (n < 100) {
      const t = Math.floor(n / 10), u = n % 10;
      if (u === 0) return tens[t];
      return `${tens[t]} y ${(apocope ? unitsApo : units)[u]}`;
    }
    if (n === 100) return 'cien';
    if (n < 1000) {
      const h = Math.floor(n / 100), rem = n % 100;
      return rem === 0 ? hundreds[h] : `${hundreds[h]} ${numToSpanish(rem, apocope)}`;
    }
    if (n < 1000000) {
      const th = Math.floor(n / 1000), rem = n % 1000;
      const thStr = th === 1 ? 'mil' : `${numToSpanish(th, true)} mil`;
      return rem === 0 ? thStr : `${thStr} ${numToSpanish(rem, apocope)}`;
    }
    if (n < 1000000000) {
      const m = Math.floor(n / 1000000), rem = n % 1000000;
      const mStr = m === 1 ? 'un millón' : `${numToSpanish(m, true)} millones`;
      return rem === 0 ? mStr : `${mStr} ${numToSpanish(rem, apocope)}`;
    }
    return String(n);
  }
  window.numToSpanish = numToSpanish;

  function fmtNum(n) {
    return Number(n).toLocaleString('en-US');
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  // Exact RAE Spanish Ordinal generator: 1.º ~ 99.º + 100.º ~ 1,000,000.º (millonésimo)
  const ORD_U = ['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno'];
  const ORD_T = ['','décimo','vigésimo','trigésimo','cuadragésimo','quincuagésimo','sexagésimo','septuagésimo','octogésimo','nonagésimo'];
  const ORD_H = ['','centésimo','ducentésimo','tricentésimo','cuadringentésimo','quingentésimo','sexcentésimo','septingentésimo','octingentésimo','noningentésimo'];
  const ORD_SPECIAL = {
    11: 'undécimo', 12: 'duodécimo',
    1000: 'milésimo', 2000: 'dosmilésimo', 5000: 'cincomilésimo',
    10000: 'diezmilésimo', 50000: 'cincuentamilésimo',
    100000: 'cienmilésimo', 500000: 'quinientosmilésimo',
    1000000: 'millonésimo'
  };

  function ordinalToSpanish(n) {
    if (ORD_SPECIAL[n]) return ORD_SPECIAL[n];
    if (n < 10) return ORD_U[n];
    if (n < 100) {
      const t = Math.floor(n / 10), u = n % 10;
      return u === 0 ? ORD_T[t] : `${ORD_T[t]} ${ORD_U[u]}`;
    }
    if (n < 1000) {
      const h = Math.floor(n / 100), rem = n % 100;
      return rem === 0 ? ORD_H[h] : `${ORD_H[h]} ${ordinalToSpanish(rem)}`;
    }
    return `${numToSpanish(Math.floor(n / 1000), true)}milésimo`;
  }

  function genCardinalQuestion() {
    // Balanced random bands spanning 1 all the way up to 1,000,000+ (millón / millones)!
    const bands = [
      () => randInt(1, 99),
      () => randInt(100, 999),
      () => randInt(1000, 9999),
      () => randInt(10000, 99999),
      () => randInt(100000, 999999),
      () => Math.random() < 0.35 ? 1000000 : randInt(1000000, 9999999)
    ];
    const n = bands[Math.floor(Math.random() * bands.length)]();
    const es = numToSpanish(n);
    const ans = fmtNum(n);
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      const mag = n >= 1000000 ? 100000 : n >= 100000 ? 10000 : n >= 10000 ? 1000 : n >= 1000 ? 100 : n >= 100 ? 10 : 1;
      const steps = [1, -1, 10, -10, mag, -mag, mag * 2, -mag * 2, Math.max(1, Math.floor(mag / 10))];
      const cand = Math.max(1, n + steps[Math.floor(Math.random() * steps.length)]);
      if (cand !== n) distractors.add(fmtNum(cand));
    }
    return {
      catLabel: `1️⃣ 基数词 (1 ～ 百万 millón)`,
      es,
      ans,
      zh: `基数词 ${ans} 读作：${es}${n >= 1000000 ? '（注意：100 万读 un millón，200 万及以上读 millones！）' : n >= 1000 ? '（注意：1000 直接读 mil，绝不加 un！）' : ''}`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  function genOrdinalQuestion() {
    const pickPool = [
      () => randInt(1, 12),
      () => randInt(13, 30),
      () => randInt(31, 99),
      () => [100, 200, 300, 400, 500, 600, 700, 800, 900][randInt(0, 8)] + (Math.random() < 0.5 ? 0 : randInt(1, 29)),
      () => [1000, 2000, 5000, 10000, 50000, 100000, 500000, 1000000][randInt(0, 7)]
    ];
    const n = pickPool[Math.floor(Math.random() * pickPool.length)]();
    const es = ordinalToSpanish(n);
    const ans = `第 ${fmtNum(n)} (${fmtNum(n)}.º)`;
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      let cand;
      if (n >= 1000) {
        const bigs = [100, 500, 1000, 2000, 5000, 10000, 50000, 100000, 500000, 1000000];
        cand = bigs[randInt(0, bigs.length - 1)];
      } else {
        const delta = [1, -1, 2, -2, 10, -10, 100, -100][randInt(0, 7)];
        cand = Math.max(1, n + delta);
      }
      if (cand !== n) distractors.add(`第 ${fmtNum(cand)} (${fmtNum(cand)}.º)`);
    }
    const tip = n === 1 ? '（阳性单数名词前短尾为 primer）' : n === 3 ? '（阳性单数名词前短尾为 tercer）' : n === 1000000 ? '（millonésimo = 第一百万）' : '';
    return {
      catLabel: '🏅 序数词 (1.º ～ 1,000,000.º)',
      es,
      ans,
      zh: `序数词 第 ${fmtNum(n)} 读作：${es}${tip}`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  function genDecimalQuestion() {
    // Integer part random across 0 ~ 1,000,000; decimal part 1~3 random digits!
    const intBands = [
      () => randInt(0, 99),
      () => randInt(100, 999),
      () => randInt(1000, 99999),
      () => randInt(100000, 1000000)
    ];
    const intPart = intBands[Math.floor(Math.random() * intBands.length)]();
    const decLen = randInt(1, 3);
    const leadZero = (decLen >= 2 && Math.random() < 0.3);
    let decStr = '';
    let decEs = '';
    if (decLen === 1) {
      const d = randInt(1, 9);
      decStr = String(d);
      decEs = numToSpanish(d);
    } else if (decLen === 2) {
      if (leadZero) {
        const d = randInt(1, 9);
        decStr = '0' + d;
        decEs = `cero ${numToSpanish(d)}`;
      } else {
        const d = randInt(10, 99);
        decStr = String(d);
        decEs = numToSpanish(d);
      }
    } else {
      if (leadZero) {
        const d = randInt(10, 99);
        decStr = '0' + d;
        decEs = `cero ${numToSpanish(d)}`;
      } else {
        const d = randInt(101, 999);
        decStr = String(d);
        decEs = numToSpanish(d);
      }
    }
    const es = `${numToSpanish(intPart)} coma ${decEs}`;
    const ans = `${fmtNum(intPart)},${decStr}`;
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      const mode = randInt(0, 2);
      if (mode === 0) {
        const rev = decStr.split('').reverse().join('');
        const altDec = rev !== decStr ? rev : String(Math.max(1, (parseInt(decStr, 10) + randInt(1, 15)) % (10 ** decLen))).padStart(decLen, '0');
        distractors.add(`${fmtNum(intPart)},${altDec}`);
      } else if (mode === 1) {
        const step = intPart >= 10000 ? 1000 : intPart >= 100 ? 10 : 1;
        const altInt = Math.max(0, intPart + [step, -step, step * 2][randInt(0, 2)]);
        distractors.add(`${fmtNum(altInt)},${decStr}`);
      } else {
        const altDec = String(randInt(1, (10 ** decLen) - 1)).padStart(decLen, '0');
        distractors.add(`${fmtNum(intPart)},${altDec}`);
      }
    }
    return {
      catLabel: '🔸 小数点 (1~100万 随机小数 coma)',
      es,
      ans,
      zh: `西语小数点读 coma：${ans} = ${es}`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  function fracDenomEs(den, plural) {
    const base = {
      2: 'medio', 3: 'tercio', 4: 'cuarto', 5: 'quinto', 6: 'sexto',
      7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo',
      11: 'onceavo', 12: 'doceavo', 13: 'treceavo', 14: 'catorceavo', 15: 'quinceavo',
      16: 'dieciseisavo', 18: 'dieciochoavo', 20: 'veinteavo', 25: 'veinticincoavo',
      30: 'treintavo', 40: 'cuarentavo', 50: 'cincuentavo', 60: 'sesentavo',
      100: 'centésimo', 1000: 'milésimo', 10000: 'diezmilésimo', 100000: 'cienmilésimo', 1000000: 'millonésimo'
    }[den];
    if (!base) return `${numToSpanish(den)}avo${plural ? 's' : ''}`;
    return plural ? base + 's' : base;
  }

  function genFractionQuestion() {
    const denoms = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 25, 30, 40, 50, 60, 100, 1000, 10000, 100000, 1000000];
    const den = denoms[Math.floor(Math.random() * denoms.length)];
    const maxNum = den <= 10 ? den - 1 : den <= 60 ? Math.min(19, den - 1) : Math.min(999, den - 1);
    const num = randInt(1, Math.max(1, maxNum));
    const numEs = num === 1 ? 'un' : numToSpanish(num, true);
    const es = `${numEs} ${fracDenomEs(den, num > 1)}`;
    const ans = `${fmtNum(num)} / ${fmtNum(den)}`;
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      if (Math.random() < 0.5) {
        const altDen = denoms[randInt(0, denoms.length - 1)];
        const altNum = Math.min(num, Math.max(1, altDen - 1));
        distractors.add(`${fmtNum(altNum)} / ${fmtNum(altDen)}`);
      } else {
        const altNum = Math.max(1, Math.min(den - 1, num + [1, -1, 2, -2, 10][randInt(0, 4)]));
        distractors.add(`${fmtNum(altNum)} / ${fmtNum(den)}`);
      }
    }
    const rule = den === 2 ? '分母 2 用 medio' : den === 3 ? '分母 3 用 tercio' : den <= 10 ? '分母 4–10 用序数词' : den < 100 ? '分母 11–99 加后缀 -avo(s)' : '整百/千/万/百万用 centésimo / milésimo / millonésimo';
    return {
      catLabel: '🍕 分数 (随机分数 · 含百万分位)',
      es,
      ans,
      zh: `分数 ${ans} 读作：${es}（规则：${rule}）`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  function genDateQuestion() {
    const weekdays = [
      ['lunes', '周一'], ['martes', '周二'], ['miércoles', '周三'],
      ['jueves', '周四'], ['viernes', '周五'], ['sábado', '周六'], ['domingo', '周日']
    ];
    const months = [
      ['enero', 1, 31], ['febrero', 2, 28], ['marzo', 3, 31], ['abril', 4, 30],
      ['mayo', 5, 31], ['junio', 6, 30], ['julio', 7, 31], ['agosto', 8, 31],
      ['septiembre', 9, 30], ['octubre', 10, 31], ['noviembre', 11, 30], ['diciembre', 12, 31]
    ];
    const year = randInt(1960, 2035);
    const mIdx = randInt(0, 11);
    const [mEs, mNum, mMax] = months[mIdx];
    const day = randInt(1, mMax);
    const dt = new Date(year, mNum - 1, day);
    const wdIdx = (dt.getDay() + 6) % 7; // 0=Mon .. 6=Sun
    const [wdEs, wdZh] = weekdays[wdIdx];
    const dayEs = day === 1 ? (Math.random() < 0.5 ? 'uno' : 'primero') : numToSpanish(day);
    const es = `el ${wdEs} ${dayEs} de ${mEs} de ${numToSpanish(year)}`;
    const ans = `${year}年${mNum}月${day}日（${wdZh}）`;
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      const mode = randInt(0, 3);
      let y2 = year, m2 = mNum, d2 = day, w2 = wdZh;
      if (mode === 0) {
        w2 = weekdays[(wdIdx + [1, 2, 5, 6][randInt(0, 3)]) % 7][1];
      } else if (mode === 1) {
        d2 = Math.max(1, Math.min(mMax, day + [1, -1, 2, -2, 10, -10][randInt(0, 5)]));
      } else if (mode === 2) {
        m2 = months[(mIdx + [1, 2, 11][randInt(0, 2)]) % 12][1];
      } else {
        y2 = Math.max(1960, Math.min(2035, year + [1, -1, 10, -10][randInt(0, 3)]));
      }
      distractors.add(`${y2}年${m2}月${d2}日（${w2}）`);
    }
    return {
      catLabel: '📅 星期 · 年月日 (具体日期)',
      es,
      ans,
      zh: `西语日期结构「el + 星期 + 日 + de + 月 + de + 年」：${es} = ${ans}`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  function genTimeQuestion() {
    const h24 = randInt(0, 23);
    const minsPool = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const min = minsPool[randInt(0, minsPool.length - 1)];
    const pad = n => String(n).padStart(2, '0');
    const dispHourForPeriod = h => {
      if (h === 0) return { h12: 12, periodEs: 'de la madrugada', periodZh: '凌晨' };
      if (h < 6) return { h12: h, periodEs: 'de la madrugada', periodZh: '凌晨' };
      if (h < 12) return { h12: h, periodEs: 'de la mañana', periodZh: '上午' };
      if (h === 12) return { h12: 12, periodEs: 'del mediodía', periodZh: '中午' };
      if (h < 20) return { h12: h - 12, periodEs: 'de la tarde', periodZh: '下午' };
      return { h12: h - 12, periodEs: 'de la noche', periodZh: '晚上' };
    };
    const info = dispHourForPeriod(h24);
    const useMenos = min > 30;
    const spokenH24 = useMenos ? (h24 + 1) % 24 : h24;
    const spokenH12 = spokenH24 % 12 === 0 ? 12 : spokenH24 % 12;
    const verb = spokenH12 === 1 ? 'Es la una' : `Son las ${numToSpanish(spokenH12)}`;
    let minEs = '';
    if (min === 0) minEs = ' en punto';
    else if (min === 15) minEs = ' y cuarto';
    else if (min === 30) minEs = ' y media';
    else if (min === 45) minEs = ' menos cuarto';
    else if (min < 30) minEs = ` y ${numToSpanish(min)}`;
    else minEs = ` menos ${numToSpanish(60 - min)}`;

    const es = `${verb}${minEs} ${info.periodEs}`;
    const ans = `${pad(h24)}:${pad(min)}（${info.periodZh} ${info.h12}:${pad(min)}）`;
    const distractors = new Set([ans]);
    let tries = 0;
    while (distractors.size < 4 && tries < 60) {
      tries++;
      const mode = randInt(0, 2);
      let ah = h24, am = min;
      if (mode === 0) {
        am = minsPool[randInt(0, minsPool.length - 1)];
      } else if (mode === 1) {
        ah = (h24 + [1, 23, 12, 2][randInt(0, 3)]) % 24;
      } else {
        ah = (h24 + (useMenos ? 1 : 23)) % 24;
        am = (60 - min) % 60;
      }
      const ai = dispHourForPeriod(ah);
      distractors.add(`${pad(ah)}:${pad(am)}（${ai.periodZh} ${ai.h12}:${pad(am)}）`);
    }
    const tip = useMenos
      ? `超过 30 分常用「下一整点 + menos + 差的分钟数」（如 menos cuarto = 差一刻）`
      : min === 15 ? `y cuarto = 过一刻（15分）` : min === 30 ? `y media = 半（30分）` : `整点用 en punto，1点用单数 Es la una`;
    return {
      catLabel: '🕒 具体时间 (24小时 · 时刻表达)',
      es,
      ans,
      zh: `${es} = ${ans}（${tip}）`,
      opts: Array.from(distractors).sort(() => Math.random() - 0.5)
    };
  }

  let superLisCat = 'mix'; // 'mix' | 'cardinal' | 'ordinal' | 'decimal' | 'fraction' | 'date' | 'time'
  let superLisScore = 0;
  let superLisLocked = false;
  let superLisCur = null;

  function pickSuperListenQ() {
    let cat = superLisCat;
    if (cat === 'mix' || cat === 'sentence') {
      const cats = ['cardinal', 'ordinal', 'decimal', 'fraction', 'date', 'time'];
      cat = cats[Math.floor(Math.random() * cats.length)];
    }
    if (cat === 'cardinal') return genCardinalQuestion();
    if (cat === 'ordinal') return genOrdinalQuestion();
    if (cat === 'decimal') return genDecimalQuestion();
    if (cat === 'date') return genDateQuestion();
    if (cat === 'time') return genTimeQuestion();
    return genFractionQuestion();
  }

  window.renderSuperListenTrainer = function () {
    const stage = document.getElementById('listen-stage');
    if (!stage) return;
    superLisLocked = false;
    superLisCur = pickSuperListenQ();
    const it = superLisCur;
    const scEl = document.getElementById('lis-score');
    if (scEl) scEl.textContent = superLisScore;
    const tagEl = document.getElementById('lis-lvl-tag');
    if (tagEl) tagEl.textContent = '🔢 全范围数字·日期·时间盲听（1 ～ 百万级随机）';

    const cats = [
      { id: 'mix', label: '🎯 全能混考' },
      { id: 'cardinal', label: '1️⃣ 基数词 (1~百万)' },
      { id: 'ordinal', label: '🏅 序数词' },
      { id: 'decimal', label: '🔸 小数点' },
      { id: 'fraction', label: '🍕 分数' },
      { id: 'date', label: '📅 星期·年月日' },
      { id: 'time', label: '🕒 具体时间' }
    ];
    stage.innerHTML = `
      <div class="flex flex-wrap justify-center gap-1.5 pb-2 border-b border-[var(--border)] text-[11px] font-extrabold">
        ${cats.map(c => `<button type="button" onclick="window._setSuperLisCat('${c.id}')" class="px-2.5 py-1 rounded-xl border cursor-pointer ${superLisCat === c.id ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--card)] border-[var(--border)]'}">${c.label}</button>`).join('')}
      </div>
      <span class="inline-block px-2.5 py-0.5 rounded-full bg-[var(--card)] border border-[var(--border)] text-xs font-extrabold text-[var(--primary)]">${it.catLabel}</span>
      <div class="py-2 flex flex-col items-center gap-2">
        <button type="button" onclick="speakES('${escJs(it.es)}')" class="tap-card px-6 py-3.5 rounded-2xl duo-btn text-sm font-black shadow cursor-pointer">🔊 点我盲听西语数字 / 日期 / 时间</button>
        <span class="text-[11px] text-[var(--muted-foreground)]">涵盖：基数词(1~百万) · 序数词 · 随机小数点 · 分数 · 星期年月日 · 具体时间！</span>
      </div>
      <div id="super-lis-opts" class="grid grid-cols-2 gap-2">
        ${it.opts.map(o => `<button type="button" onclick="window._pickSuperLis(this, '${escJs(o)}')" class="tap-card p-3 rounded-2xl bg-[var(--card)] border-2 border-[var(--border)] hover:border-[var(--primary)] text-xs sm:text-sm font-extrabold cursor-pointer">${escHtml(o)}</button>`).join('')}
      </div>
      <div id="super-lis-fb" class="hidden p-3 rounded-xl bg-[var(--card)] border text-xs text-left leading-relaxed"></div>
    `;
    if (window.AntiAiTimer) {
      window.AntiAiTimer.start('listen-stage', 22, (reason) => {
        if (superLisLocked || !superLisCur) return;
        superLisLocked = true;
        const curIt = superLisCur;
        const fb = document.getElementById('super-lis-fb');
        if (fb) {
          fb.classList.remove('hidden');
          fb.style.borderColor = 'var(--error)';
          fb.innerHTML = `${reason === 'tab' ? '🚨 检测到切屏！' : '⏰ 时间到！'}西语原文：<strong>${escHtml(curIt.es)}</strong>（正解：<strong>${escHtml(curIt.ans)}</strong>）<br>🇨🇳 ${escHtml(curIt.zh)}`;
        }
        playSfx('err');
        if (window.recordWeakMistake) window.recordWeakMistake('lis_' + curIt.es, curIt.es, curIt.ans, curIt.zh, 'listen');
        if (window.AntiAiTimer && window.AntiAiTimer.showWrongReview) {
          window.AntiAiTimer.showWrongReview({ q: curIt.catLabel, chosen: '超时未选', ans: `${curIt.ans}（${curIt.es}）`, exp: curIt.zh, tts: curIt.es }, () => window.renderSuperListenTrainer());
        }
      }, '数字盲听限时');
    }
  };
  window._setSuperLisCat = c => { superLisCat = c; window.renderSuperListenTrainer(); };
  window._pickSuperLis = (btn, picked) => {
    if (superLisLocked || !superLisCur) return;
    superLisLocked = true;
    if (window.AntiAiTimer) window.AntiAiTimer.stop();
    const it = superLisCur;
    const fb = document.getElementById('super-lis-fb');
    if (fb) fb.classList.remove('hidden');
    if (picked === it.ans) {
      superLisScore++; addXP(8); playSfx('ok');
      btn.style.background = 'var(--success)'; btn.style.color = '#fff'; btn.style.borderColor = 'var(--success)';
      if (fb) { fb.style.borderColor = 'var(--success)'; fb.innerHTML = `✅ 盲听命中！西语原文：<strong>${escHtml(it.es)}</strong><br>🇨🇳 ${escHtml(it.zh)}`; }
      if (superLisScore >= 5) markGameStar('listen');
      const scEl = document.getElementById('lis-score');
      if (scEl) scEl.textContent = superLisScore;
      setTimeout(() => { window.renderSuperListenTrainer(); }, 1600);
    } else {
      playSfx('err');
      btn.style.borderColor = 'var(--error)'; btn.classList.add('anim-shake');
      if (window.recordWeakMistake) window.recordWeakMistake('lis_' + it.es, it.es, it.ans, it.zh, 'listen');
      if (fb) { fb.style.borderColor = 'var(--error)'; fb.innerHTML = `❌ 原文是 <strong>${escHtml(it.es)}</strong>（正解：<strong>${escHtml(it.ans)}</strong>）<br>🇨🇳 ${escHtml(it.zh)}`; }
      const scEl = document.getElementById('lis-score');
      if (scEl) scEl.textContent = superLisScore;
      if (window.AntiAiTimer && window.AntiAiTimer.showWrongReview) {
        window.AntiAiTimer.showWrongReview({ q: it.catLabel, chosen: picked, ans: `${it.ans}（${it.es}）`, exp: it.zh, tts: it.es }, () => window.renderSuperListenTrainer());
      } else {
        setTimeout(() => { window.renderSuperListenTrainer(); }, 1900);
      }
    }
  };

  // ==================== 3. 🎯 百科图鉴内嵌「人体实图听音点穴测试」 ====================
  let atlasBodyQuizTarget = null;
  let atlasBodyQuizScore = 0;

  window.renderAtlasBodyQuiz = function () {
    const box = document.getElementById('body-view-quiz');
    if (!box) return;
    const parts = window.BODY_PARTS || [];
    if (!atlasBodyQuizTarget && parts.length) {
      atlasBodyQuizTarget = parts[Math.floor(Math.random() * parts.length)];
    }
    const tgt = atlasBodyQuizTarget || { id: 'espalda', es: 'la espalda', zh: '后背' };
    box.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
        <div class="lg:col-span-6 p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
          <div class="grid grid-cols-2 text-center font-bold text-[var(--muted-foreground)]"><span>👤 正面</span><span>🔄 背面（后背）</span></div>
          <svg id="atlas-bq-svg" viewBox="0 0 960 1118" class="w-full max-w-[350px] mx-auto h-auto select-none rounded-xl bg-white p-1 border border-[var(--border)]">
            <image href="assets/body_front_back.png" x="0" y="0" width="960" height="1118" />
            <g id="atlas-bq-dots"></g>
          </svg>
        </div>
        <div class="lg:col-span-6 space-y-3">
          <div class="p-4 rounded-2xl bg-[var(--content)] border-2 border-[var(--primary)]/40 space-y-2.5 text-center">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)] text-white font-black">🎯 百科实图听音点穴</span>
              <span class="font-mono font-black text-[var(--success)]">已点对 ${atlasBodyQuizScore} 处</span>
            </div>
            <div class="text-sm font-black">听西语，在左侧正/背面人体实图上点出对应圆点！</div>
            <div class="text-lg font-black text-[var(--primary)]">Tócate ${escHtml(tgt.es.split(' / ')[0])}</div>
            <div class="flex justify-center gap-2">
              <button type="button" onclick="speakES('Tócate ${escJs(tgt.es.split(' / ')[0])}')" class="px-4 py-2 rounded-xl duo-btn font-black cursor-pointer">🔊 听指令 (0.5×)</button>
              <button type="button" onclick="window._nextAtlasBodyQuiz()" class="px-3 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">⏭️ 换一部位</button>
            </div>
            <div id="atlas-bq-fb" class="hidden p-2.5 rounded-xl bg-[var(--card)] border font-bold"></div>
          </div>
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-[var(--muted-foreground)] leading-relaxed">
            💡 <strong>为什么放在百科图鉴？</strong>人体部位是集中词汇图谱，边查「正/背面全身」与「五官放大」，边切换本页「🎯 听音点穴测试」，学完立刻实战检验！
          </div>
        </div>
      </div>
    `;
    const dots = document.getElementById('atlas-bq-dots');
    parts.forEach(p => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'body-hotspot');
      g.innerHTML = `<circle cx="${p.x}" cy="${p.y}" r="22" fill="#c84b2c" opacity="0.88" stroke="#fff" stroke-width="5"/>`;
      g.addEventListener('click', () => {
        const fb = document.getElementById('atlas-bq-fb');
        if (fb) fb.classList.remove('hidden');
        if (p.id === tgt.id) {
          atlasBodyQuizScore++; addXP(6); playSfx('ok');
          if (fb) { fb.style.borderColor = 'var(--success)'; fb.innerHTML = `✅ 点穴精准！<strong>${escHtml(p.es)}</strong> = ${escHtml(p.zh)}`; }
          setTimeout(() => window._nextAtlasBodyQuiz(), 1100);
        } else {
          playSfx('err');
          if (fb) { fb.style.borderColor = 'var(--error)'; fb.innerHTML = `❌ 你点的是 <strong>${escHtml(p.es)} (${escHtml(p.zh)})</strong>，再找找 ${escHtml(tgt.es.split(' / ')[0])}！`; }
        }
      });
      dots.appendChild(g);
    });
  };
  window._nextAtlasBodyQuiz = () => {
    const parts = window.BODY_PARTS || [];
    if (parts.length) atlasBodyQuizTarget = parts[Math.floor(Math.random() * parts.length)];
    window.renderAtlasBodyQuiz();
  };

  // ==================== 4. 🗣️ 闯关每课内嵌「说 · 实景互动对话 RPG」引擎 ====================
  let unitDlgStep = 0;
  let unitDlgUid = '';
  let unitDlgScore = 0;

  function buildLessonDialogue(u, lvl, idx) {
    const rpgs = (window.RPG_SCENARIOS_ALL || []).filter(s => s.level === lvl);
    const titleLow = ((u.title || '') + ' ' + (u.zh || '')).toLowerCase();
    // Smart thematic match against rich RPG_SCENARIOS_ALL first!
    let matched = null;
    if (titleLow.includes('医') || titleLow.includes('病') || titleLow.includes('salud') || titleLow.includes('cuerpo')) matched = rpgs.find(s => s.title.includes('看病') || s.title.includes('药'));
    else if (titleLow.includes('餐') || titleLow.includes('食') || titleLow.includes('comida') || titleLow.includes('mesa')) matched = rpgs.find(s => s.title.includes('餐') || s.title.includes('咖啡'));
    else if (titleLow.includes('购') || titleLow.includes('衣') || titleLow.includes('ropa') || titleLow.includes('tienda')) matched = rpgs.find(s => s.title.includes('购') || s.title.includes('衣'));
    else if (titleLow.includes('路') || titleLow.includes('城') || titleLow.includes('ciudad') || titleLow.includes('casa')) matched = rpgs.find(s => s.title.includes('问路') || s.title.includes('租房') || s.title.includes('地铁'));
    else if (titleLow.includes('招呼') || titleLow.includes('你好') || titleLow.includes('hola') || titleLow.includes('presenta')) matched = rpgs.find(s => s.title.includes('初见') || s.title.includes('自我'));

    if (matched && matched.turns && matched.turns.length) {
      return {
        title: matched.title,
        npc: matched.npc || '🇪🇸 马德里本地伙伴',
        steps: matched.turns.map(t => ({
          npcEs: t.npcEs || t.npc || t.es,
          npcZh: t.npcZh || t.zh,
          opts: (t.opts || []).map(o => ({
            es: o.es || o.text,
            zh: o.zh || '',
            ok: Boolean(o.ok || o.good),
            fb: o.fb || o.tip || (o.ok || o.good ? '¡Perfecto! 地道满分！' : '再试一下更地道的表达吧！')
          }))
        }))
      };
    }

    // Synthesize a tailored 2-turn interactive dialogue directly from this unit's vocab + audio!
    const v0 = (u.vocab && u.vocab[0]) || { es: '¡Hola! Mucho gusto.', zh: '你好！很高兴认识你。' };
    const v1 = (u.vocab && u.vocab[1]) || { es: 'Muchas gracias, muy amable.', zh: '非常感谢，你真热心。' };
    const v2 = (u.vocab && u.vocab[2]) || { es: '¿Puedes repetir más despacio?', zh: '你能说慢一点吗？' };
    const a0 = (u.audio && u.audio[0]) || null;
    return {
      title: `🗣️ 本课实景演练 · ${u.zh.split(/[：:]/)[0]}`,
      npc: lvl === 'A1' ? '🇪🇸 马德里同学 Carlos' : '🇪🇸 马德里房东/店长 Lucía',
      steps: [
        {
          npcEs: a0 ? a0.es : `¡Hola! Hoy practicamos "${u.title}". ¿Cómo dices "${v0.zh}" en español?`,
          npcZh: a0 ? a0.zh : `嗨！今天我们演练本课主题《${u.zh}》。“${v0.zh}”用地道西语怎么说？`,
          opts: [
            { es: v0.es, zh: v0.zh, ok: true, fb: `¡Perfecto! 非常地道：${v0.es}（${v0.zh}）！` },
            { es: v2.es, zh: v2.zh, ok: false, fb: `这句意思是“${v2.zh}”，本轮应该用 ${v0.es} 哦~` }
          ]
        },
        {
          npcEs: `¡Genial! Y si quieres decir "${v1.zh}", ¿qué respondes ahora?`,
          npcZh: `太棒了！那现在轮到你开口表达“${v1.zh}”，你会怎么回复？`,
          opts: [
            { es: v1.es, zh: v1.zh, ok: true, fb: `¡Bravo! 本课实景口语过关：${v1.es}！` },
            { es: 'No sé nada, adiós.', zh: '我什么都不知道，再见。', ok: false, fb: '别溜呀！用本课核心表达更有礼貌：' + v1.es }
          ]
        }
      ]
    };
  }

  window.renderUnitDialogueStep = function (u, lvl, idx, stepDone) {
    if (unitDlgUid !== u.id) { unitDlgUid = u.id; unitDlgStep = 0; unitDlgScore = 0; }
    const sc = buildLessonDialogue(u, lvl, idx);
    const steps = sc.steps || [];
    const finished = unitDlgStep >= steps.length;
    const cur = steps[Math.min(unitDlgStep, steps.length - 1)];

    return `
      <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)] text-white font-black">🗣️ Step ③ · 说 · 本课实景互动对话</span>
            <div class="text-sm font-black mt-1">${escHtml(sc.title)}</div>
          </div>
          <span class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] font-mono font-bold">轮次 ${Math.min(unitDlgStep + 1, steps.length)}/${steps.length}</span>
        </div>

        ${finished ? `
          <div class="p-5 rounded-2xl bg-[#dcfce7] border-2 border-[#16a34a] text-center space-y-2.5">
            <div class="text-3xl">🎤🎉</div>
            <div class="text-base font-black text-[#15803d]">本课实景互动对话顺利通关！</div>
            <div class="text-[var(--muted-foreground)]">听、说已打通！还可以去游戏大厅的「🗣️ 自由实景对话 RPG」自由畅聊更多马德里生活场景。</div>
            <div class="flex justify-center gap-2 pt-1">
              <button type="button" onclick="window._resetUnitDlg('${u.id}')" class="px-3 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🔄 再练一遍</button>
              <button type="button" onclick="if(!getUnitDoneSteps('${u.id}').includes(3)) toggleUnitStep('${u.id}', 3); activeLessonStep=4; renderLessonDetail('${u.id}')" class="px-4 py-2 rounded-xl duo-btn-green font-black cursor-pointer">✍️ 进入 Step ④ 写（真题闯关）→</button>
            </div>
          </div>
        ` : `
          <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div class="space-y-1">
                <div class="font-black text-[var(--primary)]">${escHtml(sc.npc || '🇪🇸 马德里本地伙伴')} 说：</div>
                <div class="text-sm font-black">${escHtml(cur.npcEs || cur.es)}</div>
                <div class="text-[var(--muted-foreground)]">🇨🇳 ${escHtml(cur.npcZh || cur.zh)}</div>
              </div>
              <button type="button" onclick="speakES('${escJs(cur.npcEs || cur.es)}')" class="px-3 py-1.5 rounded-xl duo-btn font-black cursor-pointer shrink-0">🔊 0.5×</button>
            </div>
            <div class="pt-2 border-t border-[var(--border)] space-y-2">
              <div class="font-bold text-[var(--muted-foreground)]">👇 轮到你开口回复（点击选项并大声跟读！）：</div>
              ${(cur.opts || []).map((o, oi) => `
                <button type="button" onclick="window._pickUnitDlg('${u.id}', ${oi}, ${o.ok ? 'true' : 'false'}, '${escJs(o.es)}', '${escJs(o.fb || (o.ok ? '回答地道！' : '再试一次！'))}')" class="w-full tap-card p-3 rounded-2xl bg-[var(--card)] border-2 border-[var(--border)] hover:border-[var(--primary)] text-left cursor-pointer space-y-0.5">
                  <div class="font-extrabold text-[var(--foreground)]">🗣️ ${escHtml(o.es)}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)]">🇨🇳 ${escHtml(o.zh)}</div>
                </button>
              `).join('')}
            </div>
            <div id="unit-dlg-fb" class="hidden p-3 rounded-xl bg-[var(--card)] border font-bold"></div>
          </div>
        `}

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <button type="button" onclick="toggleUnitStep('${u.id}', 3)" class="flex-1 py-2.5 rounded-2xl font-extrabold cursor-pointer ${stepDone ? 'bg-[var(--success)] text-white' : 'bg-[var(--primary)] text-[var(--primary-foreground)]'}">
            ${stepDone ? '✅ Step ③（说）已达标 (75%)' : '✅ 标记 Step ③（说）已过关 (+15 XP)'}
          </button>
          <button type="button" onclick="activeLessonStep=4; renderLessonDetail('${u.id}')" class="px-4 py-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] font-extrabold cursor-pointer">去 Step ④ 写 →</button>
        </div>
      </div>
    `;
  };
  window._resetUnitDlg = uid => { unitDlgStep = 0; renderLessonDetail(uid); };
  window._pickUnitDlg = (uid, oi, ok, es, fbText) => {
    const fb = document.getElementById('unit-dlg-fb');
    if (fb) fb.classList.remove('hidden');
    speakES(es);
    if (ok) {
      playSfx('ok'); addXP(10); unitDlgScore++;
      if (fb) { fb.style.borderColor = 'var(--success)'; fb.innerHTML = `✅ ${escHtml(fbText)}`; }
      setTimeout(() => { unitDlgStep++; renderLessonDetail(uid); }, 1100);
    } else {
      playSfx('err');
      if (fb) { fb.style.borderColor = 'var(--error)'; fb.innerHTML = `❌ ${escHtml(fbText)}`; }
    }
  };

  // ==================== 5. 🎧 STEP ② PER-LESSON INTERACTIVE BLIND LISTENING QUIZ (ALL A1 & A2 UNITS!) ====================
  const unitListenState = {}; // uid -> { items, idx, score, locked }
  function stripAccents(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¡!¿?.,;:()"]/g, '').replace(/\s+/g, ' ').trim();
  }
  function cleanEsTarget(raw) {
    return String(raw || '').split(' / ')[0].split('（')[0].split(' (')[0].replace(/^[0-9.º]+\s*/, '').trim();
  }
  function buildUnitCorePairs(u, lvl) {
    const pairs = [];
    const seen = new Set();
    const pushPair = (es, zh, note) => {
      const cEs = cleanEsTarget(es);
      const cZh = String(zh || '').trim();
      if (!cEs || !cZh || cEs.length < 2 || cEs.length > 52) return;
      const k = cEs.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      pairs.push({ es: cEs, zh: cZh, note: note || '' });
    };
    (u.audio || []).forEach(a => pushPair(a.es, a.zh, a.note));
    (u.vocab || []).forEach(v => pushPair(v.es, v.zh, '本课核心词汇'));
    if (u.refTable && Array.isArray(u.refTable.items)) {
      u.refTable.items.slice(0, 8).forEach(it => pushPair(it.es, it.zh, u.refTable.title));
    }
    // Pull matching Obsidian cards if unit has < 4 items
    if (pairs.length < 4 && window.OBSIDIAN_VAULT_DATA && Array.isArray(window.OBSIDIAN_VAULT_DATA.decks)) {
      const decks = window.OBSIDIAN_VAULT_DATA.decks.filter(d =>
        (u.obsidianDecks || []).some(dn => (d.title || d.name || '').includes(dn)) || d.level === lvl
      );
      decks.forEach(d => {
        (d.cards || []).slice(0, 6).forEach(c => {
          if (c.tts && c.q) pushPair(c.tts, c.q.replace(/^[A-Z0-9]+｜/, '').slice(0, 28), d.title || d.name);
        });
      });
    }
    // Final fallback from Encyclopedia
    if (pairs.length < 4) {
      (window.ENCYCLOPEDIA_ITEMS || []).filter(x => (x.level || '').includes(lvl)).slice(0, 6).forEach(x => pushPair(x.es, x.zh, '全库扩展'));
    }
    return pairs;
  }

  window.renderUnitBlindListenQuiz = function (u, lvl) {
    if (!unitListenState[u.id]) {
      const pairs = buildUnitCorePairs(u, lvl);
      const chosen = pairs.slice(0, 4);
      const globalZh = (window.ENCYCLOPEDIA_ITEMS || []).map(x => x.zh).filter(Boolean);
      const items = chosen.map(item => {
        const dists = pairs.filter(p => p.zh !== item.zh).map(p => p.zh);
        while (dists.length < 3) {
          const g = globalZh[Math.floor(Math.random() * globalZh.length)] || '你好，请问去车站怎么走？';
          if (g !== item.zh && !dists.includes(g)) dists.push(g);
        }
        return { ...item, opts: [item.zh, ...dists.slice(0, 3)].sort(() => Math.random() - 0.5) };
      });
      unitListenState[u.id] = { items, idx: 0, score: 0, locked: false };
    }
    const st = unitListenState[u.id];
    const total = st.items.length;
    if (!total) return '';
    const done = st.idx >= total;
    const cur = st.items[Math.min(st.idx, total - 1)];

    return `
      <div id="unit-blind-quiz-${u.id}" class="p-3.5 rounded-2xl bg-[var(--content)] border-2 border-[var(--primary)]/35 space-y-3 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)] text-white font-black">🎧 本课互动盲听小测</span>
          <span class="font-mono font-bold text-[var(--primary)]">${Math.min(st.idx + 1, total)}/${total} · 命中 ${st.score}</span>
        </div>
        ${done ? `
          <div class="p-3.5 rounded-xl bg-[#dcfce7] border border-[#16a34a] text-center space-y-2">
            <div class="text-sm font-black text-[#15803d]">🎉 本课盲听小测完成！命中 ${st.score}/${total} 题！</div>
            <button type="button" onclick="window._resetUnitListen('${u.id}')" class="px-3.5 py-1.5 rounded-xl duo-btn-ghost font-bold cursor-pointer">🔄 再盲听一遍</button>
          </div>
        ` : `
          <div class="text-center space-y-2 py-1">
            <button type="button" onclick="speakES('${escJs(cur.es)}')" class="tap-card px-5 py-2.5 rounded-2xl duo-btn font-black text-xs sm:text-sm cursor-pointer">🔊 点我盲听本课语音（0.5× 慢速）</button>
            <div class="text-[11px] text-[var(--muted-foreground)]">先盲听发音，选出对应中文含义，选后揭晓西语原文！</div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${cur.opts.map(o => `
              <button type="button" onclick="window._pickUnitListen('${u.id}', this, '${escJs(o)}')" class="tap-card p-2.5 rounded-xl bg-[var(--card)] border-2 border-[var(--border)] hover:border-[var(--primary)] font-bold text-left cursor-pointer">${escHtml(o)}</button>
            `).join('')}
          </div>
          <div id="unit-lis-fb-${u.id}" class="hidden p-2.5 rounded-xl bg-[var(--card)] border font-bold leading-relaxed"></div>
        `}
      </div>
    `;
  };
  window._resetUnitListen = uid => { delete unitListenState[uid]; renderLessonDetail(uid); };
  window._pickUnitListen = (uid, btn, picked) => {
    const st = unitListenState[uid];
    if (!st || st.locked) return;
    st.locked = true;
    const cur = st.items[st.idx];
    const fb = document.getElementById('unit-lis-fb-' + uid);
    if (fb) fb.classList.remove('hidden');
    if (picked === cur.zh) {
      st.score++; addXP(8); playSfx('ok');
      btn.style.background = 'var(--success)'; btn.style.color = '#fff'; btn.style.borderColor = 'var(--success)';
      if (fb) { fb.style.borderColor = 'var(--success)'; fb.innerHTML = `✅ 听懂了！西语原文：<strong>${escHtml(cur.es)}</strong>（🇨🇳 ${escHtml(cur.zh)}）`; }
    } else {
      playSfx('err');
      btn.style.borderColor = 'var(--error)'; btn.classList.add('anim-shake');
      if (window.recordWeakMistake) window.recordWeakMistake('ulis_' + cur.es, cur.es, cur.zh, '来自闯关盲听易错', 'listen');
      if (fb) { fb.style.borderColor = 'var(--error)'; fb.innerHTML = `❌ 原文是 <strong>${escHtml(cur.es)}</strong> → <strong>${escHtml(cur.zh)}</strong>`; }
    }
    setTimeout(() => { st.locked = false; st.idx++; renderLessonDetail(uid); }, 1450);
  };

  // ==================== 6. ✍️ STEP ④ PER-LESSON SPANISH SPELLING & ACCENT KEYBOARD DRILL ====================
  const unitSpellState = {}; // uid -> { items, idx, okCount, hintUsed }
  const ES_ACCENT_KEYS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'];

  window.renderUnitWritingSpellBox = function (u, lvl) {
    if (!unitSpellState[u.id]) {
      // Pick concise, pure spellable Spanish words/phrases (no grammar "+ inf." shorthand!) from this unit
      const raw = buildUnitCorePairs(u, lvl)
        .map(p => ({ ...p, es: p.es.replace(/\s*\+\s*[^,;]+$/g, '').trim() }))
        .filter(p => p.es.length >= 2 && p.es.length <= 28 && !/[+=]/.test(p.es));
      const items = (raw.length ? raw : [{ es: 'buenos días', zh: '早上好' }, { es: 'gracias', zh: '谢谢' }]).slice(0, 4);
      unitSpellState[u.id] = { items, idx: 0, okCount: 0, hintUsed: false };
    }
    const st = unitSpellState[u.id];
    const total = st.items.length;
    const done = st.idx >= total;
    const cur = st.items[Math.min(st.idx, total - 1)];
    const inputId = `unit-spell-inp-${u.id}`;

    return `
      <div class="card-elevated rounded-3xl p-4 sm:p-5 space-y-3 text-xs border-2 border-[var(--primary)]/30">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-[var(--primary)] text-white font-black">✍️ 写 · 本课西语手写拼写打卡</span>
            <div class="text-[11px] text-[var(--muted-foreground)] mt-0.5">看中文 + 听 0.5× 发音，亲手拼出本课核心西语（附重音符号快捷键盘！）</div>
          </div>
          <span class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] font-mono font-bold text-[var(--primary)]">${Math.min(st.idx + 1, total)}/${total} · 拼对 ${st.okCount}</span>
        </div>

        ${done ? `
          <div class="p-4 rounded-2xl bg-[#dcfce7] border-2 border-[#16a34a] text-center space-y-2">
            <div class="text-base font-black text-[#15803d]">✍️🏆 本课核心词拼写全部通关！（拼对 ${st.okCount}/${total}）</div>
            <div class="text-[var(--muted-foreground)]">听说读写四项全能！继续完成下方练习册真题即可点亮 100% 金星~</div>
            <button type="button" onclick="window._resetUnitSpell('${u.id}')" class="px-4 py-1.5 rounded-xl duo-btn-ghost font-bold cursor-pointer">🔄 再拼一遍巩固</button>
          </div>
        ` : `
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div class="text-[11px] text-[var(--muted-foreground)]">请拼写出对应西语：</div>
                <div class="text-base font-black text-[var(--foreground)] mt-0.5">🇨🇳 ${escHtml(cur.zh)}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="speakES('${escJs(cur.es)}')" class="px-2.5 py-1.5 rounded-xl duo-btn font-black cursor-pointer">🔊 听读</button>
                <button type="button" onclick="window._spellHint('${u.id}')" class="px-2.5 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] font-bold cursor-pointer">💡 提示</button>
              </div>
            </div>

            <input id="${inputId}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              placeholder="在此输入西语拼写（可点下方重音键）…"
              onkeydown="if(event.key==='Enter'){event.preventDefault();window._checkUnitSpell('${u.id}');}"
              class="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card)] border-2 border-[var(--border)] focus:border-[var(--primary)] focus:outline-none text-sm font-black text-[var(--primary)]"/>

            <!-- Spanish Special Accented Character Soft Keyboard -->
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] font-bold text-[var(--muted-foreground)] mr-0.5">重音键盘:</span>
              ${ES_ACCENT_KEYS.map(ch => `
                <button type="button" onclick="window._insEsChar('${inputId}', '${ch}')" class="w-8 h-8 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] font-black text-sm text-[var(--primary)] shadow-sm cursor-pointer flex items-center justify-center">${ch}</button>
              `).join('')}
            </div>

            <div class="flex items-center gap-2">
              <button type="button" onclick="window._checkUnitSpell('${u.id}')" class="flex-1 py-2.5 rounded-xl duo-btn-green font-black text-xs sm:text-sm cursor-pointer">✅ 提交批改拼写</button>
              <button type="button" onclick="window._skipUnitSpell('${u.id}')" class="px-3 py-2.5 rounded-xl duo-btn-ghost font-bold cursor-pointer">👀 看答案跳过</button>
            </div>
            <div id="unit-spell-fb-${u.id}" class="hidden p-2.5 rounded-xl bg-[var(--card)] border font-bold leading-relaxed"></div>
          </div>
        `}
      </div>
    `;
  };

  window._insEsChar = (inputId, ch) => {
    const el = document.getElementById(inputId);
    if (!el) return;
    const s = el.selectionStart != null ? el.selectionStart : el.value.length;
    const e = el.selectionEnd != null ? el.selectionEnd : el.value.length;
    el.value = el.value.slice(0, s) + ch + el.value.slice(e);
    el.focus();
    el.setSelectionRange(s + ch.length, s + ch.length);
  };
  window._spellHint = uid => {
    const st = unitSpellState[uid]; if (!st) return;
    const cur = st.items[st.idx]; if (!cur) return;
    const fb = document.getElementById('unit-spell-fb-' + uid);
    const masked = cur.es.split(' ').map(w => w.length <= 2 ? w : w[0] + '·'.repeat(Math.min(w.length - 1, 6))).join(' ');
    if (fb) {
      fb.classList.remove('hidden');
      fb.style.borderColor = 'var(--warning)';
      fb.innerHTML = `💡 拼写提示：<strong>${escHtml(masked)}</strong>（共 ${cur.es.length} 个字符，点 🔊 再听一遍！）`;
    }
    speakES(cur.es);
  };
  window._checkUnitSpell = uid => {
    const st = unitSpellState[uid]; if (!st) return;
    const cur = st.items[st.idx]; if (!cur) return;
    const el = document.getElementById('unit-spell-inp-' + uid);
    const fb = document.getElementById('unit-spell-fb-' + uid);
    if (!el || !fb) return;
    const rawVal = el.value.trim();
    if (!rawVal) { el.focus(); return; }
    fb.classList.remove('hidden');
    const exactOk = rawVal.toLowerCase().replace(/[¡!¿?.,]/g, '').replace(/\s+/g, ' ') === cur.es.toLowerCase().replace(/[¡!¿?.,]/g, '').replace(/\s+/g, ' ');
    const looseOk = !exactOk && stripAccents(rawVal) === stripAccents(cur.es);

    if (exactOk || looseOk) {
      st.okCount++; addXP(10); playSfx('ok'); speakES(cur.es);
      fb.style.borderColor = exactOk ? 'var(--success)' : 'var(--warning)';
      fb.innerHTML = exactOk
        ? `🎉 完美拼写！<strong>${escHtml(cur.es)}</strong>（重音符号也分毫不差，+10 XP！）`
        : `🟡 字母全对！记得加上重音符号哦 → 标准写法：<strong>${escHtml(cur.es)}</strong>（+10 XP）`;
      if (st.idx + 1 >= st.items.length) { addXP(15); burstConfetti(); }
      setTimeout(() => { st.idx++; renderLessonDetail(uid); }, 1350);
    } else {
      playSfx('err');
      if (window.recordWeakMistake) window.recordWeakMistake('spell_' + cur.es, cur.es, cur.zh, '来自闯关手写拼写易错', 'spell');
      el.classList.add('anim-shake');
      setTimeout(() => el.classList.remove('anim-shake'), 450);
      fb.style.borderColor = 'var(--error)';
      fb.innerHTML = `❌ 差一点点！再听一遍，或点「💡 提示」看首字母（你输入了：${escHtml(rawVal)}）`;
    }
  };
  window._skipUnitSpell = uid => {
    const st = unitSpellState[uid]; if (!st) return;
    const cur = st.items[st.idx]; if (!cur) return;
    const fb = document.getElementById('unit-spell-fb-' + uid);
    if (fb) {
      fb.classList.remove('hidden');
      fb.style.borderColor = 'var(--primary)';
      fb.innerHTML = `👀 标准拼写：<strong>${escHtml(cur.es)}</strong>（🇨🇳 ${escHtml(cur.zh)}）`;
    }
    speakES(cur.es);
    setTimeout(() => { st.idx++; renderLessonDetail(uid); }, 1400);
  };
  window._resetUnitSpell = uid => { delete unitSpellState[uid]; renderLessonDetail(uid); };

  // ==================== 7. 🔍 ENCYCLOPEDIA GLOBAL CORPUS INSTANT SEARCH (WORDS + NUMBERS + BODY + GRAMMAR) ====================
  window.renderAtlasGlobalSearch = function (query) {
    const q = String(query || '').trim().toLowerCase();
    const resBox = document.getElementById('atlas-search-results');
    const photoPanel = document.getElementById('enc-photo-panel');
    const bodyPanel = document.getElementById('enc-body-panel');
    const steakPanel = document.getElementById('enc-steak-panel');
    const refPanel = document.getElementById('enc-refchart-panel');
    if (!resBox) return;
    if (!q) {
      resBox.classList.add('hidden');
      resBox.innerHTML = '';
      if (typeof renderEncyclopedia === 'function') renderEncyclopedia();
      return;
    }
    if (photoPanel) photoPanel.classList.add('hidden');
    if (bodyPanel) bodyPanel.classList.add('hidden');
    if (steakPanel) steakPanel.classList.add('hidden');
    if (refPanel) refPanel.classList.add('hidden');
    resBox.classList.remove('hidden');

    const hits = [];
    // 1. Photos
    (window.ENCYCLOPEDIA_ITEMS || []).forEach(it => {
      if ((it.es + ' ' + it.zh + ' ' + (it.badge || '') + ' ' + (it.memory || '')).toLowerCase().includes(q)) {
        hits.push({ tag: '📷 实拍词典', es: it.es, zh: it.zh, sub: it.memory || it.visual || '', img: it.img, tts: it.es.split(' (')[0] });
      }
    });
    // 2. Body + Face
    [...(window.BODY_PARTS || []), ...(window.FACE_PARTS || [])].forEach(p => {
      if ((p.es + ' ' + p.zh + ' ' + (p.grammar || '')).toLowerCase().includes(q)) {
        hits.push({ tag: '🧍 人体五官', es: p.es, zh: p.zh, sub: p.grammar || '', tts: p.es.split(' / ')[0] });
      }
    });
    // 3. Colors + Numbers/Calendar tables
    (window.VISUAL_COLORS_REF || []).forEach(c => {
      if ((c.es + ' ' + c.zh + ' ' + (c.ex || '')).toLowerCase().includes(q)) {
        hits.push({ tag: '🎨 颜色词库', es: c.es, zh: c.zh, sub: c.ex || '', tts: c.es });
      }
    });
    (window.A1_CURRICULUM || []).filter(u => u.refTable).forEach(u => {
      (u.refTable.items || []).forEach(it => {
        if ((it.es + ' ' + it.zh + ' ' + u.refTable.title).toLowerCase().includes(q)) {
          hits.push({ tag: '🔢 数字时间', es: it.es, zh: it.zh, sub: u.refTable.title, tts: it.es.replace(/^[0-9.º]+\s*/, '').split(' / ')[0] });
        }
      });
    });
    // 4. All 41 Obsidian Grammar Decks (1,165 cards!)
    ((window.OBSIDIAN_VAULT_DATA || { decks: [] }).decks || []).forEach(d => {
      (d.cards || []).forEach(c => {
        if ((c.q + ' ' + c.a + ' ' + (d.title || '')).toLowerCase().includes(q)) {
          hits.push({ tag: '📘 ' + (d.title || d.name), es: c.tts || c.q, zh: (c.a || '').replace(/\*\*/g, '').slice(0, 120), sub: c.q, tts: c.tts || '' });
        }
      });
    });

    resBox.innerHTML = `
      <div class="card-elevated rounded-3xl p-4 space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="font-black text-[var(--primary)]">🔍 全西语综合语料库检索 “${escHtml(query)}” · 共命中 ${hits.length} 条</span>
          <button type="button" onclick="const inp=document.getElementById('atlas-global-q'); if(inp) inp.value=''; window.renderAtlasGlobalSearch('')" class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">✕ 清除搜索</button>
        </div>
        ${hits.length ? `<div class="space-y-2 max-h-[520px] overflow-y-auto pr-1">${hits.slice(0, 35).map(h => `
          <div class="p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] flex items-center gap-2.5">
            ${h.img ? `<img src="${h.img}" class="w-14 h-14 rounded-xl object-cover shrink-0 border border-[var(--border)]"/>` : ''}
            <div class="min-w-0 flex-1 space-y-0.5">
              <span class="px-1.5 py-0.5 rounded bg-[var(--card)] text-[10px] font-bold text-[var(--primary)]">${escHtml(h.tag)}</span>
              <div class="font-black text-[var(--foreground)]">${escHtml(h.es)}</div>
              <div class="text-[var(--primary)] font-semibold">${escHtml(h.zh)}</div>
              ${h.sub ? `<div class="text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(h.sub)}</div>` : ''}
            </div>
            ${h.tts ? `<button type="button" onclick="speakES('${escJs(h.tts)}')" class="w-8 h-8 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center cursor-pointer shrink-0">🔊</button>` : ''}
          </div>
        `).join('')}</div>` : '<div class="py-6 text-center text-[var(--muted-foreground)]">未找到相关西语条目，试试搜“数字、星期、番茄、ser、过去时、身体”等关键词！</div>'}
      </div>
    `;
  };
})();
