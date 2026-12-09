// ==================== ESPAMON 4.0 HARDCORE SPANISH RPG ENGINE ====================
// - 7-Mode Full Obsidian Vault (41 Decks / 1,165 Cards) + 137 Photo Atlas + Listening + Conjugation + B1/B2 4-Option Battle Engine!
// - 108 Unique Creatures (324 Evolution Forms) + 108 Unique 6-Quality Gear Codex (White -> Green -> Blue -> Purple -> Gold -> RED MYTHIC!)
// - 6 Equipment Slots + +1..+15 Quenching Forging + ★1..★5 Star Awakening + Shard Crafting & Dismantling!
// - Hardcore T1..T10 Dual-Lock + Real Boss Entry Tickets + Strict <=10s Anti-AI Countdown!

(function () {
  function escH(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escJ(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' '); }
  function pickRand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

  function injectEm2Css() {
    if (document.getElementById('em2-anim-css')) return;
    const st = document.createElement('style');
    st.id = 'em2-anim-css';
    st.textContent = `
      @keyframes emFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
      @keyframes emHeroDash { 0%{transform:translateX(0)} 45%{transform:translateX(75px) scale(1.12)} 100%{transform:translateX(0)} }
      @keyframes emEnemyDash { 0%{transform:translateX(0)} 45%{transform:translateX(-75px) scale(1.14)} 100%{transform:translateX(0)} }
      @keyframes emHitFlash { 0%,100%{filter:brightness(1);transform:translateX(0)} 25%{filter:brightness(2.8) saturate(0.2);transform:translateX(10px)} 50%{filter:brightness(1.8);transform:translateX(-8px)} 75%{filter:brightness(2.2);transform:translateX(6px)} }
      @keyframes emBeamFly { 0%{opacity:1;transform:translate(0,0) scale(0.6)} 75%{opacity:1;transform:translate(230px,-8px) scale(1.35)} 100%{opacity:0;transform:translate(255px,-12px) scale(1.7)} }
      @keyframes emDmgPop { 0%{opacity:0;transform:translateY(14px) scale(0.6)} 25%{opacity:1;transform:translateY(-14px) scale(1.25)} 80%{opacity:1;transform:translateY(-28px) scale(1.05)} 100%{opacity:0;transform:translateY(-44px) scale(0.9)} }
      @keyframes emBallThrow { 0%{transform:translate(-180px,40px) scale(0.7) rotate(0deg)} 35%{transform:translate(-60px,-65px) scale(1.1) rotate(360deg)} 60%{transform:translate(0,0) scale(1) rotate(540deg)} 72%{transform:translate(0,0) rotate(-22deg)} 84%{transform:translate(0,0) rotate(22deg)} 94%{transform:translate(0,0) rotate(-14deg)} 100%{transform:translate(0,0) rotate(0deg)} }
      @keyframes emHammerHit { 0%{transform:rotate(0deg)} 40%{transform:rotate(-48deg)} 65%{transform:rotate(18deg) scale(1.15)} 100%{transform:rotate(0deg)} }
      .em2-float { animation: emFloat 2.4s ease-in-out infinite; }
      .em2-hero-dash { animation: emHeroDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-enemy-dash { animation: emEnemyDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-hit { animation: emHitFlash 0.45s ease; }
      .em2-beam { animation: emBeamFly 0.46s ease-out forwards; }
      .em2-dmg { animation: emDmgPop 1.05s ease-out forwards; }
      .em2-ball { animation: emBallThrow 1.25s ease-in-out forwards; }
      .em2-hammer { animation: emHammerHit 0.55s ease; }
    `;
    document.head.appendChild(st);
  }

  let subTab = 'map'; // 'map' | 'battle' | 'forge' | 'pets' | 'dex'
  let forgeSub = 'equip'; // 'equip' | 'craft' | 'codex'
  let craftQual = 'green';
  let gearCodexQual = 'all';
  let dexTribeFilter = 'all';
  let dexStagePreview = -1;
  let devUnlockMaps = false;
  let mapNoticeMsg = '';
  let battle = null;
  let battleTimerIv = null;
  let forgeFxMsg = '';
  let forgeQuench = null;
  let feedFxPetId = '';

  function stopBattleTimer() { if (battleTimerIv) { clearInterval(battleTimerIv); battleTimerIv = null; } }
  function stopQuenchTimer() { if (forgeQuench && forgeQuench.iv) { clearInterval(forgeQuench.iv); forgeQuench.iv = null; } }
  window._stopEspaMonTimers = () => { stopBattleTimer(); stopQuenchTimer(); };

  // ==================== STATE INIT & SEAMLESS 6-SLOT / 108-GEAR MIGRATION ====================
  const OLD_TO_NEW_GEAR = {
    w_wood:'g_weapon_white_0', w_iron:'g_weapon_green_0', w_toledo:'g_weapon_blue_0',
    w_lance:'g_weapon_purple_0', w_staff:'g_weapon_purple_1', w_cervantes:'g_weapon_gold_0',
    a_cloth:'g_armor_white_0', a_leather:'g_armor_green_0', a_matador:'g_armor_blue_0',
    a_alhambra:'g_armor_purple_0', a_crown:'g_armor_gold_0',
    b_basic:'g_ball_white_0', b_super:'g_ball_blue_0', b_ultra:'g_ball_purple_0', b_master:'g_ball_gold_0',
    k_sandal:'g_boots_white_0', k_runner:'g_boots_green_0', k_wind:'g_boots_blue_0', k_thunder:'g_boots_gold_0'
  };

  function getGearDef(itemId) {
    const mapped = OLD_TO_NEW_GEAR[itemId] || itemId;
    const all = window.ESPAMON_GEAR_108 || [];
    return all.find(x => x.id === mapped) || all[0];
  }
  function getPetDef(petId) {
    return (window.ESPAMON_DEX || []).find(x => x.id === petId) || (window.ESPAMON_DEX || [])[0];
  }
  function getPetStage(lv) { return lv >= 14 ? 2 : lv >= 6 ? 1 : 0; }
  function getPetDisplayName(petId, lv) {
    const d = getPetDef(petId);
    return (d.evos && d.evos[getPetStage(lv || 1)]) || d.es;
  }

  function ensureEm2() {
    if (typeof state === 'undefined' || !state) return null;
    if (!state.espamon2 || typeof state.espamon2 !== 'object') {
      state.espamon2 = {
        lv: 1, exp: 0, badges: [],
        ore: 4, iron: 1,
        shards: { white: 2, green: 0, blue: 0, purple: 0, gold: 0, red: 0 },
        feeds: { f_orange: 3, f_jamon: 0, f_paella: 0, f_churro: 0 },
        bag: [
          { uid: 'eq_w0', itemId: 'g_weapon_white_0', plus: 0, star: 1 },
          { uid: 'eq_a0', itemId: 'g_armor_white_0',  plus: 0, star: 1 },
          { uid: 'eq_h0', itemId: 'g_helm_white_0',   plus: 0, star: 1 },
          { uid: 'eq_r0', itemId: 'g_ring_white_0',   plus: 0, star: 1 },
          { uid: 'eq_k0', itemId: 'g_boots_white_0',  plus: 0, star: 1 },
          { uid: 'eq_b0', itemId: 'g_ball_white_0',   plus: 0, star: 1 }
        ],
        equipped: { weapon:'eq_w0', armor:'eq_a0', helm:'eq_h0', ring:'eq_r0', boots:'eq_k0', ball:'eq_b0' },
        discoveredGear: ['g_weapon_white_0','g_armor_white_0','g_helm_white_0','g_ring_white_0','g_boots_white_0','g_ball_white_0'],
        pets: { p01: { id: 'p01', lv: 1, exp: 0 } },
        party: ['p01'],
        mastery: { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] },
        wins: 0, uidSeq: 20
      };
    }
    const e = state.espamon2;
    if (!e.shards) e.shards = { white: 2, green: 0, blue: 0, purple: 0, gold: 0, red: 0 };
    if (!Array.isArray(e.discoveredGear)) e.discoveredGear = [];
    // Migrate old 4-slot bag IDs and ensure helm & ring exist!
    (e.bag || []).forEach(b => {
      if (OLD_TO_NEW_GEAR[b.itemId]) b.itemId = OLD_TO_NEW_GEAR[b.itemId];
      if (!b.star) b.star = 1;
      if (!e.discoveredGear.includes(b.itemId)) e.discoveredGear.push(b.itemId);
    });
    if (!e.equipped) e.equipped = {};
    const ensureStarterSlot = (slot, defId, uid) => {
      if (!e.equipped[slot] || !e.bag.some(x => x.uid === e.equipped[slot])) {
        let found = e.bag.find(x => getGearDef(x.itemId).slot === slot);
        if (!found) {
          found = { uid, itemId: defId, plus: 0, star: 1 };
          e.bag.push(found);
          if (!e.discoveredGear.includes(defId)) e.discoveredGear.push(defId);
        }
        e.equipped[slot] = found.uid;
      }
    };
    ensureStarterSlot('weapon', 'g_weapon_white_0', 'eq_w0');
    ensureStarterSlot('armor',  'g_armor_white_0',  'eq_a0');
    ensureStarterSlot('helm',   'g_helm_white_0',   'eq_h0');
    ensureStarterSlot('ring',   'g_ring_white_0',   'eq_r0');
    ensureStarterSlot('boots',  'g_boots_white_0',  'eq_k0');
    ensureStarterSlot('ball',   'g_ball_white_0',   'eq_b0');
    if (!Array.isArray(e.badges)) e.badges = [];
    if (!e.feeds) e.feeds = { f_orange: 2, f_jamon: 0, f_paella: 0, f_churro: 0 };
    if (!e.mastery) e.mastery = { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] };
    if (!Array.isArray(e.party) || !e.party.length) e.party = ['p01'];
    if (!e.pets || !Object.keys(e.pets).length) e.pets = { p01: { id: 'p01', lv: 1, exp: 0 } };
    return e;
  }

  // ==================== REAL SPANISH MASTERY EVALUATOR (HARDCORE T1 -> T10!) ====================
  function evalMastery(em) {
    const m = em.mastery || { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] };
    const rOk = m.recentOk || [];
    const rSec = m.recentSec || [];
    const acc = rOk.length ? Math.round((rOk.filter(Boolean).length / rOk.length) * 100) : 0;
    const avgSec = rSec.length ? +(rSec.reduce((a, b) => a + b, 0) / rSec.length).toFixed(1) : 0;
    const tiers = window.ESPAMON_MASTERY_TIERS || [];
    let cur = tiers[0] || { lv: 1, name: '初入伊比利亚', minOk: 0, minAcc: 0, maxSec: 99 };
    for (let i = tiers.length - 1; i >= 0; i--) {
      const t = tiers[i];
      if ((m.totalOk || 0) >= t.minOk && (t.lv === 1 || (acc >= t.minAcc && avgSec > 0 && avgSec <= t.maxSec))) {
        cur = t; break;
      }
    }
    const nextTier = tiers.find(x => x.lv === cur.lv + 1) || null;
    const maxPlusByMastery = [0, 3, 5, 7, 9, 10, 11, 12, 13, 14, 15][cur.lv] || 3;
    return { lv: cur.lv, tier: cur, nextTier, totalOk: m.totalOk || 0, acc, avgSec, maxPlusByMastery };
  }

  function recordMasterySample(em, isOk, secElapsed) {
    const m = em.mastery;
    m.totalAns = (m.totalAns || 0) + 1;
    if (isOk) m.totalOk = (m.totalOk || 0) + 1;
    m.recentOk = [...(m.recentOk || []), Boolean(isOk)].slice(-20);
    m.recentSec = [...(m.recentSec || []), Math.min(10, Math.max(0.4, +secElapsed.toFixed(2)))].slice(-20);
  }

  // ==================== 6-SLOT GEAR (+PLUS & ★STAR) STAT CALCULATOR ====================
  function getGearStats(entry) {
    const defObj = getGearDef(entry ? entry.itemId : 'g_weapon_white_0');
    const qObj = (window.ESPAMON_QUALITY || {})[defObj.quality] || { label: '⚪ 普通', maxPlus: 5, maxStar: 2, color: '#64748b', bg: '#f1f5f9', glow: 'none', idx: 1 };
    const p = (entry && entry.plus) || 0;
    const star = Math.max(1, (entry && entry.star) || 1);
    const sMult = 1 + (star - 1) * 0.22; // Each ★ gives +22% multiplicative stat boost!
    return {
      atk: Math.round(((defObj.baseAtk || 0) + p * (defObj.perPlusAtk || 0)) * sMult),
      pen: Math.round(((defObj.basePen || 0) + p * (defObj.perPlusPen || 0)) * sMult),
      hp:  Math.round(((defObj.baseHp  || 0) + p * (defObj.perPlusHp  || 0)) * sMult),
      def: Math.round(((defObj.baseDef || 0) + p * (defObj.perPlusDef || 0)) * sMult),
      catchAdd: +(((defObj.baseCatch || 0) + p * (defObj.perPlusCatch || 0)) * (1 + (star - 1) * 0.12)).toFixed(3),
      crit: +(((defObj.baseCrit || 0) + p * (defObj.perPlusCrit || 0)) * (1 + (star - 1) * 0.12)).toFixed(3),
      plus: p, star, maxPlus: qObj.maxPlus, maxStar: qObj.maxStar, defObj, qObj
    };
  }

  function getTrainerStats(em, activePetId) {
    const eqOf = slot => (em.bag || []).find(b => b.uid === (em.equipped || {})[slot]);
    const w = getGearStats(eqOf('weapon'));
    const a = getGearStats(eqOf('armor'));
    const h = getGearStats(eqOf('helm'));
    const r = getGearStats(eqOf('ring'));
    const k = getGearStats(eqOf('boots'));
    const b = getGearStats(eqOf('ball'));
    const mast = evalMastery(em);

    const pid = activePetId || em.party[0] || 'p01';
    const petRec = (em.pets || {})[pid] || { id: pid, lv: 1, exp: 0 };
    const petDef = getPetDef(pid);
    const stage = getPetStage(petRec.lv);
    const rareMult = petDef.rarity === 'legendary' ? 2.2 : petDef.rarity === 'epic' ? 1.6 : petDef.rarity === 'rare' ? 1.25 : 1.0;
    const petAtk = Math.round((8 + petRec.lv * 4.5 + stage * 14) * rareMult);
    const petHp  = Math.round((25 + petRec.lv * 10 + stage * 32) * rareMult);
    const petPen = petDef.bonus === 'pen' ? Math.round((6 + petRec.lv * 2.0) * rareMult) : Math.round(petRec.lv * 0.6);

    const maxHp = 95 + (em.lv - 1) * 20 + a.hp + h.hp + petHp;
    const atk   = 8  + (em.lv - 1) * 4  + w.atk + r.atk + petAtk + (mast.lv - 1) * 16;
    const pen   = w.pen + h.pen + petPen + (mast.lv - 1) * 12;
    const def   = (em.lv - 1) * 2 + a.def + h.def + k.def + Math.round(petRec.lv * 1.2);
    const crit  = Math.min(0.88, 0.06 + r.crit + k.crit + (petDef.bonus === 'crit' ? 0.12 : 0));
    const catchAdd = b.catchAdd;
    const expNeed = em.lv * 110 + (em.lv - 1) * 45;
    return { em, mast, w, a, h, r, k, b, petRec, petDef, maxHp, atk, pen, def, crit, catchAdd, expNeed };
  }

  // ==================== 7-MODE FULL OBSIDIAN VAULT (1,165 CARDS) + PHOTO + AUDIO + GRAMMAR QUESTION ENGINE! ====================
  function cleanNoteStr(s) {
    return String(s || '').replace(/\*\*/g, '').replace(/`/g, '').replace(/^[A-Z0-9]+｜/, '').replace(/\s+/g, ' ').trim();
  }

  function buildObsidian4OptQ(lvlFilter) {
    const decks = ((window.OBSIDIAN_VAULT_DATA || { decks: [] }).decks || [])
      .filter(d => !lvlFilter || d.level === lvlFilter);
    const cards = decks.flatMap(d => (d.cards || [])
      .filter(c => c.tts && c.q && c.a && c.tts.length >= 3 && c.tts.length <= 58)
      .map(c => ({
        deck: d.title || d.name,
        es: cleanNoteStr(c.tts),
        zh: cleanNoteStr(c.q).slice(0, 34),
        exp: cleanNoteStr(c.a).slice(0, 95)
      }))
    );
    if (cards.length < 6) return null;
    const cur = pickRand(cards);
    const reverseMode = Math.random() < 0.5;
    if (reverseMode) {
      // Show Chinese note prompt -> pick the exact Spanish phrase from 4 options!
      const dists = shuffle(cards.filter(x => x.es !== cur.es && x.zh !== cur.zh)).slice(0, 3).map(x => x.es);
      if (dists.length < 3) return null;
      return {
        tag: `📘 笔记输出 · ${cur.deck.slice(0, 10)}`,
        q: `【你的笔记库】如何用地道西语表达：“${cur.zh}”？`,
        opts: shuffle([cur.es, ...dists]),
        ans: cur.es,
        exp: cur.exp,
        tts: cur.es
      };
    } else {
      // Show Spanish phrase from Obsidian deck -> pick exact Chinese meaning from 4 options!
      const dists = shuffle(cards.filter(x => x.zh !== cur.zh && x.es !== cur.es)).slice(0, 3).map(x => x.zh);
      if (dists.length < 3) return null;
      return {
        tag: `📖 笔记精读 · ${cur.deck.slice(0, 10)}`,
        q: `【你的笔记库】西语「${cur.es}」对应哪一条笔记含义？`,
        opts: shuffle([cur.zh, ...dists]),
        ans: cur.zh,
        exp: `${cur.es} → ${cur.exp}`,
        tts: cur.es
      };
    }
  }

  function buildPhoto4OptQ(lvlFilter) {
    const items = (window.ENCYCLOPEDIA_ITEMS || []).filter(x => !lvlFilter || (x.level || '').includes(lvlFilter));
    if (items.length < 6) return null;
    const cur = pickRand(items);
    const cleanEs = cur.es.split(' (')[0].split(' / ')[0];
    const dists = shuffle(items.filter(x => x.id !== cur.id)).slice(0, 3).map(x => x.es.split(' (')[0].split(' / ')[0]);
    return {
      tag: '🖼️ 实拍看图辨词',
      img: cur.img,
      q: '看实拍图，4 秒内选出正确的西语名称（含冠词）！',
      opts: shuffle([cleanEs, ...dists]),
      ans: cleanEs,
      exp: `${cur.es} = ${cur.zh} · ${cur.memory || ''}`,
      tts: cleanEs
    };
  }

  function buildBlindAudio4OptQ(lvlFilter) {
    const src = (window.LISTEN_CHALLENGES || []).filter(x => !lvlFilter || x.level === lvlFilter);
    if (!src.length) return null;
    const cur = pickRand(src);
    return {
      tag: `🔊 盲听出招 · ${cur.cat || '听力'}`,
      blindAudio: true,
      q: '点击下方 🔊 盲听西语语音（0.5× 慢速），选出正确含义！',
      opts: shuffle([...cur.opts]),
      ans: cur.ans,
      exp: `原文：${cur.es}（🇨🇳 ${cur.zh}）`,
      tts: cur.es
    };
  }

  function buildFrogCloze4OptQ(lvlFilter) {
    const fl = window.FROG_LEVELS || {};
    const list = lvlFilter === 'A1' ? (fl.A1 || []) : lvlFilter === 'A2' ? (fl.A2 || []) : [...(fl.A1 || []), ...(fl.A2 || [])];
    if (!list.length) return null;
    const cur = pickRand(list);
    const opts = shuffle(Array.from(new Set([cur.ans, ...(cur.chips || [])]))).slice(0, 4);
    if (opts.length < 3) return null;
    return {
      tag: '✍️ 语境完形填空',
      q: `补全西语句子：${cur.before} [ ____ ] ${cur.after}（${cur.zh}）`,
      opts,
      ans: cur.ans,
      exp: `${cur.before} ${cur.ans} ${cur.after} · ${cur.exp}`,
      tts: `${cur.before} ${cur.ans} ${cur.after}`.trim()
    };
  }

  function buildConj4OptQ(lvlFilter) {
    const list = (window.CONJ_SLOTS || []).filter(x => !lvlFilter || x.level === lvlFilter);
    if (!list.length) return null;
    const cur = pickRand(list);
    return {
      tag: `🎰 动词变位 · ${cur.tense}`,
      q: `动词【${cur.verb}】在「${cur.pronoun} · ${cur.tense}」下的正确变位是？`,
      opts: shuffle([...cur.opts]),
      ans: cur.ans,
      exp: `${cur.verb} → ${cur.ans}（${cur.tip}）`,
      tts: cur.ans
    };
  }

  function buildGrammarTrapQ(mapIdx) {
    const b1b2 = window.B1_B2_RESERVE_BLITZ || [];
    const blitz = window.BLITZ_QUESTIONS || [];
    const pool = mapIdx >= 6 ? [...b1b2, ...b1b2, ...blitz.filter(x => (x.level || x.lvl || '').includes('A2'))]
      : mapIdx === 5 ? [...b1b2.filter(x => x.tier <= 8), ...blitz.filter(x => (x.level || x.lvl || '').includes('A2'))]
      : mapIdx === 4 ? blitz.filter(x => (x.level || x.lvl || '').includes('A2'))
      : blitz.filter(x => (x.level || x.lvl || '').includes('A1'));
    if (!pool.length) return null;
    const cur = pickRand(pool);
    const ansText = cur.ans === 'a' ? cur.a : cur.b;
    const wrongText = cur.ans === 'a' ? cur.b : cur.a;
    // Upgrade 2-option Blitz into 3-4 option challenge whenever possible by adding plausible distractors!
    const extra = shuffle(pool.filter(x => x !== cur).map(x => x.a)).filter(t => t && t !== ansText && t !== wrongText && t.length <= 28).slice(0, 2);
    const opts = shuffle([ansText, wrongText, ...extra]);
    return {
      tag: mapIdx >= 5 ? '🔥 B1/B2 高阶语法' : '⚡ 语法排坑',
      q: cur.q,
      opts,
      ans: ansText,
      exp: cur.exp,
      tts: ansText
    };
  }

  function pickSpanishQuestionForMap(mapIdx) {
    const lvl = mapIdx <= 3 ? 'A1' : mapIdx <= 4 ? 'A2' : null;
    // Weighted mix across all 7 question formats! Zero boring 50/50 spam!
    const builders = mapIdx === 1
      ? [() => buildObsidian4OptQ('A1'), () => buildPhoto4OptQ('A1'), () => buildBlindAudio4OptQ('A1'), () => buildFrogCloze4OptQ('A1'), () => buildGrammarTrapQ(1)]
      : mapIdx <= 3
      ? [() => buildObsidian4OptQ('A1'), () => buildConj4OptQ('A1'), () => buildFrogCloze4OptQ('A1'), () => buildPhoto4OptQ('A1'), () => buildBlindAudio4OptQ('A1'), () => buildGrammarTrapQ(mapIdx)]
      : mapIdx === 4
      ? [() => buildObsidian4OptQ('A2'), () => buildConj4OptQ('A2'), () => buildPhoto4OptQ('A2'), () => buildFrogCloze4OptQ('A2'), () => buildBlindAudio4OptQ('A2'), () => buildGrammarTrapQ(4)]
      : [() => buildGrammarTrapQ(mapIdx), () => buildObsidian4OptQ('A2'), () => buildObsidian4OptQ(null), () => buildConj4OptQ('A2'), () => buildFrogCloze4OptQ('A2'), () => buildBlindAudio4OptQ(null)];

    for (let tries = 0; tries < 6; tries++) {
      const q = pickRand(builders)();
      if (q && q.opts && q.opts.length >= 2) return q;
    }
    return { tag: '⚡ 语法', q: '“早上好”怎么说？', opts: ['Buenos días', 'Buenas días', 'Buen día noche', 'Bueno días'], ans: 'Buenos días', exp: 'el día 为阳性名词！', tts: 'Buenos días' };
  }

  // ==================== LIVE <=10s BATTLE TIMER & FX ====================
  function startQuestionTimer() {
    stopBattleTimer();
    if (!battle || battle.finished) return;
    battle.qStartTs = performance.now();
    const limit = battle.timerLimit;
    if (battle.q && battle.q.blindAudio) {
      setTimeout(() => { if (battle && !battle.finished && battle.q) speakES(battle.q.tts); }, 180);
    }
    battleTimerIv = setInterval(() => {
      if (!battle || battle.finished || battle.locked) { stopBattleTimer(); return; }
      const elap = (performance.now() - battle.qStartTs) / 1000;
      const rem = Math.max(0, limit - elap);
      const bar = document.getElementById('em2-timer-bar');
      const txt = document.getElementById('em2-timer-txt');
      const pct = Math.max(0, Math.round((rem / limit) * 100));
      if (bar) {
        bar.style.width = pct + '%';
        bar.style.background = rem <= 2.5 ? '#dc2626' : rem <= 4.5 ? '#f59e0b' : '#16a34a';
      }
      if (txt) {
        txt.textContent = `⏱️ ${rem.toFixed(1)}s`;
        txt.style.color = rem <= 2.5 ? '#dc2626' : 'var(--primary)';
      }
      if (rem <= 0) { stopBattleTimer(); handleBattleTimeout(); }
    }, 60);
  }

  function triggerFx(type, dmgText, dmgColor) {
    const hero = document.getElementById('em2-hero-spr');
    const enemy = document.getElementById('em2-enemy-spr');
    const beam = document.getElementById('em2-beam-fx');
    const dmgEl = document.getElementById('em2-dmg-pop');
    const ballEl = document.getElementById('em2-ball-fx');
    if (type === 'hero_atk') {
      if (hero) { hero.classList.remove('em2-hero-dash'); void hero.offsetWidth; hero.classList.add('em2-hero-dash'); }
      if (beam) { beam.classList.remove('hidden', 'em2-beam'); void beam.offsetWidth; beam.classList.add('em2-beam'); }
      setTimeout(() => {
        if (enemy) { enemy.classList.remove('em2-hit'); void enemy.offsetWidth; enemy.classList.add('em2-hit'); }
        if (dmgEl) {
          dmgEl.textContent = dmgText; dmgEl.style.color = dmgColor || '#facc15';
          dmgEl.classList.remove('hidden', 'em2-dmg'); void dmgEl.offsetWidth; dmgEl.classList.add('em2-dmg');
        }
      }, 220);
    } else if (type === 'enemy_atk') {
      if (enemy) { enemy.classList.remove('em2-enemy-dash'); void enemy.offsetWidth; enemy.classList.add('em2-enemy-dash'); }
      setTimeout(() => { if (hero) { hero.classList.remove('em2-hit'); void hero.offsetWidth; hero.classList.add('em2-hit'); } }, 220);
    } else if (type === 'ball') {
      if (ballEl) { ballEl.classList.remove('hidden', 'em2-ball'); void ballEl.offsetWidth; ballEl.classList.add('em2-ball'); }
    }
  }

  function handleBattleTimeout() {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true;
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    recordMasterySample(em, false, battle.timerLimit);
    battle.combo = 0;
    const hit = Math.max(12, Math.round(battle.mon.atk - st.def * 0.6));
    battle.myHp = Math.max(0, battle.myHp - hit);
    battle.log = `⏰ 防AI倒计时归零！${battle.monName} 猛扑扣你 -${hit} HP！（正解：${battle.q.ans}）`;
    if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
    playSfx('err'); triggerFx('enemy_atk'); saveState();
    setTimeout(() => {
      if (!battle) return;
      if (battle.myHp <= 0) { battle.finished = true; battle.result = 'lose'; }
      else { battle.q = pickSpanishQuestionForMap(battle.map.idx); }
      battle.locked = false; window.renderEspaMon();
    }, 680);
  }

  // ==================== BATTLE LOOT: SHARDS + ORE + IRON + FEEDS + RARE 108 GEAR DROPS! ====================
  function grantBattleLoot(em, map, mon, isCaught) {
    const lootLog = [];
    const oreGain = Math.max(1, map.idx + (mon.isBoss ? 5 : 1));
    const ironGain = mon.isBoss ? (map.idx + 1) : (Math.random() < 0.55 ? Math.max(1, Math.floor(map.idx / 2)) : 0);
    em.ore = (em.ore || 0) + oreGain;
    em.iron = (em.iron || 0) + ironGain;
    lootLog.push(`🪨 词根矿石 +${oreGain}`);
    if (ironGain) lootLog.push(`🔥 变位精铁 +${ironGain}`);

    // Drop Quality Shards!
    const sqs = map.shardQuals || ['white', 'green'];
    const dropQual = mon.isBoss ? sqs[sqs.length - 1] : (Math.random() < 0.35 ? sqs[sqs.length - 1] : sqs[0]);
    const shardCnt = mon.isBoss ? 4 : (Math.random() < 0.7 ? 2 : 1);
    em.shards[dropQual] = (em.shards[dropQual] || 0) + shardCnt;
    const qMeta = window.ESPAMON_QUALITY[dropQual];
    lootLog.push(`🧩 ${qMeta.shardName} +${shardCnt}`);

    // Drop Gourmet Pet Feed
    const feedKey = map.idx >= 5 ? 'f_churro' : map.idx >= 4 ? 'f_paella' : map.idx >= 2 ? 'f_jamon' : 'f_orange';
    const feedDef = (window.ESPAMON_FEEDS || []).find(f => f.id === feedKey);
    em.feeds[feedKey] = (em.feeds[feedKey] || 0) + (mon.isBoss ? 2 : 1);
    if (feedDef) lootLog.push(`${feedDef.name} ×${mon.isBoss ? 2 : 1}`);

    // Whole Equipment Discovery Drop (Boss guarantees rare/high gear; normal mobs 28% drop!)
    if (mon.isBoss || Math.random() < 0.28) {
      const pool = (window.ESPAMON_GEAR_108 || []).filter(g => g.quality === dropQual);
      if (pool.length) {
        const picked = pickRand(pool);
        const already = em.bag.some(x => x.itemId === picked.id);
        if (!em.discoveredGear.includes(picked.id)) em.discoveredGear.push(picked.id);
        if (!already) {
          em.uidSeq = (em.uidSeq || 20) + 1;
          em.bag.push({ uid: 'eq_' + em.uidSeq, itemId: picked.id, plus: 0, star: 1 });
          lootLog.push(`🎁 发现新神装：【${qMeta.label} ${picked.name}】！`);
        } else {
          em.shards[dropQual] = (em.shards[dropQual] || 0) + 2;
          lootLog.push(`♻️ 重复装备自动拆为 ${qMeta.shardName} +2`);
        }
      }
    }

    if (mon.isBoss && !em.badges.includes(map.id)) {
      em.badges.push(map.id);
      lootLog.push(`🏅 获得道馆徽章：【${map.badgeName}】！`);
    }

    const mult = window.getWeeklyMultiplier ? window.getWeeklyMultiplier('espamon') : 1;
    const expGain = Math.round((mon.exp + (isCaught ? 35 : 0)) * mult);
    em.exp = (em.exp || 0) + expGain;
    while (em.exp >= em.lv * 110 + (em.lv - 1) * 45) {
      em.exp -= (em.lv * 110 + (em.lv - 1) * 45);
      em.lv++;
      showDuoReaction(true, `🎉 训练师升级到 Lv.${em.lv}！`, '全属性大幅提升！', 30);
    }
    const petRec = em.pets[battle.activePetId];
    if (petRec) {
      const oldSt = getPetStage(petRec.lv);
      petRec.exp = (petRec.exp || 0) + Math.round(expGain * 0.85);
      while (petRec.exp >= petRec.lv * 45) { petRec.exp -= petRec.lv * 45; petRec.lv = Math.min(25, petRec.lv + 1); }
      if (getPetStage(petRec.lv) > oldSt) lootLog.push(`🌟 伙伴进化为【${getPetDisplayName(petRec.id, petRec.lv)}】！`);
    }
    em.wins = (em.wins || 0) + 1;
    addXP(Math.round((mon.isBoss ? 120 : 32) * mult));
    markGameStar('espamon');
    if (window.recordRankMatch) window.recordRankMatch(true, 'espamon');
    saveState(); updateAllUI();
    return lootLog;
  }

  // ==================== MAIN RENDERER ====================
  window.initEspaMon = function () { injectEm2Css(); ensureEm2(); window.renderEspaMon(); };

  window.renderEspaMon = function () {
    injectEm2Css();
    const box = document.getElementById('espamon-root');
    if (!box) return;
    const em = ensureEm2();
    if (!em) return;
    const activePid = (battle && battle.activePetId) || em.party[0] || 'p01';
    const st = getTrainerStats(em, activePid);
    const mast = st.mast;
    const dex = window.ESPAMON_DEX || [];
    const caughtCnt = Object.keys(em.pets || {}).length;
    const expPct = Math.min(100, Math.round((em.exp / st.expNeed) * 100));

    const hdr = `
      <div class="relative rounded-2xl overflow-hidden border border-[var(--border)]">
        <img src="assets/cover_espamon.jpg" class="w-full h-36 object-cover"/>
        <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3 flex flex-col justify-end text-white space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm sm:text-base font-black">🐉 口袋西语 4.0 · Lv.${em.lv} · 🏅 徽章 ${em.badges.length}/6</div>
              <div class="text-[11px] opacity-90">攻 ${st.atk} · 破甲 ${st.pen} · 防 ${st.def} · 暴击 ${Math.round(st.crit*100)}% · 血 ${st.maxHp}</div>
            </div>
            <span class="px-2.5 py-1 rounded-xl bg-[#f59e0b] text-black text-xs font-black shrink-0">境界 T${mast.lv}/10</span>
          </div>
          <div class="grid grid-cols-3 gap-1.5 text-[10px] font-bold bg-black/45 backdrop-blur rounded-xl px-2.5 py-1.5">
            <div>✅ 累计答对: <strong class="text-[#fde047]">${mast.totalOk}</strong> 题</div>
            <div>🎯 近20题率: <strong class="text-[#86efac]">${mast.acc}%</strong></div>
            <div>⚡ 平均速度: <strong class="text-[#7dd3fc]">${mast.avgSec ? mast.avgSec + 's' : '待测'}</strong></div>
          </div>
          <div class="flex items-center gap-2 text-[10px]">
            <span class="font-mono whitespace-nowrap">EXP ${em.exp}/${st.expNeed}</span>
            <div class="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#facc15]" style="width:${expPct}%"></div></div>
            <span class="whitespace-nowrap">🪨${em.ore} 🔥${em.iron}</span>
          </div>
        </div>
      </div>
      <div class="p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-[11px] space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <span>🇪🇸 西语境界：<strong>T${mast.lv} ${mast.tier.name}</strong>（强化上限 <strong>+${mast.maxPlusByMastery}</strong> · 全笔记库 1,165 卡入战！）</span>
          <button type="button" onclick="window._em2ToggleDevLock()" class="px-2 py-0.5 rounded-lg font-black cursor-pointer border ${devUnlockMaps ? 'bg-[#fef3c7] border-[#f59e0b] text-[#92400e]' : 'bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)]'}">${devUnlockMaps ? '🧪 测试解锁中 (点此恢复硬核锁区)' : '🔒 正式硬核锁区'}</button>
        </div>
        <div class="text-[var(--primary)] font-bold">${mast.nextTier ? `升 T${mast.nextTier.lv} 需：答对≥${mast.nextTier.minOk}题 · 正确率≥${mast.nextTier.minAcc}% · 速度≤${mast.nextTier.maxSec}s` : '👑 已达 T10 B2 塞万提斯之巅！红装与王者道馆全解封！'}</div>
      </div>
      <div class="grid grid-cols-4 gap-1 text-[11px] sm:text-xs font-black">
        <button type="button" onclick="window._em2Tab('map')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='map'||subTab==='battle'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🗺️ 6大地图</button>
        <button type="button" onclick="window._em2Tab('forge')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='forge'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🔨 铁匠铺(${em.discoveredGear.length}/108)</button>
        <button type="button" onclick="window._em2Tab('pets')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='pets'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🍖 喂养小队</button>
        <button type="button" onclick="window._em2Tab('dex')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='dex'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">📖 宠鉴 ${caughtCnt}/${dex.length}</button>
      </div>
    `;

    let body = '';
    if (subTab === 'map') {
      stopBattleTimer(); stopQuenchTimer();
      const maps = window.ESPAMON_MAPS || [];
      body = `
        ${mapNoticeMsg ? `<div class="p-3 rounded-2xl bg-[#fee2e2] border-2 border-[#ef4444] text-xs font-black text-[#b91c1c] anim-pop">${escH(mapNoticeMsg)}</div>` : ''}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          ${maps.map(m => {
            const hasBadge = em.badges.includes(m.id);
            const reqB = m.reqBadges || 0, reqM = m.reqMastery || 1;
            const badgeOk = em.badges.length >= reqB, mastOk = mast.lv >= reqM;
            const unlocked = devUnlockMaps || (badgeOk && mastOk);
            const cost = m.bossCost || { xp: 120, ore: 6, iron: 2 };
            const costStr = `⚡${cost.xp} · 🪨${cost.ore} · 🔥${cost.iron}`;
            const sqs = (m.shardQuals || ['white','green']).map(q => (window.ESPAMON_QUALITY[q]||{}).short || q).join(' / ');
            const boss = getPetDef(m.bossId);
            return `
              <div class="rounded-2xl p-3.5 border-2 ${unlocked ? 'border-[var(--border)]' : 'border-dashed border-[var(--border)] opacity-90'} space-y-2.5" style="background:${m.bg}">
                <div class="flex items-center justify-between gap-1">
                  <span class="px-2.5 py-0.5 rounded-full bg-black/75 text-white font-black">${m.name}</span>
                  <span class="px-2 py-0.5 rounded-full bg-white/90 text-[var(--foreground)] font-mono font-black text-[10px]">⏱️ ${m.timerSec}s · 需T${reqM}</span>
                </div>
                <div class="p-2.5 rounded-xl bg-white/92 text-[var(--foreground)] space-y-1.5">
                  <div class="flex items-center justify-between text-[11px] font-bold">
                    <span class="text-[var(--primary)]">${m.cefr}</span>
                    <span>${hasBadge ? '🏅 已通关' : unlocked ? (devUnlockMaps && !(badgeOk && mastOk) ? '🧪 测试放行' : '🟢 已解锁') : '🔒 锁区封印'}</span>
                  </div>
                  <div class="text-[11px] text-[var(--muted-foreground)] leading-snug">${m.desc}</div>
                  <div class="flex flex-wrap items-center justify-between gap-1 text-[10px] font-extrabold bg-[#fef3c7] text-[#92400e] px-2 py-1 rounded-lg">
                    <span>🎫 BOSS门票：${costStr}</span>
                    <span>🧩 产：${sqs}</span>
                  </div>
                  <div class="text-[10px] font-bold text-[#b91c1c]">👑 道馆BOSS：${boss.evos[2]}（${boss.hp} HP · 甲${boss.armor} · ${boss.shield}盾 · 攻${boss.atk}）</div>
                </div>
                ${unlocked ? `
                  <div class="grid grid-cols-2 gap-1.5">
                    <button type="button" onclick="window._em2Enter('${m.id}', false)" class="py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 探索刷怪掉碎片</button>
                    <button type="button" onclick="window._em2Enter('${m.id}', true)" class="py-2 rounded-xl bg-[#b91c1c] text-white font-black cursor-pointer shadow">👑 付门票打BOSS</button>
                  </div>
                ` : `
                  <div class="p-2 rounded-xl bg-black/70 text-white text-[11px] font-bold text-center">
                    <div>🔒 硬核锁区：未达标禁止挑战！</div>
                    <div class="text-[10px] opacity-90">${!badgeOk ? `🏅 徽章 ${em.badges.length}/${reqB}` : '✅ 徽章达标'} · ${!mastOk ? `🇪🇸 境界 T${mast.lv}/T${reqM}` : '✅ 境界达标'}</div>
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (subTab === 'battle' && battle) {
      const b = battle;
      const monPct = Math.max(0, Math.round((b.monHp / b.monMaxHp) * 100));
      const myPct = Math.max(0, Math.round((b.myHp / b.myMaxHp) * 100));
      const catchChance = Math.min(0.95, Math.max(0.05, b.mon.catchBase + (1 - b.monHp / b.monMaxHp) * 0.42 + st.catchAdd - (b.shield > 0 ? 0.35 : 0)));
      body = `
        <div class="space-y-3 text-xs">
          <div class="rounded-3xl overflow-hidden border-2 border-[var(--border)] shadow-md relative" style="background:${b.map.arenaBg}">
            <div class="p-3 bg-black/45 backdrop-blur-sm text-white flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-black text-xs sm:text-sm truncate">${b.mon.isBoss ? '👑 道馆BOSS · ' : ''}${escH(b.monName)}</div>
                <div class="text-[10px] opacity-90">🛡️ 护甲 ${b.mon.armor} · 护盾 ${'🔷'.repeat(Math.max(0, b.shield)) || '已击破!'} · 攻 ${b.mon.atk}</div>
              </div>
              <div class="w-32 shrink-0 space-y-1">
                <div class="h-2.5 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#ef4444] transition-all duration-300" style="width:${monPct}%"></div></div>
                <div class="text-right font-mono text-[10px] font-black">${b.monHp} / ${b.monMaxHp} HP</div>
              </div>
            </div>
            <div class="relative h-48 sm:h-52 flex items-center justify-between px-3 sm:px-8 select-none overflow-hidden">
              <div class="absolute bottom-3 left-5 w-36 h-4 rounded-full bg-black/25 blur-sm"></div>
              <div class="absolute bottom-3 right-5 w-32 h-5 rounded-full bg-black/35 blur-sm"></div>
              <div id="em2-hero-spr" class="relative flex items-end gap-0.5 sm:gap-1 z-10">
                <div class="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0">
                  ${window.renderTrainerSpriteSVG ? window.renderTrainerSpriteSVG() : ''}
                  <div class="absolute -right-2 top-1 w-9 h-9 sm:w-10 sm:h-10 p-1 rounded-xl bg-white/95 border-2 shadow-md" style="border-color:${st.w.qObj.color};box-shadow:${st.w.qObj.glow}">${window.renderGearIconSVG(st.w.defObj, st.w.plus, st.w.star)}</div>
                  <span class="absolute -right-2 -top-1.5 px-1.5 rounded-md bg-black/80 text-[#fde047] text-[9px] font-black">+${st.w.plus}★${st.w.star}</span>
                </div>
                <div class="w-20 h-20 sm:w-24 sm:h-24 em2-float shrink-0">${window.renderMonsterSpriteSVG(st.petDef, getPetStage(st.petRec.lv))}</div>
              </div>
              <div id="em2-beam-fx" class="hidden absolute left-28 top-1/2 -translate-y-1/2 text-3xl z-20 pointer-events-none">⚡🔥</div>
              <div id="em2-ball-fx" class="hidden absolute right-14 top-1/2 -translate-y-1/2 w-11 h-11 z-20 pointer-events-none">${window.renderGearIconSVG(st.b.defObj, st.b.plus, st.b.star)}</div>
              <div id="em2-dmg-pop" class="hidden absolute right-8 top-4 text-lg sm:text-2xl font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] z-30 pointer-events-none">-99</div>
              <div id="em2-enemy-spr" class="relative z-10 flex flex-col items-center">
                <div class="${b.mon.isBoss ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-24 h-24 sm:w-28 sm:h-28'} em2-float" style="${b.shield > 0 ? 'filter:drop-shadow(0 0 12px rgba(56,189,248,0.85));' : ''}">${window.renderMonsterSpriteSVG(b.mon, b.mon.isBoss ? 2 : 0)}</div>
                ${b.shield > 0 ? `<span class="-mt-2 px-2.5 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-black shadow-md border border-white/40">🔷 护盾×${b.shield}</span>` : ''}
              </div>
            </div>
            <div class="px-3 py-2 bg-black/45 backdrop-blur-sm text-white flex items-center justify-between gap-2">
              <span class="font-black whitespace-nowrap">🙋 Lv.${em.lv} · ${escH(getPetDisplayName(st.petRec.id, st.petRec.lv))}</span>
              <div class="flex-1 h-2.5 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#22c55e] transition-all duration-300" style="width:${myPct}%"></div></div>
              <span class="font-mono font-black whitespace-nowrap">❤️ ${b.myHp}/${b.myMaxHp}</span>
              ${b.combo >= 2 ? `<span class="px-2 py-0.5 rounded-full bg-[#facc15] text-black text-[10px] font-black">🔥 ${b.combo}连击</span>` : ''}
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold text-[var(--primary)] leading-snug">${b.log}</div>
          ${b.finished ? `
            <div class="p-4 rounded-2xl border-2 text-center space-y-2.5 ${b.result === 'lose' ? 'bg-[#fee2e2] border-[#dc2626]' : 'bg-[#dcfce7] border-[#16a34a]'}">
              <div class="text-base font-black ${b.result === 'lose' ? 'text-[#b91c1c]' : 'text-[#15803d]'}">
                ${b.result === 'caught' ? `🔴 叮！成功收服【${escH(b.monName)}】！` : b.result === 'win' ? `🏆 击败【${escH(b.monName)}】！` : `😵 战败！门票与体力损耗，去铁匠铺合神装/升星/刷笔记变强再战！`}
              </div>
              ${b.lootLog && b.lootLog.length ? `<div class="flex flex-wrap justify-center gap-1.5">${b.lootLog.map(l => `<span class="px-2 py-1 rounded-xl bg-white border border-[var(--border)] font-black text-[11px]">${escH(l)}</span>`).join('')}</div>` : ''}
              <div class="flex flex-wrap justify-center gap-2 pt-1">
                <button type="button" onclick="window._em2Enter('${b.map.id}', ${b.mon.isBoss ? 'true' : 'false'})" class="px-4 py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 再来一战</button>
                <button type="button" onclick="window._em2Tab('forge')" class="px-3.5 py-2 rounded-xl duo-btn-green font-black cursor-pointer">🔨 铁匠铺合装/升星</button>
                <button type="button" onclick="window._em2Tab('map')" class="px-3.5 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🗺️ 返回地图</button>
              </div>
            </div>
          ` : `
            <div class="p-3.5 rounded-2xl bg-[var(--card)] border-2 border-[var(--primary)]/40 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full bg-[var(--content)] font-black text-[var(--primary)]">${escH(b.q.tag)} · 🛡️防AI限时 ${b.timerLimit}s</span>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="speakES('${escJ(b.q.tts)}')" class="px-2.5 py-0.5 rounded-lg bg-[var(--primary)] text-white font-black cursor-pointer">🔊 听西语</button>
                  <span id="em2-timer-txt" class="font-mono font-black text-sm text-[var(--primary)]">⏱️ ${b.timerLimit.toFixed(1)}s</span>
                </div>
              </div>
              <div class="h-2 rounded-full bg-[var(--content)] overflow-hidden"><div id="em2-timer-bar" class="h-full bg-[#16a34a] transition-all duration-75" style="width:100%"></div></div>
              ${b.q.img ? `<div class="h-32 sm:h-36 rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--content)]"><img src="${b.q.img}" class="w-full h-full object-cover"/></div>` : ''}
              <div class="text-sm font-black leading-snug">${escH(b.q.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${b.q.opts.map(o => `<button type="button" onclick="window._em2Answer('${escJ(o)}')" class="tap-card p-2.5 rounded-xl duo-btn-ghost font-extrabold cursor-pointer text-left">${escH(o)}</button>`).join('')}
              </div>
              <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)]">
                <button type="button" onclick="window._em2ThrowBall()" class="flex-1 py-2 px-2 rounded-xl duo-btn font-black cursor-pointer">🔴 扔${st.b.defObj.name} (${Math.round(catchChance*100)}%)</button>
                <button type="button" onclick="window._em2Heal()" class="px-2.5 py-2 rounded-xl duo-btn-green font-bold cursor-pointer">🧪 橙汁+45HP</button>
                ${em.party.length > 1 ? `<button type="button" onclick="window._em2SwapPet()" class="px-2.5 py-2 rounded-xl bg-[#2563eb] text-white font-bold cursor-pointer">🔄 换宠</button>` : ''}
                <button type="button" onclick="window._em2Tab('map')" class="px-2.5 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🏃 撤</button>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (subTab === 'forge') {
      stopBattleTimer();
      const quals = Object.values(window.ESPAMON_QUALITY || {});
      const slots = window.ESPAMON_SLOTS || [];
      const allGear = window.ESPAMON_GEAR_108 || [];

      const shardStrip = `
        <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <span class="font-black">🔨 马德里神匠工坊 · 🪨矿石 ${em.ore} · 🔥精铁 ${em.iron}</span>
            <span class="text-[11px] text-[var(--primary)] font-bold">境界 T${mast.lv} 强化上限 +${mast.maxPlusByMastery}</span>
          </div>
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-1 text-[10px] font-black">
            ${quals.map(q => `<div class="px-1.5 py-1 rounded-lg bg-[var(--card)] border text-center" style="border-color:${q.color};color:${q.color}">${q.short}片 ×${em.shards[q.id] || 0}</div>`).join('')}
          </div>
          <div class="grid grid-cols-3 gap-1.5 pt-1 text-[11px] font-black">
            <button type="button" onclick="window._em2ForgeSub('equip')" class="py-1.5 rounded-xl border cursor-pointer ${forgeSub==='equip'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--card)] border-[var(--border)]'}">⚔️ 6槽强化 & 升星</button>
            <button type="button" onclick="window._em2ForgeSub('craft')" class="py-1.5 rounded-xl border cursor-pointer ${forgeSub==='craft'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--card)] border-[var(--border)]'}">🧩 碎片合成神装</button>
            <button type="button" onclick="window._em2ForgeSub('codex')" class="py-1.5 rounded-xl border cursor-pointer ${forgeSub==='codex'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--card)] border-[var(--border)]'}">📖 装备图鉴 ${em.discoveredGear.length}/108</button>
          </div>
        </div>
        ${forgeFxMsg ? `<div class="p-3 rounded-2xl bg-[#fef3c7] border-2 border-[#f59e0b] font-black text-[#92400e] anim-pop flex items-center gap-2"><span class="text-xl em2-hammer inline-block">🔨</span><span>${forgeFxMsg}</span></div>` : ''}
        ${forgeQuench ? `
          <div class="p-4 rounded-2xl bg-[#fff7ed] border-2 border-[#ea580c] space-y-2.5 anim-pop">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full bg-[#ea580c] text-white font-black">🔥 高阶西语淬火试炼！（+${forgeQuench.curPlus} → +${forgeQuench.curPlus + 1}）</span>
              <span id="em2-q-timer" class="font-mono font-black text-[#dc2626]">⏱️ 6.0s</span>
            </div>
            <div class="font-black text-sm">${escH(forgeQuench.q.q)}</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${forgeQuench.q.opts.map(o => `<button type="button" onclick="window._em2AnswerQuench('${escJ(o)}')" class="p-2.5 rounded-xl bg-white border-2 border-[#fdba74] hover:border-[#ea580c] font-extrabold cursor-pointer">${escH(o)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
      `;

      let forgeBody = '';
      if (forgeSub === 'equip') {
        forgeBody = `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${slots.map(sl => {
              const eqEntry = em.bag.find(x => x.uid === em.equipped[sl.id]);
              const gs = getGearStats(eqEntry);
              const atQualCap = gs.plus >= gs.maxPlus;
              const atMastCap = gs.plus >= mast.maxPlusByMastery;
              const needOre = 2 + gs.plus * 2;
              const needIron = gs.plus >= 4 ? (gs.plus - 3) : 0;
              const needStarShards = gs.star * 3;
              const statParts = [];
              if (gs.atk) statParts.push(`攻+${gs.atk}`);
              if (gs.pen) statParts.push(`破甲+${gs.pen}`);
              if (gs.hp)  statParts.push(`血+${gs.hp}`);
              if (gs.def) statParts.push(`防+${gs.def}`);
              if (gs.crit) statParts.push(`暴+${Math.round(gs.crit*100)}%`);
              if (gs.catchAdd) statParts.push(`捕+${Math.round(gs.catchAdd*100)}%`);
              return `
                <div class="p-3 rounded-2xl bg-[var(--content)] border-2 space-y-2" style="border-color:${gs.qObj.color}">
                  <div class="flex items-center gap-2.5">
                    <div class="w-14 h-14 p-1.5 rounded-2xl bg-white border-2 shrink-0" style="border-color:${gs.qObj.color};box-shadow:${gs.qObj.glow}">${window.renderGearIconSVG(gs.defObj, gs.plus, gs.star)}</div>
                    <div class="min-w-0 flex-1">
                      <div class="text-[10px] font-bold" style="color:${gs.qObj.color}">${sl.icon} ${gs.qObj.label} · 上限+${gs.maxPlus} / ★${gs.maxStar}</div>
                      <div class="text-sm font-black truncate">${gs.defObj.name} <span class="text-[var(--primary)]">+${gs.plus}</span> <span class="text-[#d97706]">${'★'.repeat(gs.star)}</span></div>
                      <div class="text-[11px] font-bold">${statParts.join(' · ')}</div>
                      <div class="text-[10px] text-[var(--muted-foreground)] truncate">✨ ${gs.defObj.perk}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-1.5">
                    ${atQualCap ? `<div class="py-1.5 px-1 text-center rounded-xl bg-[var(--card)] font-bold text-[10px] text-[var(--muted-foreground)]">已满 +${gs.maxPlus}</div>`
                      : atMastCap ? `<div class="py-1.5 px-1 text-center rounded-xl bg-[#fef3c7] text-[#92400e] font-bold text-[10px]">需提境界突破+${mast.maxPlusByMastery}</div>`
                      : `<button type="button" onclick="window._em2Forge('${eqEntry.uid}')" class="py-1.5 px-1 rounded-xl duo-btn font-black text-[10px] cursor-pointer">🔨 +${gs.plus}→+${gs.plus+1} (🪨${needOre}${needIron?' 🔥'+needIron:''})</button>`}
                    ${gs.star >= gs.maxStar ? `<div class="py-1.5 px-1 text-center rounded-xl bg-[var(--card)] font-bold text-[10px] text-[#d97706]">👑 满星 ★${gs.maxStar}</div>`
                      : `<button type="button" onclick="window._em2StarUp('${eqEntry.uid}')" class="py-1.5 px-1 rounded-xl bg-[#d97706] text-white font-black text-[10px] cursor-pointer">⭐ 升★${gs.star+1} (🧩×${needStarShards})</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
            <div class="font-black text-sm">🎒 装备背包（共 ${em.bag.length} 件 · 未穿戴可一键分解为升星碎片！）</div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${em.bag.map(entry => {
                const gs = getGearStats(entry);
                const isEq = em.equipped[gs.defObj.slot] === entry.uid;
                return `
                  <div class="p-2 rounded-xl bg-[var(--card)] border-2 flex items-center gap-2" style="border-color:${isEq ? gs.qObj.color : 'var(--border)'}">
                    <div class="w-10 h-10 p-1 rounded-xl bg-[var(--content)] shrink-0">${window.renderGearIconSVG(gs.defObj, entry.plus, entry.star)}</div>
                    <div class="min-w-0 flex-1">
                      <div class="font-black text-[11px] truncate">${gs.defObj.name} +${entry.plus}</div>
                      <div class="text-[10px]" style="color:${gs.qObj.color}">${gs.qObj.short} ${'★'.repeat(entry.star||1)}</div>
                      ${isEq ? '<span class="text-[10px] font-black text-[var(--success)]">✓ 穿戴中</span>'
                        : `<div class="flex gap-1 mt-0.5"><button type="button" onclick="window._em2Equip('${entry.uid}')" class="px-1.5 py-0.5 rounded bg-[var(--primary)] text-white text-[10px] font-black cursor-pointer">穿戴</button><button type="button" onclick="window._em2Dismantle('${entry.uid}')" class="px-1.5 py-0.5 rounded bg-[var(--content)] border border-[var(--border)] text-[10px] font-bold cursor-pointer">♻️分解</button></div>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (forgeSub === 'craft') {
        const qMeta = window.ESPAMON_QUALITY[craftQual] || quals[1];
        const haveSh = em.shards[craftQual] || 0;
        const canMastery = devUnlockMaps || mast.lv >= qMeta.reqMastery;
        forgeBody = `
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3">
            <div class="font-black text-sm">🧩 碎片神装合成台（打怪刷 BOSS 掉碎片 → 定向打造白/绿/蓝/紫/金/红神话神装！）</div>
            <div class="flex flex-wrap gap-1.5">
              ${quals.map(q => `<button type="button" onclick="window._em2CraftQual('${q.id}')" class="px-2.5 py-1.5 rounded-xl font-black border-2 cursor-pointer text-[11px]" style="border-color:${q.color};background:${craftQual===q.id?q.color:'var(--card)'};color:${craftQual===q.id?'#fff':q.color}">${q.label} (×${em.shards[q.id]||0})</button>`).join('')}
            </div>
            <div class="p-2.5 rounded-xl bg-[var(--card)] border text-[11px] flex flex-wrap justify-between gap-2">
              <span>当前选择：<strong style="color:${qMeta.color}">${qMeta.label}</strong>（强化上限 +${qMeta.maxPlus} · 升星上限 ★${qMeta.maxStar}）</span>
              <span>合成消耗：<strong>${qMeta.shardName} ×${qMeta.craftShards}</strong>（库存 ${haveSh}）· 需境界 T${qMeta.reqMastery}</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${slots.map(sl => {
                const sample = allGear.find(x => x.slot === sl.id && x.quality === craftQual);
                return `
                  <div class="p-3 rounded-2xl bg-[var(--card)] border-2 space-y-2 text-center" style="border-color:${qMeta.color}">
                    <div class="w-14 h-14 mx-auto p-1.5 rounded-2xl" style="background:${qMeta.bg};box-shadow:${qMeta.glow}">${window.renderGearIconSVG(sample, 0, 1)}</div>
                    <div class="font-black">${sl.icon} 合成${qMeta.short}${sl.name}</div>
                    <div class="text-[10px] text-[var(--muted-foreground)]">随机打造 3 款专属造型之一</div>
                    ${!canMastery ? `<div class="py-1.5 rounded-xl bg-[var(--content)] font-bold text-[10px] text-[var(--muted-foreground)]">🔒 需西语境界 T${qMeta.reqMastery}</div>`
                      : `<button type="button" onclick="window._em2Craft('${sl.id}','${craftQual}')" class="w-full py-1.5 rounded-xl duo-btn font-black text-[11px] cursor-pointer">🔥 消耗 ${qMeta.craftShards} 片合成</button>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
        // 108-ITEM GEAR CODEX!
        const filtGear = gearCodexQual === 'all' ? allGear : allGear.filter(x => x.quality === gearCodexQual);
        forgeBody = `
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
              <button type="button" onclick="window._em2CodexQual('all')" class="px-2.5 py-1 rounded-xl border cursor-pointer ${gearCodexQual==='all'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">全部 108 件</button>
              ${quals.map(q => `<button type="button" onclick="window._em2CodexQual('${q.id}')" class="px-2.5 py-1 rounded-xl border cursor-pointer" style="border-color:${q.color};background:${gearCodexQual===q.id?q.color:'var(--content)'};color:${gearCodexQual===q.id?'#fff':q.color}">${q.label} (18)</button>`).join('')}
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              ${filtGear.map(it => {
                const q = window.ESPAMON_QUALITY[it.quality];
                const has = em.discoveredGear.includes(it.id) || devUnlockMaps;
                return `
                  <div class="p-2.5 rounded-2xl border-2 text-center space-y-1 flex flex-col items-center ${has ? 'bg-[var(--content)]' : 'bg-[var(--content)]/60 border-dashed opacity-70'}" style="border-color:${has ? q.color : 'var(--border)'}">
                    <div class="w-14 h-14 p-1 rounded-xl bg-white border" style="border-color:${q.color};${has ? '' : 'filter:brightness(0.25) opacity(0.6);'}">${window.renderGearIconSVG(it, 0, 1)}</div>
                    <div class="font-black text-[11px] truncate w-full">${has ? it.name : '??? (未发现)'}</div>
                    <div class="text-[10px] font-bold" style="color:${q.color}">${q.label} · +${q.maxPlus}/★${q.maxStar}</div>
                    <div class="text-[10px] text-[var(--muted-foreground)] truncate w-full">${has ? it.perk : `刷怪/碎片合成解锁`}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }
      body = `<div class="space-y-3 text-xs">${shardStrip}${forgeBody}</div>`;
    } else if (subTab === 'pets') {
      stopBattleTimer(); stopQuenchTimer();
      const feeds = window.ESPAMON_FEEDS || [];
      const myPets = Object.values(em.pets || {});
      body = `
        <div class="space-y-3 text-xs">
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
            <div class="font-black text-sm">🍽️ 我的西班牙美食饲料（打怪掉落 · 喂养宠物触发 Lv.6 / Lv.14 三段进化！）</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${feeds.map(f => `<div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center"><div class="font-black">${f.name}</div><div class="text-[11px] text-[var(--primary)] font-mono font-bold">库存 ×${em.feeds[f.id] || 0} (+${f.exp}EXP)</div></div>`).join('')}
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-[#dcfce7] border border-[#16a34a] font-black text-[#15803d]">⚔️ 出战小队（最多3只）：${em.party.map(pid => getPetDisplayName(pid, (em.pets[pid]||{}).lv)).join(' · ')}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${myPets.map(rec => {
              const def = getPetDef(rec.id);
              const stg = getPetStage(rec.lv);
              const expNeed = rec.lv * 45;
              const pct = Math.min(100, Math.round(((rec.exp || 0) / expNeed) * 100));
              const inParty = em.party.includes(rec.id);
              const qCol = def.rarity === 'legendary' ? '#d97706' : def.rarity === 'epic' ? '#9333ea' : def.rarity === 'rare' ? '#2563eb' : '#64748b';
              return `
                <div class="p-3 rounded-2xl bg-[var(--content)] border-2 space-y-2" style="border-color:${qCol}">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <div class="w-14 h-14 shrink-0 ${feedFxPetId === rec.id ? 'anim-pop' : ''}">${window.renderMonsterSpriteSVG(def, stg)}</div>
                      <div>
                        <div class="font-black text-sm">${escH(getPetDisplayName(rec.id, rec.lv))} <span class="text-[var(--primary)]">Lv.${rec.lv}</span></div>
                        <div class="text-[10px] text-[var(--muted-foreground)]">进化阶 ${stg + 1}/3 · ${def.skill}</div>
                      </div>
                    </div>
                    <button type="button" onclick="window._em2ToggleParty('${rec.id}')" class="px-2.5 py-1 rounded-xl font-black cursor-pointer ${inParty ? 'bg-[#16a34a] text-white' : 'bg-[var(--card)] border border-[var(--border)]'}">${inParty ? '⭐ 出战中' : '+ 加入小队'}</button>
                  </div>
                  <div class="flex items-center gap-2 text-[10px]">
                    <span class="font-mono">EXP ${rec.exp||0}/${expNeed}</span>
                    <div class="flex-1 h-2 rounded-full bg-[var(--card)] overflow-hidden"><div class="h-full bg-[#16a34a]" style="width:${pct}%"></div></div>
                    <span>${stg < 2 ? (stg === 0 ? 'Lv.6进化' : 'Lv.14终极进化') : '👑终极态'}</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    ${feeds.map(f => {
                      const cnt = em.feeds[f.id] || 0;
                      return `<button type="button" ${cnt <= 0 ? 'disabled' : ''} onclick="window._em2Feed('${rec.id}','${f.id}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border ${cnt > 0 ? 'bg-[var(--card)] border-[var(--primary)] text-[var(--primary)] cursor-pointer' : 'opacity-40 bg-[var(--card)] border-[var(--border)]'}">喂${f.name.split(' ')[0]} (${cnt})</button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (subTab === 'dex') {
      stopBattleTimer(); stopQuenchTimer();
      const tribes = window.ESPAMON_TRIBES || [{ id: 'all', icon: '🌟', name: '全部种族' }];
      const filtDex = dexTribeFilter === 'all' ? dex : dex.filter(m => m.tribe === dexTribeFilter);
      body = `
        <div class="space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-black text-sm">📖 西班牙全境 ${dex.length} 只精灵图鉴 · 8 大种族（已收服 ${caughtCnt}/${dex.length} · ${dex.length * 3} 种独创进化形态）</div>
            <div class="flex items-center gap-1 text-[10px] font-black">
              ${[[-1,'实况态'],[0,'🌱幼态'],[1,'⚔️觉醒态'],[2,'👑终极态']].map(([sv, lb]) => `<button type="button" onclick="window._em2DexStage(${sv})" class="px-2 py-1 rounded-lg border cursor-pointer ${dexStagePreview === sv ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lb}</button>`).join('')}
            </div>
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            ${tribes.map(tr => {
              const cnt = tr.id === 'all' ? dex.length : dex.filter(m => m.tribe === tr.id).length;
              const on = dexTribeFilter === tr.id;
              return `<button type="button" onclick="window._em2DexTribe('${tr.id}')" class="shrink-0 px-2.5 py-1.5 rounded-xl font-extrabold border cursor-pointer ${on ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm' : 'bg-[var(--content)] text-[var(--foreground)] border-[var(--border)]'}">${tr.icon} ${tr.name} (${cnt})</button>`;
            }).join('')}
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${filtDex.map(m => {
              const rec = (em.pets || {})[m.id];
              const has = Boolean(rec);
              const showStage = dexStagePreview >= 0 ? dexStagePreview : (has ? getPetStage(rec.lv) : (m.isBoss ? 2 : 0));
              const qCol = m.rarity === 'legendary' ? '#d97706' : m.rarity === 'epic' ? '#9333ea' : m.rarity === 'rare' ? '#2563eb' : 'var(--border)';
              const rBadge = m.rarity === 'legendary' ? '🟡 传说' : m.rarity === 'epic' ? '🟣 史诗' : m.rarity === 'rare' ? '🔵 稀有' : '⚪ 普通';
              const trObj = tribes.find(t => t.id === m.tribe) || { icon: '✨', name: '秘灵' };
              return `
                <div class="p-2.5 rounded-2xl border-2 ${has ? 'bg-[var(--content)]' : 'bg-[var(--content)]/60 border-dashed'} text-center space-y-1 flex flex-col items-center" style="border-color:${has ? qCol : 'var(--border)'}">
                  <div class="w-20 h-20">${window.renderMonsterSpriteSVG(m, showStage, { silhouette: !has && !devUnlockMaps })}</div>
                  <div class="font-black truncate w-full">${(has || devUnlockMaps) ? escH((m.evos && m.evos[showStage]) || m.es) : '??? (未发现)'}</div>
                  <div class="text-[10px] font-bold" style="color:${qCol}">${trObj.icon} ${rBadge}${m.isBoss ? ' · 👑BOSS' : ''}</div>
                  <div class="text-[10px] text-[var(--muted-foreground)] truncate w-full">${has ? `Lv.${rec.lv} · ${m.skill}` : `护甲${m.armor} · 探索发现`}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    box.innerHTML = hdr + body;
    if (subTab === 'battle' && battle && !battle.finished && !battle.locked) startQuestionTimer();
  };

  // ==================== HANDLERS ====================
  window._em2Tab = t => { forgeFxMsg = ''; mapNoticeMsg = ''; if (t !== 'battle') stopBattleTimer(); if (t !== 'forge') { stopQuenchTimer(); forgeQuench = null; } subTab = t; window.renderEspaMon(); };
  window._em2ForgeSub = s => { forgeSub = s; forgeFxMsg = ''; window.renderEspaMon(); };
  window._em2CraftQual = q => { craftQual = q; window.renderEspaMon(); };
  window._em2CodexQual = q => { gearCodexQual = q; window.renderEspaMon(); };
  window._em2DexTribe = tr => { dexTribeFilter = tr; window.renderEspaMon(); };
  window._em2DexStage = sv => { dexStagePreview = Number(sv); window.renderEspaMon(); };
  window._em2ToggleDevLock = () => { devUnlockMaps = !devUnlockMaps; mapNoticeMsg = ''; playSfx('jump'); window.renderEspaMon(); };

  window._em2Enter = (mapId, isBossBattle) => {
    const em = ensureEm2();
    const map = (window.ESPAMON_MAPS || []).find(m => m.id === mapId);
    if (!map) return;
    const mast = evalMastery(em);
    if (!devUnlockMaps && (em.badges.length < (map.reqBadges || 0) || mast.lv < (map.reqMastery || 1))) {
      mapNoticeMsg = `🔒 【${map.name}】硬核锁区！需集齐 ${map.reqBadges} 枚徽章且西语境界达 T${map.reqMastery}（当前 T${mast.lv}）！`;
      playSfx('err'); window.renderEspaMon(); return;
    }
    const cost = map.bossCost || { xp: 120, ore: 6, iron: 2 };
    if (isBossBattle && !devUnlockMaps) {
      if ((Number(state.xp)||0) < cost.xp || (em.ore||0) < cost.ore || (em.iron||0) < cost.iron) {
        mapNoticeMsg = `🎫 门票不足！攻打【${map.name}】BOSS 需：⚡${cost.xp} XP + 🪨${cost.ore} 矿石 + 🔥${cost.iron} 精铁（先去探索刷怪攒资源吧！）`;
        playSfx('err'); window.renderEspaMon(); return;
      }
      state.xp -= cost.xp; state.xpUpdatedAt = Date.now();
      em.ore -= cost.ore; em.iron -= cost.iron;
      saveState(); updateAllUI();
    }
    mapNoticeMsg = '';
    const activePid = em.party[0] || 'p01';
    const st = getTrainerStats(em, activePid);
    const monId = isBossBattle ? map.bossId : pickRand(map.monsters.filter(id => id !== map.bossId));
    const mon = getPetDef(monId);
    const monName = mon.evos[mon.isBoss ? 2 : 0];
    const timerLimit = Math.min(10.0, map.timerSec);
    battle = {
      map, mon, monName, monHp: mon.hp, monMaxHp: mon.hp, shield: mon.shield || 0,
      myHp: st.maxHp, myMaxHp: st.maxHp, activePetId: activePid, partyIdx: 0, combo: 0,
      timerLimit, q: pickSpanishQuestionForMap(map.idx), qStartTs: performance.now(),
      locked: false, finished: false, result: null, lootLog: [],
      log: mon.isBoss
        ? `👑 ${devUnlockMaps ? '[测试模式] ' : `已付门票(⚡${cost.xp} 🪨${cost.ore} 🔥${cost.iron}) · `}BOSS【${monName}】降临！护甲 ${mon.armor} · ${mon.shield}盾 · 限时 ${timerLimit}s！`
        : `⚡ 野生【${monName}】突袭！防AI限时 ${timerLimit}s，运用你的笔记库与词库出招！`
    };
    subTab = 'battle'; playSfx('jump'); window.renderEspaMon();
  };

  window._em2Answer = chosen => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true; stopBattleTimer();
    const elap = (performance.now() - battle.qStartTs) / 1000;
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const ok = chosen === battle.q.ans;
    recordMasterySample(em, ok, elap);

    if (ok) {
      battle.combo++;
      const speedFast = elap <= 3.0;
      const comboMult = battle.combo >= 5 ? 2.3 : battle.combo >= 3 ? 1.5 : battle.combo >= 2 ? 1.2 : 1.0;
      const isCrit = speedFast || Math.random() < st.crit;
      const effArmor = Math.max(0, battle.mon.armor - st.pen);
      let rawDmg = Math.round(st.atk * comboMult * (isCrit ? 1.5 : 1.0) - effArmor);
      if (battle.shield > 0) { battle.shield--; rawDmg = Math.max(1, Math.round(rawDmg * 0.22)); }
      const dmg = Math.max(1, rawDmg);
      battle.monHp = Math.max(0, battle.monHp - dmg);
      playSfx('ok'); speakES(battle.q.tts);
      const isScratch = dmg <= 6 && battle.mon.armor >= 20;
      triggerFx('hero_atk', isScratch ? `🛡️ -${dmg} 刮痧!` : isCrit ? `💥 -${dmg} ${speedFast ? '极速!' : '暴击!'}` : `-${dmg}`, isScratch ? '#cbd5e1' : isCrit ? '#facc15' : '#ffffff');
      battle.log = `${speedFast ? `⚡ ${elap.toFixed(1)}s 极速神斩！` : `⚔️ ${elap.toFixed(1)}s 命中！`}${isScratch ? `护甲太厚仅刮痧 -${dmg}（快去铁匠铺合蓝/紫/金/红神装并升星！）` : `造成 ${dmg} 点伤害！`}`;
      setTimeout(() => {
        if (!battle) return;
        if (battle.monHp <= 0) {
          battle.finished = true; battle.result = 'win';
          battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, false);
          playSfx('win'); burstConfetti();
        } else { battle.q = pickSpanishQuestionForMap(battle.map.idx); }
        battle.locked = false; window.renderEspaMon();
      }, 650);
    } else {
      battle.combo = 0;
      const hit = Math.max(10, Math.round(battle.mon.atk - st.def * 0.6));
      battle.myHp = Math.max(0, battle.myHp - hit);
      playSfx('err'); triggerFx('enemy_atk');
      if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
      battle.log = `💥 答错（正解：${battle.q.ans}）！${battle.monName} 重击扣你 -${hit} HP！`;
      showDuoReaction(false, `正解：${battle.q.ans}`, battle.q.exp, 0);
      saveState();
      setTimeout(() => {
        if (!battle) return;
        if (battle.myHp <= 0) { battle.finished = true; battle.result = 'lose'; if (window.recordRankMatch) window.recordRankMatch(false, 'espamon'); }
        else { battle.q = pickSpanishQuestionForMap(battle.map.idx); }
        battle.locked = false; window.renderEspaMon();
      }, 680);
    }
  };

  window._em2ThrowBall = () => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true; stopBattleTimer();
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const chance = Math.min(0.95, Math.max(0.05, battle.mon.catchBase + (1 - battle.monHp / battle.monMaxHp) * 0.42 + st.catchAdd - (battle.shield > 0 ? 0.35 : 0)));
    triggerFx('ball'); playSfx('jump');
    setTimeout(() => {
      if (!battle) return;
      if (Math.random() < chance) {
        battle.finished = true; battle.result = 'caught';
        if (!em.pets[battle.mon.id]) em.pets[battle.mon.id] = { id: battle.mon.id, lv: Math.max(1, battle.map.recLv), exp: 0 };
        battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, true);
        playSfx('win'); burstConfetti();
        showDuoReaction(true, `🔴 收服【${battle.monName}】！`, `图鉴进度 ${Object.keys(em.pets).length}/${(window.ESPAMON_DEX||[]).length}`, 40);
      } else {
        const hit = Math.max(8, Math.round((battle.mon.atk - st.def * 0.6) * 0.65));
        battle.myHp = Math.max(0, battle.myHp - hit); playSfx('splash');
        battle.log = `💨 精灵球挣脱了！${battle.monName} 反击 -${hit} HP！`;
        if (battle.myHp <= 0) { battle.finished = true; battle.result = 'lose'; }
      }
      battle.locked = false; window.renderEspaMon();
    }, 1150);
  };

  window._em2Heal = () => { if (!battle || battle.finished) return; battle.myHp = Math.min(battle.myMaxHp, battle.myHp + 45); playSfx('ok'); battle.log = '🧪 喝下瓦伦西亚鲜榨橙汁，恢复 +45 HP！'; window.renderEspaMon(); };
  window._em2SwapPet = () => {
    if (!battle || battle.finished) return;
    const em = ensureEm2(); if (em.party.length <= 1) return;
    battle.partyIdx = (battle.partyIdx + 1) % em.party.length;
    battle.activePetId = em.party[battle.partyIdx];
    playSfx('jump'); battle.log = `🔄 切换出战伙伴 → 【${getPetDisplayName(battle.activePetId, (em.pets[battle.activePetId]||{}).lv)}】！`; window.renderEspaMon();
  };

  // ==================== BLACKSMITH: EQUIP, DISMANTLE, +1 FORGE, ★ STAR-UP, SHARD CRAFT ====================
  window._em2Equip = uid => {
    const em = ensureEm2(); const entry = em.bag.find(x => x.uid === uid); if (!entry) return;
    const def = getGearDef(entry.itemId); em.equipped[def.slot] = uid;
    forgeFxMsg = `✨ 已穿戴【${def.name} +${entry.plus} ★${entry.star||1}】！`;
    playSfx('ok'); saveState(); window.renderEspaMon();
  };
  window._em2Dismantle = uid => {
    const em = ensureEm2(); const idx = em.bag.findIndex(x => x.uid === uid); if (idx < 0) return;
    const entry = em.bag[idx]; const def = getGearDef(entry.itemId);
    if (em.equipped[def.slot] === uid) return;
    em.bag.splice(idx, 1);
    const refund = 2 + Math.floor((entry.plus || 0) / 2);
    em.shards[def.quality] = (em.shards[def.quality] || 0) + refund;
    const q = window.ESPAMON_QUALITY[def.quality];
    forgeFxMsg = `♻️ 已分解【${def.name}】，回收 ${q.shardName} +${refund}！`;
    playSfx('ok'); saveState(); window.renderEspaMon();
  };
  window._em2StarUp = uid => {
    const em = ensureEm2(); const entry = em.bag.find(x => x.uid === uid); if (!entry) return;
    const gs = getGearStats(entry);
    if (gs.star >= gs.maxStar) return;
    const need = gs.star * 3;
    if ((em.shards[gs.defObj.quality] || 0) < need) {
      playSfx('err'); forgeFxMsg = `碎片不足！升至 ★${gs.star+1} 需要 ${gs.qObj.shardName} ×${need}（当前 ${em.shards[gs.defObj.quality]||0}）！`;
      window.renderEspaMon(); return;
    }
    em.shards[gs.defObj.quality] -= need;
    entry.star = (entry.star || 1) + 1;
    forgeFxMsg = `⭐ 星辉觉醒！【${gs.defObj.name}】升至 ★${entry.star}！全属性暴涨 +22%！`;
    playSfx('win'); burstConfetti(); saveState(); window.renderEspaMon();
  };
  window._em2Craft = (slotId, qualId) => {
    const em = ensureEm2(); const q = window.ESPAMON_QUALITY[qualId]; if (!q) return;
    const mast = evalMastery(em);
    if (!devUnlockMaps && mast.lv < q.reqMastery) { playSfx('err'); forgeFxMsg = `🔒 需要西语境界 T${q.reqMastery} 才能锻造 ${q.label}！`; window.renderEspaMon(); return; }
    if ((em.shards[qualId] || 0) < q.craftShards) { playSfx('err'); forgeFxMsg = `🧩 碎片不足！需要 ${q.shardName} ×${q.craftShards}！`; window.renderEspaMon(); return; }
    em.shards[qualId] -= q.craftShards;
    const pool = (window.ESPAMON_GEAR_108 || []).filter(g => g.slot === slotId && g.quality === qualId);
    const undiscovered = pool.filter(g => !em.discoveredGear.includes(g.id));
    const picked = pickRand(undiscovered.length ? undiscovered : pool);
    em.uidSeq = (em.uidSeq || 20) + 1;
    const newUid = 'eq_' + em.uidSeq;
    em.bag.push({ uid: newUid, itemId: picked.id, plus: 0, star: 1 });
    if (!em.discoveredGear.includes(picked.id)) em.discoveredGear.push(picked.id);
    forgeFxMsg = `🔥 炉火冲天！成功合成【${q.label} ${picked.name} ★1】（已收入背包，去“6槽强化”穿戴！）`;
    playSfx('win'); burstConfetti(); saveState(); window.renderEspaMon();
  };
  window._em2Forge = uid => {
    const em = ensureEm2(); const entry = em.bag.find(x => x.uid === uid); if (!entry) return;
    const gs = getGearStats(entry); const mast = evalMastery(em);
    if (gs.plus >= gs.maxPlus || gs.plus >= mast.maxPlusByMastery) return;
    const needOre = 2 + gs.plus * 2, needIron = gs.plus >= 4 ? (gs.plus - 3) : 0;
    if ((em.ore || 0) < needOre || (em.iron || 0) < needIron) {
      playSfx('err'); forgeFxMsg = `矿石不足！需要 🪨${needOre}${needIron ? ` + 🔥${needIron}` : ''}，去刷怪收集吧！`; window.renderEspaMon(); return;
    }
    if (gs.plus >= 5) {
      stopQuenchTimer();
      const q = pickSpanishQuestionForMap(Math.min(6, Math.ceil(gs.plus / 2)));
      forgeQuench = { uid, curPlus: gs.plus, needOre, needIron, q, startTs: performance.now(), limitSec: 6.0, iv: null };
      window.renderEspaMon();
      forgeQuench.iv = setInterval(() => {
        if (!forgeQuench) return;
        const rem = Math.max(0, forgeQuench.limitSec - (performance.now() - forgeQuench.startTs) / 1000);
        const el = document.getElementById('em2-q-timer'); if (el) el.textContent = `⏱️ ${rem.toFixed(1)}s`;
        if (rem <= 0) {
          stopQuenchTimer(); em.ore -= Math.ceil(forgeQuench.needOre / 2);
          forgeFxMsg = '💨 淬火超时！消耗一半矿石，装备完好无损！'; forgeQuench = null;
          playSfx('err'); saveState(); window.renderEspaMon();
        }
      }, 80);
      return;
    }
    em.ore -= needOre; em.iron -= needIron; entry.plus++;
    forgeFxMsg = `叮当！火花四溅！【${gs.defObj.name}】强化至 +${entry.plus}！`;
    playSfx('win'); saveState(); window.renderEspaMon();
  };
  window._em2AnswerQuench = chosen => {
    if (!forgeQuench) return;
    stopQuenchTimer(); const fq = forgeQuench; forgeQuench = null;
    const em = ensureEm2(); const entry = em.bag.find(x => x.uid === fq.uid);
    const elap = (performance.now() - fq.startTs) / 1000;
    const ok = chosen === fq.q.ans; recordMasterySample(em, ok, elap);
    if (ok && entry) {
      em.ore -= fq.needOre; em.iron -= fq.needIron; entry.plus++;
      forgeFxMsg = `🔥 淬火大成功（${elap.toFixed(1)}s）！【${getGearDef(entry.itemId).name}】晋升至 +${entry.plus}！`;
      playSfx('win'); burstConfetti();
    } else {
      em.ore -= Math.ceil(fq.needOre / 2);
      forgeFxMsg = `💦 炉火偏了（正解：${fq.q.ans}），消耗少量矿石，装备未受损！`;
      if (window.recordWeakMistake) window.recordWeakMistake('q_' + fq.q.q, fq.q.ans, fq.q.q, fq.q.exp, 'forge');
      playSfx('err');
    }
    saveState(); window.renderEspaMon();
  };
  window._em2ToggleParty = petId => {
    const em = ensureEm2();
    if (em.party.includes(petId)) { if (em.party.length <= 1) return; em.party = em.party.filter(x => x !== petId); }
    else { if (em.party.length >= 3) em.party.shift(); em.party.push(petId); }
    playSfx('ok'); saveState(); window.renderEspaMon();
  };
  window._em2Feed = (petId, feedId) => {
    const em = ensureEm2(); const rec = em.pets[petId];
    const feed = (window.ESPAMON_FEEDS || []).find(f => f.id === feedId);
    if (!rec || !feed || (em.feeds[feedId] || 0) <= 0) return;
    em.feeds[feedId]--; const oldLv = rec.lv, oldStg = getPetStage(rec.lv);
    rec.exp = (rec.exp || 0) + feed.exp;
    while (rec.exp >= rec.lv * 45 && rec.lv < 25) { rec.exp -= rec.lv * 45; rec.lv++; }
    feedFxPetId = petId; playSfx(getPetStage(rec.lv) > oldStg ? 'win' : 'ok');
    if (getPetStage(rec.lv) > oldStg) { burstConfetti(); showDuoReaction(true, `🌟 恭喜进化！${getPetDisplayName(petId, rec.lv)}！`, '战力与技能大幅跃迁！', 25); }
    else if (rec.lv > oldLv) showDuoReaction(true, `🍖 喂食升级！Lv.${oldLv} → Lv.${rec.lv}`, '继续喂养向终极形态进化！', 0);
    saveState(); window.renderEspaMon();
  };
})();
