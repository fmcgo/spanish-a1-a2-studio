// ==================== ESPAMON 5.0: 1,008 UNIQUE SPANISH CREATURES (A1->C2) + 6 LEARNABLE SKILLS ====================
// Deterministically expands the 108 handcrafted signature creatures into 1,008 100% visually unique
// Spanish-culture creatures (3,024 evolution forms!) including 18 ultra-rare Secret Mythic Legends!

(function () {
  // 1. Add Map 7 (C1) & Map 8 (C2) so the journey spans A1 -> A2 -> B1 -> B2 -> C1 -> C2!
  const maps = window.ESPAMON_MAPS || [];
  if (!maps.some(m => m.id === 'm7_salamanca')) {
    maps.push({
      id: 'm7_salamanca', idx: 7, name: '🌌 萨拉曼卡古老学宫', badgeName: '🌌 萨拉曼卡C1博学徽章',
      reqBadges: 6, reqMastery: 11, recLv: 32, timerSec: 5, cefr: 'C1 高阶修辞与虚拟式全态（扩展预留）',
      bossCost: { xp: 2200, ore: 65, iron: 38 }, shardQuals: ['gold', 'red'],
      bg: 'linear-gradient(135deg,#312e81,#7c3aed,#db2777)',
      arenaBg: 'linear-gradient(180deg,#0f172a 0%,#4c1d95 55%,#be185d 100%)',
      desc: 'C1 精通殿堂！怪物攻速极快且频繁释放分裂召唤与蓄力必杀！未来接入 C1 教材即可完全解锁！',
      monsters: [], bossId: 'p999', lootPool: []
    });
  }
  if (!maps.some(m => m.id === 'm8_cervantes')) {
    maps.push({
      id: 'm8_cervantes', idx: 8, name: '🏛️ 塞万提斯万神殿', badgeName: '👑 C2 西班牙语终极神格',
      reqBadges: 7, reqMastery: 12, recLv: 40, timerSec: 4.5, cefr: 'C2 母语级终极精通（终极扩展）',
      bossCost: { xp: 3500, ore: 95, iron: 55 }, shardQuals: ['red', 'red'],
      bg: 'linear-gradient(135deg,#0f172a,#b91c1c,#f59e0b)',
      arenaBg: 'linear-gradient(180deg,#020617 0%,#7f1d1d 55%,#f59e0b 100%)',
      desc: '西语从 0 到 C2 精通的最终试炼！4.5 秒极限互攻 + 终极多技能神兽 BOSS，需极致实力与一点天选运气！',
      monsters: [], bossId: 'p1008', lootPool: []
    });
  }

  // Extend Mastery Tiers to T11 (C1: 7,000词/300语法) & T12 (C2: 10,000词/380语法)!
  const tiers = window.ESPAMON_MASTERY_TIERS || [];
  if (!tiers.some(t => t.lv === 11)) {
    tiers.push(
      { lv: 11, name: 'C1 萨拉曼卡学者', minOk: 1400, minAcc: 92, maxSec: 3.8, minVocab: 7000,  minAssoc: 4200, minGram: 300, desc: 'C1 精通（7,000词/300语法/准≥92%）· 解锁古老学宫' },
      { lv: 12, name: 'C2 西语母语神格', minOk: 2000, minAcc: 94, maxSec: 3.5, minVocab: 10000, minAssoc: 6000, minGram: 380, desc: 'C2 母语神格（10,000词/380语法/准≥94%）· 解锁塞万提斯万神殿！' }
    );
  }

  // 2. Monster Active Skill Definitions (Used by Monsters/Bosses during Real-Time ATB Combat!)
  window.ESPAMON_MON_SKILLS = {
    split:    { id: 'split',    icon: '🧬', name: '影分身召唤', desc: '分裂出 2 只小怪护卫一起围攻！' },
    ultimate: { id: 'ultimate', icon: '☄️', name: '毁灭必杀技', desc: '蓄力 4.2 秒后引爆高额伤害（快答对可打断！）' },
    shield:   { id: 'shield',   icon: '🛡️', name: '再生圣盾',   desc: '立即再生 2 层西语护盾！' },
    drain:    { id: 'drain',    icon: '🩸', name: '嗜血汲取',   desc: '吸取你的生命值并回复自身血量！' },
    frenzy:   { id: 'frenzy',   icon: '⚡', name: '极速狂暴',   desc: '攻击速率提升，压迫感拉满！' }
  };

  // 3. Player's 6 Learnable Spanish Skills (+1 A1 -> +2 A2 -> +3 B1 -> +4 B2 -> +5 C1/C2!)
  // NO artificial trainer level lock! Strictly gated by real DELE/CEFR Vocab + Assoc Vocab + PCIC Grammar + High Accuracy + Materials!
  const SK_TIERS = [
    null,
    { cefr: 'A1', vocab: 350,  assoc: 150,  gram: 20,  acc: 78 },
    { cefr: 'A2', vocab: 1200, assoc: 550,  gram: 65,  acc: 83 },
    { cefr: 'B1', vocab: 2500, assoc: 1300, gram: 135, acc: 87 },
    { cefr: 'B2', vocab: 4500, assoc: 2500, gram: 210, acc: 90 },
    { cefr: 'C1+',vocab: 7000, assoc: 4200, gram: 300, acc: 92 }
  ];
  window.ESPAMON_PLAYER_SKILLS = [
    {
      id: 'sk_lex', icon: '⚡', name: '词根连斩', es: 'Corte Léxico', kind: 'active', cd: 3, maxLv: 5,
      desc: '主动技：发动高倍破甲斩击，直接削减敌人大量血量！',
      effectText: lv => `造成 ${170 + lv * 45}% 破甲伤害（无视 ${25 + lv * 10}% 护甲）`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: t.vocab, assoc: t.assoc, gram: t.gram, acc: t.acc, ore: 4 + lv * 4, iron: lv >= 2 ? lv * 2 : 0 }; }
    },
    {
      id: 'sk_verb', icon: '🔥', name: '变位炎爆', es: 'Explosión Verbal', kind: 'active', cd: 4, maxLv: 5,
      desc: '主动技：引爆动词变位烈焰，瞬间清光 BOSS 分裂小怪并震碎护盾！',
      effectText: lv => `直接击碎 ${1 + Math.ceil(lv / 2)} 层护盾 + 秒杀全部分裂小怪 + ${120 + lv * 35}% 群伤`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: Math.round(t.vocab * 0.9), assoc: t.assoc, gram: Math.round(t.gram * 1.15), acc: Math.min(94, t.acc + 1), ore: 5 + lv * 4, iron: 1 + lv * 2 }; }
    },
    {
      id: 'sk_subj', icon: '🛡️', name: '虚拟式结界', es: 'Escudo Subjuntivo', kind: 'active', cd: 4, maxLv: 5,
      desc: '主动技：展开绝对防御盾，完美格挡 BOSS 蓄力必杀技并反震伤害！',
      effectText: lv => `吸收下 ${lv >= 4 ? 2 : 1} 次敌人攻击并反弹 ${35 + lv * 15}% 真实伤害`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: t.vocab, assoc: Math.round(t.assoc * 1.1), gram: Math.round(t.gram * 1.2), acc: Math.min(95, t.acc + 2), ore: 6 + lv * 4, iron: 2 + lv * 2 }; }
    },
    {
      id: 'sk_time', icon: '⏱️', name: '塞万提斯时停', es: 'Pausa Temporal', kind: 'active', cd: 4, maxLv: 5,
      desc: '主动技：冻结怪物实时 ATB 攻击条并强制打断 BOSS 必杀蓄力！',
      effectText: lv => `冻结敌人进攻 ${(3.5 + lv * 1.1).toFixed(1)} 秒 + 立刻打断蓄力必杀`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: Math.round(t.vocab * 1.05), assoc: Math.round(t.assoc * 1.05), gram: t.gram, acc: Math.min(95, t.acc + 2), ore: 6 + lv * 5, iron: 2 + lv * 2 }; }
    },
    {
      id: 'sk_heal', icon: '💚', name: '弗拉门戈咏叹', es: 'Canto Vital', kind: 'active', cd: 3, maxLv: 5,
      desc: '主动技：奏响生命旋律，瞬间回复大量血量并提升下回合暴击！',
      effectText: lv => `立即回复 ${28 + lv * 10}% 最大生命值 + 下击暴击率 +25%`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: Math.round(t.vocab * 0.9), assoc: Math.round(t.assoc * 0.9), gram: Math.round(t.gram * 0.9), acc: t.acc, ore: 4 + lv * 3, iron: lv >= 2 ? lv : 0 }; }
    },
    {
      id: 'sk_luck', icon: '🍀', name: '唐吉诃德幸运星', es: 'Estrella de Suerte', kind: 'passive', cd: 0, maxLv: 5,
      desc: '被动技：提升暴击、隐藏神话遇敌率（仍极罕见!）、神装掉率与「天启 3.5× 幸运斩」概率！',
      effectText: lv => `暴击 +${lv * 6}% · 隐藏神话遇敌率微幅提升 · 天启斩概率 ${4 + lv * 4}%`,
      req: lv => { const t = SK_TIERS[lv]; return { cefr: t.cefr, vocab: Math.round(t.vocab * 1.1), assoc: Math.round(t.assoc * 1.15), gram: t.gram, acc: Math.min(95, t.acc + 2), ore: 8 + lv * 5, iron: 3 + lv * 3 }; }
    }
  ];

  // 4. Deterministically Expand ESPAMON_DEX from 108 -> 1,008 100% Visually Unique Creatures!
  const dex = window.ESPAMON_DEX || [];
  if (dex.length >= 1000) return;

  const usedVis = new Set(dex.map(m => (m.g || []).slice(0, 6).join(',')));
  const TRIBES = ['dragon', 'plant', 'aquatic', 'beast', 'bird', 'cat', 'knight', 'spirit'];
  const MAP_IDS = ['m1_sol', 'm2_bcn', 'm3_toledo', 'm4_alhambra', 'm5_sevilla', 'm6_madrid', 'm7_salamanca', 'm8_cervantes'];

  const REGION_ADJ = ['太阳门','巴塞','托莱多','格拉纳达','塞维利亚','马德里','瓦伦西亚','毕尔巴鄂','马拉加','萨拉曼卡','科尔多瓦','拉曼恰','加那利','比利牛斯','里奥哈','安达卢西亚','加泰','卡斯蒂亚','阿斯图里亚','加利西亚','阿拉贡','纳瓦拉','穆尔西亚','伊比利亚'];
  const ELEM_ADJ   = ['赤焰','碧浪','星穹','雷霆','翡翠','寒霜','幽影','圣光','熔岩','疾风','黄金','紫晶','月影','烈阳','苍穹','暗夜','青铜','白银','秘蓝','绯红','琉璃','琥珀','墨玉','幻彩'];
  const TRIBE_NOUNS = {
    dragon:  [['龙雏','飞龙','龙皇','🐉','Dragón'], ['火蛟','炎蛟','古龙神','🐲','Sierpe'], ['翼蜥','熔翼龙','苍穹魔龙','🔥','Draco'], ['岩龙','重鳞龙','太古龙帝','🌋','Guiverno']],
    plant:   [['嫩芽','花灵','古树神','🌿','Brote'], ['果精','藤卫','圣果王','🍅','Fruto'], ['仙花','荆棘姬','百花女皇','🌺','Flora'], ['菌灵','孢子师','森罗菇王','🍄','Seta']],
    aquatic: [['水童','浪骑','海渊王','🌊','Ola'], ['鳞鲨','狂潮鲨','沧溟巨鲨','🦈','Escualo'], ['灵章','触手皇','深海克拉肯','🐙','Pulpo'], ['珠贝','珊瑚卫','碧海龙龟','🐚','Coral']],
    beast:   [['幼兽','荒原狼','圣域兽王','🦁','Bestia'], ['小熊','铁掌熊','山岳巨熊','🐻','Oso'], ['战牛','赤角牛','斗神牛魔','🐂','Toro'], ['灵鹿','疾风驹','苍原圣鹿','🦌','Ciervo']],
    bird:    [['雏羽','疾翼雕','九霄圣凰','🦅','Águila'], ['歌雀','彩羽鹦','太阳神鸟','🦜','Ave'], ['夜鸮','星羽鸮','博学天鸮','🦉','Búho'], ['白鹤','绯羽鹤','极光火凤','🦩','Fénix']],
    cat:     [['灵猫','影步猫','九命妖皇','🐱','Gato'], ['小狐','幻尾狐','星夜狐仙','🦊','Zorro'], ['赤蝎','晶甲虫','幽谷魔蝎','🦂','Escorpio'], ['夜蝠','彩蝶灵','幻梦蝶皇','🦋','Mariposa']],
    knight:  [['见习骑','圣殿卫','皇家剑圣','⚔️','Caballero'], ['石傀','齿轮兵','古城巨像','🛡️','Gólem'], ['枪侍','铁甲将','无畏圣骑','🤺','Paladín'], ['文灵','墨魂师','典籍战神','📜','Escriba']],
    spirit:  [['星灵','月影使','苍穹星神','✨','Astro'], ['灯灵','沙漏魂','时空主宰','⏳','Cronos'], ['乐灵','琴弦姬','韵律之神','🎸','Musa'], ['字母灵','语魂使','真理圣灵','🔤','Verbo']]
  };
  const TRIBE_PAL_HUES = {
    dragon:  ['#dc2626','#ea580c','#b91c1c','#7c3aed','#991b1b','#047857','#1e1b4b','#c2410c'],
    plant:   ['#16a34a','#65a30d','#22c55e','#15803d','#84cc16','#059669','#ef4444','#eab308'],
    aquatic: ['#0284c7','#0369a1','#0ea5e9','#0d9488','#2563eb','#06b6d4','#4f46e5','#0891b2'],
    beast:   ['#b45309','#92400e','#78350f','#d97706','#a16207','#475569','#1c1917','#9a3412'],
    bird:    ['#f59e0b','#0d9488','#ec4899','#eab308','#2563eb','#ea580c','#e11d48','#06b6d4'],
    cat:     ['#7c3aed','#ea580c','#312e81','#db2777','#475569','#10b981','#b91c1c','#4338ca'],
    knight:  ['#334155','#1e3a8a','#b45309','#475569','#991b1b','#1d4ed8','#78350f','#374151'],
    spirit:  ['#6d28d9','#4f46e5','#db2777','#0284c7','#c026d3','#9333ea','#e11d48','#2563eb']
  };
  const ACCENTS = ['#facc15','#38bdf8','#f43f5e','#22c55e','#f97316','#c084fc','#fef08a','#67e8f9','#fb7185','#a3e635','#fde68a','#f472b6'];
  const BONUSES = ['atk','pen','crit','def','heal','time','conj','loot'];
  const SKILL_DESCS = {
    atk:'全西语伤害提升', pen:'无视敌人重甲', crit:'极速暴击翻倍', def:'受击护盾减伤',
    heal:'答对回复生命', time:'延缓敌方ATB蓄力', conj:'变位与语法增伤', loot:'碎片与神装掉率UP'
  };

  // Hash-mixed unique genome generator across 12x12x10x10x8x8 (> 921,600 unique combinations!)
  let seq = 109;
  const totalTarget = 1008;
  while (dex.length < totalTarget) {
    const idx = dex.length;
    const tribe = TRIBES[idx % 8];
    const mapIdx = Math.min(7, Math.floor((idx - 108) / 112)); // Evenly fills maps 1..8!
    const isC1Boss = (seq === 999);
    const isC2Boss = (seq === 1008);
    const mapId = isC1Boss ? 'm7_salamanca' : isC2Boss ? 'm8_cervantes' : MAP_IDS[mapIdx];
    const isBoss = isC1Boss || isC2Boss;

    // Rarity distribution including 18 ultra-rare Secret Mythic creatures!
    let rarity = 'common';
    if (isBoss || (seq % 50 === 0)) rarity = 'mythic';
    else if (seq % 23 === 0) rarity = 'legendary';
    else if (seq % 11 === 0) rarity = 'epic';
    else if (seq % 5 === 0)  rarity = 'rare';
    else if (seq % 3 === 0)  rarity = 'uncommon';

    // Find guaranteed unique 6-part visual genome!
    let g = null;
    for (let k = 0; k < 400; k++) {
      const h = (seq * 2654435761 + k * 40503) >>> 0;
      const cand = [
        (h) % 12,
        (h >>> 4) % 12,
        (h >>> 8) % 10,
        (h >>> 12) % 10,
        (h >>> 16) % 8,
        (h >>> 20) % 8
      ];
      const key = cand.join(',');
      if (!usedVis.has(key)) { usedVis.add(key); g = cand; break; }
    }
    const nounSet = TRIBE_NOUNS[tribe][(seq * 3) % TRIBE_NOUNS[tribe].length];
    const rAdj = REGION_ADJ[(seq * 7) % REGION_ADJ.length];
    const eAdj = ELEM_ADJ[(seq * 11 + mapIdx) % ELEM_ADJ.length];
    const evos = isC2Boss
      ? ['万神龙卵', '塞万提斯圣化身', 'C2终极西语创世主神']
      : isC1Boss
      ? ['古老书卵', '萨拉曼卡大导师', 'C1修辞苍穹魔神']
      : [`${eAdj}${nounSet[0]}`, `${rAdj}${nounSet[1]}`, `${rAdj}${eAdj}${nounSet[2]}`];

    const pal1 = TRIBE_PAL_HUES[tribe][seq % TRIBE_PAL_HUES[tribe].length];
    const pal2 = ACCENTS[(seq * 5) % ACCENTS.length];
    const tierScale = 1 + mapIdx * 0.95;
    const rarMult = rarity === 'mythic' ? 2.4 : rarity === 'legendary' ? 1.85 : rarity === 'epic' ? 1.45 : rarity === 'rare' ? 1.2 : 1.0;
    const bonus = BONUSES[seq % BONUSES.length];

    // Assign active combat skills to stronger monsters!
    const monSkills = [];
    if (isBoss || rarity === 'mythic') monSkills.push('split', 'ultimate', 'shield', 'drain');
    else if (rarity === 'legendary' || mapIdx >= 5) monSkills.push('ultimate', 'shield', 'split');
    else if (rarity === 'epic' || mapIdx >= 3) monSkills.push(seq % 2 === 0 ? 'split' : 'drain', 'shield');
    else if (rarity === 'rare' || mapIdx >= 1) monSkills.push(seq % 2 === 0 ? 'drain' : 'frenzy');

    const obj = {
      id: 'p' + seq,
      map: mapId,
      tribe,
      g,
      pal: [pal1, pal2, '#111827'],
      rarity,
      emoji: isBoss ? '👑' : nounSet[3],
      evos,
      es: `${nounSet[4]} #${seq}`,
      hp: isC2Boss ? 14500 : isC1Boss ? 10500 : Math.round(95 * tierScale * rarMult),
      atk: isC2Boss ? 380 : isC1Boss ? 310 : Math.round(14 * tierScale * rarMult),
      armor: isC2Boss ? 420 : isC1Boss ? 345 : Math.round((4 + mapIdx * 24) * rarMult),
      shield: isC2Boss ? 7 : isC1Boss ? 6 : (rarity === 'mythic' ? 4 : rarity === 'legendary' ? 3 : rarity === 'epic' ? 2 : 0),
      exp: Math.round(32 * tierScale * rarMult),
      catchBase: rarity === 'mythic' ? 0.04 : rarity === 'legendary' ? 0.10 : rarity === 'epic' ? 0.18 : rarity === 'rare' ? 0.28 : 0.48,
      skill: `${SKILL_DESCS[bonus]} · ${rarity === 'mythic' ? '极罕见隐藏神话!' : '千宠图鉴'}`,
      bonus,
      monSkills,
      secretMythic: rarity === 'mythic' && !isBoss
    };
    if (isBoss) obj.isBoss = true;
    dex.push(obj);
    seq++;
  }

  // Also attach active monster skills to original p01..p108 bosses & epics!
  dex.slice(0, 108).forEach((m, i) => {
    if (!m.monSkills) {
      if (m.isBoss) m.monSkills = ['split', 'ultimate', 'shield', 'drain'];
      else if (m.rarity === 'legendary') m.monSkills = ['ultimate', 'shield', 'drain'];
      else if (m.rarity === 'epic') m.monSkills = ['split', 'drain'];
      else if (m.rarity === 'rare') m.monSkills = [i % 2 === 0 ? 'drain' : 'frenzy'];
      else m.monSkills = [];
    }
  });

  // Register all 1,008 monsters into their 8 maps cleanly!
  maps.forEach(mp => {
    mp.monsters = dex.filter(m => m.map === mp.id).map(m => m.id);
  });
})();
