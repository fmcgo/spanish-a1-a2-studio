// ==================== ESPAMON 2.0 DEEP RPG WORLD DATA ====================
// 6 Progressive Spanish Maps (10s -> 5s Timer + Gym Badges + Armored Bosses)
// 36 Evolving Spanish-Culture Pets (Common / Rare / Epic / Legendary + 3-Stage Evolution)
// 20 Bespoke SVG Weapons & Gear (Quality-Capped +5 / +8 / +10 / +12 / +15 + Spanish Mastery Gates)
// 4 Spanish Gourmet Pet Feeds

window.ESPAMON_QUALITY = {
  common:    { id: 'common',    label: '⚪ 普通', maxPlus: 5,  color: '#64748b', bg: '#f1f5f9', glow: 'none',                            reqMastery: 1 },
  uncommon:  { id: 'uncommon',  label: '🟢 精良', maxPlus: 8,  color: '#16a34a', bg: '#dcfce7', glow: '0 0 10px rgba(22,163,74,0.45)',   reqMastery: 2 },
  rare:      { id: 'rare',      label: '🔵 稀有', maxPlus: 10, color: '#2563eb', bg: '#dbeafe', glow: '0 0 14px rgba(37,99,235,0.55)',   reqMastery: 4 },
  epic:      { id: 'epic',      label: '🟣 史诗', maxPlus: 12, color: '#9333ea', bg: '#f3e8ff', glow: '0 0 18px rgba(147,51,234,0.65)',  reqMastery: 6 },
  legendary: { id: 'legendary', label: '🟡 传说', maxPlus: 15, color: '#d97706', bg: '#fef3c7', glow: '0 0 22px rgba(245,158,11,0.85)',  reqMastery: 8 }
};

// 10-Level Real Spanish Mastery Ladder (Judged by Total Correct + Recent Accuracy + Average Speed!)
window.ESPAMON_MASTERY_TIERS = [
  { lv: 1,  name: '初入伊比利亚', minOk: 0,   minAcc: 0,  maxSec: 99,  desc: '新手启程 · 可强化至 +2 · 开放地图 1' },
  { lv: 2,  name: '词根学徒',     minOk: 6,   minAcc: 60, maxSec: 9.5, desc: '基础达标 · 可强化精良装至 +4' },
  { lv: 3,  name: '语法见习生',   minOk: 14,  minAcc: 65, maxSec: 8.8, desc: '答题稳健 · 可强化至 +6 · 地图 2 推荐' },
  { lv: 4,  name: '变位猎手',     minOk: 24,  minAcc: 70, maxSec: 8.0, desc: '解锁稀有蓝装锻造 (+8) · 地图 3 推荐' },
  { lv: 5,  name: '马德里游侠',   minOk: 38,  minAcc: 74, maxSec: 7.3, desc: '语感飞升 · 可强化稀有装至 +10' },
  { lv: 6,  name: '托莱多铸剑师', minOk: 55,  minAcc: 78, maxSec: 6.6, desc: '解锁史诗紫装锻造 (+11) · 地图 4 推荐' },
  { lv: 7,  name: '阿尔罕布拉智者',minOk: 75, minAcc: 82, maxSec: 6.0, desc: '反应迅捷 · 可强化史诗装至 +12' },
  { lv: 8,  name: '塞维利亚战神', minOk: 100, minAcc: 85, maxSec: 5.4, desc: '解锁传说金装锻造 (+13) · 地图 5 推荐' },
  { lv: 9,  name: '西语大宗师',   minOk: 130, minAcc: 88, maxSec: 4.8, desc: '神速精准 · 传说金装可冲 +14' },
  { lv: 10, name: '塞万提斯之巅', minOk: 170, minAcc: 90, maxSec: 4.2, desc: '终极西语王者 · 传说满级 +15 破甲弑神！' }
];

// 6 Progressive Maps with Strict Gym Badge Unlocks, Timers (10s -> 5s), and Armored Bosses!
window.ESPAMON_MAPS = [
  {
    id: 'm1_sol', idx: 1, name: '🌿 太阳门青草坪', badgeName: '🥉 太阳门青铜徽章',
    reqBadges: 0, recLv: 1, timerSec: 10, cefr: 'A1 入门词与阴阳性',
    bg: 'linear-gradient(135deg,#bbf7d0,#86efac,#34d399)',
    arenaBg: 'linear-gradient(180deg,#bae6fd 0%,#dcfce7 55%,#4ade80 100%)',
    desc: '限时 10 秒/题 · 练手热身、攒矿石与橙子，发现第一把铁剑并挑战草坪守门员！',
    monsters: ['p01','p02','p03','p04','p05','p06'],
    bossId: 'p06',
    lootPool: ['w_wood','w_iron','a_cloth','a_leather','b_basic','k_sandal']
  },
  {
    id: 'm2_bcn', idx: 2, name: '🏖️ 巴塞罗那碧海滩', badgeName: '🥈 地中海银浪徽章',
    reqBadges: 1, recLv: 5, timerSec: 9, cefr: 'A1 规则现在时与数字',
    bg: 'linear-gradient(135deg,#bae6fd,#38bdf8,#0284c7)',
    arenaBg: 'linear-gradient(180deg,#7dd3fc 0%,#e0f2fe 52%,#fde68a 100%)',
    desc: '限时 9 秒/题 · 海风加速！击败海滩精英有概率爆出 🔵 稀有托莱多细剑与超级球！',
    monsters: ['p07','p08','p09','p10','p11','p12'],
    bossId: 'p12',
    lootPool: ['w_iron','w_toledo','a_leather','a_matador','b_super','k_runner']
  },
  {
    id: 'm3_toledo', idx: 3, name: '🏰 托莱多古城迷宫', badgeName: '🥇 托莱多锻钢徽章',
    reqBadges: 2, recLv: 10, timerSec: 8, cefr: 'A1 不规则动词与句型',
    bg: 'linear-gradient(135deg,#fde68a,#f59e0b,#b45309)',
    arenaBg: 'linear-gradient(180deg,#fed7aa 0%,#fef3c7 52%,#a8a29e 100%)',
    desc: '限时 8 秒/题 · 古城高甲怪出没！需要 +6 以上兵器与连续答对触发破甲连击！',
    monsters: ['p13','p14','p15','p16','p17','p18'],
    bossId: 'p18',
    lootPool: ['w_toledo','w_lance','a_matador','a_alhambra','b_super','k_wind']
  },
  {
    id: 'm4_alhambra', idx: 4, name: '🕌 阿尔罕布拉夜花园', badgeName: '💠 格拉纳达星辉徽章',
    reqBadges: 3, recLv: 15, timerSec: 7, cefr: 'A2 比较级·身体·进行时',
    bg: 'linear-gradient(135deg,#ddd6fe,#8b5cf6,#4c1d95)',
    arenaBg: 'linear-gradient(180deg,#312e81 0%,#6d28d9 52%,#1e1b4b 100%)',
    desc: '限时 7 秒/题 · 月夜秘境！高概率掉落 🟣 史诗紫装（上限+12）与顶级海鲜饭饲料！',
    monsters: ['p19','p20','p21','p22','p23','p24'],
    bossId: 'p24',
    lootPool: ['w_lance','w_staff','a_alhambra','b_ultra','k_wind']
  },
  {
    id: 'm5_sevilla', idx: 5, name: '🌋 塞维利亚烈焰火山', badgeName: '🔥 安达卢西亚炽焰徽章',
    reqBadges: 4, recLv: 20, timerSec: 6, cefr: 'A2 三大过去时混合考',
    bg: 'linear-gradient(135deg,#fecaca,#f97316,#b91c1c)',
    arenaBg: 'linear-gradient(180deg,#7f1d1d 0%,#dc2626 52%,#292524 100%)',
    desc: '限时 6 秒/题 · 极速熔岩试炼！可罕见发现 🟡 传说金装（上限+15）迎战终极道馆！',
    monsters: ['p25','p26','p27','p28','p29','p30'],
    bossId: 'p30',
    lootPool: ['w_staff','w_cervantes','a_alhambra','a_crown','b_ultra','b_master','k_thunder']
  },
  {
    id: 'm6_madrid', idx: 6, name: '👑 马德里王者道馆', badgeName: '👑 西班牙皇家冠军印记',
    reqBadges: 5, recLv: 25, timerSec: 5, cefr: '全西语库 + B1/B2 极速压迫',
    bg: 'linear-gradient(135deg,#fef08a,#f59e0b,#dc2626)',
    arenaBg: 'linear-gradient(180deg,#1e1b4b 0%,#7f1d1d 55%,#f59e0b 100%)',
    desc: '极限 5 秒/题！高护甲 + 5 层语法护盾！装备与西语速度未成型只会刮痧 -1/-2 HP！',
    monsters: ['p31','p32','p33','p34','p35','p36'],
    bossId: 'p36',
    lootPool: ['w_cervantes','a_crown','b_master','k_thunder']
  }
];

// 36 Evolving Spanish-Culture Pets (6 per Map, 3-Stage Evolution, Armor & Shield on Bosses!)
window.ESPAMON_DEX = [
  // Map 1: 🌿 太阳门青草坪
  { id:'p01', map:'m1_sol', rarity:'common',    emoji:'🍅', evos:['🍅 番茄小豆','🍅⚔️ 番茄骑士','🍅👑 番茄节领主'], es:'Tomatín',     hp:75,   atk:10, armor:0,  shield:0, exp:28, catchBase:0.62, skill:'阳阴性词伤害 +15%', bonus:'gender' },
  { id:'p02', map:'m1_sol', rarity:'common',    emoji:'🍊', evos:['🍊 瓦伦小橙','🍊✨ 金橙法师','🍊☀️ 太阳橙王'],   es:'Naranjito',   hp:85,   atk:12, armor:2,  shield:0, exp:32, catchBase:0.58, skill:'答题回复 +4 HP',     bonus:'heal' },
  { id:'p03', map:'m1_sol', rarity:'common',    emoji:'🥖', evos:['🥖 法棍小童','🥖🛡️ 脆皮守卫','🥖🏰 面包堡主'],   es:'Baguettón',   hp:95,   atk:11, armor:4,  shield:0, exp:35, catchBase:0.55, skill:'受到伤害 -10%',      bonus:'def' },
  { id:'p04', map:'m1_sol', rarity:'rare',      emoji:'🦜', evos:['🦜 小辣椒雏','🦜🎩 俏皮鹦鹉','🦜🔥 火焰歌王'],   es:'Loro Picante',hp:110,  atk:15, armor:4,  shield:0, exp:48, catchBase:0.44, skill:'极速暴击率 +12%',    bonus:'crit' },
  { id:'p05', map:'m1_sol', rarity:'epic',      emoji:'🐻', evos:['🐻 草莓小熊','🐻🍓 太阳门熊','🐻👑 马德里守护熊'],es:'Oso Madroño', hp:145,  atk:18, armor:7,  shield:1, exp:68, catchBase:0.32, skill:'全西语攻击 +15%',    bonus:'atk' },
  { id:'p06', map:'m1_sol', rarity:'rare',      emoji:'🛡️', evos:['🛡️ 草原卫兵','🛡️⚔️ 青铜馆主','🛡️👑 太阳门元帅'], es:'Guardián Sol',hp:220,  atk:22, armor:12, shield:2, exp:110,catchBase:0.28, skill:'道馆守门BOSS · 破甲+4', bonus:'pen', isBoss:true },

  // Map 2: 🏖️ 巴塞罗那碧海滩
  { id:'p07', map:'m2_bcn', rarity:'common',    emoji:'🦀', evos:['🦀 沙滩小蟹','🦀✂️ 铁钳蟹将','🦀🌊 碧海蟹王'],   es:'Cangrejín',   hp:155,  atk:20, armor:8,  shield:0, exp:55, catchBase:0.52, skill:'动词变位伤害 +15%',  bonus:'conj' },
  { id:'p08', map:'m2_bcn', rarity:'common',    emoji:'🍤', evos:['🍤 蒜香小虾','🍤🔥 铁板虾侠','🍤👑 龙虾大厨'],   es:'Gambita',     hp:165,  atk:22, armor:9,  shield:0, exp:60, catchBase:0.50, skill:'美食掉率 +20%',      bonus:'loot' },
  { id:'p09', map:'m2_bcn', rarity:'common',    emoji:'🐙', evos:['🐙 八爪墨鱼','🐙🔢 数字章鱼','🐙🌌 算术海皇'],   es:'Pulpito',     hp:180,  atk:24, armor:11, shield:0, exp:68, catchBase:0.46, skill:'数字/时间暴击翻倍',  bonus:'crit' },
  { id:'p10', map:'m2_bcn', rarity:'rare',      emoji:'🦎', evos:['🦎 高迪花蜥','🦎🎨 彩瓷龙蜥','🦎🏛️ 奎尔圣蜥'],   es:'Lagarto Gaudí',hp:215, atk:28, armor:14, shield:1, exp:88, catchBase:0.36, skill:'破甲 +6 · 攻 +12%',  bonus:'pen' },
  { id:'p11', map:'m2_bcn', rarity:'epic',      emoji:'🐬', evos:['🐬 浪花海豚','🐬⚡ 碧浪先锋','🐬👑 地中海圣豚'], es:'Delfín Mar',  hp:250,  atk:32, armor:16, shield:1, exp:115,catchBase:0.26, skill:'答题倒计时 +1.5秒',  bonus:'time' },
  { id:'p12', map:'m2_bcn', rarity:'epic',      emoji:'🦈', evos:['🦈 狂浪幼鲨','🦈🌊 银浪馆主','🦈👑 深海霸主'],   es:'Tiburón BCN', hp:420,  atk:38, armor:26, shield:3, exp:190,catchBase:0.22, skill:'海滩道馆BOSS · 强护甲', bonus:'atk', isBoss:true },

  // Map 3: 🏰 托莱多古城迷宫
  { id:'p13', map:'m3_toledo', rarity:'common', emoji:'🦉', evos:['🦉 书院小鸮','🦉📖 语法猫头鹰','🦉✨ 博学圣鸮'], es:'Búho Sabio',  hp:260,  atk:32, armor:18, shield:0, exp:95, catchBase:0.46, skill:'语法题伤害 +22%',    bonus:'atk' },
  { id:'p14', map:'m3_toledo', rarity:'common', emoji:'🐈', evos:['🐈 古巷黑猫','🐈🧭 方位灵猫','🐈🌙 影步猫王'],   es:'Gato Toledo', hp:280,  atk:35, armor:20, shield:0, exp:105,catchBase:0.44, skill:'极速答题暴击 +18%',  bonus:'crit' },
  { id:'p15', map:'m3_toledo', rarity:'common', emoji:'🐴', evos:['🐴 瘦马罗西','🐴🛡️ 骑士战马','🐴⚡ 风车天马'],   es:'Rocinante',   hp:310,  atk:36, armor:23, shield:0, exp:115,catchBase:0.42, skill:'生命上限 +20%',      bonus:'def' },
  { id:'p16', map:'m3_toledo', rarity:'rare',   emoji:'⚔️', evos:['⚔️ 铁剑灵','⚔️🔥 托莱多剑魂','⚔️👑 铸剑圣灵'],   es:'Espada Viva', hp:355,  atk:44, armor:26, shield:1, exp:145,catchBase:0.32, skill:'无视敌人 15% 护甲',  bonus:'pen' },
  { id:'p17', map:'m3_toledo', rarity:'epic',   emoji:'🦁', evos:['🦁 纹章幼狮','🦁🛡️ 黄金狮卫','🦁👑 卡斯蒂亚狮王'],es:'León Real',   hp:410,  atk:48, armor:30, shield:2, exp:185,catchBase:0.24, skill:'连击倍率额外 +0.25×',bonus:'atk' },
  { id:'p18', map:'m3_toledo', rarity:'epic',   emoji:'🗿', evos:['🗿 古堡石像','🗿⚔️ 锻钢馆主','🗿👑 托莱多巨像'], es:'Gólem Acero', hp:680,  atk:56, armor:46, shield:3, exp:290,catchBase:0.18, skill:'古城道馆BOSS · 重甲', bonus:'pen', isBoss:true },

  // Map 4: 🕌 阿尔罕布拉夜花园
  { id:'p19', map:'m4_alhambra',rarity:'common',emoji:'🦚', evos:['🦚 翠羽孔雀','🦚🌺 宫廷蓝雀','🦚👑 极光凤雀'],   es:'Pavo Real',   hp:420,  atk:48, armor:32, shield:0, exp:150,catchBase:0.42, skill:'比较级/词汇 +20%',   bonus:'atk' },
  { id:'p20', map:'m4_alhambra',rarity:'common',emoji:'🦊', evos:['🦊 石榴小狐','🦊🌙 夜花园灵狐','🦊✨ 九尾幻狐'], es:'Zorro Granada',hp:450, atk:52, armor:35, shield:0, exp:165,catchBase:0.40, skill:'捕捉成功率 +10%',    bonus:'loot' },
  { id:'p21', map:'m4_alhambra',rarity:'rare',  emoji:'🧞', evos:['🧞 瓷灯小灵','🧞💨 宫殿灯神','🧞🌌 星辉魔神'],   es:'Genio Alhambra',hp:520,atk:58, armor:40, shield:1, exp:210,catchBase:0.30, skill:'答题倒计时 +2.0秒',  bonus:'time' },
  { id:'p22', map:'m4_alhambra',rarity:'rare',  emoji:'🦢', evos:['🦢 喷泉白天鹅','🦢💎 水晶天鹅','🦢👑 圣泉神鹅'], es:'Cisne Fuente',hp:540,  atk:55, armor:44, shield:1, exp:220,catchBase:0.30, skill:'每次答对回血 +12HP', bonus:'heal' },
  { id:'p23', map:'m4_alhambra',rarity:'epic',  emoji:'🦄', evos:['🦄 月光幼角','🦄✨ 星芒独角兽','🦄🌌 银河圣兽'], es:'Unicornio Luz',hp:620, atk:68, armor:48, shield:2, exp:280,catchBase:0.20, skill:'暴击率 +25% · 破甲', bonus:'crit' },
  { id:'p24', map:'m4_alhambra',rarity:'legendary',emoji:'🌙',evos:['🌙 弯月侍者','🌙🔮 星辉馆主','🌙👑 阿尔罕布拉月神'],es:'Luna Granada',hp:1050,atk:78, armor:72, shield:4, exp:440,catchBase:0.15, skill:'夜花园BOSS · 4层星盾',bonus:'pen', isBoss:true },

  // Map 5: 🌋 塞维利亚烈焰火山
  { id:'p25', map:'m5_sevilla', rarity:'common',emoji:'🌶️', evos:['🌶️ 魔鬼小椒','🌶️🔥 喷火辣将','🌶️🌋 熔岩椒王'],   es:'Guindilla',   hp:640,  atk:68, armor:50, shield:0, exp:230,catchBase:0.38, skill:'过去时伤害 +25%',    bonus:'conj' },
  { id:'p26', map:'m5_sevilla', rarity:'common',emoji:'🦂', evos:['🦂 沙丘赤蝎','🦂🔥 烈焰毒蝎','🦂👑 炽沙蝎皇'],   es:'Escorpión',   hp:690,  atk:74, armor:54, shield:0, exp:250,catchBase:0.36, skill:'破甲 +15',           bonus:'pen' },
  { id:'p27', map:'m5_sevilla', rarity:'rare',  emoji:'💃', evos:['💃 扇舞火灵','💃🌹 弗拉门戈姬','💃🔥 红裙舞神'], es:'Flamenca',    hp:760,  atk:82, armor:60, shield:1, exp:310,catchBase:0.26, skill:'连击伤害额外 +0.35×',bonus:'crit' },
  { id:'p28', map:'m5_sevilla', rarity:'epic',  emoji:'🐂', evos:['🐂 黑焰小牛','🐂⚡ 烈火斗牛','🐂👑 安达卢西亚牛魔'],es:'Toro Fuego',  hp:880,  atk:92, armor:70, shield:2, exp:390,catchBase:0.20, skill:'攻防双加成 +22%',    bonus:'atk' },
  { id:'p29', map:'m5_sevilla', rarity:'legendary',emoji:'🦅',evos:['🦅 烈阳雏凤','🦅🔥 不死火凤','🦅☀️ 塞维利亚圣凰'],es:'Fénix Sol',   hp:980,  atk:104,armor:76, shield:2, exp:480,catchBase:0.14, skill:'复活护盾 + 吸血',    bonus:'heal' },
  { id:'p30', map:'m5_sevilla', rarity:'legendary',emoji:'🌋',evos:['🌋 熔岩守卫','🌋🔥 炽焰馆主','🌋👑 火山泰坦'],   es:'Titán Sevilla',hp:1650,atk:115,armor:108,shield:4, exp:680,catchBase:0.12, skill:'火山BOSS · 熔岩重甲', bonus:'pen', isBoss:true },

  // Map 6: 👑 马德里王者道馆 (ULTRA-ARMORED ENDGAME BOSSES!)
  { id:'p31', map:'m6_madrid',  rarity:'rare',  emoji:'🤺', evos:['🤺 皇家剑士','🤺⚡ 银霜决斗者','🤺👑 宫廷首席剑圣'],es:'Esgrimista',  hp:1100, atk:105,armor:88, shield:2, exp:420,catchBase:0.22, skill:'极速秒杀伤害 +35%',  bonus:'crit' },
  { id:'p32', map:'m6_madrid',  rarity:'epic',  emoji:'🐉', evos:['🐉 语法幼龙','🐉🔥 虚拟式飞龙','🐉⚡ 苍穹龙王'], es:'Dragón Subj', hp:1320, atk:122,armor:104,shield:3, exp:540,catchBase:0.16, skill:'高难语法穿甲 +30',   bonus:'pen' },
  { id:'p33', map:'m6_madrid',  rarity:'epic',  emoji:'🦚', evos:['🦚 金羽使者','🦚👑 皇宫星凰','🦚🌌 太阳门神鸟'], es:'Ave Real',    hp:1400, atk:128,armor:110,shield:3, exp:580,catchBase:0.15, skill:'倒计时 +2.5秒 · 暴击',bonus:'time' },
  { id:'p34', map:'m6_madrid',  rarity:'legendary',emoji:'🐴',evos:['🐴 圣枪骑士','🐴⚔️ 唐吉诃德魂','🐴🌟 理想主义圣骑'],es:'Don Quijote', hp:1750, atk:145,armor:130,shield:4, exp:760,catchBase:0.12, skill:'全属性 +30% · 破盾', bonus:'atk' },
  { id:'p35', map:'m6_madrid',  rarity:'legendary',emoji:'📜',evos:['📜 羽毛笔灵','📜✨ 黄金文豪','📜👑 塞万提斯圣灵'], es:'Cervantes',   hp:2050, atk:162,armor:148,shield:4, exp:920,catchBase:0.10, skill:'全西语全能奥义',     bonus:'pen' },
  { id:'p36', map:'m6_madrid',  rarity:'legendary',emoji:'👑',evos:['👑 王者龙蛋','👑🔥 皇家赤龙','👑🌌 西班牙语言龙神'],es:'Rey de Madrid',hp:3200,atk:195,armor:185,shield:5, exp:1600,catchBase:0.08, skill:'终极王者BOSS · 5层圣盾 · 185护甲', bonus:'atk', isBoss:true }
];

// 20 Bespoke Illustrated SVG Weapons & Gear (Concrete Weapons/Shields/Balls/Boots + Quality Max Enhancement!)
window.ESPAMON_ITEMS = [
  // WEAPONS (slot: 'weapon')
  {
    id:'w_wood', slot:'weapon', name:'橄榄木训练剑', quality:'common', baseAtk:14, perPlusAtk:3, basePen:0, perPlusPen:1,
    desc:'太阳门新手木剑，最多只能强化到 +5。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M46 10 L54 18 L26 46 L18 38 Z" fill="#d97706" stroke="#78350f" stroke-width="3"/><line x1="20" y1="36" x2="28" y2="44" stroke="#92400e" stroke-width="5" stroke-linecap="round"/><path d="M12 52 L22 42" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><circle cx="11" cy="53" r="4" fill="#b45309"/></svg>`
  },
  {
    id:'w_iron', slot:'weapon', name:'海港铸铁弯刀', quality:'uncommon', baseAtk:24, perPlusAtk:5, basePen:4, perPlusPen:2,
    desc:'巴塞罗那水手弯刀，锋利实用，上限 +8。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M52 10 Q48 32 24 44 L18 38 Q36 28 42 12 Z" fill="#cbd5e1" stroke="#334155" stroke-width="3"/><path d="M14 34 L28 48" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/><path d="M10 54 L20 44" stroke="#475569" stroke-width="6" stroke-linecap="round"/></svg>`
  },
  {
    id:'w_toledo', slot:'weapon', name:'托莱多精钢细剑', quality:'rare', baseAtk:40, perPlusAtk:8, basePen:12, perPlusPen:4,
    desc:'托莱多百年名剑！破甲显著，稀有蓝装可升至 +10！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="56,8 26,42 22,38" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2.5"/><path d="M14 36 Q24 42 28 50" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/><line x1="10" y1="54" x2="23" y2="41" stroke="#1e40af" stroke-width="5" stroke-linecap="round"/><circle cx="9" cy="55" r="4" fill="#facc15"/></svg>`
  },
  {
    id:'w_lance', slot:'weapon', name:'唐吉诃德破风长枪', quality:'epic', baseAtk:64, perPlusAtk:12, basePen:26, perPlusPen:7,
    desc:'刺穿风车与高甲石像！史诗紫装可强化至 +12！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><line x1="10" y1="54" x2="46" y2="18" stroke="#7e22ce" stroke-width="5" stroke-linecap="round"/><polygon points="57,7 48,25 39,16" fill="#e9d5ff" stroke="#581c87" stroke-width="2.8"/><path d="M35 23 L46 31 L38 34 Z" fill="#f43f5e"/></svg>`
  },
  {
    id:'w_staff', slot:'weapon', name:'阿尔罕布拉星辉法杖', quality:'epic', baseAtk:72, perPlusAtk:13, basePen:34, perPlusPen:8,
    desc:'凝聚夜花园魔力，高破甲法杖，上限 +12！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><line x1="12" y1="54" x2="42" y2="24" stroke="#6d28d9" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="18" r="11" fill="#c084fc" stroke="#facc15" stroke-width="3.5"/><polygon points="46,11 48,16 53,18 48,20 46,25 44,20 39,18 44,16" fill="#fff"/></svg>`
  },
  {
    id:'w_cervantes', slot:'weapon', name:'塞万提斯黄金圣剑', quality:'legendary', baseAtk:110, perPlusAtk:20, basePen:65, perPlusPen:13,
    desc:'终极传说兵器！可冲击 +15，专为击碎马德里王者 185 护甲而生！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="58,6 49,24 25,46 18,39 40,15" fill="#fef08a" stroke="#b45309" stroke-width="3"/><line x1="25" y1="40" x2="51" y2="14" stroke="#ffffff" stroke-width="2.5"/><path d="M12 33 L31 52" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/><line x1="8" y1="56" x2="21" y2="43" stroke="#92400e" stroke-width="6" stroke-linecap="round"/><circle cx="21" cy="43" r="4.5" fill="#ef4444" stroke="#fef08a" stroke-width="2"/></svg>`
  },

  // ARMOR / SHIELDS (slot: 'armor')
  {
    id:'a_cloth', slot:'armor', name:'亚麻旅行披风', quality:'common', baseHp:35, perPlusHp:12, baseDef:3, perPlusDef:2,
    desc:'轻便亚麻披风，上限 +5。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M20 14 L44 14 L52 52 L12 52 Z" fill="#cbd5e1" stroke="#475569" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="18" r="5" fill="#94a3b8"/></svg>`
  },
  {
    id:'a_leather', slot:'armor', name:'科尔多瓦皮盾', quality:'uncommon', baseHp:70, perPlusHp:22, baseDef:9, perPlusDef:4,
    desc:'精良手工皮革圆盾，上限 +8。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="22" fill="#22c55e" stroke="#14532d" stroke-width="3.5"/><circle cx="32" cy="32" r="13" fill="#bbf7d0" stroke="#15803d" stroke-width="2.5"/><circle cx="32" cy="32" r="4" fill="#14532d"/></svg>`
  },
  {
    id:'a_matador', slot:'armor', name:'斗牛士红金战甲', quality:'rare', baseHp:130, perPlusHp:36, baseDef:18, perPlusDef:7,
    desc:'稀有刺绣战甲，大幅提升体魄与减伤，上限 +10。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M14 14 L32 8 L50 14 L46 40 Q32 56 32 56 Q32 56 18 40 Z" fill="#dc2626" stroke="#facc15" stroke-width="3.5"/><path d="M32 16 L32 48 M20 26 L44 26" stroke="#fef08a" stroke-width="3"/></svg>`
  },
  {
    id:'a_alhambra', slot:'armor', name:'阿尔罕布拉星盾', quality:'epic', baseHp:220, perPlusHp:55, baseDef:35, perPlusDef:11,
    desc:'史诗圣盾，抵御火山与夜花园强敌反击，上限 +12。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M12 14 L32 6 L52 14 L48 40 Q32 58 32 58 Q32 58 16 40 Z" fill="#7c3aed" stroke="#e9d5ff" stroke-width="3.5"/><polygon points="32,18 36,28 46,30 38,37 40,47 32,42 24,47 26,37 18,30 28,28" fill="#fde047"/></svg>`
  },
  {
    id:'a_crown', slot:'armor', name:'皇家圣光龙鳞甲', quality:'legendary', baseHp:380, perPlusHp:85, baseDef:68, perPlusDef:16,
    desc:'传说级防具！可升至 +15，硬扛马德里王者龙神的怒击！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M10 14 L32 6 L54 14 L50 42 Q32 60 32 60 Q32 60 14 42 Z" fill="#f59e0b" stroke="#7c2d12" stroke-width="3.5"/><path d="M20 38 L24 22 L32 30 L40 22 L44 38 Z" fill="#fef08a" stroke="#b91c1c" stroke-width="2.5"/></svg>`
  },

  // POKEBALLS (slot: 'ball')
  {
    id:'b_basic', slot:'ball', name:'红白精灵球', quality:'common', baseCatch:0.04, perPlusCatch:0.015,
    desc:'基础捕捉球，上限 +5。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="22" fill="#fff" stroke="#1e293b" stroke-width="3.5"/><path d="M10 32 A22 22 0 0 1 54 32 Z" fill="#ef4444" stroke="#1e293b" stroke-width="3.5"/><line x1="10" y1="32" x2="54" y2="32" stroke="#1e293b" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="#fff" stroke="#1e293b" stroke-width="3.5"/></svg>`
  },
  {
    id:'b_super', slot:'ball', name:'地中海超级球', quality:'rare', baseCatch:0.12, perPlusCatch:0.02,
    desc:'蓝金涂装超级球，稀有怪捕获率大增，上限 +10。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="22" fill="#fff" stroke="#1e3a8a" stroke-width="3.5"/><path d="M10 32 A22 22 0 0 1 54 32 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="3.5"/><path d="M16 18 L24 24 M48 18 L40 24" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><line x1="10" y1="32" x2="54" y2="32" stroke="#1e3a8a" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="#fef08a" stroke="#1e3a8a" stroke-width="3.5"/></svg>`
  },
  {
    id:'b_ultra', slot:'ball', name:'暗夜高级球', quality:'epic', baseCatch:0.20, perPlusCatch:0.022,
    desc:'黑金紫电高级球，捕捉史诗精灵利器，上限 +12。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="22" fill="#fff" stroke="#3b0764" stroke-width="3.5"/><path d="M10 32 A22 22 0 0 1 54 32 Z" fill="#312e81" stroke="#3b0764" stroke-width="3.5"/><path d="M22 14 L22 28 M42 14 L42 28" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/><line x1="10" y1="32" x2="54" y2="32" stroke="#3b0764" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="#c084fc" stroke="#3b0764" stroke-width="3.5"/></svg>`
  },
  {
    id:'b_master', slot:'ball', name:'皇家传说大师球', quality:'legendary', baseCatch:0.32, perPlusCatch:0.025,
    desc:'传说级神球！强化至 +15 连王者龙神都能收入囊中！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="22" fill="#fff" stroke="#78350f" stroke-width="3.5"/><path d="M10 32 A22 22 0 0 1 54 32 Z" fill="#9333ea" stroke="#78350f" stroke-width="3.5"/><circle cx="20" cy="20" r="5" fill="#f43f5e"/><circle cx="44" cy="20" r="5" fill="#f43f5e"/><line x1="10" y1="32" x2="54" y2="32" stroke="#78350f" stroke-width="4"/><circle cx="32" cy="32" r="7.5" fill="#fef08a" stroke="#78350f" stroke-width="3.5"/></svg>`
  },

  // BOOTS (slot: 'boots') — Boost Crit + Bonus Time!
  {
    id:'k_sandal', slot:'boots', name:'草编凉鞋', quality:'common', baseCrit:0.08, perPlusCrit:0.015, baseTime:0,
    desc:'西班牙草编鞋，基础暴击，上限 +5。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M12 42 Q14 28 28 30 L48 38 Q56 42 52 48 L12 48 Z" fill="#d97706" stroke="#78350f" stroke-width="3"/></svg>`
  },
  {
    id:'k_runner', slot:'boots', name:'高迪彩瓷跑鞋', quality:'uncommon', baseCrit:0.14, perPlusCrit:0.02, baseTime:0.5,
    desc:'答题倒计时 +0.5秒，精良绿装上限 +8。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M10 44 L16 24 L28 24 L34 34 L54 38 L54 48 L10 48 Z" fill="#16a34a" stroke="#14532d" stroke-width="3"/><line x1="22" y1="36" x2="40" y2="40" stroke="#fef08a" stroke-width="3.5"/></svg>`
  },
  {
    id:'k_wind', slot:'boots', name:'疾风骑兵靴', quality:'rare', baseCrit:0.22, perPlusCrit:0.022, baseTime:1.0,
    desc:'答题倒计时 +1.0秒 + 高暴击，上限 +10。',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M16 14 L32 14 L34 36 L52 40 L52 50 L14 50 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/><path d="M10 24 L22 24 M6 32 L18 32" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/></svg>`
  },
  {
    id:'k_thunder', slot:'boots', name:'雷霆斗神战靴', quality:'legendary', baseCrit:0.35, perPlusCrit:0.025, baseTime:2.0,
    desc:'传说金靴！倒计时 +2.0秒 + 超高极速暴击，上限 +15！',
    svg:`<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M16 12 L34 12 L36 36 L54 40 L54 52 L14 52 Z" fill="#f59e0b" stroke="#7c2d12" stroke-width="3"/><polygon points="28,18 20,32 28,32 24,44 36,28 28,28" fill="#fef08a"/></svg>`
  }
];

// 4 Spanish Gourmet Pet Feeds (Drop from battles -> Feed Pets to Level Up & Evolve!)
window.ESPAMON_FEEDS = [
  { id:'f_orange',  name:'🍊 瓦伦西亚甜橙', exp:35,  desc:'清新多汁，幼宠最爱 (+35 宠物经验)' },
  { id:'f_jamon',   name:'🥓 伊比利亚火腿', exp:90,  desc:'顶级风味，快速成长 (+90 宠物经验)' },
  { id:'f_paella',  name:'🥘 藏红花海鲜饭', exp:200, desc:'大补盛宴，助力进化 (+200 宠物经验)' },
  { id:'f_churro',  name:'🥨 黄金热巧吉事果',exp:420, desc:'传说级甜点，瞬间暴涨经验 (+420 宠物经验)' }
];

// Keep Weekly Live-Ops Schedule intact!
window.WEEKLY_SCHEDULE = [
  {
    id: 'mwf', days: [1, 3, 5], label: '周一·三·五',
    title: '周一三五狂欢：荷塘青蛙 & 黄金拆弹 (2× 双倍 XP!)',
    sub: '今天玩【青蛙过河】与【连贯拆弹】全场 2× 双倍经验！',
    games: ['frog', 'bomb'], mult: 2, color: '#15803d', icon: '🐸'
  },
  {
    id: 'tuth', days: [2, 4], label: '周二·四',
    title: '周二四风暴：马德里大追捕 & 毫秒抢答擂台 (2× 双倍 XP!)',
    sub: '今天玩【警察抓小偷】与【抢答人机擂台】全场 2× 双倍经验！',
    games: ['chase', 'aibot'], mult: 2, color: '#2563eb', icon: '🚓'
  },
  {
    id: 'wknd', days: [0, 6], label: '周六·周日',
    title: '周末巅峰盛典：口袋西语 2.0 & 筑城盖楼 (2.5× 暴击 XP!)',
    sub: '周末狂欢！【口袋西语 EspaMon 2.0】与【西语筑城盖楼】2.5× 经验！',
    games: ['espamon', 'puzzle', 'simvida'], mult: 2.5, color: '#9333ea', icon: '🐉'
  }
];
