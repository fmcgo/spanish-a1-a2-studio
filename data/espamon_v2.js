// ==================== ESPAMON 5.0 EPIC SPANISH RPG ENGINE ====================
// - 1,008 Visually Unique Spanish-Culture Creatures (3,024 Evolution Forms) + 18 Ultra-Rare Secret Mythics!
// - 8 Maps spanning A1 -> A2 -> B1 -> B2 -> C1 -> C2 (Mastery Tiers T1..T12)
// - Real-Time Mutual Combat (Enemy Live ATB Gauge + 5 Monster Active Skills: Split Minions, Telegraphed Ultimate, Shield, Drain, Frenzy)
// - Humanized Pet Death (dead: true persists!) + 3-Choice Revival (XP / Materials / Keep Dead for now)
// - 6 Learnable Player Skills (+1..+5) Gated by 4D Real Spanish Proficiency (Speed+Acc, Level, Vocab, Grammar) + Materials
// - 108 Unique 6-Quality Gear (White..RED MYTHIC) + 6 Slots + +1..+15 Quenching + ★1..★5 Awakening + Shard Crafting
// - 7-Mode Full Obsidian Vault (41 Decks / 1,165 Cards) + 137 Photos + Listening + Conjugation + Strict <=10s Anti-AI Timer!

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
      @keyframes emUltPulse { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.8)} 50%{box-shadow:0 0 24px 6px rgba(239,68,68,0.95)} }
      @keyframes emFeverGlow { 0%,100%{box-shadow:0 0 0 2px rgba(250,204,21,0.75), 0 0 18px rgba(249,115,22,0.55)} 50%{box-shadow:0 0 0 4px rgba(250,204,21,1), 0 0 32px rgba(249,115,22,0.95)} }
      @keyframes emChestShake { 0%,100%{transform:rotate(0deg) scale(1)} 25%{transform:rotate(-5deg) scale(1.04)} 75%{transform:rotate(5deg) scale(1.04)} }
      .em2-float { animation: emFloat 2.4s ease-in-out infinite; }
      .em2-hero-dash { animation: emHeroDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-enemy-dash { animation: emEnemyDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-hit { animation: emHitFlash 0.45s ease; }
      .em2-beam { animation: emBeamFly 0.46s ease-out forwards; }
      .em2-dmg { animation: emDmgPop 1.05s ease-out forwards; }
      .em2-ball { animation: emBallThrow 1.25s ease-in-out forwards; }
      .em2-hammer { animation: emHammerHit 0.55s ease; }
      .em2-ult-pulse { animation: emUltPulse 0.8s ease-in-out infinite; }
      .em2-fever-glow { animation: emFeverGlow 1.1s ease-in-out infinite; }
      .em2-chest:hover { animation: emChestShake 0.45s ease-in-out infinite; }
    `;
    document.head.appendChild(st);
  }

  let subTab = 'map'; // 'map' | 'battle' | 'forge' | 'skills' | 'pets' | 'dex'
  let forgeSub = 'equip'; // 'equip' | 'craft' | 'codex'
  let craftQual = 'green';
  let gearCodexQual = 'all';
  let dexTribeFilter = 'all';
  let dexRarityFilter = 'all';
  let dexSearch = '';
  let dexPage = 1;
  let dexStagePreview = -1;
  let devUnlockMaps = false;
  let mapNoticeMsg = '';
  let skillFxMsg = '';
  let petFxMsg = '';
  let battle = null;
  let battleTimerIv = null;
  let forgeFxMsg = '';
  let forgeQuench = null;
  let feedFxPetId = '';

  function stopBattleTimer() { if (battleTimerIv) { clearInterval(battleTimerIv); battleTimerIv = null; } }
  function stopQuenchTimer() { if (forgeQuench && forgeQuench.iv) { clearInterval(forgeQuench.iv); forgeQuench.iv = null; } }
  window._stopEspaMonTimers = () => { stopBattleTimer(); stopQuenchTimer(); };

  // ==================== STATE INIT & SEAMLESS 6-SLOT / SKILLS / PET DEATH MIGRATION ====================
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
    return (d && d.evos && d.evos[getPetStage(lv || 1)]) || (d && d.es) || '西语灵兽';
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
        pets: { p01: { id: 'p01', lv: 1, exp: 0, dead: false } },
        party: ['p01'],
        skills: { sk_lex: 0, sk_verb: 0, sk_subj: 0, sk_time: 0, sk_heal: 0, sk_luck: 0 },
        mastery: { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] },
        wins: 0, uidSeq: 20
      };
    }
    const e = state.espamon2;
    if (!e.shards) e.shards = { white: 2, green: 0, blue: 0, purple: 0, gold: 0, red: 0 };
    if (!Array.isArray(e.discoveredGear)) e.discoveredGear = [];
    if (!e.skills || typeof e.skills !== 'object') {
      e.skills = { sk_lex: 0, sk_verb: 0, sk_subj: 0, sk_time: 0, sk_heal: 0, sk_luck: 0 };
    }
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
    if (!e.pets || !Object.keys(e.pets).length) e.pets = { p01: { id: 'p01', lv: 1, exp: 0, dead: false } };
    Object.values(e.pets).forEach(p => { if (typeof p.dead !== 'boolean') p.dead = false; });
    if (typeof e.pityMythic !== 'number') e.pityMythic = 0;
    if (typeof e.pityGear !== 'number') e.pityGear = 0;
    if (typeof e.bestCombo !== 'number') e.bestCombo = 0;
    const todayStr = new Date().toISOString().slice(0, 10);
    if (!e.dailyBounty || e.dailyBounty.date !== todayStr) {
      e.dailyBounty = { date: todayStr, fastAns: 0, fevers: 0, wins: 0, claimed: {} };
    }
    return e;
  }

  function buildVictoryChests(map, isFeverBonus) {
    const sqs = map.shardQuals || ['white', 'green'];
    const hiQual = sqs[sqs.length - 1];
    const hiMeta = (window.ESPAMON_QUALITY || {})[hiQual] || { short: '绿', shardName: '精良碎片' };
    const mult = isFeverBonus ? 2 : 1;
    const raw = [
      { tier: 'jackpot', icon: '👑', label: `超级暴击！${hiMeta.shardName} ×${3 * mult} + 🔥精铁 +${2 * mult}`, apply: em => { em.shards[hiQual] = (em.shards[hiQual] || 0) + 3 * mult; em.iron = (em.iron || 0) + 2 * mult; } },
      { tier: 'lucky',   icon: '✨', label: `幸运秘宝！🪨矿石 +${6 * mult} + ⚡${65 * mult} XP`, apply: em => { em.ore = (em.ore || 0) + 6 * mult; addXP(65 * mult); } },
      { tier: 'normal',  icon: '🍊', label: `补给宝箱！🪨矿石 +${3 * mult} + 🍊美食 ×${2 * mult}`, apply: em => { em.ore = (em.ore || 0) + 3 * mult; em.feeds.f_orange = (em.feeds.f_orange || 0) + 2 * mult; } }
    ];
    return shuffle(raw);
  }

  // ==================== UNIFIED 5D REAL SPANISH ASSESSMENT (准度/速度 · 词汇量 · 关联词汇网 · 语法熟练度 · 境界等级) ====================
  function compute5DMetrics(em) {
    const m = em.mastery || { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] };
    const rOk = m.recentOk || [];
    const rSec = m.recentSec || [];
    const acc = rOk.length ? Math.round((rOk.filter(Boolean).length / rOk.length) * 100) : 0;
    const avgSec = rSec.length ? +(rSec.reduce((a, b) => a + b, 0) / rSec.length).toFixed(1) : 0;
    const s = (typeof state !== 'undefined' && state) ? state : {};

    // 1. Real Core Vocabulary Count (Encyclopedia photos + Daily SRS + Completed lessons + Battle vocab hits)
    const learnedPhotos = Array.isArray(s.learnedPhotos) ? s.learnedPhotos : [];
    const srsObj = (s.srs && typeof s.srs === 'object') ? s.srs : {};
    const srsKeys = Object.keys(srsObj);
    const unitDoneCnt = Array.isArray(s.completedUnits) ? s.completedUnits.length : 0;
    const vocab = learnedPhotos.length + srsKeys.length + unitDoneCnt * 12 + Math.round((m.vocabHits || 0) + (m.totalOk || 0) * 0.65);

    // 2. Real Associative Vocabulary Network (Cross-category encyclopedia breadth + Multi-stage SRS recall + Cross-deck battle breadth!)
    const encItems = window.ENCYCLOPEDIA_ITEMS || [];
    const learnedCats = new Set();
    learnedPhotos.forEach(id => {
      const it = encItems.find(x => x.id === id);
      if (it && it.cat) learnedCats.add(it.cat);
    });
    const deepSrsCnt = srsKeys.filter(k => (srsObj[k] && (Number(srsObj[k].stage) || 0) >= 2)).length;
    const battleThemes = Array.isArray(m.assocTags) ? m.assocTags.length : 0;
    const assoc = learnedCats.size * 4 + deepSrsCnt * 2 + battleThemes * 2 + unitDoneCnt * 6 + Math.round((m.assocHits || 0) + (m.totalOk || 0) * 0.35);

    // 3. Real Grammar Proficiency (Workbook exercises + Mastered Obsidian grammar cards + Battle grammar/conj hits)
    const wbCnt = Array.isArray(s.doneWorkbookEx) ? s.doneWorkbookEx.length : 0;
    const cardCnt = Array.isArray(s.masteredCards) ? s.masteredCards.length : 0;
    const gram = wbCnt * 2 + cardCnt + unitDoneCnt * 7 + Math.round((m.gramHits || 0) + (m.totalOk || 0) * 0.45);

    return { totalOk: m.totalOk || 0, acc, avgSec, vocab, assoc, gram, trainerLv: em.lv || 1 };
  }

  function evalMastery(em) {
    const met = compute5DMetrics(em);
    const tiers = window.ESPAMON_MASTERY_TIERS || [];
    let cur = tiers[0] || { lv: 1, name: '初入伊比利亚', minOk: 0, minAcc: 0, maxSec: 99, minVocab: 0, minAssoc: 0, minGram: 0 };
    for (let i = tiers.length - 1; i >= 0; i--) {
      const t = tiers[i];
      const okCount = met.totalOk >= (t.minOk || 0);
      const okSpeed = t.lv === 1 || (met.acc >= (t.minAcc || 0) && met.avgSec > 0 && met.avgSec <= (t.maxSec || 99));
      const okVoc   = met.vocab >= (t.minVocab || 0);
      const okAssoc = met.assoc >= (t.minAssoc || 0);
      const okGram  = met.gram >= (t.minGram || 0);
      if (okCount && okSpeed && okVoc && okAssoc && okGram) {
        cur = t; break;
      }
    }
    const nextTier = tiers.find(x => x.lv === cur.lv + 1) || null;
    const maxPlusByMastery = [0, 3, 5, 7, 9, 10, 11, 12, 13, 14, 15, 15, 15][cur.lv] || 3;
    return {
      lv: cur.lv, tier: cur, nextTier, maxPlusByMastery,
      totalOk: met.totalOk, acc: met.acc, avgSec: met.avgSec,
      vocab: met.vocab, assoc: met.assoc, gram: met.gram
    };
  }

  function eval4DProficiency(em) {
    const mast = evalMastery(em);
    return {
      trainerLv: em.lv || 1,
      vocab: mast.vocab,
      assoc: mast.assoc,
      gram: mast.gram,
      acc: mast.acc,
      avgSec: mast.avgSec,
      totalOk: mast.totalOk,
      masteryLv: mast.lv
    };
  }

  function checkGear5DGate(em, qObj) {
    const mast = evalMastery(em);
    if (!qObj || qObj.id === 'white') return { ok: true, fails: [] };
    const fails = [];
    if (mast.acc < (qObj.reqAcc || 0)) fails.push(`准确率 ${mast.acc}%/${qObj.reqAcc}%`);
    if (mast.vocab < (qObj.reqVocab || 0)) fails.push(`词汇 ${mast.vocab}/${qObj.reqVocab}`);
    if (mast.assoc < (qObj.reqAssoc || 0)) fails.push(`关联词 ${mast.assoc}/${qObj.reqAssoc}`);
    if (mast.gram < (qObj.reqGram || 0)) fails.push(`语法 ${mast.gram}/${qObj.reqGram}`);
    return { ok: devUnlockMaps || fails.length === 0, fails, rawOk: fails.length === 0 };
  }

  function checkMonster5DGate(em, mon) {
    const mast = evalMastery(em);
    const r = (mon && mon.rarity) || 'common';
    // Official DELE/CEFR encounter & resonance thresholds (NO trainer level lock!)
    const req = r === 'mythic' ? { cefr: 'B2+', acc: 90, vocab: 4500, assoc: 2500, gram: 210 }
      : r === 'legendary' ? { cefr: 'B1+', acc: 87, vocab: 2500, assoc: 1300, gram: 135 }
      : r === 'epic' ? { cefr: 'A2+', acc: 82, vocab: 1200, assoc: 550, gram: 65 }
      : null;
    if (!req) return { gated: false, ok: true, req: null, fails: [] };
    const fails = [];
    if (mast.acc < req.acc) fails.push(`准≥${req.acc}%`);
    if (mast.vocab < req.vocab) fails.push(`词汇 ${mast.vocab}/${req.vocab}`);
    if (mast.assoc < req.assoc) fails.push(`关联 ${mast.assoc}/${req.assoc}`);
    if (mast.gram < req.gram) fails.push(`语法 ${mast.gram}/${req.gram}`);
    return { gated: true, ok: devUnlockMaps || fails.length === 0, req, fails };
  }

  function recordMasterySample(em, isOk, secElapsed, qTag) {
    const m = em.mastery;
    m.totalAns = (m.totalAns || 0) + 1;
    if (isOk) {
      m.totalOk = (m.totalOk || 0) + 1;
      const tag = String(qTag || '');
      if (/变位|语法|完形|C1|C2|B1|B2/.test(tag)) m.gramHits = (m.gramHits || 0) + 1;
      if (/实拍|笔记|盲听/.test(tag)) m.vocabHits = (m.vocabHits || 0) + 1;
      if (/笔记|实拍|盲听|完形/.test(tag)) {
        m.assocHits = (m.assocHits || 0) + 1;
        if (!Array.isArray(m.assocTags)) m.assocTags = [];
        const shortTag = tag.slice(0, 14);
        if (shortTag && !m.assocTags.includes(shortTag) && m.assocTags.length < 60) m.assocTags.push(shortTag);
      }
    }
    m.recentOk = [...(m.recentOk || []), Boolean(isOk)].slice(-20);
    m.recentSec = [...(m.recentSec || []), Math.min(10, Math.max(0.4, +secElapsed.toFixed(2)))].slice(-20);
  }

  // ==================== 6-SLOT GEAR (+PLUS & ★STAR) STAT CALCULATOR ====================
  function getGearStats(entry) {
    const defObj = getGearDef(entry ? entry.itemId : 'g_weapon_white_0');
    const qObj = (window.ESPAMON_QUALITY || {})[defObj.quality] || { label: '⚪ 普通', maxPlus: 5, maxStar: 2, color: '#64748b', bg: '#f1f5f9', glow: 'none', idx: 1 };
    const p = (entry && entry.plus) || 0;
    const star = Math.max(1, (entry && entry.star) || 1);
    const sMult = 1 + (star - 1) * 0.22;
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
    const skLuck = (em.skills && em.skills.sk_luck) || 0;

    const pid = activePetId || em.party[0] || 'p01';
    const petRec = (em.pets || {})[pid] || { id: pid, lv: 1, exp: 0, dead: false };
    const petDef = getPetDef(pid);
    const stage = getPetStage(petRec.lv);
    const rareMult = petDef.rarity === 'mythic' ? 2.75 : petDef.rarity === 'legendary' ? 2.2 : petDef.rarity === 'epic' ? 1.6 : petDef.rarity === 'rare' ? 1.25 : 1.0;
    const petAtk = Math.round((8 + petRec.lv * 4.5 + stage * 14) * rareMult);
    const petHp  = Math.round((25 + petRec.lv * 10 + stage * 32) * rareMult);
    const petPen = petDef.bonus === 'pen' ? Math.round((6 + petRec.lv * 2.0) * rareMult) : Math.round(petRec.lv * 0.6);

    const maxHp = 105 + (em.lv - 1) * 22 + a.hp + h.hp + petHp;
    const atk   = 9  + (em.lv - 1) * 4.5 + w.atk + r.atk + petAtk + (mast.lv - 1) * 18;
    const pen   = w.pen + h.pen + petPen + (mast.lv - 1) * 14;
    const def   = (em.lv - 1) * 2.5 + a.def + h.def + k.def + Math.round(petRec.lv * 1.2);
    const crit  = Math.min(0.92, 0.06 + r.crit + k.crit + skLuck * 0.06 + (petDef.bonus === 'crit' ? 0.12 : 0));
    const miracleChance = Math.min(0.28, 0.04 + skLuck * 0.04); // 🍀 天启 3.5x 幸运斩!
    const catchAdd = b.catchAdd + skLuck * 0.02;
    const expNeed = em.lv * 180 + (em.lv - 1) * 75;
    return { em, mast, w, a, h, r, k, b, petRec, petDef, maxHp: Math.round(maxHp), atk: Math.round(atk), pen: Math.round(pen), def: Math.round(def), crit, miracleChance, catchAdd, expNeed };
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
      q: '看实拍图，抢在怪物出招前选出正确的西语名称！',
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
    const extra = shuffle(pool.filter(x => x !== cur).map(x => x.a)).filter(t => t && t !== ansText && t !== wrongText && t.length <= 28).slice(0, 2);
    const opts = shuffle([ansText, wrongText, ...extra]);
    return {
      tag: mapIdx >= 7 ? '🌌 C1/C2 终极语境' : mapIdx >= 5 ? '🔥 B1/B2 高阶语法' : '⚡ 语法排坑',
      q: cur.q,
      opts,
      ans: ansText,
      exp: cur.exp,
      tts: ansText
    };
  }

  function pickSpanishQuestionForMap(mapIdx) {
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

  // ==================== PET DEATH & AUTO-SWAP HELPER ====================
  function applyPlayerDamage(rawHit, reasonPrefix) {
    if (!battle || battle.finished) return false;
    const em = ensureEm2();
    // Check 🛡️ 虚拟式结界 guard!
    if (battle.guardStacks > 0) {
      battle.guardStacks--;
      const skLv = (em.skills && em.skills.sk_subj) || 1;
      const reflect = Math.max(12, Math.round(rawHit * (0.35 + skLv * 0.15)));
      battle.monHp = Math.max(1, battle.monHp - reflect);
      battle.log = `🛡️ 【虚拟式结界】完美格挡 ${reasonPrefix}！并反震 ${battle.monName} -${reflect} 真伤！`;
      playSfx('ok');
      triggerFx('hero_atk', `🛡️ 反震 -${reflect}`, '#38bdf8');
      updateArenaHpBarsLive();
      return false;
    }
    battle.myHp = Math.max(0, battle.myHp - rawHit);
    battle.log = `${reasonPrefix} 扣你 -${rawHit} HP！`;
    playSfx('err');
    triggerFx('enemy_atk');
    updateArenaHpBarsLive();

    if (battle.myHp <= 0) {
      // Mark current active pet DEAD and persist immediately!
      const curPetRec = em.pets[battle.activePetId];
      if (curPetRec) curPetRec.dead = true;
      const deadName = getPetDisplayName(battle.activePetId, curPetRec ? curPetRec.lv : 1);

      // Look for another living pet in party!
      const nextAliveId = em.party.find(pid => pid !== battle.activePetId && em.pets[pid] && !em.pets[pid].dead);
      if (nextAliveId) {
        battle.activePetId = nextAliveId;
        battle.partyIdx = em.party.indexOf(nextAliveId);
        const nextSt = getTrainerStats(em, nextAliveId);
        battle.myMaxHp = nextSt.maxHp;
        battle.myHp = nextSt.maxHp;
        battle.log = `💀 【${deadName}】重伤阵亡（需复活）！紧急换上后备伙伴【${getPetDisplayName(nextAliveId, em.pets[nextAliveId].lv)}】继续死战！`;
        saveState();
        battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
        window.renderEspaMon();
        return false;
      } else {
        stopBattleTimer();
        battle.finished = true;
        battle.result = 'lose';
        battle.log = `💀 【${deadName}】阵亡！全队覆没！（宠物已进入阵亡状态，需到「🍖 喂养复活」花 XP 或材料复活，也可先去学习赚资源）`;
        if (window.recordRankMatch) window.recordRankMatch(false, 'espamon');
        saveState();
        window.renderEspaMon();
        return true;
      }
    }
    return false;
  }

  function updateArenaHpBarsLive() {
    if (!battle) return;
    const myBar = document.getElementById('em2-my-hp-bar');
    const myTxt = document.getElementById('em2-my-hp-txt');
    const monBar = document.getElementById('em2-mon-hp-bar');
    const monTxt = document.getElementById('em2-mon-hp-txt');
    const logEl = document.getElementById('em2-battle-log');
    if (myBar) myBar.style.width = Math.max(0, Math.round((battle.myHp / battle.myMaxHp) * 100)) + '%';
    if (myTxt) myTxt.textContent = `❤️ ${battle.myHp}/${battle.myMaxHp}`;
    if (monBar) monBar.style.width = Math.max(0, Math.round((battle.monHp / battle.monMaxHp) * 100)) + '%';
    if (monTxt) monTxt.textContent = `${battle.monHp} / ${battle.monMaxHp} HP`;
    if (logEl) logEl.textContent = battle.log;
  }

  // ==================== BALANCED PROGRESSIVE DAMAGE CALCULATOR ====================
  function calcReasonableEnemyHit(st, kind) {
    // Progressive escalation: +8% per consecutive monster attack (capped at +60%), NEVER absurdly melting HP!
    battle.enemyAtkCount = (battle.enemyAtkCount || 0) + 1;
    const escal = 1 + Math.min(0.60, (battle.enemyAtkCount - 1) * 0.08);
    const isBoss = Boolean(battle.mon.isBoss || battle.mon.secretMythic);
    const baseMult = kind === 'wrong' ? 0.58 : kind === 'frenzy' ? 0.42 : 0.48;
    const raw = Math.max(6, Math.round((battle.mon.atk * baseMult - st.def * 0.55) * escal));
    const capPct = kind === 'wrong' ? (isBoss ? 0.24 : 0.16) : (isBoss ? 0.20 : 0.14);
    const capped = Math.min(raw, Math.max(10, Math.round(battle.myMaxHp * capPct)));
    const minionChip = (battle.minions || 0) * Math.max(3, Math.round(battle.myMaxHp * 0.04));
    return capped + minionChip;
  }

  // ==================== REAL-TIME MUTUAL COMBAT (ATB + MONSTER ACTIVE SKILLS!) ====================
  function executeEnemyAtbTurn() {
    if (!battle || battle.finished || battle.locked) return;
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const skills = battle.mon.monSkills || [];

    const skillChance = battle.mon.isBoss ? 0.50 : battle.mon.rarity === 'mythic' ? 0.44 : battle.mon.rarity === 'legendary' ? 0.36 : 0.24;
    if (skills.length && Math.random() < skillChance) {
      const sk = pickRand(skills);
      if (sk === 'ultimate' && !battle.chargingUlt) {
        battle.chargingUlt = true;
        battle.ultRem = 4.2;
        battle.ultMax = 4.2;
        battle.log = `⚠️ 警报！【${battle.monName}】正在蓄力「☄️ 毁灭必杀技」(4.2s)！速答对或用「⏱️ 塞万提斯时停」打断！`;
        playSfx('err');
        battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
        window.renderEspaMon();
        return;
      }
      if (sk === 'split' && (battle.minions || 0) < 2) {
        battle.minions = 2;
        battle.log = `🧬 技能发动！【${battle.monName}】施放「影分身召唤」，分裂出 2 只小怪护卫一起围攻！（用「🔥 变位炎爆」秒清或答题击破！）`;
        playSfx('err');
        battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
        window.renderEspaMon();
        return;
      }
      if (sk === 'shield' && battle.shield < 5) {
        battle.shield = Math.min(6, battle.shield + 2);
        battle.log = `🛡️ 技能发动！【${battle.monName}】展开「再生圣盾」，护盾 +2 层！`;
        playSfx('jump');
        battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
        window.renderEspaMon();
        return;
      }
      if (sk === 'drain') {
        const hit = calcReasonableEnemyHit(st, 'atb');
        const heal = Math.round(battle.monMaxHp * 0.06);
        battle.monHp = Math.min(battle.monMaxHp, battle.monHp + heal);
        applyPlayerDamage(hit, `🩸 【${battle.monName}】发动「嗜血汲取」(第${battle.enemyAtkCount}击)并回血 +${heal}！`);
        return;
      }
      if (sk === 'frenzy') {
        battle.frenzyRem = 6.5;
        const hit = calcReasonableEnemyHit(st, 'frenzy');
        applyPlayerDamage(hit, `⚡ 【${battle.monName}】进入「极速狂暴」并突袭(连击保留)！`);
        return;
      }
    }

    // Standard Live ATB Attack — NEVER wipes your Spanish answer combo!
    const hit = calcReasonableEnemyHit(st, 'atb');
    const minStr = battle.minions > 0 ? ` + ${battle.minions}只影分身` : '';
    applyPlayerDamage(hit, `⚔️ 【${battle.monName}】第${battle.enemyAtkCount}次主动突袭${minStr}（连击保留）！`);
  }

  // ==================== LIVE <=10s QUESTION TIMER + REAL-TIME ENEMY ATB LOOP ====================
  function startQuestionTimer() {
    stopBattleTimer();
    if (!battle || battle.finished) return;
    const carry = battle.qElapsedCarry || 0;
    battle.qElapsedCarry = 0;
    battle.qStartTs = performance.now() - carry * 1000;
    const limit = battle.timerLimit;
    if (carry === 0 && battle.q && battle.q.blindAudio) {
      setTimeout(() => { if (battle && !battle.finished && battle.q) speakES(battle.q.tts); }, 180);
    }

    let lastTick = performance.now();
    battleTimerIv = setInterval(() => {
      if (!battle || battle.finished || battle.locked) { stopBattleTimer(); return; }
      const now = performance.now();
      const dt = Math.min(0.2, (now - lastTick) / 1000);
      lastTick = now;

      // 1. Update <=10s Anti-AI Question Timer
      const elap = (now - battle.qStartTs) / 1000;
      const rem = Math.max(0, limit - elap);
      const bar = document.getElementById('em2-timer-bar');
      const txt = document.getElementById('em2-timer-txt');
      if (bar) {
        bar.style.width = Math.max(0, Math.round((rem / limit) * 100)) + '%';
        bar.style.background = rem <= 2.5 ? '#dc2626' : rem <= 4.5 ? '#f59e0b' : '#16a34a';
      }
      if (txt) {
        txt.textContent = `⏱️ ${rem.toFixed(1)}s`;
        txt.style.color = rem <= 2.5 ? '#dc2626' : 'var(--primary)';
      }
      if (rem <= 0) { stopBattleTimer(); handleBattleTimeout(); return; }

      // 2. Update Fever Mode + Real-Time Enemy ATB / Time Freeze / Ultimate Charge!
      const atbBar = document.getElementById('em2-atb-bar');
      const atbTxt = document.getElementById('em2-atb-txt');
      if (battle.frenzyRem > 0) battle.frenzyRem = Math.max(0, battle.frenzyRem - dt);
      if (battle.feverRem > 0) {
        battle.feverRem = Math.max(0, battle.feverRem - dt);
        const fTxt = document.getElementById('em2-fever-txt');
        if (fTxt) fTxt.textContent = `🔥 词魂狂热 FEVER！剩余 ${battle.feverRem.toFixed(1)}s · 伤×1.5 · 敌减速30% · 掉宝×2！`;
      }

      if (battle.freezeRem > 0) {
        battle.freezeRem = Math.max(0, battle.freezeRem - dt);
        if (atbBar) { atbBar.style.background = '#38bdf8'; }
        if (atbTxt) { atbTxt.textContent = `❄️ 时停冻结 ${battle.freezeRem.toFixed(1)}s`; }
      } else if (battle.chargingUlt) {
        battle.ultRem = Math.max(0, battle.ultRem - dt);
        const uBar = document.getElementById('em2-ult-bar');
        const uTxt = document.getElementById('em2-ult-txt');
        const uPct = Math.max(0, Math.round((1 - battle.ultRem / (battle.ultMax || 4.2)) * 100));
        if (uBar) uBar.style.width = uPct + '%';
        if (uTxt) uTxt.textContent = `☄️ 必杀引爆倒计时 ${battle.ultRem.toFixed(1)}s！`;
        if (battle.ultRem <= 0) {
          battle.chargingUlt = false;
          battle.combo = Math.max(0, battle.combo - 1);
          const ultDmg = Math.max(24, Math.round(battle.myMaxHp * 0.28));
          const died = applyPlayerDamage(ultDmg, `☄️ 【${battle.monName}】引爆「毁灭必杀技」(连击-1)！`);
          if (!died && battle && !battle.finished) {
            battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
            window.renderEspaMon();
          }
          return;
        }
      } else {
        const petDef = getPetDef(battle.activePetId);
        const slowFactor = ((petDef && petDef.bonus === 'time') ? 0.85 : 1.0) * (battle.feverRem > 0 ? 0.70 : 1.0);
        const speedMult = (battle.frenzyRem > 0 ? 1.55 : 1.0) * slowFactor;
        const ratePctPerSec = (100 / (battle.atbDur || 5.4)) * speedMult;
        battle.enemyAtb = Math.min(100, (battle.enemyAtb || 0) + ratePctPerSec * dt);
        if (atbBar) {
          atbBar.style.width = Math.round(battle.enemyAtb) + '%';
          atbBar.style.background = battle.frenzyRem > 0 ? '#dc2626' : battle.enemyAtb >= 78 ? '#f97316' : '#eab308';
        }
        if (atbTxt) {
          atbTxt.textContent = battle.frenzyRem > 0
            ? `⚡ 狂暴进攻 ${Math.round(battle.enemyAtb)}%`
            : `⚔️ 敌方蓄力 ${Math.round(battle.enemyAtb)}%`;
        }
        if (battle.enemyAtb >= 100) {
          battle.enemyAtb = 0;
          executeEnemyAtbTurn();
        }
      }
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
      }, 200);
    } else if (type === 'enemy_atk') {
      if (enemy) { enemy.classList.remove('em2-enemy-dash'); void enemy.offsetWidth; enemy.classList.add('em2-enemy-dash'); }
      setTimeout(() => { if (hero) { hero.classList.remove('em2-hit'); void hero.offsetWidth; hero.classList.add('em2-hit'); } }, 200);
    } else if (type === 'ball') {
      if (ballEl) { ballEl.classList.remove('hidden', 'em2-ball'); void ballEl.offsetWidth; ballEl.classList.add('em2-ball'); }
    }
  }

  function handleBattleTimeout() {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true; stopBattleTimer();
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    recordMasterySample(em, false, battle.timerLimit);
    battle.combo = Math.floor((battle.combo || 0) / 2);
    const hit = calcReasonableEnemyHit(st, 'wrong');
    if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
    const died = applyPlayerDamage(hit, `⏰ 防AI倒计时归零（正解：${battle.q.ans}）！${battle.monName} 猛扑`);
    saveState();
    if (died) { battle.locked = false; return; }
    // Pause both timers and show detailed Spanish review card until user manually clicks!
    battle.waitingReview = {
      isTimeout: true, chosen: '（超时未选）', ans: battle.q.ans,
      q: battle.q.q, exp: battle.q.exp || '记住这道西语表达，下次一定秒答！', tts: battle.q.tts, hit
    };
    battle.locked = false;
    window.renderEspaMon();
  }

  function tickSkillCds() {
    if (!battle || !battle.skillCds) return;
    Object.keys(battle.skillCds).forEach(k => {
      if (battle.skillCds[k] > 0) battle.skillCds[k]--;
    });
  }

  // ==================== BATTLE LOOT: SHARDS + ORE + IRON + FEEDS + PITY + 3-CHEST BLINDBOX! ====================
  function grantBattleLoot(em, map, mon, isCaught) {
    const lootLog = [];
    const skLuck = (em.skills && em.skills.sk_luck) || 0;
    const feverBonus = Boolean(battle && battle.feverTriggered);
    const fMult = feverBonus ? 2 : 1;
    if (feverBonus) lootLog.push('🔥 词魂狂热触发：矿石与碎片双倍暴击！');

    const oreGain = Math.max(1, (map.idx + (mon.isBoss ? 6 : 1) + (skLuck >= 3 ? 1 : 0)) * fMult);
    const ironGain = (mon.isBoss ? (map.idx + 2) : (Math.random() < (0.55 + skLuck * 0.06) ? Math.max(1, Math.floor(map.idx / 2)) : 0)) * fMult;
    em.ore = (em.ore || 0) + oreGain;
    em.iron = (em.iron || 0) + ironGain;
    lootLog.push(`🪨 词根矿石 +${oreGain}`);
    if (ironGain) lootLog.push(`🔥 变位精铁 +${ironGain}`);

    const sqs = map.shardQuals || ['white', 'green'];
    const dropQual = (mon.isBoss || mon.secretMythic) ? sqs[sqs.length - 1] : (Math.random() < (0.35 + skLuck * 0.06) ? sqs[sqs.length - 1] : sqs[0]);
    const shardCnt = ((mon.isBoss || mon.secretMythic) ? 5 : (Math.random() < 0.72 ? 2 : 1)) * fMult;
    em.shards[dropQual] = (em.shards[dropQual] || 0) + shardCnt;
    const qMeta = window.ESPAMON_QUALITY[dropQual] || window.ESPAMON_QUALITY.white;
    lootLog.push(`🧩 ${qMeta.shardName} +${shardCnt}`);

    const feedKey = map.idx >= 5 ? 'f_churro' : map.idx >= 4 ? 'f_paella' : map.idx >= 2 ? 'f_jamon' : 'f_orange';
    const feedDef = (window.ESPAMON_FEEDS || []).find(f => f.id === feedKey);
    em.feeds[feedKey] = (em.feeds[feedKey] || 0) + (mon.isBoss ? 2 : 1);
    if (feedDef) lootLog.push(`${feedDef.name} ×${mon.isBoss ? 2 : 1}`);

    // Gear Pity Counter (8 wins guarantees equipment discovery!)
    em.pityGear = (em.pityGear || 0) + 1;
    const gearPityHit = em.pityGear >= 8;
    if (gearPityHit || mon.isBoss || mon.secretMythic || Math.random() < (0.28 + skLuck * 0.05)) {
      em.pityGear = 0;
      const pool = (window.ESPAMON_GEAR_108 || []).filter(g => g.quality === dropQual);
      if (pool.length) {
        const undisc = pool.filter(g => !em.discoveredGear.includes(g.id));
        const picked = pickRand(undisc.length ? undisc : pool);
        const already = em.bag.some(x => x.itemId === picked.id);
        if (!em.discoveredGear.includes(picked.id)) em.discoveredGear.push(picked.id);
        if (!already) {
          em.uidSeq = (em.uidSeq || 20) + 1;
          em.bag.push({ uid: 'eq_' + em.uidSeq, itemId: picked.id, plus: 0, star: 1 });
          lootLog.push(`🎁 ${gearPityHit ? '【神装保底必出】' : ''}发现新神装：【${qMeta.label} ${picked.name}】！`);
        } else {
          em.shards[dropQual] = (em.shards[dropQual] || 0) + 2;
          lootLog.push(`♻️ 重复装备自动拆为 ${qMeta.shardName} +2`);
        }
      }
    }

    // Ultra-Rare Secret Mythic Counter (0.15% ≈ 1/667 battles; 500-battle lifetime pity!)
    if (mon.secretMythic) em.pityMythic = 0;
    else em.pityMythic = Math.min(500, (em.pityMythic || 0) + 1);

    if (em.dailyBounty) em.dailyBounty.wins = (em.dailyBounty.wins || 0) + 1;

    if (mon.isBoss && !em.badges.includes(map.id)) {
      em.badges.push(map.id);
      lootLog.push(`🏅 获得道馆徽章：【${map.badgeName}】！`);
    }

    const mult = window.getWeeklyMultiplier ? window.getWeeklyMultiplier('espamon') : 1;
    const expGain = Math.round((mon.exp + (isCaught ? 35 : 0)) * mult);
    em.exp = (em.exp || 0) + expGain;
    while (em.exp >= em.lv * 180 + (em.lv - 1) * 75) {
      em.exp -= (em.lv * 180 + (em.lv - 1) * 75);
      em.lv++;
      showDuoReaction(true, `🎉 训练师升级到 Lv.${em.lv}！`, '全属性稳步提升 & 解锁更高阶技能门槛！', 30);
    }
    const petRec = em.pets[battle.activePetId];
    if (petRec && !petRec.dead) {
      const oldSt = getPetStage(petRec.lv);
      petRec.exp = (petRec.exp || 0) + Math.round(expGain * 0.85);
      while (petRec.exp >= petRec.lv * 45) { petRec.exp -= petRec.lv * 45; petRec.lv = Math.min(30, petRec.lv + 1); }
      if (getPetStage(petRec.lv) > oldSt) lootLog.push(`🌟 伙伴进化为【${getPetDisplayName(petRec.id, petRec.lv)}】！`);
    }
    em.wins = (em.wins || 0) + 1;
    addXP(Math.round((mon.isBoss ? 140 : mon.secretMythic ? 120 : 35) * mult));
    markGameStar('espamon');
    if (window.recordRankMatch) {
      const rr = window.recordRankMatch(true, 'espamon', { mapIdx: map.idx, isBoss: Boolean(mon.isBoss), isMythic: Boolean(mon.secretMythic) });
      if (rr && rr.lpGain) {
        lootLog.push(rr.decayed ? `🏆 排位胜点 +${rr.lpGain} LP (低级图衰减·冲更高图!)` : `🏆 排位胜点 +${rr.lpGain} LP`);
      }
    }
    // Prepare 3-pick Victory Mystery Chests!
    if (battle) {
      battle.chests = buildVictoryChests(map, feverBonus);
      battle.chestPicked = -1;
    }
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
    const maps = window.ESPAMON_MAPS || [];
    const activePid = (battle && battle.activePetId) || em.party.find(pid => em.pets[pid] && !em.pets[pid].dead) || em.party[0] || 'p01';
    const st = getTrainerStats(em, activePid);
    const mast = st.mast;
    const dex = window.ESPAMON_DEX || [];
    const caughtCnt = Object.keys(em.pets || {}).length;
    const deadCnt = Object.values(em.pets || {}).filter(p => p.dead).length;
    const expPct = Math.min(100, Math.round((em.exp / st.expNeed) * 100));
    const learnedSkillsCnt = Object.values(em.skills || {}).filter(v => v > 0).length;

    const hdr = `
      <div class="relative rounded-2xl overflow-hidden border border-[var(--border)]">
        <img src="assets/cover_espamon.jpg" class="w-full h-36 object-cover"/>
        <div class="absolute inset-0 p-3 flex flex-col justify-end text-white space-y-1.5" style="background:linear-gradient(to top,rgba(0,0,0,0.92),rgba(0,0,0,0.50),transparent)">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm sm:text-base font-black">🐉 口袋西语 · Lv.${em.lv} · 🏅 徽章 ${em.badges.length}/${maps.length}</div>
              <div class="text-[11px] opacity-90">攻 ${st.atk} · 破甲 ${st.pen} · 防 ${st.def} · 暴击 ${Math.round(st.crit*100)}% · 天启 ${Math.round(st.miracleChance*100)}% · 血 ${st.maxHp}</div>
            </div>
            <span class="px-2.5 py-1 rounded-xl bg-[#f59e0b] text-black text-xs font-black shrink-0">境界 T${mast.lv}/12</span>
          </div>
          <div class="grid grid-cols-5 gap-1 text-[10px] font-bold bg-black/50 backdrop-blur rounded-xl px-2 py-1.5 text-center">
            <div>✅ <strong class="text-[#fde047]">${mast.totalOk}</strong>题</div>
            <div>🎯 <strong class="text-[#86efac]">${mast.acc}%</strong></div>
            <div>⚡ <strong class="text-[#7dd3fc]">${mast.avgSec ? mast.avgSec + 's' : '待测'}</strong></div>
            <div>📖 <strong class="text-[#fbcfe8]">${mast.vocab}</strong>词</div>
            <div>🕸️ <strong class="text-[#c4b5fd]">${mast.assoc}</strong>联</div>
          </div>
          <div class="flex items-center gap-2 text-[10px]">
            <span class="font-mono whitespace-nowrap">EXP ${em.exp}/${st.expNeed}</span>
            <div class="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#facc15]" style="width:${expPct}%"></div></div>
            <span class="whitespace-nowrap">📐语法 ${mast.gram} · 🪨${em.ore} 🔥${em.iron}</span>
          </div>
        </div>
      </div>
      <div class="p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-[11px] space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <span>🇪🇸 <strong>T${mast.lv} ${mast.tier.name}</strong>（五维考核：准度/速度 + 词汇 + 关联词 + 语法全部达标方能升境！）</span>
          <button type="button" onclick="window._em2ToggleDevLock()" class="px-2 py-0.5 rounded-lg font-black cursor-pointer border ${devUnlockMaps ? 'bg-[#fef3c7] border-[#f59e0b] text-[#92400e]' : 'bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)]'}">${devUnlockMaps ? '🧪 测试解锁中 (点此恢复硬核锁区)' : '🔒 正式硬核锁区'}</button>
        </div>
        ${mast.nextTier ? `
          <div class="flex flex-wrap gap-1.5 text-[10px] font-bold">
            <span class="px-1.5 py-0.5 rounded-md ${mast.totalOk >= mast.nextTier.minOk ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'}">${mast.totalOk >= mast.nextTier.minOk ? '✅' : '🔒'} 答对 ${mast.totalOk}/${mast.nextTier.minOk}</span>
            <span class="px-1.5 py-0.5 rounded-md ${mast.acc >= mast.nextTier.minAcc && mast.avgSec > 0 && mast.avgSec <= mast.nextTier.maxSec ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'}">${mast.acc >= mast.nextTier.minAcc && mast.avgSec > 0 && mast.avgSec <= mast.nextTier.maxSec ? '✅' : '🔒'} 准≥${mast.nextTier.minAcc}% · 速≤${mast.nextTier.maxSec}s</span>
            <span class="px-1.5 py-0.5 rounded-md ${mast.vocab >= (mast.nextTier.minVocab||0) ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'}">${mast.vocab >= (mast.nextTier.minVocab||0) ? '✅' : '🔒'} 词汇 ${mast.vocab}/${mast.nextTier.minVocab||0}</span>
            <span class="px-1.5 py-0.5 rounded-md ${mast.assoc >= (mast.nextTier.minAssoc||0) ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'}">${mast.assoc >= (mast.nextTier.minAssoc||0) ? '✅' : '🔒'} 关联词 ${mast.assoc}/${mast.nextTier.minAssoc||0}</span>
            <span class="px-1.5 py-0.5 rounded-md ${mast.gram >= (mast.nextTier.minGram||0) ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'}">${mast.gram >= (mast.nextTier.minGram||0) ? '✅' : '🔒'} 语法 ${mast.gram}/${mast.nextTier.minGram||0}</span>
          </div>
        ` : '<div class="text-[var(--primary)] font-bold">👑 已登顶 T12 C2 西语母语神格！五维全满 · 万神殿全解封！</div>'}
      </div>
      <div class="grid grid-cols-5 gap-1 text-[10px] sm:text-xs font-black">
        <button type="button" onclick="window._em2Tab('map')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='map'||subTab==='battle'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🗺️ ${maps.length}大地图</button>
        <button type="button" onclick="window._em2Tab('forge')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='forge'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🔨 铁匠铺</button>
        <button type="button" onclick="window._em2Tab('skills')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='skills'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">📚 技能(${learnedSkillsCnt}/6)</button>
        <button type="button" onclick="window._em2Tab('pets')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='pets'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">${deadCnt > 0 ? `💀复活(${deadCnt})` : '🍖 喂养队'}</button>
        <button type="button" onclick="window._em2Tab('dex')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='dex'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">📖 千宠(${caughtCnt})</button>
      </div>
    `;

    let body = '';
    if (subTab === 'map') {
      stopBattleTimer(); stopQuenchTimer();
      const allDead = em.party.every(pid => em.pets[pid] && em.pets[pid].dead);
      const db = em.dailyBounty || { fastAns: 0, fevers: 0, wins: 0, claimed: {} };
      const bounties = [
        { id: 'b_fast',  icon: '⚡', name: '极速出招', cur: db.fastAns || 0, goal: 5, rew: '🪨8 + 🧩绿×3' },
        { id: 'b_fever', icon: '🔥', name: '词魂狂热', cur: db.fevers || 0,  goal: 1, rew: '🔥3 + 🍊×2' },
        { id: 'b_hunt',  icon: '⚔️', name: '狩猎精英', cur: db.wins || 0,    goal: 3, rew: '⚡150XP + 🧩蓝×2' }
      ];
      const pityM = Math.min(500, em.pityMythic || 0);
      const pityG = Math.min(8, em.pityGear || 0);
      const canMythicEnc = devUnlockMaps || (mast.vocab >= 4500 && mast.assoc >= 2500 && mast.gram >= 210 && mast.acc >= 90);
      const mythicPct = ((0.0015 + ((em.skills && em.skills.sk_luck) || 0) * 0.0004) * 100).toFixed(2);
      body = `
        <!-- DELE/CEFR REALISTIC PITY & ENCOUNTER BENCHMARK + DAILY BOUNTY STRIP -->
        <div class="p-3 rounded-2xl bg-gradient-to-r from-[#fff7ed] via-[#fefce8] to-[#fdf4ff] border-2 border-[#f59e0b]/50 space-y-2.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-black text-[#b45309]">
              <span>🌌 隐藏神话奇遇：<strong class="text-[#dc2626]">${mythicPct}%</strong> 极罕见概率（约 1/${Math.round(100/Number(mythicPct))} 场 · 500场保底 ${pityM}/500${canMythicEnc ? ' · ✅ B2资格已开' : ' · 🔒 需B2: 4500词/210语法/90%准'}）</span>
            </div>
            <div class="font-black text-[#7c3aed]">🎁 神装保底：${pityG}/8 · 🔥 最高连击：${em.bestCombo || 0}</div>
          </div>
          <div class="text-[10px] font-bold text-[#6b7280]">📘 DELE/CEFR 官方量级：A1(650词/35语法) · A2(1,500词/75语法) · B1(2,500词/135语法) · B2(5,000词/240语法) · C1(7,000词/300语法) · C2(10,000词/380语法)</div>
          <div class="h-1.5 rounded-full bg-black/10 overflow-hidden"><div class="h-full bg-gradient-to-r from-[#f59e0b] to-[#dc2626] transition-all" style="width:${Math.round((pityM/500)*100)}%"></div></div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-0.5">
            ${bounties.map(bt => {
              const done = bt.cur >= bt.goal;
              const claimed = Boolean(db.claimed && db.claimed[bt.id]);
              return `
                <div class="p-2 rounded-xl bg-white/90 border ${claimed ? 'border-[#16a34a]/40 opacity-75' : done ? 'border-[#f59e0b] shadow-sm' : 'border-[var(--border)]'} flex items-center justify-between gap-1.5">
                  <div class="min-w-0">
                    <div class="font-black text-[11px] truncate">${bt.icon} ${bt.name} (${Math.min(bt.cur, bt.goal)}/${bt.goal})</div>
                    <div class="text-[10px] text-[var(--muted-foreground)] font-bold">奖：${bt.rew}</div>
                  </div>
                  ${claimed ? `<span class="px-2 py-0.5 rounded-lg bg-[#dcfce7] text-[#15803d] text-[10px] font-black shrink-0">✓已领</span>`
                    : done ? `<button type="button" onclick="window._em2ClaimBounty('${bt.id}')" class="px-2 py-1 rounded-lg bg-[#f59e0b] text-black text-[10px] font-black cursor-pointer animate-pulse shrink-0">🎁领取</button>`
                    : `<span class="px-1.5 py-0.5 rounded-lg bg-[var(--content)] text-[10px] font-mono font-bold shrink-0">${Math.round((bt.cur/bt.goal)*100)}%</span>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ${allDead ? `<div class="p-3 rounded-2xl bg-[#fee2e2] border-2 border-[#dc2626] text-xs font-black text-[#b91c1c] flex flex-wrap items-center justify-between gap-2"><span>💀 你的出战小队全员阵亡！请先前往「🍖 喂养复活」花 XP/材料复活或换宠再出战！</span><button type="button" onclick="window._em2Tab('pets')" class="px-3 py-1 rounded-xl bg-[#dc2626] text-white font-black cursor-pointer">去复活宠物 →</button></div>` : ''}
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
            const mCnt = (m.monsters || []).length;
            return `
              <div class="rounded-2xl p-3.5 border-2 ${unlocked ? 'border-[var(--border)]' : 'border-dashed border-[var(--border)] opacity-90'} space-y-2.5" style="background:${m.bg}">
                <div class="flex items-center justify-between gap-1">
                  <span class="px-2.5 py-0.5 rounded-full bg-black/75 text-white font-black">${m.name}</span>
                  <span class="px-2 py-0.5 rounded-full bg-white/90 text-[var(--foreground)] font-mono font-black text-[10px]">⏱️ ${m.timerSec}s · 需T${reqM}</span>
                </div>
                <div class="p-3 rounded-xl shadow-sm space-y-1.5" style="background:rgba(255,255,255,0.96);color:#111827;">
                  <div class="flex items-center justify-between text-[11px] font-black">
                    <span class="text-[#b91c1c]">${m.cefr}</span>
                    <span class="px-2 py-0.5 rounded-full ${hasBadge ? 'bg-[#dcfce7] text-[#15803d]' : unlocked ? 'bg-[#dbeafe] text-[#1d4ed8]' : 'bg-[#f3f4f6] text-[#374151]'}">${hasBadge ? '🏅 已通关' : unlocked ? (devUnlockMaps && !(badgeOk && mastOk) ? '🧪 测试放行' : '🟢 已解锁') : '🔒 锁区封印'}</span>
                  </div>
                  <div class="text-[11px] text-[#374151] font-medium leading-snug">${m.desc}</div>
                  <div class="flex flex-wrap items-center justify-between gap-1 text-[10px] font-extrabold bg-[#fef3c7] border border-[#fcd34d] text-[#78350f] px-2 py-1 rounded-lg">
                    <span>🎫 BOSS门票：${costStr}</span>
                    <span>🐉 栖息 ${mCnt} 种 · 🧩 ${sqs}</span>
                  </div>
                  <div class="text-[10px] font-extrabold bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] px-2 py-1 rounded-lg leading-snug">👑 道馆BOSS：${boss.evos[2]}（${boss.hp} HP · 甲${boss.armor} · ${boss.shield}盾 · 攻${boss.atk} · 技能:${(boss.monSkills||[]).map(k=>(window.ESPAMON_MON_SKILLS[k]||{}).icon||'').join('')}）</div>
                </div>
                ${unlocked ? `
                  <div class="grid grid-cols-2 gap-1.5">
                    <button type="button" onclick="window._em2Enter('${m.id}', false)" class="py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 探索刷怪 (遇隐藏神话)</button>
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
      const monGate = checkMonster5DGate(em, b.mon);
      const resCatchMod = monGate.gated ? (monGate.ok ? 0.10 : -0.45) : 0;
      const catchChance = Math.min(0.95, Math.max(0.02, b.mon.catchBase + (1 - b.monHp / b.monMaxHp) * 0.42 + st.catchAdd + resCatchMod - (b.shield > 0 ? 0.35 : 0)));
      const monSkillIcons = (b.mon.monSkills || []).map(k => {
        const ms = (window.ESPAMON_MON_SKILLS || {})[k];
        return ms ? `${ms.icon}${ms.name}` : '';
      }).filter(Boolean).join(' · ');
      const activePlayerSkills = (window.ESPAMON_PLAYER_SKILLS || []).filter(sk => sk.kind === 'active' && (em.skills[sk.id] || 0) > 0);
      const alivePartyCount = em.party.filter(pid => em.pets[pid] && !em.pets[pid].dead).length;

      const inFever = (b.feverRem || 0) > 0;
      const feverPct = inFever ? 100 : Math.min(100, Math.round(((b.feverGauge || 0) / 5) * 100));
      body = `
        <div class="space-y-3 text-xs">
          <div class="rounded-3xl overflow-hidden border-2 ${b.chargingUlt ? 'border-[#ef4444] em2-ult-pulse' : inFever ? 'border-[#facc15] em2-fever-glow' : 'border-[var(--border)]'} shadow-md relative" style="background:${b.map.arenaBg}">
            <div class="p-3 bg-black/50 backdrop-blur-sm text-white space-y-1.5">
              ${inFever ? `<div id="em2-fever-txt" class="px-2.5 py-1 rounded-xl bg-gradient-to-r from-[#f59e0b] via-[#ea580c] to-[#dc2626] text-white text-[11px] font-black text-center shadow">🔥 词魂狂热 FEVER！剩余 ${b.feverRem.toFixed(1)}s · 伤×1.5 · 敌减速30% · 掉宝×2！</div>` : ''}
              <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-black text-xs sm:text-sm truncate">${b.mon.secretMythic ? '🔴 隐藏神话 · ' : b.mon.isBoss ? '👑 道馆BOSS · ' : ''}${escH(b.monName)}</div>
                  <div class="text-[10px] opacity-90">🛡️ 护甲 ${b.mon.armor} · 护盾 ${'🔷'.repeat(Math.max(0, b.shield)) || '已破!'} · 攻 ${b.mon.atk}${monSkillIcons ? ` · 技[${monSkillIcons}]` : ''}</div>
                </div>
                <div class="w-32 shrink-0 space-y-1">
                  <div class="h-2.5 rounded-full bg-white/25 overflow-hidden"><div id="em2-mon-hp-bar" class="h-full bg-[#ef4444] transition-all duration-200" style="width:${monPct}%"></div></div>
                  <div id="em2-mon-hp-txt" class="text-right font-mono text-[10px] font-black">${b.monHp} / ${b.monMaxHp} HP</div>
                </div>
              </div>
              <!-- REAL-TIME ENEMY ATB ATTACK BAR -->
              <div class="flex items-center gap-2 text-[10px]">
                <span id="em2-atb-txt" class="font-black whitespace-nowrap text-[#fde047]">${b.freezeRem > 0 ? `❄️ 时停冻结 ${b.freezeRem.toFixed(1)}s` : `⚔️ 敌方蓄力 ${Math.round(b.enemyAtb || 0)}%`}</span>
                <div class="flex-1 h-2 rounded-full bg-white/20 overflow-hidden"><div id="em2-atb-bar" class="h-full bg-[#eab308] transition-all duration-75" style="width:${Math.round(b.enemyAtb || 0)}%"></div></div>
              </div>
              ${monGate.gated ? `<div class="px-2 py-1 rounded-lg text-[10px] font-black ${monGate.ok ? 'bg-[#15803d]/85 text-white' : 'bg-[#7f1d1d]/90 text-[#fecaca]'}">${monGate.ok ? '✨ 西语五维共鸣达标！（全额破甲伤害 + 捕捉率 +10%）' : `🧠 高阶神兽五维共鸣不足（缺：${monGate.fails.join(' · ')}）→ 伤害 -20% · 捕捉率受压制 -45%`}</div>` : ''}
              ${b.chargingUlt ? `
                <div class="p-1.5 rounded-xl bg-[#dc2626] text-white flex items-center gap-2 animate-pulse">
                  <span id="em2-ult-txt" class="font-black whitespace-nowrap">☄️ 必杀引爆倒计时 ${(b.ultRem||4).toFixed(1)}s！</span>
                  <div class="flex-1 h-2 rounded-full bg-black/40 overflow-hidden"><div id="em2-ult-bar" class="h-full bg-[#fef08a]" style="width:10%"></div></div>
                  <span class="font-black text-[10px] whitespace-nowrap">速答对打断!</span>
                </div>
              ` : ''}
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
                <div class="relative w-20 h-20 sm:w-24 sm:h-24 em2-float shrink-0">
                  ${window.renderMonsterSpriteSVG(st.petDef, getPetStage(st.petRec.lv))}
                  ${b.guardStacks > 0 ? `<span class="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0284c7] text-white text-[9px] font-black whitespace-nowrap shadow">🛡️ 结界×${b.guardStacks}</span>` : ''}
                </div>
              </div>
              <div id="em2-beam-fx" class="hidden absolute left-28 top-1/2 -translate-y-1/2 text-3xl z-20 pointer-events-none">⚡🔥</div>
              <div id="em2-ball-fx" class="hidden absolute right-14 top-1/2 -translate-y-1/2 w-11 h-11 z-20 pointer-events-none">${window.renderGearIconSVG(st.b.defObj, st.b.plus, st.b.star)}</div>
              <div id="em2-dmg-pop" class="hidden absolute right-8 top-4 text-lg sm:text-2xl font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] z-30 pointer-events-none">-99</div>
              <div id="em2-enemy-spr" class="relative z-10 flex flex-col items-center">
                <div class="flex items-end gap-1">
                  ${b.minions > 0 ? `<div class="flex flex-col items-center -mr-2 mb-1"><span class="px-1.5 py-0.5 rounded-full bg-[#7c3aed] text-white text-[9px] font-black shadow">🧬影分身×${b.minions}</span><div class="w-12 h-12 opacity-90">${window.renderMonsterSpriteSVG(b.mon, 0)}</div></div>` : ''}
                  <div class="${(b.mon.isBoss || b.mon.secretMythic) ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-24 h-24 sm:w-28 sm:h-28'} em2-float" style="${b.shield > 0 ? 'filter:drop-shadow(0 0 12px rgba(56,189,248,0.85));' : ''}">${window.renderMonsterSpriteSVG(b.mon, (b.mon.isBoss || b.mon.secretMythic) ? 2 : 0)}</div>
                </div>
                ${b.shield > 0 ? `<span class="-mt-2 px-2.5 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-black shadow-md border border-white/40">🔷 护盾×${b.shield}</span>` : ''}
              </div>
            </div>
            <div class="px-3 py-2 bg-black/50 backdrop-blur-sm text-white space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-black whitespace-nowrap">🙋 Lv.${em.lv} · ${escH(getPetDisplayName(st.petRec.id, st.petRec.lv))}</span>
                <div class="flex-1 h-2.5 rounded-full bg-white/25 overflow-hidden"><div id="em2-my-hp-bar" class="h-full bg-[#22c55e] transition-all duration-200" style="width:${myPct}%"></div></div>
                <span id="em2-my-hp-txt" class="font-mono font-black whitespace-nowrap">❤️ ${b.myHp}/${b.myMaxHp}</span>
                ${b.combo >= 2 ? `<span class="px-2 py-0.5 rounded-full bg-[#facc15] text-black text-[10px] font-black">🔥 ${b.combo}连击</span>` : ''}
              </div>
              <div class="flex items-center gap-2 text-[10px]">
                <span class="font-black text-[#fde047] whitespace-nowrap">${inFever ? '🔥 狂热沸腾!' : `🔥 词魂槽 ${Math.min(5, b.feverGauge || 0)}/5`}</span>
                <div class="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-gradient-to-r from-[#facc15] to-[#f97316] transition-all" style="width:${feverPct}%"></div></div>
                <span class="opacity-85 whitespace-nowrap">${inFever ? '速答续时+2.5s' : '满5触发狂热×2掉宝'}</span>
              </div>
            </div>
          </div>

          <div id="em2-battle-log" class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold text-[var(--primary)] leading-snug">${b.log}</div>

          ${b.finished ? `
            <div class="p-4 rounded-2xl border-2 text-center space-y-2.5 ${b.result === 'lose' ? 'bg-[#fee2e2] border-[#dc2626]' : 'bg-[#dcfce7] border-[#16a34a]'}">
              <div class="text-base font-black ${b.result === 'lose' ? 'text-[#b91c1c]' : 'text-[#15803d]'}">
                ${b.result === 'caught' ? `🔴 叮！成功收服【${escH(b.monName)}】！` : b.result === 'win' ? `🏆 击败【${escH(b.monName)}】！` : `💀 全队阵亡！宠物已保持阵亡状态，请前往「🍖 喂养复活」花 XP 或材料复活后再战！`}
              </div>
              ${b.lootLog && b.lootLog.length ? `<div class="flex flex-wrap justify-center gap-1.5">${b.lootLog.map(l => `<span class="px-2 py-1 rounded-xl bg-white border border-[var(--border)] font-black text-[11px]">${escH(l)}</span>`).join('')}</div>` : ''}
              ${b.result !== 'lose' && b.chests && b.chests.length ? `
                <div class="p-3 rounded-2xl bg-gradient-to-r from-[#fef3c7] via-[#fff7ed] to-[#fef3c7] border-2 border-[#f59e0b] space-y-2">
                  <div class="font-black text-[#b45309]">${b.chestPicked < 0 ? '🎁 战利品三选一神秘盲盒！（点开 1 个宝箱，看看能否抽出超级暴击大奖！）' : '🎉 神秘宝箱已揭晓！'}</div>
                  <div class="grid grid-cols-3 gap-2">
                    ${b.chests.map((ch, idx) => {
                      const picked = b.chestPicked === idx;
                      const revealed = b.chestPicked >= 0;
                      return revealed ? `
                        <div class="p-2 rounded-xl border-2 text-center space-y-1 ${picked ? 'bg-white border-[#ea580c] shadow-md scale-[1.03]' : 'bg-white/60 border-[var(--border)] opacity-70'}">
                          <div class="text-xl">${ch.icon}</div>
                          <div class="text-[10px] font-black leading-tight ${picked ? 'text-[#c2410c]' : 'text-[var(--muted-foreground)]'}">${picked ? '【你的大奖】' : '未选：'}${escH(ch.label)}</div>
                        </div>
                      ` : `
                        <button type="button" onclick="window._em2OpenChest(${idx})" class="em2-chest p-3 rounded-xl bg-gradient-to-b from-[#fde047] to-[#f59e0b] border-2 border-[#b45309] text-black font-black cursor-pointer shadow space-y-1">
                          <div class="text-2xl">🎁</div>
                          <div class="text-[11px]">神秘宝箱 ${idx + 1}</div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
              <div class="flex flex-wrap justify-center gap-2 pt-1">
                ${b.result === 'lose'
                  ? `<button type="button" onclick="window._em2Tab('pets')" class="px-4 py-2 rounded-xl bg-[#dc2626] text-white font-black cursor-pointer">💀 前往复活宠物</button>`
                  : `<button type="button" onclick="window._em2Enter('${b.map.id}', ${b.mon.isBoss ? 'true' : 'false'})" class="px-4 py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 再来一战</button>`}
                <button type="button" onclick="window._em2Tab('skills')" class="px-3.5 py-2 rounded-xl bg-[#7c3aed] text-white font-black cursor-pointer">📚 技能学院</button>
                <button type="button" onclick="window._em2Tab('forge')" class="px-3.5 py-2 rounded-xl duo-btn-green font-black cursor-pointer">🔨 铁匠铺</button>
                <button type="button" onclick="window._em2Tab('map')" class="px-3.5 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🗺️ 返回地图</button>
              </div>
            </div>
          ` : b.waitingReview ? `
            <div class="p-4 rounded-2xl bg-[#fff7ed] border-2 border-[#ea580c] space-y-3 anim-pop">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-1 rounded-full bg-[#dc2626] text-white font-black text-xs">📖 错题精讲 · 敌方进攻与计时已暂停</span>
                <button type="button" onclick="speakES('${escJ(b.waitingReview.tts)}')" class="px-3 py-1 rounded-xl bg-[var(--primary)] text-white font-black cursor-pointer">🔊 朗读正解</button>
              </div>
              <div onclick="window._em2NextAfterReview()" class="p-3 rounded-xl bg-white border border-[#fdba74] hover:border-[#ea580c] cursor-pointer space-y-2 text-xs">
                <div class="font-bold text-[var(--muted-foreground)]">题目：${escH(b.waitingReview.q)}</div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded-lg bg-[#fee2e2] text-[#b91c1c] font-bold">❌ 你的选择：${escH(b.waitingReview.chosen)}</span>
                  <span class="px-2 py-0.5 rounded-lg bg-[#dcfce7] text-[#15803d] font-black">✅ 正确答案：${escH(b.waitingReview.ans)}</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[#fefce8] border border-[#fde047] text-[var(--foreground)] leading-relaxed">
                  <strong>💡 错题解析（已自动收入「🧠 每日记忆」易错本 · 点击此处或下方按钮继续）：</strong><br/>${escH(b.waitingReview.exp)}
                </div>
              </div>
              <button type="button" onclick="window._em2NextAfterReview()" class="w-full py-3 rounded-2xl duo-btn font-black text-sm cursor-pointer shadow-md">✅ 我看懂解析了，点击进入下一题（开始计时） →</button>
            </div>
          ` : `
            <div class="p-3.5 rounded-2xl bg-[var(--card)] border-2 border-[var(--primary)]/40 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full bg-[var(--content)] font-black text-[var(--primary)]">${escH(b.q.tag)} · 🛡️防AI ${b.timerLimit}s</span>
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

              <!-- LEARNED ACTIVE SKILLS CAST BAR -->
              ${activePlayerSkills.length ? `
                <div class="p-2 rounded-xl bg-[var(--content)] border border-[var(--border)] space-y-1">
                  <div class="text-[10px] font-black text-[var(--muted-foreground)]">⚡ 主动西语技能栏（实时释放 · 答题缩减冷却）：</div>
                  <div class="flex flex-wrap gap-1.5">
                    ${activePlayerSkills.map(sk => {
                      const lv = em.skills[sk.id] || 0;
                      const cd = (b.skillCds && b.skillCds[sk.id]) || 0;
                      const ready = cd <= 0;
                      return `<button type="button" ${ready ? '' : 'disabled'} onclick="window._em2CastSkill('${sk.id}')" class="px-2.5 py-1.5 rounded-xl font-black text-[11px] border ${ready ? 'bg-[#7c3aed] text-white border-[#6d28d9] cursor-pointer shadow-sm' : 'bg-[var(--card)] text-[var(--muted-foreground)] border-[var(--border)] opacity-55'}">${sk.icon} ${sk.name}+${lv} ${ready ? '[释放!]' : `[CD ${cd}]`}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : `<div class="text-[10px] text-[var(--muted-foreground)] font-bold">💡 提示：去「📚 技能学院」达标西语四维熟练度并消耗矿石，可学习主动神技（破甲斩、清分身炎爆、时停打断必杀、结界格挡）！</div>`}

              <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)]">
                <button type="button" onclick="window._em2ThrowBall()" class="flex-1 py-2 px-2 rounded-xl duo-btn font-black cursor-pointer">🔴 扔${st.b.defObj.name} (${Math.round(catchChance*100)}%)</button>
                <button type="button" onclick="window._em2Heal()" class="px-2.5 py-2 rounded-xl duo-btn-green font-bold cursor-pointer">🧪 橙汁+45HP</button>
                ${alivePartyCount > 1 ? `<button type="button" onclick="window._em2SwapPet()" class="px-2.5 py-2 rounded-xl bg-[#2563eb] text-white font-bold cursor-pointer">🔄 换宠</button>` : ''}
                <button type="button" onclick="window._em2Tab('map')" class="px-2.5 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🏃 撤</button>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (subTab === 'skills') {
      stopBattleTimer(); stopQuenchTimer();
      const prof = eval4DProficiency(em);
      const skills = window.ESPAMON_PLAYER_SKILLS || [];
      body = `
        <div class="space-y-3 text-xs">
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border-2 border-[#7c3aed]/40 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-black text-sm text-[#6d28d9]">📚 西语技能学院（DELE/CEFR 真实西语能力考核 · 不卡游戏等级 · +1 A1 → +5 C1+）</div>
              <span class="px-2.5 py-0.5 rounded-full bg-[#7c3aed] text-white font-black text-[10px]">🪨矿石 ${em.ore} · 🔥精铁 ${em.iron}</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[10px] text-[var(--muted-foreground)] font-bold">① 实战准确率 & 速度</div>
                <div class="text-sm font-black text-[#16a34a]">${prof.acc}% · ${prof.avgSec ? prof.avgSec + 's' : '待测'}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[10px] text-[var(--muted-foreground)] font-bold">② 核心词汇量 (B2需5000)</div>
                <div class="text-sm font-black text-[#2563eb]">${prof.vocab} 词</div>
              </div>
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[10px] text-[var(--muted-foreground)] font-bold">③ 关联词汇网 (B2需3000)</div>
                <div class="text-sm font-black text-[#db2777]">${prof.assoc} 联</div>
              </div>
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[10px] text-[var(--muted-foreground)] font-bold">④ PCIC 语法点 (B2需240)</div>
                <div class="text-sm font-black text-[#7c3aed]">${prof.gram} 点</div>
              </div>
            </div>
            <div class="text-[10px] text-[var(--muted-foreground)]">💡 不看虚高游戏等级！完全依据塞万提斯学院 DELE/CEFR 真实标准（词汇 + 关联词 + 语法 + 高准确率）解锁高阶神技！</div>
          </div>

          ${skillFxMsg ? `<div class="p-3 rounded-2xl bg-[#ede9fe] border-2 border-[#7c3aed] font-black text-[#5b21b6] anim-pop">${escH(skillFxMsg)}</div>` : ''}

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${skills.map(sk => {
              const curLv = (em.skills && em.skills[sk.id]) || 0;
              const isMax = curLv >= sk.maxLv;
              const nextLv = Math.min(sk.maxLv, curLv + 1);
              const req = sk.req(nextLv);
              const okVoc = devUnlockMaps || prof.vocab >= req.vocab;
              const okAssoc = devUnlockMaps || prof.assoc >= (req.assoc || 0);
              const okGram = devUnlockMaps || prof.gram >= req.gram;
              const okAcc = devUnlockMaps || prof.acc >= req.acc;
              const okMat = (em.ore || 0) >= req.ore && (em.iron || 0) >= req.iron;
              const canLearn = !isMax && okVoc && okAssoc && okGram && okAcc && okMat;
              return `
                <div class="p-3.5 rounded-2xl bg-[var(--content)] border-2 ${curLv > 0 ? 'border-[#7c3aed]' : 'border-[var(--border)]'} space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="font-black text-sm">${sk.icon} ${sk.name} <span class="text-[#7c3aed]">${curLv > 0 ? `+${curLv}` : '未习得'}</span></div>
                      <div class="text-[10px] font-mono text-[var(--muted-foreground)]">${sk.es} · ${sk.kind === 'active' ? `主动技 · CD ${sk.cd}回合` : '常驻被动技'}${!isMax && req.cefr ? ` · 对应 ${req.cefr}` : ''}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${curLv > 0 ? 'bg-[#7c3aed] text-white' : 'bg-[var(--card)] text-[var(--muted-foreground)]'}">${curLv}/${sk.maxLv}</span>
                  </div>
                  <div class="text-[11px] leading-snug">${sk.desc}</div>
                  <div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[11px] font-bold text-[#6d28d9]">
                    ${curLv > 0 ? `当前 +${curLv}：${sk.effectText(curLv)}` : `习得 +1 效果：${sk.effectText(1)}`}
                  </div>
                  ${isMax ? `<div class="py-1.5 text-center rounded-xl bg-[#fef3c7] text-[#92400e] font-black">👑 已修至最高境界 +${sk.maxLv}！</div>` : `
                    <div class="grid grid-cols-2 gap-1 text-[10px] font-bold">
                      <span class="${okAcc ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${okAcc ? '✅' : '🔒'} 准确率 ≥ ${req.acc}%</span>
                      <span class="${okVoc ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${okVoc ? '✅' : '🔒'} 词汇 ≥ ${req.vocab}</span>
                      <span class="${okAssoc ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${okAssoc ? '✅' : '🔒'} 关联词 ≥ ${req.assoc || 0}</span>
                      <span class="${okGram ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${okGram ? '✅' : '🔒'} 语法 ≥ ${req.gram}</span>
                    </div>
                    <button type="button" onclick="window._em2LearnSkill('${sk.id}')" class="w-full py-2 rounded-xl font-black cursor-pointer ${canLearn ? 'bg-[#7c3aed] text-white shadow' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]'}">
                      ${curLv === 0 ? '✨ 消耗材料习得 +1' : `⬆️ 进阶至 +${nextLv}`} (🪨${req.ore}${req.iron ? ` 🔥${req.iron}` : ''})
                    </button>
                  `}
                </div>
              `;
            }).join('')}
          </div>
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
        const gGate = checkGear5DGate(em, qMeta);
        const canMastery = gGate.ok;
        forgeBody = `
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-3">
            <div class="font-black text-sm">🧩 碎片神装合成台（五维西语考核达标才可锻造与驾驭高阶神装！）</div>
            <div class="flex flex-wrap gap-1.5">
              ${quals.map(q => `<button type="button" onclick="window._em2CraftQual('${q.id}')" class="px-2.5 py-1.5 rounded-xl font-black border-2 cursor-pointer text-[11px]" style="border-color:${q.color};background:${craftQual===q.id?q.color:'var(--card)'};color:${craftQual===q.id?'#fff':q.color}">${q.label} (×${em.shards[q.id]||0})</button>`).join('')}
            </div>
            <div class="p-2.5 rounded-xl bg-[var(--card)] border text-[11px] space-y-1.5">
              <div class="flex flex-wrap justify-between gap-2">
                <span>当前选择：<strong style="color:${qMeta.color}">${qMeta.label}</strong>（强化上限 +${qMeta.maxPlus} · 升星上限 ★${qMeta.maxStar}）</span>
                <span>合成消耗：<strong>${qMeta.shardName} ×${qMeta.craftShards}</strong>（库存 ${haveSh}）</span>
              </div>
              <div class="flex flex-wrap gap-1.5 text-[10px] font-bold">
                <span class="px-1.5 py-0.5 rounded bg-[var(--content)] font-black">${qMeta.cefrTag || 'DELE'}</span>
                <span class="${mast.acc >= (qMeta.reqAcc||0) ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${mast.acc >= (qMeta.reqAcc||0) ? '✅' : '🔒'} 准≥${qMeta.reqAcc||0}%</span>
                <span class="${mast.vocab >= (qMeta.reqVocab||0) ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${mast.vocab >= (qMeta.reqVocab||0) ? '✅' : '🔒'} 词汇 ${mast.vocab}/${qMeta.reqVocab||0}</span>
                <span class="${mast.assoc >= (qMeta.reqAssoc||0) ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${mast.assoc >= (qMeta.reqAssoc||0) ? '✅' : '🔒'} 关联词 ${mast.assoc}/${qMeta.reqAssoc||0}</span>
                <span class="${mast.gram >= (qMeta.reqGram||0) ? 'text-[#16a34a]' : 'text-[#dc2626]'}">${mast.gram >= (qMeta.reqGram||0) ? '✅' : '🔒'} 语法 ${mast.gram}/${qMeta.reqGram||0}</span>
              </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${slots.map(sl => {
                const sample = allGear.find(x => x.slot === sl.id && x.quality === craftQual);
                return `
                  <div class="p-3 rounded-2xl bg-[var(--card)] border-2 space-y-2 text-center" style="border-color:${qMeta.color}">
                    <div class="w-14 h-14 mx-auto p-1.5 rounded-2xl" style="background:${qMeta.bg};box-shadow:${qMeta.glow}">${window.renderGearIconSVG(sample, 0, 1)}</div>
                    <div class="font-black">${sl.icon} 合成${qMeta.short}${sl.name}</div>
                    <div class="text-[10px] text-[var(--muted-foreground)]">随机打造 3 款专属造型之一</div>
                    ${!canMastery ? `<div class="py-1.5 px-1 rounded-xl bg-[#fee2e2] text-[#b91c1c] font-bold text-[10px]">🔒 五维西语未达标</div>`
                      : `<button type="button" onclick="window._em2Craft('${sl.id}','${craftQual}')" class="w-full py-1.5 rounded-xl duo-btn font-black text-[11px] cursor-pointer">🔥 消耗 ${qMeta.craftShards} 片合成</button>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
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
            <div class="font-black text-sm">🏥 宠物喂养 & 复活中心（阵亡不会免费满血！三选一：花 XP 复活 / 花材料复活 / 暂保持阵亡）</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${feeds.map(f => `<div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center"><div class="font-black">${f.name}</div><div class="text-[11px] text-[var(--primary)] font-mono font-bold">库存 ×${em.feeds[f.id] || 0} (+${f.exp}EXP)</div></div>`).join('')}
            </div>
          </div>
          ${petFxMsg ? `<div class="p-3 rounded-2xl bg-[#fef3c7] border-2 border-[#f59e0b] font-black text-[#92400e] anim-pop">${escH(petFxMsg)}</div>` : ''}
          <div class="p-3 rounded-2xl bg-[#dcfce7] border border-[#16a34a] font-black text-[#15803d]">⚔️ 出战小队（最多3只）：${em.party.map(pid => `${getPetDisplayName(pid, (em.pets[pid]||{}).lv)}${(em.pets[pid]&&em.pets[pid].dead)?'(💀阵亡)':''}`).join(' · ')}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${myPets.map(rec => {
              const def = getPetDef(rec.id);
              const stg = getPetStage(rec.lv);
              const expNeed = rec.lv * 45;
              const pct = Math.min(100, Math.round(((rec.exp || 0) / expNeed) * 100));
              const inParty = em.party.includes(rec.id);
              const isDead = Boolean(rec.dead);
              const xpCost = 50 + rec.lv * 15;
              const qCol = isDead ? '#dc2626' : def.rarity === 'mythic' ? '#dc2626' : def.rarity === 'legendary' ? '#d97706' : def.rarity === 'epic' ? '#9333ea' : def.rarity === 'rare' ? '#2563eb' : '#64748b';
              return `
                <div class="p-3 rounded-2xl ${isDead ? 'bg-[#fef2f2]' : 'bg-[var(--content)]'} border-2 space-y-2" style="border-color:${qCol}">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <div class="w-14 h-14 shrink-0 ${feedFxPetId === rec.id ? 'anim-pop' : ''}" style="${isDead ? 'filter:grayscale(1) opacity(0.6);' : ''}">${window.renderMonsterSpriteSVG(def, stg)}</div>
                      <div>
                        <div class="font-black text-sm">${isDead ? '💀 ' : ''}${escH(getPetDisplayName(rec.id, rec.lv))} <span class="text-[var(--primary)]">Lv.${rec.lv}</span></div>
                        <div class="text-[10px] ${isDead ? 'text-[#dc2626] font-black' : 'text-[var(--muted-foreground)]'}">${isDead ? '重伤阵亡 · 复活后方可继续出战' : `进化阶 ${stg + 1}/3 · ${def.skill}`}</div>
                      </div>
                    </div>
                    <button type="button" onclick="window._em2ToggleParty('${rec.id}')" class="px-2.5 py-1 rounded-xl font-black cursor-pointer ${inParty ? 'bg-[#16a34a] text-white' : 'bg-[var(--card)] border border-[var(--border)]'}">${inParty ? '⭐ 出战中' : '+ 加入小队'}</button>
                  </div>
                  ${isDead ? `
                    <div class="p-2 rounded-xl bg-white border border-[#fca5a5] space-y-1.5">
                      <div class="text-[10px] font-black text-[#b91c1c]">请选择复活方式（人性化三选一）：</div>
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px] font-black">
                        <button type="button" onclick="window._em2Revive('${rec.id}','xp')" class="py-1.5 px-2 rounded-lg bg-[#2563eb] text-white cursor-pointer">⚡ 花 ${xpCost} XP 复活</button>
                        <button type="button" onclick="window._em2Revive('${rec.id}','mat')" class="py-1.5 px-2 rounded-lg bg-[#16a34a] text-white cursor-pointer">🪨 2矿石+1美食 复活</button>
                        <button type="button" onclick="window._em2Revive('${rec.id}','keep')" class="py-1.5 px-2 rounded-lg bg-[var(--content)] border border-[var(--border)] text-[var(--muted-foreground)] cursor-pointer">💤 暂保持阵亡</button>
                      </div>
                    </div>
                  ` : `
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
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (subTab === 'dex') {
      stopBattleTimer(); stopQuenchTimer();
      const tribes = window.ESPAMON_TRIBES || [{ id: 'all', icon: '🌟', name: '全部种族' }];
      const rarFilters = [
        ['all', '全部稀有度'],
        ['common', '⚪ 普通'],
        ['uncommon', '🟢 精良'],
        ['rare', '🔵 稀有'],
        ['epic', '🟣 史诗'],
        ['legendary', '🟡 传说'],
        ['mythic', '🔴 隐藏神话']
      ];
      const qStr = (dexSearch || '').trim().toLowerCase();
      const filtDex = dex.filter(m => {
        if (dexTribeFilter !== 'all' && m.tribe !== dexTribeFilter) return false;
        if (dexRarityFilter !== 'all' && m.rarity !== dexRarityFilter) return false;
        if (qStr) {
          const hay = `${m.id} ${m.es} ${(m.evos || []).join(' ')} ${m.skill || ''}`.toLowerCase();
          if (!hay.includes(qStr)) return false;
        }
        return true;
      });
      const PAGE_SIZE = 24;
      const totalPages = Math.max(1, Math.ceil(filtDex.length / PAGE_SIZE));
      if (dexPage > totalPages) dexPage = totalPages;
      if (dexPage < 1) dexPage = 1;
      const pageItems = filtDex.slice((dexPage - 1) * PAGE_SIZE, dexPage * PAGE_SIZE);

      body = `
        <div class="space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-black text-sm">📖 千宠图鉴 · ${dex.length} 只 100% 独创外观（${dex.length * 3} 进化态 · 已收服 ${caughtCnt}/${dex.length}）</div>
            <div class="flex items-center gap-1 text-[10px] font-black">
              ${[[-1,'实况态'],[0,'🌱幼态'],[1,'⚔️觉醒态'],[2,'👑终极态']].map(([sv, lb]) => `<button type="button" onclick="window._em2DexStage(${sv})" class="px-2 py-1 rounded-lg border cursor-pointer ${dexStagePreview === sv ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">${lb}</button>`).join('')}
            </div>
          </div>

          <input type="text" value="${escH(dexSearch)}" oninput="window._em2DexSearch(this.value)" placeholder="🔍 搜精灵名、编号（如 p999、p1008）或西语名…" class="w-full px-3 py-2 rounded-2xl bg-[var(--content)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none text-xs font-bold"/>

          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            ${tribes.map(tr => {
              const cnt = tr.id === 'all' ? dex.length : dex.filter(m => m.tribe === tr.id).length;
              const on = dexTribeFilter === tr.id;
              return `<button type="button" onclick="window._em2DexTribe('${tr.id}')" class="shrink-0 px-2.5 py-1 rounded-xl font-extrabold border cursor-pointer text-[11px] ${on ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm' : 'bg-[var(--content)] text-[var(--foreground)] border-[var(--border)]'}">${tr.icon} ${tr.name} (${cnt})</button>`;
            }).join('')}
          </div>

          <div class="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            ${rarFilters.map(([rk, rl]) => {
              const on = dexRarityFilter === rk;
              return `<button type="button" onclick="window._em2DexRarity('${rk}')" class="shrink-0 px-2.5 py-1 rounded-xl font-black border cursor-pointer text-[10px] ${on ? 'bg-[#dc2626] text-white border-[#dc2626]' : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)]'}">${rl}</button>`;
            }).join('')}
          </div>

          <div class="flex items-center justify-between bg-[var(--content)] px-3 py-1.5 rounded-xl border border-[var(--border)] font-bold">
            <span>匹配 <strong>${filtDex.length}</strong> 只精灵 · 第 <strong>${dexPage}/${totalPages}</strong> 页</span>
            <div class="flex items-center gap-1.5">
              <button type="button" ${dexPage <= 1 ? 'disabled' : ''} onclick="window._em2DexPage(${dexPage - 1})" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer disabled:opacity-40">← 上一页</button>
              <button type="button" ${dexPage >= totalPages ? 'disabled' : ''} onclick="window._em2DexPage(${dexPage + 1})" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-pointer disabled:opacity-40">下一页 →</button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${pageItems.map(m => {
              const rec = (em.pets || {})[m.id];
              const has = Boolean(rec);
              const showStage = dexStagePreview >= 0 ? dexStagePreview : (has ? getPetStage(rec.lv) : (m.isBoss || m.secretMythic ? 2 : 0));
              const qCol = m.rarity === 'mythic' ? '#dc2626' : m.rarity === 'legendary' ? '#d97706' : m.rarity === 'epic' ? '#9333ea' : m.rarity === 'rare' ? '#2563eb' : m.rarity === 'uncommon' ? '#16a34a' : 'var(--border)';
              const rBadge = m.rarity === 'mythic' ? '🔴 隐藏神话' : m.rarity === 'legendary' ? '🟡 传说' : m.rarity === 'epic' ? '🟣 史诗' : m.rarity === 'rare' ? '🔵 稀有' : m.rarity === 'uncommon' ? '🟢 精良' : '⚪ 普通';
              const trObj = tribes.find(t => t.id === m.tribe) || { icon: '✨', name: '秘灵' };
              return `
                <div class="p-2.5 rounded-2xl border-2 ${has ? 'bg-[var(--content)]' : 'bg-[var(--content)]/60 border-dashed'} text-center space-y-1 flex flex-col items-center" style="border-color:${has || m.rarity === 'mythic' ? qCol : 'var(--border)'}">
                  <div class="text-[9px] font-mono text-[var(--muted-foreground)] self-end">#${m.id.replace('p','')}</div>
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
    if (subTab === 'battle' && battle && !battle.finished && !battle.locked && !battle.waitingReview) startQuestionTimer();
  };

  // ==================== HANDLERS ====================
  window._em2Tab = t => { forgeFxMsg = ''; mapNoticeMsg = ''; skillFxMsg = ''; petFxMsg = ''; if (t !== 'battle') stopBattleTimer(); if (t !== 'forge') { stopQuenchTimer(); forgeQuench = null; } subTab = t; window.renderEspaMon(); };
  window._em2ForgeSub = s => { forgeSub = s; forgeFxMsg = ''; window.renderEspaMon(); };
  window._em2CraftQual = q => { craftQual = q; window.renderEspaMon(); };
  window._em2CodexQual = q => { gearCodexQual = q; window.renderEspaMon(); };
  window._em2DexTribe = tr => { dexTribeFilter = tr; dexPage = 1; window.renderEspaMon(); };
  window._em2DexRarity = rk => { dexRarityFilter = rk; dexPage = 1; window.renderEspaMon(); };
  window._em2DexSearch = val => { dexSearch = val; dexPage = 1; window.renderEspaMon(); };
  window._em2DexPage = pg => { dexPage = pg; window.renderEspaMon(); };
  window._em2DexStage = sv => { dexStagePreview = Number(sv); window.renderEspaMon(); };
  window._em2ToggleDevLock = () => { devUnlockMaps = !devUnlockMaps; mapNoticeMsg = ''; playSfx('jump'); window.renderEspaMon(); };

  window._em2Enter = (mapId, isBossBattle) => {
    const em = ensureEm2();
    const map = (window.ESPAMON_MAPS || []).find(m => m.id === mapId);
    if (!map) return;

    // Block entry if ALL party pets are dead!
    const alivePid = em.party.find(pid => em.pets[pid] && !em.pets[pid].dead);
    if (!alivePid) {
      mapNoticeMsg = '💀 你的出战小队全员阵亡！请先前往「🍖 喂养复活」消耗 XP 或材料复活宠物（或切入其他活宠）再出战！';
      playSfx('err'); window.renderEspaMon(); return;
    }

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
    const st = getTrainerStats(em, alivePid);
    const skLuck = (em.skills && em.skills.sk_luck) || 0;
    // Ultra-rare Secret Mythic encounter: 0.15% base (~1/667 battles!), max 0.35% with sk_luck+5, 500-battle lifetime pity, requires B2 proficiency!
    const canMythicEnc = devUnlockMaps || (mast.vocab >= 4500 && mast.assoc >= 2500 && mast.gram >= 210 && mast.acc >= 90);
    const secretRate = devUnlockMaps ? 0.015 : (0.0015 + skLuck * 0.0004);

    let mon = null;
    let isSecretAnomaly = false;
    const mythicPityReady = !isBossBattle && canMythicEnc && (em.pityMythic || 0) >= 500;
    if (isBossBattle) {
      mon = getPetDef(map.bossId);
    } else if (canMythicEnc && (mythicPityReady || Math.random() < secretRate)) {
      const secrets = (window.ESPAMON_DEX || []).filter(m => m.secretMythic);
      if (secrets.length) { mon = pickRand(secrets); isSecretAnomaly = true; em.pityMythic = 0; }
    }
    if (!mon) {
      // Wild encounter pool respects your real DELE/CEFR competency (Epic needs A2+, Legendary needs B1+, Mythic needs B2+!)
      const rawPool = (map.monsters || []).filter(id => id !== map.bossId).map(id => getPetDef(id)).filter(Boolean);
      const eligible = rawPool.filter(m => checkMonster5DGate(em, m).ok);
      mon = eligible.length ? pickRand(eligible) : (rawPool[0] || getPetDef('p01'));
    }

    const monName = mon.evos[(mon.isBoss || mon.secretMythic) ? 2 : 0];
    const timerLimit = Math.min(10.0, map.timerSec);
    const baseAtbDur = Math.max(2.9, 6.8 - map.idx * 0.44) * (mon.isBoss ? 0.90 : 1.0);
    battle = {
      map, mon, monName, monHp: mon.hp, monMaxHp: mon.hp, shield: mon.shield || 0,
      myHp: st.maxHp, myMaxHp: st.maxHp, activePetId: alivePid, partyIdx: em.party.indexOf(alivePid), combo: 0,
      timerLimit, q: pickSpanishQuestionForMap(map.idx), qStartTs: performance.now(), qElapsedCarry: 0,
      enemyAtb: 0, atbDur: baseAtbDur, enemyAtkCount: 0, minions: 0, chargingUlt: false, ultRem: 0, ultMax: 4.2,
      freezeRem: 0, frenzyRem: 0, guardStacks: 0, nextCritBoost: 0,
      feverGauge: 0, feverRem: 0, feverTriggered: false,
      chests: null, chestPicked: -1, waitingReview: null,
      skillCds: { sk_lex: 0, sk_verb: 0, sk_subj: 0, sk_time: 0, sk_heal: 0 },
      locked: false, finished: false, result: null, lootLog: [],
      log: isSecretAnomaly
        ? `🚨 ${mythicPityReady ? '【500场传奇保底触发】' : '【0.15% 天选奇遇】'}宇宙异象！超罕见隐藏神话【${monName}】降临！拼手速与运气收服它吧！`
        : mon.isBoss
        ? `👑 ${devUnlockMaps ? '[测试模式] ' : `已付门票(⚡${cost.xp} 🪨${cost.ore} 🔥${cost.iron}) · `}BOSS【${monName}】降临！实时互攻开启！`
        : `⚡ 野生【${monName}】突袭！连答集满 5 格词魂可爆发「🔥 词魂狂热 ×2 掉宝」！`
    };
    subTab = 'battle'; playSfx('jump'); window.renderEspaMon();
  };

  window._em2NextAfterReview = () => {
    if (!battle || battle.finished || !battle.waitingReview) return;
    battle.waitingReview = null;
    battle.q = pickSpanishQuestionForMap(battle.map.idx);
    battle.qElapsedCarry = 0;
    battle.locked = false;
    playSfx('jump');
    window.renderEspaMon();
  };

  window._em2OpenChest = idx => {
    if (!battle || !battle.chests || battle.chestPicked >= 0) return;
    const em = ensureEm2();
    const ch = battle.chests[idx];
    if (!ch) return;
    battle.chestPicked = idx;
    ch.apply(em);
    playSfx(ch.tier === 'jackpot' ? 'win' : 'ok');
    if (ch.tier === 'jackpot') burstConfetti();
    saveState(); updateAllUI(); window.renderEspaMon();
  };

  window._em2ClaimBounty = bid => {
    const em = ensureEm2();
    const db = em.dailyBounty;
    if (!db || (db.claimed && db.claimed[bid])) return;
    if (!db.claimed) db.claimed = {};
    if (bid === 'b_fast' && (db.fastAns || 0) >= 5) {
      db.claimed[bid] = true; em.ore += 8; em.shards.green = (em.shards.green || 0) + 3;
      mapNoticeMsg = ''; showDuoReaction(true, '🎁 悬赏达成：极速出招！', '已领取 🪨矿石+8 · 🧩精良碎片×3！', 25);
    } else if (bid === 'b_fever' && (db.fevers || 0) >= 1) {
      db.claimed[bid] = true; em.iron += 3; em.feeds.f_orange = (em.feeds.f_orange || 0) + 2;
      showDuoReaction(true, '🎁 悬赏达成：词魂狂热！', '已领取 🔥精铁+3 · 🍊美食×2！', 25);
    } else if (bid === 'b_hunt' && (db.wins || 0) >= 3) {
      db.claimed[bid] = true; addXP(150); em.shards.blue = (em.shards.blue || 0) + 2;
      showDuoReaction(true, '🎁 悬赏达成：狩猎精英！', '已领取 ⚡150 XP · 🧩稀有碎片×2！', 30);
    } else return;
    playSfx('win'); burstConfetti(); saveState(); updateAllUI(); window.renderEspaMon();
  };

  // ==================== CAST LEARNED ACTIVE SKILL IN REAL-TIME BATTLE! ====================
  window._em2CastSkill = skillId => {
    if (!battle || battle.finished || battle.locked) return;
    const em = ensureEm2();
    const lv = (em.skills && em.skills[skillId]) || 0;
    if (lv <= 0) return;
    const skDef = (window.ESPAMON_PLAYER_SKILLS || []).find(s => s.id === skillId);
    if (!skDef || (battle.skillCds[skillId] || 0) > 0) return;

    const st = getTrainerStats(em, battle.activePetId);
    battle.skillCds[skillId] = skDef.cd;
    battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);

    if (skillId === 'sk_lex') {
      const mult = (170 + lv * 45) / 100;
      const armorPenFrac = Math.min(0.85, (25 + lv * 10) / 100);
      const effArmor = Math.max(0, Math.round((battle.mon.armor - st.pen) * (1 - armorPenFrac)));
      let dmg = Math.max(18, Math.round(st.atk * mult - effArmor));
      if (battle.shield > 0) { battle.shield--; dmg = Math.max(8, Math.round(dmg * 0.45)); }
      battle.monHp = Math.max(0, battle.monHp - dmg);
      battle.log = `⚡ 释放【词根连斩 +${lv}】！无视 ${Math.round(armorPenFrac*100)}% 护甲，爆砍 ${battle.monName} -${dmg} HP！`;
      playSfx('win'); triggerFx('hero_atk', `⚡ -${dmg}!`, '#fde047');
    } else if (skillId === 'sk_verb') {
      const shBreak = 1 + Math.ceil(lv / 2);
      const oldSh = battle.shield;
      battle.shield = Math.max(0, battle.shield - shBreak);
      const clearedMinions = battle.minions || 0;
      battle.minions = 0;
      const dmg = Math.max(22, Math.round(st.atk * ((120 + lv * 35) / 100)));
      battle.monHp = Math.max(0, battle.monHp - dmg);
      battle.log = `🔥 释放【变位炎爆 +${lv}】！击碎 ${oldSh - battle.shield} 层护盾${clearedMinions ? ` + 秒杀 ${clearedMinions} 只影分身` : ''} + 烈焰群伤 -${dmg} HP！`;
      playSfx('win'); triggerFx('hero_atk', `🔥 -${dmg}!`, '#fb923c');
    } else if (skillId === 'sk_subj') {
      battle.guardStacks = lv >= 4 ? 2 : 1;
      battle.log = `🛡️ 释放【虚拟式结界 +${lv}】！张开 ${battle.guardStacks} 层绝对反伤结界，可硬吃 BOSS 必杀并反震真伤！`;
      playSfx('ok');
    } else if (skillId === 'sk_time') {
      const dur = +(3.5 + lv * 1.1).toFixed(1);
      battle.freezeRem = dur;
      const cancelled = battle.chargingUlt;
      battle.chargingUlt = false;
      battle.log = `⏱️ 释放【塞万提斯时停 +${lv}】！冻结敌方实时进攻 ${dur} 秒${cancelled ? '，并强制打断 BOSS 毁灭必杀！' : '！'}`;
      playSfx('win');
    } else if (skillId === 'sk_heal') {
      const healAmt = Math.round(battle.myMaxHp * ((28 + lv * 10) / 100));
      battle.myHp = Math.min(battle.myMaxHp, battle.myHp + healAmt);
      battle.nextCritBoost = 0.25;
      battle.log = `💚 释放【弗拉门戈咏叹 +${lv}】！回复 +${healAmt} HP，且下一击暴击率 +25%！`;
      playSfx('ok');
    }

    if (battle.monHp <= 0) {
      stopBattleTimer();
      battle.finished = true; battle.result = 'win';
      battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, false);
      playSfx('win'); burstConfetti();
    }
    window.renderEspaMon();
  };

  window._em2Answer = chosen => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true; stopBattleTimer();
    const elap = (performance.now() - battle.qStartTs) / 1000;
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const ok = chosen === battle.q.ans;
    recordMasterySample(em, ok, elap, battle.q.tag);
    tickSkillCds();

    if (ok) {
      battle.combo++;
      if (battle.combo > (em.bestCombo || 0)) em.bestCombo = battle.combo;
      const speedFast = elap <= 3.5;
      if (speedFast && em.dailyBounty) em.dailyBounty.fastAns = (em.dailyBounty.fastAns || 0) + 1;

      // Charge Fever Gauge & Trigger 🔥 词魂狂热 MODE!
      let feverNote = '';
      if (battle.feverRem > 0) {
        if (speedFast) { battle.feverRem = Math.min(18, battle.feverRem + 2.5); feverNote = ' 🔥狂热续时+2.5s!'; }
      } else {
        battle.feverGauge = (battle.feverGauge || 0) + (speedFast ? 2 : 1);
        if (battle.feverGauge >= 5) {
          battle.feverGauge = 5;
          battle.feverRem = 15.0;
          battle.feverTriggered = true;
          if (em.dailyBounty) em.dailyBounty.fevers = (em.dailyBounty.fevers || 0) + 1;
          feverNote = ' 🔥【词魂狂热觉醒】15秒伤×1.5+掉宝×2！';
          burstConfetti();
        }
      }

      // Push back enemy ATB gauge on fast correct answers (Mutual Combat momentum!)
      battle.enemyAtb = Math.max(0, (battle.enemyAtb || 0) - (speedFast ? 38 : 22));
      let interruptNote = '';
      if (battle.chargingUlt) {
        battle.chargingUlt = false;
        interruptNote = ' 💥 成功打断 BOSS 毁灭必杀！';
      }
      if (battle.minions > 0) {
        battle.minions--;
        interruptNote += ` ⚔️ 顺势斩灭 1 只影分身！`;
      }

      const comboMult = battle.combo >= 5 ? 2.2 : battle.combo >= 3 ? 1.45 : battle.combo >= 2 ? 1.2 : 1.0;
      const feverMult = battle.feverRem > 0 ? 1.5 : 1.0;
      const isMiracle = Math.random() < st.miracleChance;
      const isCrit = isMiracle || speedFast || Math.random() < (st.crit + (battle.nextCritBoost || 0));
      battle.nextCritBoost = 0;

      const bossDodged = !isMiracle && (battle.mon.isBoss || battle.mon.rarity === 'mythic' || battle.mon.rarity === 'legendary') && Math.random() < 0.12;
      const effPen = battle.feverRem > 0 ? Math.round(st.pen * 1.3) : st.pen;
      const effArmor = isMiracle ? 0 : Math.max(0, battle.mon.armor - effPen);
      const monResGate = checkMonster5DGate(em, battle.mon);
      const resDmgMult = (monResGate.gated && !monResGate.ok) ? 0.80 : 1.0;
      let rawDmg = Math.round((st.atk * comboMult * feverMult * (isMiracle ? 3.5 : isCrit ? 1.55 : 1.0) - effArmor) * resDmgMult);
      if (battle.shield > 0) { battle.shield--; rawDmg = Math.max(1, Math.round(rawDmg * 0.26)); }
      if (bossDodged) rawDmg = Math.max(1, Math.round(rawDmg * 0.45));
      const dmg = Math.max(1, rawDmg);
      battle.monHp = Math.max(0, battle.monHp - dmg);
      if (st.petDef && st.petDef.bonus === 'heal') {
        battle.myHp = Math.min(battle.myMaxHp, battle.myHp + Math.round(battle.myMaxHp * 0.06));
      }
      playSfx('ok'); speakES(battle.q.tts);

      const isScratch = dmg <= 6 && battle.mon.armor >= 20;
      const popTxt = isMiracle ? `🍀 天启 -${dmg}!!` : bossDodged ? `💨 偏斜 -${dmg}` : isScratch ? `🛡️ -${dmg} 刮痧!` : isCrit ? `💥 -${dmg} ${speedFast ? '极速!' : '暴击!'}` : `-${dmg}`;
      triggerFx('hero_atk', popTxt, isMiracle ? '#f43f5e' : isScratch ? '#cbd5e1' : isCrit ? '#facc15' : '#ffffff');
      battle.log = `${isMiracle ? `🍀 命运天启幸运斩（3.5×无视护甲）！` : speedFast ? `⚡ ${elap.toFixed(1)}s 极速压制！` : `⚔️ ${elap.toFixed(1)}s 命中！`}${bossDodged ? '（BOSS 触发灵巧闪避减伤！）' : ''}${isScratch ? `护甲太厚仅刮痧 -${dmg}（去铁匠铺合神装+学技能！）` : `造成 ${dmg} 点伤害！`}${feverNote}${interruptNote}`;

      setTimeout(() => {
        if (!battle) return;
        if (battle.monHp <= 0) {
          battle.finished = true; battle.result = 'win';
          battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, false);
          playSfx('win'); burstConfetti();
        } else {
          battle.q = pickSpanishQuestionForMap(battle.map.idx);
          battle.qElapsedCarry = 0;
        }
        battle.locked = false; window.renderEspaMon();
      }, 620);
    } else {
      // Fair combo retention (drop by half instead of instant wipe!) + PAUSE FOR MANUAL WRONG-ANSWER REVIEW!
      battle.combo = Math.floor((battle.combo || 0) / 2);
      const hit = calcReasonableEnemyHit(st, 'wrong');
      if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
      const died = applyPlayerDamage(hit, `💥 答错（正解：${battle.q.ans}）！${battle.monName} 反击`);
      saveState();
      if (died) { battle.locked = false; return; }
      battle.waitingReview = {
        isTimeout: false, chosen, ans: battle.q.ans,
        q: battle.q.q, exp: battle.q.exp || '记住这道西语表达，下次一定秒答！', tts: battle.q.tts, hit
      };
      battle.locked = false;
      window.renderEspaMon();
    }
  };

  window._em2ThrowBall = () => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true; stopBattleTimer();
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const monResGate = checkMonster5DGate(em, battle.mon);
    const resCatchMod = monResGate.gated ? (monResGate.ok ? 0.10 : -0.45) : 0;
    const chance = Math.min(0.95, Math.max(0.02, battle.mon.catchBase + (1 - battle.monHp / battle.monMaxHp) * 0.42 + st.catchAdd + resCatchMod - (battle.shield > 0 ? 0.35 : 0)));
    triggerFx('ball'); playSfx('jump');
    setTimeout(() => {
      if (!battle) return;
      if (Math.random() < chance) {
        battle.finished = true; battle.result = 'caught';
        if (!em.pets[battle.mon.id]) em.pets[battle.mon.id] = { id: battle.mon.id, lv: Math.max(1, battle.map.recLv), exp: 0, dead: false };
        battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, true);
        playSfx('win'); burstConfetti();
        showDuoReaction(true, `🔴 收服【${battle.monName}】！`, `千宠图鉴 ${Object.keys(em.pets).length}/${(window.ESPAMON_DEX||[]).length}`, 40);
      } else {
        const hit = Math.max(8, Math.round((battle.mon.atk - st.def * 0.6) * 0.65));
        playSfx('splash');
        const died = applyPlayerDamage(hit, `💨 精灵球挣脱！${battle.monName} 反击`);
        if (died) { battle.locked = false; return; }
      }
      battle.locked = false; window.renderEspaMon();
    }, 1150);
  };

  window._em2Heal = () => {
    if (!battle || battle.finished) return;
    battle.myHp = Math.min(battle.myMaxHp, battle.myHp + 45);
    playSfx('ok');
    battle.log = '🧪 喝下瓦伦西亚鲜榨橙汁，恢复 +45 HP！';
    updateArenaHpBarsLive();
  };

  window._em2SwapPet = () => {
    if (!battle || battle.finished) return;
    const em = ensureEm2();
    const living = em.party.filter(pid => em.pets[pid] && !em.pets[pid].dead);
    if (living.length <= 1) return;
    const curIdx = living.indexOf(battle.activePetId);
    const nextPid = living[(curIdx + 1) % living.length];
    battle.activePetId = nextPid;
    battle.partyIdx = em.party.indexOf(nextPid);
    battle.qElapsedCarry = Math.min(battle.timerLimit - 0.5, (performance.now() - battle.qStartTs) / 1000);
    playSfx('jump');
    battle.log = `🔄 切换出战伙伴 → 【${getPetDisplayName(nextPid, (em.pets[nextPid]||{}).lv)}】！`;
    window.renderEspaMon();
  };

  // ==================== LEARN / UPGRADE PLAYER SKILLS (+1 -> +5) ====================
  window._em2LearnSkill = skillId => {
    const em = ensureEm2();
    const sk = (window.ESPAMON_PLAYER_SKILLS || []).find(s => s.id === skillId);
    if (!sk) return;
    const curLv = (em.skills && em.skills[skillId]) || 0;
    if (curLv >= sk.maxLv) return;
    const nextLv = curLv + 1;
    const req = sk.req(nextLv);
    const prof = eval4DProficiency(em);
    if (!devUnlockMaps) {
      const fails = [];
      if (prof.acc < req.acc) fails.push(`准确率 ${prof.acc}%/${req.acc}%`);
      if (prof.vocab < req.vocab) fails.push(`词汇量 ${prof.vocab}/${req.vocab}`);
      if (prof.assoc < (req.assoc || 0)) fails.push(`关联词 ${prof.assoc}/${req.assoc || 0}`);
      if (prof.gram < req.gram) fails.push(`语法点 ${prof.gram}/${req.gram}`);
      if (fails.length) {
        skillFxMsg = `🔒 未达 ${req.cefr || 'DELE'} 真实西语能力标准，无法学习【${sk.name} +${nextLv}】：${fails.join(' · ')}！`;
        playSfx('err'); window.renderEspaMon(); return;
      }
    }
    if ((em.ore || 0) < req.ore || (em.iron || 0) < req.iron) {
      skillFxMsg = `🪨 材料不足！需要 🪨${req.ore} 矿石${req.iron ? ` + 🔥${req.iron} 精铁` : ''}（快去刷怪收集吧！）`;
      playSfx('err'); window.renderEspaMon(); return;
    }
    em.ore -= req.ore; em.iron -= req.iron;
    em.skills[skillId] = nextLv;
    skillFxMsg = `✨ 领悟成功！【${sk.icon} ${sk.name}】晋升至 +${nextLv}！（${sk.effectText(nextLv)}）`;
    playSfx('win'); burstConfetti(); saveState(); window.renderEspaMon();
  };

  // ==================== HUMANIZED 3-CHOICE PET REVIVAL ====================
  window._em2Revive = (petId, mode) => {
    const em = ensureEm2();
    const rec = em.pets && em.pets[petId];
    if (!rec || !rec.dead) return;
    const pname = getPetDisplayName(petId, rec.lv);
    if (mode === 'keep') {
      petFxMsg = `💤 已暂保持【${pname}】阵亡状态（不扣任何资源）。你可以先换其他活宠出战，或去「🧠 每日记忆 / 🗺️ 闯关」刷满 XP 后随时回来复活！`;
      playSfx('jump'); window.renderEspaMon(); return;
    }
    if (mode === 'xp') {
      const xpCost = 50 + rec.lv * 15;
      if ((Number(state.xp) || 0) < xpCost) {
        petFxMsg = `⚡ XP 不足！复活【${pname}】需 ${xpCost} XP（当前 ${state.xp || 0} XP），可改用材料复活或先去刷题赚 XP！`;
        playSfx('err'); window.renderEspaMon(); return;
      }
      state.xp -= xpCost; state.xpUpdatedAt = Date.now();
      rec.dead = false;
      petFxMsg = `✨ 消耗 ⚡${xpCost} XP，【${pname}】满血复活归队！`;
      playSfx('win'); burstConfetti(); saveState(); updateAllUI(); window.renderEspaMon(); return;
    }
    if (mode === 'mat') {
      const feedKeys = ['f_orange', 'f_jamon', 'f_paella', 'f_churro'];
      const availFeed = feedKeys.find(k => (em.feeds[k] || 0) > 0);
      if ((em.ore || 0) < 2 || !availFeed) {
        petFxMsg = `🪨 材料不足！材料复活需 🪨2 矿石 + 任意 1 份美食饲料（当前矿石 ${em.ore || 0}），可改用 XP 复活或暂保持阵亡！`;
        playSfx('err'); window.renderEspaMon(); return;
      }
      em.ore -= 2;
      em.feeds[availFeed]--;
      rec.dead = false;
      petFxMsg = `✨ 消耗 🪨2 矿石 + 1 份西班牙美食，【${pname}】元气复活归队！`;
      playSfx('win'); burstConfetti(); saveState(); window.renderEspaMon(); return;
    }
  };

  // ==================== BLACKSMITH: EQUIP, DISMANTLE, +1 FORGE, ★ STAR-UP, SHARD CRAFT ====================
  window._em2Equip = uid => {
    const em = ensureEm2(); const entry = em.bag.find(x => x.uid === uid); if (!entry) return;
    const def = getGearDef(entry.itemId);
    const q = window.ESPAMON_QUALITY[def.quality];
    const gate = checkGear5DGate(em, q);
    if (!gate.ok) {
      forgeFxMsg = `🔒 无法驾驭【${q.label} ${def.name}】！五维西语考核尚缺：${gate.fails.join(' · ')}！`;
      playSfx('err'); window.renderEspaMon(); return;
    }
    em.equipped[def.slot] = uid;
    forgeFxMsg = `✨ 五维共鸣通过！已穿戴【${def.name} +${entry.plus} ★${entry.star||1}】！`;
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
    const gate = checkGear5DGate(em, q);
    if (!gate.ok) { playSfx('err'); forgeFxMsg = `🔒 无法锻造 ${q.label}！五维西语考核尚缺：${gate.fails.join(' · ')}！`; window.renderEspaMon(); return; }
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
      const q = pickSpanishQuestionForMap(Math.min(8, Math.ceil(gs.plus / 2)));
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
    if (!rec || rec.dead || !feed || (em.feeds[feedId] || 0) <= 0) return;
    em.feeds[feedId]--; const oldLv = rec.lv, oldStg = getPetStage(rec.lv);
    rec.exp = (rec.exp || 0) + feed.exp;
    while (rec.exp >= rec.lv * 45 && rec.lv < 30) { rec.exp -= rec.lv * 45; rec.lv++; }
    feedFxPetId = petId; playSfx(getPetStage(rec.lv) > oldStg ? 'win' : 'ok');
    if (getPetStage(rec.lv) > oldStg) { burstConfetti(); showDuoReaction(true, `🌟 恭喜进化！${getPetDisplayName(petId, rec.lv)}！`, '战力与技能大幅跃迁！', 25); }
    else if (rec.lv > oldLv) showDuoReaction(true, `🍖 喂食升级！Lv.${oldLv} → Lv.${rec.lv}`, '继续喂养向终极形态进化！', 0);
    saveState(); window.renderEspaMon();
  };
})();
