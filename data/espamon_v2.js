// ==================== ESPAMON 2.0 DEEP ANIMATED SPANISH RPG ENGINE ====================
// Driven by Real Spanish Mastery (Volume × Accuracy × Reaction Speed -> T1 A1 .. T10 B2!)
// Features:
// 1. 6 Progressive Maps (10s -> 5s Real Countdown Timer + Gym Badges + Armored Bosses!)
// 2. Live Animated Battle Stage (Projectile Slash/Bolt, Enemy Hit Flash/Shake, Floating Damage Numbers, Pokéball 3-Shake!)
// 3. Loot Discovery Bag + Concrete SVG Weapons/Gear + +1/+2..+15 Blacksmith Forging with Timed Spanish Quenching!
// 4. 36 Evolving Pets (3-Stage Evolution) + Gourmet Spanish Food Pet Feeding + 3-Pet Active Party!

(function () {
  function escH(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escJ(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' '); }

  // Inject bespoke RPG battle & forge CSS animations once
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
      @keyframes emSparkBurst { 0%{opacity:1;transform:scale(0.3)} 60%{opacity:1;transform:scale(1.45)} 100%{opacity:0;transform:scale(1.9)} }
      .em2-float { animation: emFloat 2.4s ease-in-out infinite; }
      .em2-hero-dash { animation: emHeroDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-enemy-dash { animation: emEnemyDash 0.48s cubic-bezier(.22,1,.36,1); }
      .em2-hit { animation: emHitFlash 0.45s ease; }
      .em2-beam { animation: emBeamFly 0.46s ease-out forwards; }
      .em2-dmg { animation: emDmgPop 1.05s ease-out forwards; }
      .em2-ball { animation: emBallThrow 1.25s ease-in-out forwards; }
      .em2-hammer { animation: emHammerHit 0.55s ease; }
      .em2-spark { animation: emSparkBurst 0.65s ease-out forwards; }
    `;
    document.head.appendChild(st);
  }

  let subTab = 'map'; // 'map' | 'battle' | 'forge' | 'pets' | 'dex'
  let dexTribeFilter = 'all';
  let dexStagePreview = -1; // -1 = auto real stage; 0/1/2 = preview Stage 1/2/3 evolution morphology!
  let devUnlockMaps = false; // Default FALSE = Strict Hardcore Region Lock! User can toggle only when testing.
  let mapNoticeMsg = '';
  let battle = null;
  let battleTimerIv = null;
  let forgeFxMsg = '';
  let forgeQuench = null; // { uid, item, q, startTs, limitSec, iv }
  let feedFxPetId = '';

  function stopBattleTimer() {
    if (battleTimerIv) { clearInterval(battleTimerIv); battleTimerIv = null; }
  }
  function stopQuenchTimer() {
    if (forgeQuench && forgeQuench.iv) { clearInterval(forgeQuench.iv); forgeQuench.iv = null; }
  }
  window._stopEspaMonTimers = () => { stopBattleTimer(); stopQuenchTimer(); };

  // ==================== STATE INITIALIZATION & MIGRATION ====================
  function ensureEm2() {
    if (typeof state === 'undefined' || !state) return null;
    if (!state.espamon2 || typeof state.espamon2 !== 'object') {
      state.espamon2 = {
        lv: 1, exp: 0, badges: [],
        ore: 4, iron: 1, // 🪨 词根矿石, 🔥 变位精铁
        feeds: { f_orange: 3, f_jamon: 0, f_paella: 0, f_churro: 0 },
        bag: [
          { uid: 'eq_w0', itemId: 'w_wood', plus: 0 },
          { uid: 'eq_a0', itemId: 'a_cloth', plus: 0 },
          { uid: 'eq_b0', itemId: 'b_basic', plus: 0 },
          { uid: 'eq_k0', itemId: 'k_sandal', plus: 0 }
        ],
        equipped: { weapon: 'eq_w0', armor: 'eq_a0', ball: 'eq_b0', boots: 'eq_k0' },
        pets: {
          p01: { id: 'p01', lv: 1, exp: 0 }
        },
        party: ['p01'], // up to 3 active battle pets
        mastery: { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] },
        wins: 0, uidSeq: 10
      };
    }
    const e = state.espamon2;
    if (!Array.isArray(e.badges)) e.badges = [];
    if (!e.feeds) e.feeds = { f_orange: 2, f_jamon: 0, f_paella: 0, f_churro: 0 };
    if (!e.mastery) e.mastery = { totalOk: 0, totalAns: 0, recentOk: [], recentSec: [] };
    if (!Array.isArray(e.party) || !e.party.length) e.party = ['p01'];
    if (!e.pets || !Object.keys(e.pets).length) e.pets = { p01: { id: 'p01', lv: 1, exp: 0 } };
    return e;
  }

  // ==================== REAL SPANISH MASTERY EVALUATOR (VOLUME × ACCURACY × SPEED -> T1..T10!) ====================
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
        cur = t;
        break;
      }
    }
    // Also factor in King-of-Glory Rank preview/actual tier if higher (so T10 B2 masters unlock naturally!)
    const rankInfo = window.getRankInfo ? window.getRankInfo() : null;
    const rankLv = rankInfo ? rankInfo.effective.tier : 1;
    // Allow mastery level to rise from real EspaMon speed/accuracy OR be boosted if player earned real high rank!
    const effLv = Math.max(cur.lv, rankInfo && !rankInfo.isPreview ? Math.min(rankLv, cur.lv + 2) : cur.lv);
    const effTier = tiers.find(x => x.lv === effLv) || cur;
    const nextTier = tiers.find(x => x.lv === effLv + 1) || null;
    // Max forge plus allowed by Spanish Mastery: Lv1->+2, Lv2->+4, Lv3->+6, Lv4->+8, Lv5->+10, Lv6->+11, Lv7->+12, Lv8->+13, Lv9->+14, Lv10->+15
    const maxPlusByMastery = [0, 2, 4, 6, 8, 10, 11, 12, 13, 14, 15][effLv] || 2;
    return {
      lv: effLv,
      tier: effTier,
      nextTier,
      totalOk: m.totalOk || 0,
      acc,
      avgSec,
      maxPlusByMastery
    };
  }

  function recordMasterySample(em, isOk, secElapsed) {
    const m = em.mastery;
    m.totalAns = (m.totalAns || 0) + 1;
    if (isOk) m.totalOk = (m.totalOk || 0) + 1;
    m.recentOk = [...(m.recentOk || []), Boolean(isOk)].slice(-20);
    m.recentSec = [...(m.recentSec || []), Math.min(12, Math.max(0.4, +secElapsed.toFixed(2)))].slice(-20);
  }

  // ==================== GEAR & PET STAT CALCULATORS ====================
  function getItemDef(itemId) {
    return (window.ESPAMON_ITEMS || []).find(x => x.id === itemId) || (window.ESPAMON_ITEMS || [])[0];
  }
  function getPetDef(petId) {
    return (window.ESPAMON_DEX || []).find(x => x.id === petId) || (window.ESPAMON_DEX || [])[0];
  }
  function getPetStage(lv) { return lv >= 14 ? 2 : lv >= 6 ? 1 : 0; }
  function getPetDisplayName(petId, lv) {
    const d = getPetDef(petId);
    const st = getPetStage(lv || 1);
    return (d.evos && d.evos[st]) || d.es;
  }
  function getGearStats(eqEntry) {
    if (!eqEntry) return { atk: 0, pen: 0, hp: 0, def: 0, catchAdd: 0, crit: 0, timeAdd: 0, plus: 0, maxPlus: 5, defObj: null, qObj: null };
    const defObj = getItemDef(eqEntry.itemId);
    const qObj = (window.ESPAMON_QUALITY || {})[defObj.quality] || { label: '⚪ 普通', maxPlus: 5, color: '#64748b', bg: '#f1f5f9', glow: 'none' };
    const p = eqEntry.plus || 0;
    return {
      atk: (defObj.baseAtk || 0) + p * (defObj.perPlusAtk || 0),
      pen: (defObj.basePen || 0) + p * (defObj.perPlusPen || 0),
      hp: (defObj.baseHp || 0) + p * (defObj.perPlusHp || 0),
      def: (defObj.baseDef || 0) + p * (defObj.perPlusDef || 0),
      catchAdd: (defObj.baseCatch || 0) + p * (defObj.perPlusCatch || 0),
      crit: (defObj.baseCrit || 0) + p * (defObj.perPlusCrit || 0),
      timeAdd: (defObj.baseTime || 0),
      plus: p,
      maxPlus: qObj.maxPlus,
      defObj, qObj
    };
  }

  function getTrainerStats(em, activePetId) {
    const eqOf = slot => (em.bag || []).find(b => b.uid === (em.equipped || {})[slot]);
    const w = getGearStats(eqOf('weapon'));
    const a = getGearStats(eqOf('armor'));
    const b = getGearStats(eqOf('ball'));
    const k = getGearStats(eqOf('boots'));
    const mast = evalMastery(em);

    const pid = activePetId || em.party[0] || 'p01';
    const petRec = (em.pets || {})[pid] || { id: pid, lv: 1, exp: 0 };
    const petDef = getPetDef(pid);
    const stage = getPetStage(petRec.lv);
    const rareMult = petDef.rarity === 'legendary' ? 2.2 : petDef.rarity === 'epic' ? 1.6 : petDef.rarity === 'rare' ? 1.25 : 1.0;
    const petAtk = Math.round((8 + petRec.lv * 4.5 + stage * 12) * rareMult);
    const petHp = Math.round((25 + petRec.lv * 10 + stage * 30) * rareMult);
    const petPen = petDef.bonus === 'pen' ? Math.round((6 + petRec.lv * 1.8) * rareMult) : Math.round(petRec.lv * 0.6);
    const petTime = petDef.bonus === 'time' ? (1.2 + stage * 0.5) : 0;
    const petCrit = petDef.bonus === 'crit' ? 0.14 : 0;

    // Mastery multiplies combat power so real Spanish skill directly powers you up!
    const masteryAtkBonus = (mast.lv - 1) * 14;
    const masteryPenBonus = (mast.lv - 1) * 10;

    const maxHp = 95 + (em.lv - 1) * 20 + a.hp + petHp;
    const atk = 10 + (em.lv - 1) * 4 + w.atk + petAtk + masteryAtkBonus;
    const pen = w.pen + petPen + masteryPenBonus;
    const def = (em.lv - 1) * 2 + a.def + Math.round(petRec.lv * 1.2);
    const crit = Math.min(0.85, 0.08 + k.crit + petCrit);
    const catchAdd = b.catchAdd;
    const timeBonus = +(k.timeAdd + petTime).toFixed(1);
    const expNeed = em.lv * 90 + (em.lv - 1) * 35;

    return { em, mast, w, a, b, k, petRec, petDef, maxHp, atk, pen, def, crit, catchAdd, timeBonus, expNeed };
  }

  // ==================== SPANISH-ONLY ADAPTIVE QUESTION PICKER BY MAP ====================
  function pickSpanishQuestionForMap(mapIdx) {
    const blitzAll = window.BLITZ_QUESTIONS || [];
    const conjAll = window.CONJ_SLOTS || [];
    const genderAll = window.GENDER_WORDS || [];
    const b1b2 = window.B1_B2_RESERVE_BLITZ || [];

    const pool = [];
    const addB = arr => arr.forEach(x => pool.push({
      q: x.q, opts: [x.a, x.b], ans: x.ans === 'a' ? x.a : x.b, exp: x.exp, tts: x.ans === 'a' ? x.a : x.b, tag: '⚡ 语法'
    }));
    const addC = arr => arr.forEach(x => pool.push({
      q: `动词变位：${x.verb}（${x.pronoun} · ${x.tense}）`, opts: [...x.opts], ans: x.ans, exp: x.tip, tts: x.ans, tag: '🎰 变位'
    }));
    const addG = arr => arr.forEach(x => pool.push({
      q: `阴阳性辨析：“${x.zh}” 应配哪个定冠词？`, opts: [`el ${x.word}`, `la ${x.word}`], ans: `${x.g === 'm' ? 'el' : 'la'} ${x.word}`, exp: x.tip || `${x.word} 为${x.g === 'm' ? '阳性 el' : '阴性 la'}`, tts: `${x.g === 'm' ? 'el' : 'la'} ${x.word}`, tag: '⚖️ 词性'
    }));

    if (mapIdx <= 1) {
      addG(genderAll.slice(0, 28));
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A1')).slice(0, 18));
    } else if (mapIdx === 2) {
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A1')));
      addC(conjAll.filter(x => x.level === 'A1'));
    } else if (mapIdx === 3) {
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A1')));
      addC(conjAll.filter(x => x.level === 'A1'));
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A2')).slice(0, 12));
    } else if (mapIdx === 4) {
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A2')));
      addC(conjAll.filter(x => x.level === 'A2'));
    } else if (mapIdx === 5) {
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A2')));
      addC(conjAll.filter(x => x.level === 'A2'));
      addB(b1b2.filter(x => x.tier <= 8));
    } else {
      // Map 6: 王者道馆 -> Heavy B1/B2 + A2 Hardest Pool!
      addB(b1b2); addB(b1b2);
      addB(blitzAll.filter(x => (x.level || x.lvl || '').includes('A2')));
      addC(conjAll.filter(x => x.level === 'A2'));
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)] || { q: '“早上好”怎么说？', opts: ['Buenos días', 'Buenas días'], ans: 'Buenos días', exp: 'el día 是阳性名词！', tts: 'Buenos días', tag: '⚡ 语法' };
    return { ...chosen, opts: [...chosen.opts].sort(() => Math.random() - 0.5) };
  }

  // ==================== BATTLE LOOP + LIVE COUNTDOWN + ANIMATIONS ====================
  function startQuestionTimer() {
    stopBattleTimer();
    if (!battle || battle.finished) return;
    battle.qStartTs = performance.now();
    const limit = battle.timerLimit;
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
      if (rem <= 0) {
        stopBattleTimer();
        handleBattleTimeout();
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
          dmgEl.textContent = dmgText;
          dmgEl.style.color = dmgColor || '#facc15';
          dmgEl.classList.remove('hidden', 'em2-dmg'); void dmgEl.offsetWidth; dmgEl.classList.add('em2-dmg');
        }
      }, 220);
    } else if (type === 'enemy_atk') {
      if (enemy) { enemy.classList.remove('em2-enemy-dash'); void enemy.offsetWidth; enemy.classList.add('em2-enemy-dash'); }
      setTimeout(() => {
        if (hero) { hero.classList.remove('em2-hit'); void hero.offsetWidth; hero.classList.add('em2-hit'); }
      }, 220);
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
    const hit = Math.max(8, Math.round(battle.mon.atk - st.def * 0.65));
    battle.myHp = Math.max(0, battle.myHp - hit);
    battle.log = `⏰ 超时未答！${battle.monName} 抢先猛扑，扣掉你 -${hit} HP！（正解：${battle.q.ans}）`;
    if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
    playSfx('err');
    triggerFx('enemy_atk');
    saveState();
    setTimeout(() => {
      if (!battle) return;
      if (battle.myHp <= 0) { battle.finished = true; battle.result = 'lose'; }
      else { battle.q = pickSpanishQuestionForMap(battle.map.idx); }
      battle.locked = false;
      window.renderEspaMon();
    }, 620);
  }

  function grantBattleLoot(em, map, mon, isCaught) {
    const lootLog = [];
    const oreGain = Math.max(1, map.idx + (mon.isBoss ? 4 : 1));
    const ironGain = map.idx >= 2 ? (mon.isBoss ? 3 : (Math.random() < 0.55 ? 1 : 0)) : (mon.isBoss ? 1 : 0);
    em.ore = (em.ore || 0) + oreGain;
    em.iron = (em.iron || 0) + ironGain;
    lootLog.push(`🪨 词根矿石 +${oreGain}`);
    if (ironGain) lootLog.push(`🔥 变位精铁 +${ironGain}`);

    // Drop Gourmet Spanish Pet Feed!
    const feedKey = map.idx >= 5 ? 'f_churro' : map.idx >= 4 ? 'f_paella' : map.idx >= 2 ? 'f_jamon' : 'f_orange';
    const feedDef = (window.ESPAMON_FEEDS || []).find(f => f.id === feedKey);
    em.feeds[feedKey] = (em.feeds[feedKey] || 0) + (mon.isBoss ? 2 : 1);
    if (feedDef) lootLog.push(`${feedDef.name} ×${mon.isBoss ? 2 : 1}`);

    // Equipment Discovery Drop! (Boss guarantees drop; regular monsters 42% discovery chance!)
    if (mon.isBoss || Math.random() < 0.42) {
      const candidates = map.lootPool || ['w_wood'];
      // Boss biases toward rarest item in map pool
      const pickedId = mon.isBoss ? candidates[candidates.length - 1] : candidates[Math.floor(Math.random() * candidates.length)];
      const itemDef = getItemDef(pickedId);
      const qObj = window.ESPAMON_QUALITY[itemDef.quality];
      const existingSame = em.bag.find(x => x.itemId === pickedId);
      if (!existingSame) {
        em.uidSeq = (em.uidSeq || 10) + 1;
        em.bag.push({ uid: 'eq_' + em.uidSeq, itemId: pickedId, plus: 0 });
        lootLog.push(`🎁 发现新装备：【${qObj.label} ${itemDef.name}】！`);
      } else {
        em.ore += 2;
        lootLog.push(`✨ 装备分解为 🪨 词根矿石 +2`);
      }
    }

    // Gym Badge award!
    if (mon.isBoss && !em.badges.includes(map.id)) {
      em.badges.push(map.id);
      lootLog.push(`🏅 获得道馆徽章：【${map.badgeName}】！`);
    }

    // Trainer & Active Pet EXP!
    const mult = window.getWeeklyMultiplier ? window.getWeeklyMultiplier('espamon') : 1;
    const expGain = Math.round((mon.exp + (isCaught ? 30 : 0)) * mult);
    em.exp = (em.exp || 0) + expGain;
    while (em.exp >= em.lv * 90 + (em.lv - 1) * 35) {
      em.exp -= (em.lv * 90 + (em.lv - 1) * 35);
      em.lv++;
      showDuoReaction(true, `🎉 训练师升级到 Lv.${em.lv}！`, '全属性大幅提升！继续冲击更高西语境界！', 30);
    }
    const petRec = em.pets[battle.activePetId];
    if (petRec) {
      const oldSt = getPetStage(petRec.lv);
      petRec.exp = (petRec.exp || 0) + Math.round(expGain * 0.85);
      while (petRec.exp >= petRec.lv * 45) {
        petRec.exp -= petRec.lv * 45;
        petRec.lv = Math.min(25, petRec.lv + 1);
      }
      if (getPetStage(petRec.lv) > oldSt) {
        lootLog.push(`🌟 伙伴进化为【${getPetDisplayName(petRec.id, petRec.lv)}】！`);
      }
    }
    em.wins = (em.wins || 0) + 1;
    addXP(Math.round((mon.isBoss ? 90 : 30) * mult));
    markGameStar('espamon');
    if (window.recordRankMatch) window.recordRankMatch(true, 'espamon');
    saveState(); updateAllUI();
    return lootLog;
  }

  // ==================== MAIN RENDERER ====================
  window.initEspaMon = function () {
    injectEm2Css();
    ensureEm2();
    window.renderEspaMon();
  };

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

    // Top Hero Banner + 3D Spanish Mastery Meter!
    const hdr = `
      <div class="relative rounded-2xl overflow-hidden border border-[var(--border)]">
        <img src="assets/cover_espamon.jpg" class="w-full h-36 object-cover"/>
        <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3 flex flex-col justify-end text-white space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm sm:text-base font-black">🐉 口袋西语 2.0 · 训练师 Lv.${em.lv} · 🏅 徽章 ${em.badges.length}/6</div>
              <div class="text-[11px] opacity-90">攻 ${st.atk} · 破甲 ${st.pen} · 防 ${st.def} · 暴击 ${Math.round(st.crit*100)}% · ⏱️加成 +${st.timeBonus}s</div>
            </div>
            <span class="px-2.5 py-1 rounded-xl bg-[#f59e0b] text-black text-xs font-black shrink-0">境界 T${mast.lv}/10</span>
          </div>
          <div class="grid grid-cols-3 gap-1.5 text-[10px] font-bold bg-black/40 backdrop-blur rounded-xl px-2.5 py-1.5">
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
      <!-- Mastery Unlock Progress Tip + Hardcore Lock vs Dev Test Toggle -->
      <div class="p-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-[11px] space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <span>🇪🇸 西语境界：<strong>T${mast.lv} ${mast.tier.name}</strong>（强化上限 <strong>+${mast.maxPlusByMastery}</strong>）</span>
          <button type="button" onclick="window._em2ToggleDevLock()" class="px-2 py-0.5 rounded-lg font-black cursor-pointer border ${devUnlockMaps ? 'bg-[#fef3c7] border-[#f59e0b] text-[#92400e]' : 'bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)]'}">${devUnlockMaps ? '🧪 测试解锁中 (点此恢复硬核锁区)' : '🔒 正式硬核锁区'}</button>
        </div>
        <div class="text-[var(--primary)] font-bold">${mast.nextTier ? `升 T${mast.nextTier.lv} 需：答对≥${mast.nextTier.minOk} · 正确率≥${mast.nextTier.minAcc}% · 速度≤${mast.nextTier.maxSec}s` : '👑 已达 T10 B2 塞万提斯之巅！王者道馆大门已向你敞开！'}</div>
      </div>
      <!-- 4 Main RPG Sub-Tabs -->
      <div class="grid grid-cols-4 gap-1 text-[11px] sm:text-xs font-black">
        <button type="button" onclick="window._em2Tab('map')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='map'||subTab==='battle'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🗺️ 6大地图</button>
        <button type="button" onclick="window._em2Tab('forge')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='forge'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🔨 铁匠铺(${em.bag.length})</button>
        <button type="button" onclick="window._em2Tab('pets')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='pets'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">🍖 喂养小队</button>
        <button type="button" onclick="window._em2Tab('dex')" class="py-2 px-1 rounded-xl border cursor-pointer ${subTab==='dex'?'bg-[var(--primary)] text-white border-[var(--primary)]':'bg-[var(--content)] border-[var(--border)]'}">📖 图鉴 ${caughtCnt}/${dex.length}</button>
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
            const reqB = m.reqBadges || 0;
            const reqM = m.reqMastery || 1;
            const badgeOk = em.badges.length >= reqB;
            const mastOk = mast.lv >= reqM;
            const unlocked = devUnlockMaps || (badgeOk && mastOk);
            const cost = m.bossCost || { xp: 80, ore: 2, iron: 0 };
            const costStr = `⚡${cost.xp} · 🪨${cost.ore}${cost.iron ? ' · 🔥' + cost.iron : ''}`;
            const mPets = m.monsters.map(id => getPetDef(id));
            return `
              <div class="rounded-2xl p-3.5 border-2 ${unlocked ? 'border-[var(--border)]' : 'border-dashed border-[var(--border)] opacity-90'} space-y-2.5 relative overflow-hidden" style="background:${m.bg}">
                <div class="flex items-center justify-between gap-1">
                  <span class="px-2.5 py-0.5 rounded-full bg-black/75 text-white font-black">${m.name}</span>
                  <span class="px-2 py-0.5 rounded-full bg-white/90 text-[var(--foreground)] font-mono font-black text-[10px]">⏱️ ${m.timerSec}s · 需T${reqM}</span>
                </div>
                <div class="p-2.5 rounded-xl bg-white/90 text-[var(--foreground)] space-y-1.5">
                  <div class="flex items-center justify-between text-[11px] font-bold">
                    <span class="text-[var(--primary)]">${m.cefr}</span>
                    <span>${hasBadge ? '🏅 已通关' : unlocked ? (devUnlockMaps && !(badgeOk && mastOk) ? '🧪 测试放行' : '🟢 已解锁') : '🔒 锁区封印中'}</span>
                  </div>
                  <div class="text-[11px] text-[var(--muted-foreground)] leading-snug">${m.desc}</div>
                  <div class="text-[10px] font-extrabold text-[#92400e] bg-[#fef3c7] px-2 py-1 rounded-lg">🎫 挑战道馆 BOSS 门票消耗：${costStr}</div>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${mPets.slice(0, 6).map(p => `<span class="px-1.5 py-0.5 rounded-md ${p.isBoss ? 'bg-[#fee2e2] text-[#b91c1c] font-black' : 'bg-[var(--content)] font-bold'} text-[10px]">${p.emoji}</span>`).join('')}
                    <span class="px-1.5 py-0.5 rounded-md bg-[#fee2e2] text-[#b91c1c] font-black text-[10px]">👑BOSS甲${getPetDef(m.bossId).armor}</span>
                    <span class="px-1.5 py-0.5 rounded-md bg-[var(--content)] font-bold text-[10px]">共${mPets.length}宠</span>
                  </div>
                </div>
                ${unlocked ? `
                  <div class="grid grid-cols-2 gap-1.5">
                    <button type="button" onclick="window._em2Enter('${m.id}', false)" class="py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 探索刷怪掉装</button>
                    <button type="button" onclick="window._em2Enter('${m.id}', true)" class="py-2 rounded-xl bg-[#b91c1c] text-white font-black cursor-pointer shadow">👑 付门票打BOSS</button>
                  </div>
                ` : `
                  <div class="p-2 rounded-xl bg-black/70 text-white text-[11px] font-bold space-y-0.5 text-center">
                    <div>🔒 硬核锁区：未达标禁止挑战！</div>
                    <div class="text-[10px] opacity-90">
                      ${!badgeOk ? `🏅 徽章 ${em.badges.length}/${reqB}` : '✅ 徽章达标'} · ${!mastOk ? `🇪🇸 西语境界 T${mast.lv}/T${reqM}` : '✅ 境界达标'}
                    </div>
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
          <!-- LIVE ANIMATED SIDE-SCROLLING SVG BATTLE STAGE! -->
          <div class="rounded-3xl overflow-hidden border-2 border-[var(--border)] shadow-md relative" style="background:${b.map.arenaBg}">
            <!-- Top HUD inside Arena -->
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

            <!-- Animated Characters Stage (Real Trainer + Concrete SVG Weapon + Full SVG Pet vs Full SVG Monster/Boss!) -->
            <div class="relative h-48 sm:h-52 flex items-center justify-between px-3 sm:px-8 select-none overflow-hidden">
              <!-- Ground Shadows -->
              <div class="absolute bottom-3 left-5 w-36 h-4 rounded-full bg-black/25 blur-sm"></div>
              <div class="absolute bottom-3 right-5 w-32 h-5 rounded-full bg-black/35 blur-sm"></div>

              <!-- Left: Spanish Adventurer Trainer + Equipped SVG Weapon + Active SVG Pet Creature -->
              <div id="em2-hero-spr" class="relative flex items-end gap-0.5 sm:gap-1 z-10">
                <div class="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0">
                  ${window.renderTrainerSpriteSVG ? window.renderTrainerSpriteSVG(st.w.defObj.svg, st.w.plus) : ''}
                  <div class="absolute -right-2 top-1 w-9 h-9 sm:w-10 sm:h-10 p-1 rounded-xl bg-white/95 border-2 shadow-md" style="border-color:${st.w.qObj.color};box-shadow:${st.w.qObj.glow}">${st.w.defObj.svg}</div>
                  <span class="absolute -right-2 -top-1.5 px-1.5 py-0.2 rounded-md bg-black/80 text-[#fde047] text-[9px] font-black">+${st.w.plus}</span>
                </div>
                <div class="w-20 h-20 sm:w-24 sm:h-24 em2-float shrink-0">
                  ${window.renderMonsterSpriteSVG ? window.renderMonsterSpriteSVG(st.petDef, getPetStage(st.petRec.lv)) : `<div class="text-5xl">${st.petDef.emoji}</div>`}
                </div>
              </div>

              <!-- Flying Attack Beam FX -->
              <div id="em2-beam-fx" class="hidden absolute left-28 top-1/2 -translate-y-1/2 text-3xl z-20 pointer-events-none">⚡🔥</div>

              <!-- Throwing Pokeball FX -->
              <div id="em2-ball-fx" class="hidden absolute right-14 top-1/2 -translate-y-1/2 w-11 h-11 z-20 pointer-events-none">${st.b.defObj.svg}</div>

              <!-- Floating Damage Pop Number -->
              <div id="em2-dmg-pop" class="hidden absolute right-8 top-4 text-lg sm:text-2xl font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] z-30 pointer-events-none">-99</div>

              <!-- Right: Full Animated SVG Wild Monster / Giant Dragon Boss! -->
              <div id="em2-enemy-spr" class="relative z-10 flex flex-col items-center">
                <div class="${b.mon.isBoss ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-24 h-24 sm:w-28 sm:h-28'} em2-float relative" style="${b.shield > 0 ? 'filter:drop-shadow(0 0 12px rgba(56,189,248,0.85));' : ''}">
                  ${window.renderMonsterSpriteSVG ? window.renderMonsterSpriteSVG(b.mon, b.mon.isBoss ? 2 : 0) : `<div class="text-6xl">${b.mon.emoji}</div>`}
                </div>
                ${b.shield > 0 ? `<span class="-mt-2 px-2.5 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-black shadow-md border border-white/40">🔷 护盾×${b.shield}</span>` : ''}
              </div>
            </div>

            <!-- Bottom Player HP + Combo Bar -->
            <div class="px-3 py-2 bg-black/45 backdrop-blur-sm text-white flex items-center justify-between gap-2">
              <span class="font-black whitespace-nowrap">🙋 Lv.${em.lv} · ${escH(getPetDisplayName(st.petRec.id, st.petRec.lv))}</span>
              <div class="flex-1 h-2.5 rounded-full bg-white/25 overflow-hidden"><div class="h-full bg-[#22c55e] transition-all duration-300" style="width:${myPct}%"></div></div>
              <span class="font-mono font-black whitespace-nowrap">❤️ ${b.myHp}/${b.myMaxHp}</span>
              ${b.combo >= 2 ? `<span class="px-2 py-0.5 rounded-full bg-[#facc15] text-black text-[10px] font-black">🔥 ${b.combo}连击!</span>` : ''}
            </div>
          </div>

          <!-- Battle Narrative Log -->
          <div class="p-2.5 rounded-xl bg-[var(--content)] border border-[var(--border)] font-bold text-[var(--primary)] leading-snug">${b.log}</div>

          ${b.finished ? `
            <div class="p-4 rounded-2xl border-2 text-center space-y-2.5 ${b.result === 'lose' ? 'bg-[#fee2e2] border-[#dc2626]' : 'bg-[#dcfce7] border-[#16a34a]'}">
              <div class="text-base font-black ${b.result === 'lose' ? 'text-[#b91c1c]' : 'text-[#15803d]'}">
                ${b.result === 'caught' ? `🔴 摇了三下…叮！成功收服【${escH(b.monName)}】！` : b.result === 'win' ? `🏆 击败【${escH(b.monName)}】！` : `😵 不敌强敌，被拖回马德里精灵中心！（提示：去刷前图提西语熟练度 + 强化装备再战！）`}
              </div>
              ${b.lootLog && b.lootLog.length ? `<div class="flex flex-wrap justify-center gap-1.5">${b.lootLog.map(l => `<span class="px-2 py-1 rounded-xl bg-white border border-[var(--border)] font-black text-[11px]">${escH(l)}</span>`).join('')}</div>` : ''}
              <div class="flex flex-wrap justify-center gap-2 pt-1">
                <button type="button" onclick="window._em2Enter('${b.map.id}', ${b.mon.isBoss ? 'true' : 'false'})" class="px-4 py-2 rounded-xl duo-btn font-black cursor-pointer">⚔️ 再来一战</button>
                <button type="button" onclick="window._em2Tab('forge')" class="px-3.5 py-2 rounded-xl duo-btn-green font-black cursor-pointer">🔨 去铁匠铺强化</button>
                <button type="button" onclick="window._em2Tab('map')" class="px-3.5 py-2 rounded-xl duo-btn-ghost font-bold cursor-pointer">🗺️ 返回地图</button>
              </div>
            </div>
          ` : `
            <!-- Real Countdown Spanish Combat Question Box! -->
            <div class="p-3.5 rounded-2xl bg-[var(--card)] border-2 border-[var(--primary)]/40 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full bg-[var(--content)] font-black text-[var(--primary)]">${b.q.tag} · 限时 ${b.timerLimit}s（3s内秒杀暴击！）</span>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="speakES('${escJ(b.q.tts)}')" class="px-2 py-0.5 rounded-lg bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">🔊 听</button>
                  <span id="em2-timer-txt" class="font-mono font-black text-sm text-[var(--primary)]">⏱️ ${b.timerLimit.toFixed(1)}s</span>
                </div>
              </div>
              <div class="h-2 rounded-full bg-[var(--content)] overflow-hidden"><div id="em2-timer-bar" class="h-full bg-[#16a34a] transition-all duration-75" style="width:100%"></div></div>
              <div class="text-sm font-black leading-snug">${escH(b.q.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${b.q.opts.map(o => `<button type="button" onclick="window._em2Answer('${escJ(o)}')" class="tap-card p-2.5 rounded-xl duo-btn-ghost font-extrabold cursor-pointer text-left">${escH(o)}</button>`).join('')}
              </div>

              <!-- Tactical Actions: Pokeball / Switch Pet / Heal / Flee -->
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
      const slots = [
        { k: 'weapon', label: '⚔️ 主手兵器' },
        { k: 'armor',  label: '🛡️ 护身防具' },
        { k: 'ball',   label: '🔴 捕捉精灵球' },
        { k: 'boots',  label: '👟 极速战靴' }
      ];
      body = `
        <div class="space-y-3 text-xs">
          <!-- Forge Materials & Forge Feedback Banner -->
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
            <div class="font-black">🔨 马德里铁匠铺 · <span class="text-[var(--primary)]">🪨 词根矿石 ${em.ore}</span> · <span class="text-[#dc2626]">🔥 变位精铁 ${em.iron}</span></div>
            <div class="text-[11px] text-[var(--muted-foreground)]">西语境界 T${mast.lv} 当前允许最高强化至 <strong class="text-[var(--primary)]">+${mast.maxPlusByMastery}</strong></div>
          </div>
          ${forgeFxMsg ? `<div class="p-3 rounded-2xl bg-[#fef3c7] border-2 border-[#f59e0b] font-black text-[#92400e] anim-pop flex items-center gap-2"><span class="text-xl em2-hammer inline-block">🔨</span><span>${forgeFxMsg}</span></div>` : ''}

          <!-- Timed Spanish Quenching Modal for High-Level +6+ Upgrades! -->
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
              <div class="text-[11px] text-[var(--muted-foreground)]">💡 6秒内答对 = 炉火完美，100% 强化 +1！答错不碎装！</div>
            </div>
          ` : ''}

          <!-- Currently Equipped 4 Slots with Concrete SVG Icons & +1 Forging! -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${slots.map(sl => {
              const eqEntry = em.bag.find(x => x.uid === em.equipped[sl.k]);
              const gs = getGearStats(eqEntry);
              const atQualCap = gs.plus >= gs.maxPlus;
              const atMastCap = gs.plus >= mast.maxPlusByMastery;
              const needOre = 2 + gs.plus * 2;
              const needIron = gs.plus >= 4 ? (gs.plus - 3) : 0;
              const statTxt = sl.k === 'weapon' ? `攻 ${gs.atk} · 破甲 ${gs.pen}` : sl.k === 'armor' ? `血 +${gs.hp} · 防 ${gs.def}` : sl.k === 'ball' ? `捕捉 +${Math.round(gs.catchAdd*100)}%` : `暴击 +${Math.round(gs.crit*100)}% · ⏱️+${gs.timeAdd}s`;
              const nextDelta = sl.k === 'weapon' ? `攻+${gs.defObj.perPlusAtk} 破甲+${gs.defObj.perPlusPen}` : sl.k === 'armor' ? `血+${gs.defObj.perPlusHp} 防+${gs.defObj.perPlusDef}` : sl.k === 'ball' ? `捕捉+${(gs.defObj.perPlusCatch*100).toFixed(1)}%` : `暴击+${(gs.defObj.perPlusCrit*100).toFixed(1)}%`;
              return `
                <div class="p-3 rounded-2xl bg-[var(--content)] border-2 space-y-2" style="border-color:${gs.qObj.color}">
                  <div class="flex items-center gap-2.5">
                    <div class="w-14 h-14 p-1.5 rounded-2xl bg-white border-2 shrink-0" style="border-color:${gs.qObj.color};box-shadow:${gs.qObj.glow}">${gs.defObj.svg}</div>
                    <div class="min-w-0 flex-1">
                      <div class="text-[10px] font-bold text-[var(--muted-foreground)]">${sl.label} · <span style="color:${gs.qObj.color}">${gs.qObj.label} (上限+${gs.maxPlus})</span></div>
                      <div class="text-sm font-black truncate">${gs.defObj.name} <span class="text-[var(--primary)]">+${gs.plus}</span></div>
                      <div class="text-[11px] font-bold text-[var(--foreground)]">${statTxt}</div>
                    </div>
                  </div>
                  ${atQualCap ? `<div class="py-1.5 text-center rounded-xl bg-[var(--card)] font-bold text-[var(--muted-foreground)]">🔒 已达该品质上限 +${gs.maxPlus}（去高阶图探索更稀有装备！）</div>`
                    : atMastCap ? `<div class="py-1.5 px-2 text-center rounded-xl bg-[#fef3c7] text-[#92400e] font-bold">📈 西语境界 T${mast.lv} 上限 +${mast.maxPlusByMastery}！提升答题量/正确率/速度即可突破！</div>`
                    : `<button type="button" onclick="window._em2Forge('${eqEntry.uid}')" class="w-full py-2 rounded-xl duo-btn font-black cursor-pointer">🔨 敲击强化 +${gs.plus} → +${gs.plus+1} (${nextDelta}) · 耗🪨${needOre}${needIron ? ' 🔥'+needIron : ''}</button>`}
                </div>
              `;
            }).join('')}
          </div>

          <!-- Discovered Equipment Backpack -->
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
            <div class="font-black text-sm">🎒 已发现装备背包（共 ${em.bag.length} 件 · 打怪/开宝箱发现稀有神装！）</div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${em.bag.map(entry => {
                const gs = getGearStats(entry);
                const isEq = em.equipped[gs.defObj.slot] === entry.uid;
                return `
                  <div class="p-2 rounded-xl bg-[var(--card)] border-2 flex items-center gap-2" style="border-color:${isEq ? gs.qObj.color : 'var(--border)'}">
                    <div class="w-10 h-10 p-1 rounded-xl bg-[var(--content)] shrink-0">${gs.defObj.svg}</div>
                    <div class="min-w-0 flex-1">
                      <div class="font-black text-[11px] truncate">${gs.defObj.name} +${entry.plus}</div>
                      <div class="text-[10px]" style="color:${gs.qObj.color}">${gs.qObj.label} 上限+${gs.maxPlus}</div>
                      ${isEq ? '<span class="text-[10px] font-black text-[var(--success)]">✓ 装备中</span>'
                        : `<button type="button" onclick="window._em2Equip('${entry.uid}')" class="mt-0.5 px-2 py-0.5 rounded bg-[var(--primary)] text-white text-[10px] font-black cursor-pointer">穿戴</button>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (subTab === 'pets') {
      stopBattleTimer(); stopQuenchTimer();
      const feeds = window.ESPAMON_FEEDS || [];
      const myPets = Object.values(em.pets || {});
      body = `
        <div class="space-y-3 text-xs">
          <!-- Gourmet Feed Inventory -->
          <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2">
            <div class="font-black text-sm">🍽️ 我的西班牙美食饲料（打怪掉落 · 喂养宠物触发 Lv.6 / Lv.14 三段进化！）</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${feeds.map(f => `<div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center"><div class="font-black">${f.name}</div><div class="text-[11px] text-[var(--primary)] font-mono font-bold">库存 ×${em.feeds[f.id] || 0} (+${f.exp}EXP)</div></div>`).join('')}
            </div>
          </div>

          <!-- Active 3-Pet Party -->
          <div class="p-3 rounded-2xl bg-[#dcfce7] border border-[#16a34a] flex flex-wrap items-center justify-between gap-2">
            <div class="font-black text-[#15803d]">⚔️ 当前出战小队（最多 3 只，战斗中可随时轮换）：${em.party.map(pid => getPetDisplayName(pid, (em.pets[pid]||{}).lv)).join(' · ')}</div>
          </div>

          <!-- Owned Pets Feeding Cards -->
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
                      <div class="w-14 h-14 shrink-0 ${feedFxPetId === rec.id ? 'anim-pop' : ''}">${window.renderMonsterSpriteSVG ? window.renderMonsterSpriteSVG(def, stg) : `<span class="text-3xl">${def.emoji}</span>`}</div>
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
          <!-- 8-Tribe Filter Pills -->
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
                  <div class="w-20 h-20">${window.renderMonsterSpriteSVG ? window.renderMonsterSpriteSVG(m, showStage, { silhouette: !has && !devUnlockMaps }) : `<div class="text-3xl">${m.emoji}</div>`}</div>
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
    if (subTab === 'battle' && battle && !battle.finished && !battle.locked) {
      startQuestionTimer();
    }
  };

  // ==================== WINDOW ACTION HANDLERS ====================
  window._em2Tab = t => {
    forgeFxMsg = ''; mapNoticeMsg = '';
    if (t !== 'battle') stopBattleTimer();
    if (t !== 'forge') { stopQuenchTimer(); forgeQuench = null; }
    subTab = t;
    window.renderEspaMon();
  };
  window._em2DexTribe = tr => { dexTribeFilter = tr; window.renderEspaMon(); };
  window._em2DexStage = sv => { dexStagePreview = Number(sv); window.renderEspaMon(); };
  window._em2ToggleDevLock = () => {
    devUnlockMaps = !devUnlockMaps;
    mapNoticeMsg = '';
    playSfx('jump');
    window.renderEspaMon();
  };

  window._em2Enter = (mapId, isBossBattle) => {
    const em = ensureEm2();
    const map = (window.ESPAMON_MAPS || []).find(m => m.id === mapId);
    if (!map) return;
    const mast = evalMastery(em);
    // Strict Dual-Lock Enforcement (unless explicit Dev Test Mode is toggled on!)
    if (!devUnlockMaps && (em.badges.length < (map.reqBadges || 0) || mast.lv < (map.reqMastery || 1))) {
      mapNoticeMsg = `🔒 【${map.name}】硬核锁区中！需先集齐 ${map.reqBadges} 枚徽章且西语境界达到 T${map.reqMastery}（当前 T${mast.lv}）！`;
      playSfx('err');
      window.renderEspaMon();
      return;
    }
    // Real Boss Challenge Entry Ticket Consumption!
    if (isBossBattle && !devUnlockMaps) {
      const cost = map.bossCost || { xp: 80, ore: 2, iron: 0 };
      const curXp = Number(state.xp) || 0;
      const curOre = Number(em.ore) || 0;
      const curIron = Number(em.iron) || 0;
      if (curXp < cost.xp || curOre < cost.ore || curIron < cost.iron) {
        mapNoticeMsg = `🎫 门票不足，无法叩开【${map.name}】道馆大门！需要：⚡${cost.xp} XP + 🪨${cost.ore} 矿石${cost.iron ? ` + 🔥${cost.iron} 精铁` : ''}（先去探索刷怪攒材料吧！）`;
        playSfx('err');
        window.renderEspaMon();
        return;
      }
      state.xp = curXp - cost.xp;
      state.xpUpdatedAt = Date.now();
      em.ore = curOre - cost.ore;
      em.iron = curIron - cost.iron;
      saveState(); updateAllUI();
    }
    mapNoticeMsg = '';
    const activePid = em.party[0] || 'p01';
    const st = getTrainerStats(em, activePid);
    let monId = isBossBattle ? map.bossId : map.monsters.filter(id => id !== map.bossId)[Math.floor(Math.random() * (map.monsters.length - 1))];
    const mon = getPetDef(monId);
    const monName = mon.evos[mon.isBoss ? 2 : 0];
    const timerLimit = +(map.timerSec + st.timeBonus).toFixed(1);
    const cost = map.bossCost || { xp: 80, ore: 2, iron: 0 };
    battle = {
      map, mon, monName,
      monHp: mon.hp, monMaxHp: mon.hp,
      shield: mon.shield || 0,
      myHp: st.maxHp, myMaxHp: st.maxHp,
      activePetId: activePid,
      partyIdx: 0,
      combo: 0,
      timerLimit,
      q: pickSpanishQuestionForMap(map.idx),
      qStartTs: performance.now(),
      locked: false, finished: false, result: null, lootLog: [],
      log: mon.isBoss
        ? `👑 ${devUnlockMaps ? '[测试模式免门票] ' : `已消耗门票(⚡${cost.xp} 🪨${cost.ore}${cost.iron ? ' 🔥'+cost.iron : ''}) · `}道馆BOSS【${monName}】现身！护甲 ${mon.armor} · ${mon.shield} 层西语护盾 · 限时 ${timerLimit}s！`
        : `⚡ 野生【${monName}】跳了出来！限时 ${timerLimit}s 答对西语题发动攻击！`
    };
    subTab = 'battle';
    playSfx('jump');
    window.renderEspaMon();
  };

  window._em2Answer = chosen => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true;
    stopBattleTimer();
    const elap = (performance.now() - battle.qStartTs) / 1000;
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const ok = chosen === battle.q.ans;
    recordMasterySample(em, ok, elap);

    if (ok) {
      battle.combo++;
      const speedFast = elap <= 3.0;
      const comboMult = battle.combo >= 5 ? 2.4 : battle.combo >= 3 ? 1.55 : battle.combo >= 2 ? 1.25 : 1.0;
      const isCrit = speedFast || Math.random() < st.crit;
      const critMult = isCrit ? 1.55 : 1.0;
      // Armor reduction formula! Low-gear players vs T10 Boss genuinely scratch for 1-3 HP!
      const effArmor = Math.max(0, battle.mon.armor - st.pen);
      let rawDmg = Math.round(st.atk * comboMult * critMult - effArmor);
      if (battle.shield > 0) {
        battle.shield--;
        rawDmg = Math.max(1, Math.round(rawDmg * 0.25));
      }
      const dmg = Math.max(1, rawDmg);
      battle.monHp = Math.max(0, battle.monHp - dmg);
      playSfx('ok'); speakES(battle.q.tts);

      const isScratch = dmg <= 5 && battle.mon.armor >= 30;
      const dmgTxt = isScratch ? `🛡️ -${dmg} 刮痧!` : isCrit ? `💥 -${dmg} ${speedFast ? '极速!' : '暴击!'}` : `-${dmg}`;
      triggerFx('hero_atk', dmgTxt, isScratch ? '#cbd5e1' : isCrit ? '#facc15' : '#ffffff');
      battle.log = `${speedFast ? `⚡ ${elap.toFixed(1)}s 极速神斩！` : `⚔️ ${elap.toFixed(1)}s 命中！`}${isScratch ? `护甲太厚仅造成 ${dmg} 点刮痧伤（需提升西语境界与武器破甲！）` : `造成 ${dmg} 点伤害！`}${battle.combo >= 3 ? ` 🔥${battle.combo}连击！` : ''}`;

      setTimeout(() => {
        if (!battle) return;
        if (battle.monHp <= 0) {
          battle.finished = true; battle.result = 'win';
          battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, false);
          playSfx('win'); burstConfetti();
        } else {
          battle.q = pickSpanishQuestionForMap(battle.map.idx);
        }
        battle.locked = false;
        window.renderEspaMon();
      }, 650);
    } else {
      battle.combo = 0;
      const hit = Math.max(6, Math.round(battle.mon.atk - st.def * 0.65));
      battle.myHp = Math.max(0, battle.myHp - hit);
      playSfx('err');
      triggerFx('enemy_atk');
      if (window.recordWeakMistake) window.recordWeakMistake('em_' + battle.q.q, battle.q.ans, battle.q.q, battle.q.exp, 'espamon');
      battle.log = `💥 失误（正解：${battle.q.ans}）！${battle.monName} 反扑扣掉你 -${hit} HP！`;
      showDuoReaction(false, `正解：${battle.q.ans}`, battle.q.exp, 0);
      saveState();
      setTimeout(() => {
        if (!battle) return;
        if (battle.myHp <= 0) {
          battle.finished = true; battle.result = 'lose';
          if (window.recordRankMatch) window.recordRankMatch(false, 'espamon');
        } else {
          battle.q = pickSpanishQuestionForMap(battle.map.idx);
        }
        battle.locked = false;
        window.renderEspaMon();
      }, 680);
    }
  };

  window._em2ThrowBall = () => {
    if (!battle || battle.finished || battle.locked) return;
    battle.locked = true;
    stopBattleTimer();
    const em = ensureEm2();
    const st = getTrainerStats(em, battle.activePetId);
    const chance = Math.min(0.95, Math.max(0.05, battle.mon.catchBase + (1 - battle.monHp / battle.monMaxHp) * 0.42 + st.catchAdd - (battle.shield > 0 ? 0.35 : 0)));
    triggerFx('ball');
    playSfx('jump');
    setTimeout(() => {
      if (!battle) return;
      if (Math.random() < chance) {
        battle.finished = true; battle.result = 'caught';
        if (!em.pets[battle.mon.id]) {
          em.pets[battle.mon.id] = { id: battle.mon.id, lv: Math.max(1, battle.map.recLv), exp: 0 };
        }
        battle.lootLog = grantBattleLoot(em, battle.map, battle.mon, true);
        playSfx('win'); burstConfetti();
        showDuoReaction(true, `🔴 叮！收服【${battle.monName}】！`, `已加入宠物图鉴 (${Object.keys(em.pets).length}/${(window.ESPAMON_DEX||[]).length})！`, 40);
      } else {
        const hit = Math.max(5, Math.round((battle.mon.atk - st.def * 0.65) * 0.65));
        battle.myHp = Math.max(0, battle.myHp - hit);
        playSfx('splash');
        battle.log = `💨 摇了两下挣脱了！${battle.monName} 反击 -${hit} HP（先击破护盾打残血 + 升级精灵球更易收服！）`;
        if (battle.myHp <= 0) { battle.finished = true; battle.result = 'lose'; }
      }
      battle.locked = false;
      window.renderEspaMon();
    }, 1150);
  };

  window._em2Heal = () => {
    if (!battle || battle.finished) return;
    battle.myHp = Math.min(battle.myMaxHp, battle.myHp + 45);
    playSfx('ok');
    battle.log = '🧪 喝下瓦伦西亚鲜榨橙汁，恢复 +45 HP！';
    window.renderEspaMon();
  };

  window._em2SwapPet = () => {
    if (!battle || battle.finished) return;
    const em = ensureEm2();
    if (em.party.length <= 1) return;
    battle.partyIdx = (battle.partyIdx + 1) % em.party.length;
    battle.activePetId = em.party[battle.partyIdx];
    playSfx('jump');
    battle.log = `🔄 切换出战伙伴 → 【${getPetDisplayName(battle.activePetId, (em.pets[battle.activePetId]||{}).lv)}】登场！`;
    window.renderEspaMon();
  };

  // ==================== BLACKSMITH FORGING (+1/+2..+15 + TIMED QUENCHING!) ====================
  window._em2Equip = uid => {
    const em = ensureEm2();
    const entry = em.bag.find(x => x.uid === uid);
    if (!entry) return;
    const def = getItemDef(entry.itemId);
    em.equipped[def.slot] = uid;
    forgeFxMsg = `✨ 已穿戴【${def.name} +${entry.plus}】！`;
    playSfx('ok'); saveState(); window.renderEspaMon();
  };

  window._em2Forge = uid => {
    const em = ensureEm2();
    const entry = em.bag.find(x => x.uid === uid);
    if (!entry) return;
    const gs = getGearStats(entry);
    const mast = evalMastery(em);
    if (gs.plus >= gs.maxPlus || gs.plus >= mast.maxPlusByMastery) return;
    const needOre = 2 + gs.plus * 2;
    const needIron = gs.plus >= 4 ? (gs.plus - 3) : 0;
    if ((em.ore || 0) < needOre || (em.iron || 0) < needIron) {
      playSfx('err');
      forgeFxMsg = `矿石不足！需要 🪨 ${needOre}${needIron ? ` + 🔥 ${needIron}` : ''}，去刷怪收集吧！`;
      window.renderEspaMon();
      return;
    }
    // +5 and above requires Timed 6-Second Spanish Quenching Trial!
    if (gs.plus >= 5) {
      stopQuenchTimer();
      const q = pickSpanishQuestionForMap(Math.min(6, Math.ceil(gs.plus / 2)));
      forgeQuench = { uid, curPlus: gs.plus, needOre, needIron, q, startTs: performance.now(), limitSec: 6.0, iv: null };
      window.renderEspaMon();
      forgeQuench.iv = setInterval(() => {
        if (!forgeQuench) return;
        const rem = Math.max(0, forgeQuench.limitSec - (performance.now() - forgeQuench.startTs) / 1000);
        const el = document.getElementById('em2-q-timer');
        if (el) el.textContent = `⏱️ ${rem.toFixed(1)}s`;
        if (rem <= 0) {
          stopQuenchTimer();
          em.ore -= Math.ceil(forgeQuench.needOre / 2);
          forgeFxMsg = `💨 淬火超时！消耗一半矿石，装备未受损，再试一次吧！`;
          forgeQuench = null;
          playSfx('err'); saveState(); window.renderEspaMon();
        }
      }, 80);
      return;
    }
    // Direct concrete +1 hammer forge!
    em.ore -= needOre; em.iron -= needIron;
    entry.plus++;
    forgeFxMsg = `叮当！火花四溅！【${gs.defObj.name}】成功升至 +${entry.plus}！属性全面跃升！`;
    playSfx('win'); saveState(); window.renderEspaMon();
  };

  window._em2AnswerQuench = chosen => {
    if (!forgeQuench) return;
    stopQuenchTimer();
    const fq = forgeQuench;
    forgeQuench = null;
    const em = ensureEm2();
    const entry = em.bag.find(x => x.uid === fq.uid);
    const elap = (performance.now() - fq.startTs) / 1000;
    const ok = chosen === fq.q.ans;
    recordMasterySample(em, ok, elap);
    if (ok && entry) {
      em.ore -= fq.needOre; em.iron -= fq.needIron;
      entry.plus++;
      const def = getItemDef(entry.itemId);
      forgeFxMsg = `🔥 淬火大成功（${elap.toFixed(1)}s）！【${def.name}】华丽晋升至 +${entry.plus}！`;
      playSfx('win'); burstConfetti();
    } else {
      em.ore -= Math.ceil(fq.needOre / 2);
      forgeFxMsg = `💦 炉火偏了（正解：${fq.q.ans}），消耗少量矿石，装备完好无损！`;
      if (window.recordWeakMistake) window.recordWeakMistake('q_' + fq.q.q, fq.q.ans, fq.q.q, fq.q.exp, 'forge');
      playSfx('err');
    }
    saveState(); window.renderEspaMon();
  };

  // ==================== PET FEEDING & 3-PET PARTY ====================
  window._em2ToggleParty = petId => {
    const em = ensureEm2();
    if (em.party.includes(petId)) {
      if (em.party.length <= 1) return;
      em.party = em.party.filter(x => x !== petId);
    } else {
      if (em.party.length >= 3) em.party.shift();
      em.party.push(petId);
    }
    playSfx('ok'); saveState(); window.renderEspaMon();
  };

  window._em2Feed = (petId, feedId) => {
    const em = ensureEm2();
    const rec = em.pets[petId];
    const feed = (window.ESPAMON_FEEDS || []).find(f => f.id === feedId);
    if (!rec || !feed || (em.feeds[feedId] || 0) <= 0) return;
    em.feeds[feedId]--;
    const oldLv = rec.lv, oldStg = getPetStage(rec.lv);
    rec.exp = (rec.exp || 0) + feed.exp;
    while (rec.exp >= rec.lv * 45 && rec.lv < 25) {
      rec.exp -= rec.lv * 45;
      rec.lv++;
    }
    feedFxPetId = petId;
    playSfx(getPetStage(rec.lv) > oldStg ? 'win' : 'ok');
    if (getPetStage(rec.lv) > oldStg) {
      burstConfetti();
      showDuoReaction(true, `🌟 恭喜进化！${getPetDisplayName(petId, rec.lv)}！`, '宠物战力与技能大幅跃迁！', 25);
    } else if (rec.lv > oldLv) {
      showDuoReaction(true, `🍖 喂食升级！Lv.${oldLv} → Lv.${rec.lv}`, '继续喂养向终极形态进化！', 0);
    }
    saveState(); window.renderEspaMon();
  };
})();
