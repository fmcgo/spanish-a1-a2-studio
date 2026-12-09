// ==================== ESPAMON 2.0 DEEP RPG WORLD DATA ====================
// 6 Progressive Spanish Maps (10s -> 5s Timer + Gym Badges + Armored Bosses)
// 36 Evolving Spanish-Culture Pets (Common / Rare / Epic / Legendary + 3-Stage Evolution)
// 20 Bespoke SVG Weapons & Gear (Quality-Capped +5 / +8 / +10 / +12 / +15 + Spanish Mastery Gates)
// 4 Spanish Gourmet Pet Feeds

// 12-Level Official DELE / Instituto Cervantes PCIC Spanish Assessment Ladder (A1 -> C2!)
// Vocabulary & Grammar counts follow real CEFR/DELE benchmarks: A1(~650词/35语法) -> A2(~1,500词/75语法) -> B1(~2,500词/135语法) -> B2(~5,000词/240语法) -> C1(~7,000词/300语法) -> C2(10,000词/380语法)
window.ESPAMON_MASTERY_TIERS = [
  { "lv": 1,  "name": "A1 启程学徒",   "minOk": 0,    "minAcc": 0,  "maxSec": 99,  "minVocab": 0,    "minAssoc": 0,    "minGram": 0,   "desc": "0 基础启程 · 穿戴白装(+5) · 开放太阳门草坪" },
  { "lv": 2,  "name": "A1 核心掌握",   "minOk": 40,   "minAcc": 78, "maxSec": 7.5, "minVocab": 350,  "minAssoc": 150,  "minGram": 20,  "desc": "A1 核心（350词/20语法/准≥78%）· 解锁绿装 & 巴塞海滩" },
  { "lv": 3,  "name": "A1 DELE 毕业",  "minOk": 80,   "minAcc": 80, "maxSec": 7.0, "minVocab": 650,  "minAssoc": 280,  "minGram": 35,  "desc": "A1 完整达标（650词/35语法/准≥80%）· 强化上限 +7" },
  { "lv": 4,  "name": "A2 基础进阶",   "minOk": 140,  "minAcc": 82, "maxSec": 6.5, "minVocab": 1000, "minAssoc": 450,  "minGram": 55,  "desc": "A2 起步（1,000词/55语法/准≥82%）· 解锁蓝装 & 托莱多古城" },
  { "lv": 5,  "name": "A2 DELE 满配",  "minOk": 220,  "minAcc": 84, "maxSec": 6.0, "minVocab": 1500, "minAssoc": 700,  "minGram": 75,  "desc": "A2 完整毕业（1,500词/75语法/准≥84%）· 解锁史诗怪遇敌资格" },
  { "lv": 6,  "name": "B1 独立起步",   "minOk": 320,  "minAcc": 86, "maxSec": 5.5, "minVocab": 2000, "minAssoc": 1000, "minGram": 105, "desc": "B1 起步（2,000词/105语法/准≥86%）· 解锁紫装 & 阿尔罕布拉" },
  { "lv": 7,  "name": "B1 DELE 毕业",  "minOk": 450,  "minAcc": 87, "maxSec": 5.2, "minVocab": 2500, "minAssoc": 1300, "minGram": 135, "desc": "B1 完整毕业（2,500词/135语法/准≥87%）· 解锁传说怪遇敌资格" },
  { "lv": 8,  "name": "B2 流利进阶",   "minOk": 620,  "minAcc": 89, "maxSec": 4.8, "minVocab": 3500, "minAssoc": 1900, "minGram": 175, "desc": "B2 进阶（3,500词/175语法/准≥89%）· 解锁金装 & 塞维利亚" },
  { "lv": 9,  "name": "B2 高阶精通",   "minOk": 820,  "minAcc": 90, "maxSec": 4.4, "minVocab": 4500, "minAssoc": 2500, "minGram": 210, "desc": "B2 精通（4,500词/210语法/准≥90%）· 开启隐藏神话遇敌资格！" },
  { "lv": 10, "name": "B2 DELE 封神",  "minOk": 1050, "minAcc": 91, "maxSec": 4.0, "minVocab": 5000, "minAssoc": 3000, "minGram": 240, "desc": "B2 巅峰（5,000词/240语法/准≥91%）· 解锁红装 & 马德里王者道馆！" }
];

// 6 Progressive Maps with Strict Gym Badge Unlocks, Timers (10s -> 5s), and Armored Bosses!
window.ESPAMON_MAPS = [
  {
    id: 'm1_sol', idx: 1, name: '🌿 太阳门青草坪', badgeName: '🥉 太阳门青铜徽章',
    reqBadges: 0, reqMastery: 1, recLv: 1, timerSec: 10, cefr: 'A1 入门词与阴阳性',
    bossCost: { xp: 120, ore: 6, iron: 2 }, shardQuals: ['white','green'],
    bg: 'linear-gradient(135deg,#bbf7d0,#86efac,#34d399)',
    arenaBg: 'linear-gradient(180deg,#bae6fd 0%,#dcfce7 55%,#4ade80 100%)',
    desc: '限时 10 秒/题 · 练手热身、攒矿石与橙子，发现第一把铁剑并挑战草坪守门员！',
    monsters: ["p01", "p02", "p03", "p04", "p05", "p37", "p38", "p39", "p40", "p41", "p42", "p06", "p73", "p74", "p75", "p76", "p77", "p78"],
    bossId: 'p06',
    lootPool: ['w_wood','w_iron','a_cloth','a_leather','b_basic','k_sandal']
  },
  {
    id: 'm2_bcn', idx: 2, name: '🏖️ 巴塞罗那碧海滩', badgeName: '🥈 地中海银浪徽章',
    reqBadges: 1, reqMastery: 2, recLv: 5, timerSec: 9, cefr: 'A1 规则现在时与数字',
    bossCost: { xp: 240, ore: 10, iron: 4 }, shardQuals: ['green','blue'],
    bg: 'linear-gradient(135deg,#bae6fd,#38bdf8,#0284c7)',
    arenaBg: 'linear-gradient(180deg,#7dd3fc 0%,#e0f2fe 52%,#fde68a 100%)',
    desc: '限时 9 秒/题 · 海风加速！击败海滩精英有概率爆出 🔵 稀有托莱多细剑与超级球！',
    monsters: ["p07", "p08", "p09", "p10", "p11", "p43", "p44", "p45", "p46", "p47", "p48", "p12", "p79", "p80", "p81", "p82", "p83", "p84"],
    bossId: 'p12',
    lootPool: ['w_iron','w_toledo','a_leather','a_matador','b_super','k_runner']
  },
  {
    id: 'm3_toledo', idx: 3, name: '🏰 托莱多古城迷宫', badgeName: '🥇 托莱多锻钢徽章',
    reqBadges: 2, reqMastery: 4, recLv: 10, timerSec: 8, cefr: 'A1 不规则动词与句型',
    bossCost: { xp: 400, ore: 15, iron: 6 }, shardQuals: ['blue','purple'],
    bg: 'linear-gradient(135deg,#fde68a,#f59e0b,#b45309)',
    arenaBg: 'linear-gradient(180deg,#fed7aa 0%,#fef3c7 52%,#a8a29e 100%)',
    desc: '限时 8 秒/题 · 古城高甲怪出没！需要 +6 以上兵器与连续答对触发破甲连击！',
    monsters: ["p13", "p14", "p15", "p16", "p17", "p49", "p50", "p51", "p52", "p53", "p54", "p18", "p85", "p86", "p87", "p88", "p89", "p90"],
    bossId: 'p18',
    lootPool: ['w_toledo','w_lance','a_matador','a_alhambra','b_super','k_wind']
  },
  {
    id: 'm4_alhambra', idx: 4, name: '🕌 阿尔罕布拉夜花园', badgeName: '💠 格拉纳达星辉徽章',
    reqBadges: 3, reqMastery: 6, recLv: 15, timerSec: 7, cefr: 'A2 比较级·身体·进行时',
    bossCost: { xp: 650, ore: 22, iron: 10 }, shardQuals: ['purple','gold'],
    bg: 'linear-gradient(135deg,#ddd6fe,#8b5cf6,#4c1d95)',
    arenaBg: 'linear-gradient(180deg,#312e81 0%,#6d28d9 52%,#1e1b4b 100%)',
    desc: '限时 7 秒/题 · 月夜秘境！高概率掉落 🟣 史诗紫装（上限+12）与顶级海鲜饭饲料！',
    monsters: ["p19", "p20", "p21", "p22", "p23", "p55", "p56", "p57", "p58", "p59", "p60", "p24", "p91", "p92", "p93", "p94", "p95", "p96"],
    bossId: 'p24',
    lootPool: ['w_lance','w_staff','a_alhambra','b_ultra','k_wind']
  },
  {
    id: 'm5_sevilla', idx: 5, name: '🌋 塞维利亚烈焰火山', badgeName: '🔥 安达卢西亚炽焰徽章',
    reqBadges: 4, reqMastery: 8, recLv: 20, timerSec: 6, cefr: 'B1 进阶过去时与虚拟式入门',
    bossCost: { xp: 950, ore: 30, iron: 15 }, shardQuals: ['gold','red'],
    bg: 'linear-gradient(135deg,#fecaca,#f97316,#b91c1c)',
    arenaBg: 'linear-gradient(180deg,#7f1d1d 0%,#dc2626 52%,#292524 100%)',
    desc: '限时 6 秒/题 · 极速熔岩试炼！可罕见发现 🟡 传说金装（上限+15）迎战终极道馆！',
    monsters: ["p25", "p26", "p27", "p28", "p29", "p61", "p62", "p63", "p64", "p65", "p66", "p30", "p97", "p98", "p99", "p100", "p101", "p102"],
    bossId: 'p30',
    lootPool: ['w_staff','w_cervantes','a_alhambra','a_crown','b_ultra','b_master','k_thunder']
  },
  {
    id: 'm6_madrid', idx: 6, name: '👑 马德里王者道馆', badgeName: '👑 西班牙皇家冠军印记',
    reqBadges: 5, reqMastery: 10, recLv: 25, timerSec: 5, cefr: 'B2 巅峰全西语极速试炼',
    bossCost: { xp: 1500, ore: 45, iron: 25 }, shardQuals: ['red','red'],
    bg: 'linear-gradient(135deg,#fef08a,#f59e0b,#dc2626)',
    arenaBg: 'linear-gradient(180deg,#1e1b4b 0%,#7f1d1d 55%,#f59e0b 100%)',
    desc: '极限 5 秒/题！高护甲 + 5 层语法护盾！装备与西语速度未成型只会刮痧 -1/-2 HP！',
    monsters: ["p31", "p32", "p33", "p34", "p35", "p67", "p68", "p69", "p70", "p71", "p72", "p36", "p103", "p104", "p105", "p106", "p107", "p108"],
    bossId: 'p36',
    lootPool: ['w_cervantes','a_crown','b_master','k_thunder']
  }
];

// 36 Evolving Spanish-Culture Pets (6 per Map, 3-Stage Evolution, Armor & Shield on Bosses!)
window.ESPAMON_TRIBES = [{"id": "all", "icon": "🌟", "name": "全部种族"}, {"id": "dragon", "icon": "🔥", "name": "烈焰龙族"}, {"id": "plant", "icon": "🌿", "name": "果蔬草灵"}, {"id": "aquatic", "icon": "🌊", "name": "碧海浪族"}, {"id": "beast", "icon": "🦁", "name": "狂野兽族"}, {"id": "bird", "icon": "🦅", "name": "苍穹羽族"}, {"id": "cat", "icon": "🐱", "name": "幽影灵猫"}, {"id": "knight", "icon": "⚔️", "name": "钢铁骑士"}, {"id": "spirit", "icon": "✨", "name": "星辉秘灵"}];

window.ESPAMON_DEX = [
  {
    "id": "p01",
    "map": "m1_sol",
    "tribe": "plant",
    "arch": "plant",
    "pal": [
      "#ef4444",
      "#22c55e",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🍅",
    "evos": [
      "番茄小豆",
      "番茄骑士",
      "番茄节领主"
    ],
    "es": "Tomatín",
    "hp": 101,
    "atk": 12,
    "armor": 3,
    "shield": 0,
    "exp": 28,
    "catchBase": 0.62,
    "skill": "阳阴性词伤害 +15%",
    "bonus": "gender",
    "g": [
      0,
      0,
      5,
      0,
      0,
      5
    ]
  },
  {
    "id": "p02",
    "map": "m1_sol",
    "tribe": "plant",
    "pal": [
      "#f97316",
      "#fde047",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🍊",
    "evos": [
      "瓦伦小橙",
      "金橙法师",
      "太阳橙王"
    ],
    "es": "Naranjito",
    "hp": 115,
    "atk": 14,
    "armor": 6,
    "shield": 0,
    "exp": 32,
    "catchBase": 0.58,
    "skill": "答题回复 +4 HP",
    "bonus": "heal",
    "g": [
      3,
      10,
      2,
      0,
      4,
      2
    ]
  },
  {
    "id": "p03",
    "map": "m1_sol",
    "tribe": "knight",
    "pal": [
      "#d97706",
      "#fef3c7",
      "#1e293b"
    ],
    "rarity": "common",
    "emoji": "🥖",
    "evos": [
      "法棍小童",
      "脆皮守卫",
      "面包堡主"
    ],
    "es": "Baguettón",
    "hp": 128,
    "atk": 13,
    "armor": 8,
    "shield": 0,
    "exp": 35,
    "catchBase": 0.55,
    "skill": "受到伤害 -10%",
    "bonus": "def",
    "g": [
      11,
      4,
      8,
      0,
      7,
      2
    ]
  },
  {
    "id": "p04",
    "map": "m1_sol",
    "tribe": "bird",
    "pal": [
      "#16a34a",
      "#ef4444",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🦜",
    "evos": [
      "小辣椒雏",
      "俏皮鹦鹉",
      "火焰歌王"
    ],
    "es": "Loro Picante",
    "hp": 148,
    "atk": 18,
    "armor": 8,
    "shield": 0,
    "exp": 48,
    "catchBase": 0.44,
    "skill": "极速暴击率 +12%",
    "bonus": "crit",
    "g": [
      2,
      8,
      7,
      8,
      5,
      0
    ]
  },
  {
    "id": "p05",
    "map": "m1_sol",
    "tribe": "beast",
    "pal": [
      "#92400e",
      "#ef4444",
      "#111827"
    ],
    "rarity": "epic",
    "emoji": "🐻",
    "evos": [
      "草莓小熊",
      "太阳门熊",
      "马德里守护熊"
    ],
    "es": "Oso Madroño",
    "hp": 196,
    "atk": 22,
    "armor": 12,
    "shield": 1,
    "exp": 68,
    "catchBase": 0.32,
    "skill": "全西语攻击 +15%",
    "bonus": "atk",
    "g": [
      0,
      1,
      8,
      1,
      0,
      3
    ]
  },
  {
    "id": "p37",
    "map": "m1_sol",
    "tribe": "plant",
    "pal": [
      "#65a30d",
      "#bef264",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🫒",
    "evos": [
      "橄榄幼苗",
      "青榄树灵",
      "安达卢西亚古树"
    ],
    "es": "Olivín",
    "hp": 111,
    "atk": 13,
    "armor": 7,
    "shield": 0,
    "exp": 30,
    "catchBase": 0.6,
    "skill": "防反减伤 +8%",
    "bonus": "def",
    "g": [
      3,
      10,
      5,
      0,
      4,
      5
    ]
  },
  {
    "id": "p38",
    "map": "m1_sol",
    "tribe": "plant",
    "pal": [
      "#eab308",
      "#f97316",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🌻",
    "evos": [
      "向日葵娃",
      "阳光花舞",
      "烈阳葵神"
    ],
    "es": "Girasolito",
    "hp": 119,
    "atk": 16,
    "armor": 6,
    "shield": 0,
    "exp": 34,
    "catchBase": 0.56,
    "skill": "答对回血 +5 HP",
    "bonus": "heal",
    "g": [
      6,
      8,
      2,
      0,
      5,
      2
    ]
  },
  {
    "id": "p39",
    "map": "m1_sol",
    "tribe": "cat",
    "pal": [
      "#84cc16",
      "#facc15",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🪲",
    "evos": [
      "金龟小虫",
      "花园甲士",
      "翡翠黄金虫"
    ],
    "es": "Escarabajo",
    "hp": 124,
    "atk": 14,
    "armor": 9,
    "shield": 0,
    "exp": 36,
    "catchBase": 0.54,
    "skill": "基础破甲 +3",
    "bonus": "pen",
    "g": [
      9,
      1,
      3,
      8,
      1,
      6
    ]
  },
  {
    "id": "p40",
    "map": "m1_sol",
    "tribe": "bird",
    "pal": [
      "#ec4899",
      "#fbcfe8",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🦩",
    "evos": [
      "粉羽雏鹤",
      "弗拉门戈鹤",
      "红舞火烈鸟"
    ],
    "es": "Flamenco",
    "hp": 159,
    "atk": 19,
    "armor": 9,
    "shield": 0,
    "exp": 50,
    "catchBase": 0.42,
    "skill": "连击暴击 +14%",
    "bonus": "crit",
    "g": [
      4,
      10,
      7,
      8,
      0,
      0
    ]
  },
  {
    "id": "p41",
    "map": "m1_sol",
    "tribe": "spirit",
    "pal": [
      "#f59e0b",
      "#fef08a",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🎸",
    "evos": [
      "吉他小灵",
      "木弦乐师",
      "弗拉门戈琴神"
    ],
    "es": "Guitarrín",
    "hp": 169,
    "atk": 20,
    "armor": 10,
    "shield": 0,
    "exp": 56,
    "catchBase": 0.4,
    "skill": "答题限时 +1.0s",
    "bonus": "time",
    "g": [
      11,
      5,
      7,
      2,
      7,
      5
    ]
  },
  {
    "id": "p42",
    "map": "m1_sol",
    "tribe": "beast",
    "pal": [
      "#b45309",
      "#fde68a",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦌",
    "evos": [
      "棕鹿幼崽",
      "林间奔鹿",
      "伊比利亚鹿王"
    ],
    "es": "Ciervito",
    "hp": 132,
    "atk": 17,
    "armor": 8,
    "shield": 0,
    "exp": 40,
    "catchBase": 0.52,
    "skill": "极速评分加成",
    "bonus": "crit",
    "g": [
      2,
      4,
      0,
      1,
      3,
      0
    ]
  },
  {
    "id": "p06",
    "map": "m1_sol",
    "tribe": "knight",
    "arch": "knight",
    "pal": [
      "#92400e",
      "#f59e0b",
      "#38bdf8"
    ],
    "rarity": "rare",
    "emoji": "🛡️",
    "evos": [
      "草原卫兵",
      "青铜馆主",
      "太阳门元帅"
    ],
    "es": "Guardián Sol",
    "hp": 520,
    "atk": 34,
    "armor": 28,
    "shield": 3,
    "exp": 110,
    "catchBase": 0.28,
    "skill": "道馆守门BOSS · 破甲+4",
    "bonus": "pen",
    "isBoss": true,
    "g": [
      7,
      7,
      3,
      0,
      2,
      7
    ]
  },
  {
    "id": "p07",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#ef4444",
      "#fca5a5",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦀",
    "evos": [
      "沙滩小蟹",
      "铁钳蟹将",
      "碧海蟹王"
    ],
    "es": "Cangrejín",
    "hp": 209,
    "atk": 24,
    "armor": 13,
    "shield": 0,
    "exp": 55,
    "catchBase": 0.52,
    "skill": "动词变位伤害 +15%",
    "bonus": "conj",
    "g": [
      6,
      5,
      6,
      5,
      0,
      3
    ]
  },
  {
    "id": "p08",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#fb923c",
      "#fef08a",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🍤",
    "evos": [
      "蒜香小虾",
      "铁板虾侠",
      "龙虾大厨"
    ],
    "es": "Gambita",
    "hp": 223,
    "atk": 26,
    "armor": 14,
    "shield": 0,
    "exp": 60,
    "catchBase": 0.5,
    "skill": "美食掉率 +20%",
    "bonus": "loot",
    "g": [
      10,
      11,
      4,
      5,
      1,
      0
    ]
  },
  {
    "id": "p09",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#7c3aed",
      "#c4b5fd",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🐙",
    "evos": [
      "八爪墨鱼",
      "数字章鱼",
      "算术海皇"
    ],
    "es": "Pulpito",
    "hp": 243,
    "atk": 29,
    "armor": 17,
    "shield": 0,
    "exp": 68,
    "catchBase": 0.46,
    "skill": "数字/时间暴击翻倍",
    "bonus": "crit",
    "g": [
      0,
      6,
      7,
      5,
      4,
      2
    ]
  },
  {
    "id": "p10",
    "map": "m2_bcn",
    "tribe": "cat",
    "pal": [
      "#06b6d4",
      "#f59e0b",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🦎",
    "evos": [
      "高迪花蜥",
      "彩瓷龙蜥",
      "奎尔圣蜥"
    ],
    "es": "Lagarto Gaudí",
    "hp": 290,
    "atk": 34,
    "armor": 20,
    "shield": 1,
    "exp": 88,
    "catchBase": 0.36,
    "skill": "破甲 +6 · 攻 +12%",
    "bonus": "pen",
    "g": [
      9,
      1,
      0,
      8,
      1,
      2
    ]
  },
  {
    "id": "p11",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#0ea5e9",
      "#bae6fd",
      "#111827"
    ],
    "rarity": "epic",
    "emoji": "🐬",
    "evos": [
      "浪花海豚",
      "碧浪先锋",
      "地中海圣豚"
    ],
    "es": "Delfín Mar",
    "hp": 338,
    "atk": 38,
    "armor": 23,
    "shield": 1,
    "exp": 115,
    "catchBase": 0.26,
    "skill": "答题倒计时 +1.5秒",
    "bonus": "time",
    "g": [
      6,
      5,
      2,
      5,
      0,
      1
    ]
  },
  {
    "id": "p43",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#10b981",
      "#a7f3d0",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🐢",
    "evos": [
      "加那利小龟",
      "珊瑚盾龟",
      "万年碧海龟"
    ],
    "es": "Tortuguita",
    "hp": 263,
    "atk": 23,
    "armor": 20,
    "shield": 0,
    "exp": 62,
    "catchBase": 0.5,
    "skill": "护甲减伤 +15%",
    "bonus": "def",
    "g": [
      10,
      11,
      6,
      5,
      1,
      3
    ]
  },
  {
    "id": "p44",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#a855f7",
      "#e9d5ff",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🪼",
    "evos": [
      "微光水母",
      "电波浮母",
      "深海极光母"
    ],
    "es": "Medusa Luz",
    "hp": 232,
    "atk": 30,
    "armor": 14,
    "shield": 0,
    "exp": 64,
    "catchBase": 0.48,
    "skill": "语法暴击 +15%",
    "bonus": "crit",
    "g": [
      0,
      6,
      4,
      5,
      4,
      0
    ]
  },
  {
    "id": "p45",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#2563eb",
      "#93c5fd",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🐟",
    "evos": [
      "银鳞剑鱼",
      "破浪枪鱼",
      "碧海剑鱼骑"
    ],
    "es": "Pez Espada",
    "hp": 297,
    "atk": 37,
    "armor": 19,
    "shield": 0,
    "exp": 92,
    "catchBase": 0.36,
    "skill": "穿甲 +8",
    "bonus": "pen",
    "g": [
      5,
      8,
      7,
      5,
      6,
      2
    ]
  },
  {
    "id": "p46",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "pal": [
      "#f43f5e",
      "#fda4af",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🪸",
    "evos": [
      "珊瑚海马",
      "赤礁骑兵",
      "红珊瑚海皇"
    ],
    "es": "Caballito",
    "hp": 284,
    "atk": 32,
    "armor": 22,
    "shield": 0,
    "exp": 86,
    "catchBase": 0.38,
    "skill": "每回合回血 +8 HP",
    "bonus": "heal",
    "g": [
      6,
      5,
      0,
      5,
      0,
      6
    ]
  },
  {
    "id": "p47",
    "map": "m2_bcn",
    "tribe": "bird",
    "pal": [
      "#e2e8f0",
      "#38bdf8",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🕊️",
    "evos": [
      "加泰海鸥",
      "逐风海燕",
      "碧空银鸥"
    ],
    "es": "Gaviota",
    "hp": 236,
    "atk": 28,
    "armor": 16,
    "shield": 0,
    "exp": 66,
    "catchBase": 0.48,
    "skill": "极速反应加成",
    "bonus": "crit",
    "g": [
      0,
      5,
      3,
      8,
      1,
      1
    ]
  },
  {
    "id": "p48",
    "map": "m2_bcn",
    "tribe": "plant",
    "pal": [
      "#dc2626",
      "#fde047",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🌶️",
    "evos": [
      "帕德龙青椒",
      "微辣椒灵",
      "海港甜椒王"
    ],
    "es": "Pimiento",
    "hp": 277,
    "atk": 35,
    "armor": 18,
    "shield": 0,
    "exp": 84,
    "catchBase": 0.4,
    "skill": "全攻 +14%",
    "bonus": "atk",
    "g": [
      6,
      8,
      4,
      0,
      5,
      1
    ]
  },
  {
    "id": "p12",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "arch": "aquatic",
    "pal": [
      "#0369a1",
      "#38bdf8",
      "#ef4444"
    ],
    "rarity": "epic",
    "emoji": "🦈",
    "evos": [
      "狂浪幼鲨",
      "银浪馆主",
      "深海霸主鲨"
    ],
    "es": "Tiburón BCN",
    "hp": 1050,
    "atk": 58,
    "armor": 55,
    "shield": 3,
    "exp": 190,
    "catchBase": 0.22,
    "skill": "海滩道馆BOSS · 强护甲",
    "bonus": "atk",
    "isBoss": true,
    "g": [
      5,
      6,
      6,
      5,
      1,
      6
    ]
  },
  {
    "id": "p13",
    "map": "m3_toledo",
    "tribe": "bird",
    "pal": [
      "#78350f",
      "#fbbf24",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦉",
    "evos": [
      "书院小鸮",
      "语法猫头鹰",
      "博学圣鸮"
    ],
    "es": "Búho Sabio",
    "hp": 351,
    "atk": 38,
    "armor": 26,
    "shield": 0,
    "exp": 95,
    "catchBase": 0.46,
    "skill": "语法题伤害 +22%",
    "bonus": "atk",
    "g": [
      4,
      10,
      2,
      8,
      0,
      3
    ]
  },
  {
    "id": "p14",
    "map": "m3_toledo",
    "tribe": "cat",
    "pal": [
      "#312e81",
      "#a855f7",
      "#facc15"
    ],
    "rarity": "common",
    "emoji": "🐈",
    "evos": [
      "古巷黑猫",
      "方位灵猫",
      "影步猫王"
    ],
    "es": "Gato Toledo",
    "hp": 378,
    "atk": 42,
    "armor": 28,
    "shield": 0,
    "exp": 105,
    "catchBase": 0.44,
    "skill": "极速答题暴击 +18%",
    "bonus": "crit",
    "g": [
      0,
      11,
      0,
      8,
      6,
      2
    ]
  },
  {
    "id": "p15",
    "map": "m3_toledo",
    "tribe": "beast",
    "pal": [
      "#a16207",
      "#fef08a",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🐴",
    "evos": [
      "瘦马罗西",
      "骑士战马",
      "风车天马"
    ],
    "es": "Rocinante",
    "hp": 418,
    "atk": 43,
    "armor": 32,
    "shield": 0,
    "exp": 115,
    "catchBase": 0.42,
    "skill": "生命上限 +20%",
    "bonus": "def",
    "g": [
      2,
      4,
      3,
      1,
      3,
      4
    ]
  },
  {
    "id": "p16",
    "map": "m3_toledo",
    "tribe": "knight",
    "pal": [
      "#3b82f6",
      "#93c5fd",
      "#fde047"
    ],
    "rarity": "rare",
    "emoji": "⚔️",
    "evos": [
      "铁剑灵",
      "托莱多剑魂",
      "铸剑圣灵"
    ],
    "es": "Espada Viva",
    "hp": 479,
    "atk": 53,
    "armor": 36,
    "shield": 1,
    "exp": 145,
    "catchBase": 0.32,
    "skill": "无视敌人 15% 护甲",
    "bonus": "pen",
    "g": [
      3,
      7,
      8,
      0,
      5,
      2
    ]
  },
  {
    "id": "p17",
    "map": "m3_toledo",
    "tribe": "beast",
    "pal": [
      "#d97706",
      "#fde047",
      "#111827"
    ],
    "rarity": "epic",
    "emoji": "🦁",
    "evos": [
      "纹章幼狮",
      "黄金狮卫",
      "卡斯蒂亚狮王"
    ],
    "es": "León Real",
    "hp": 554,
    "atk": 58,
    "armor": 40,
    "shield": 2,
    "exp": 185,
    "catchBase": 0.24,
    "skill": "连击倍率额外 +0.25×",
    "bonus": "atk",
    "g": [
      0,
      1,
      4,
      1,
      0,
      1
    ]
  },
  {
    "id": "p49",
    "map": "m3_toledo",
    "tribe": "plant",
    "pal": [
      "#f5f5f4",
      "#a8a29e",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🧄",
    "evos": [
      "蒜香小卫",
      "银蒜炼金师",
      "卡斯蒂亚蒜王"
    ],
    "es": "Ajito",
    "hp": 364,
    "atk": 40,
    "armor": 27,
    "shield": 0,
    "exp": 98,
    "catchBase": 0.45,
    "skill": "异常状态抗性",
    "bonus": "def",
    "g": [
      3,
      10,
      7,
      0,
      4,
      6
    ]
  },
  {
    "id": "p50",
    "map": "m3_toledo",
    "tribe": "plant",
    "pal": [
      "#7e22ce",
      "#c084fc",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🍇",
    "evos": [
      "里奥哈幼葡",
      "紫藤酒仙",
      "百年橡木藤王"
    ],
    "es": "Uvita Rioja",
    "hp": 385,
    "atk": 41,
    "armor": 29,
    "shield": 0,
    "exp": 108,
    "catchBase": 0.43,
    "skill": "答对回血 +10 HP",
    "bonus": "heal",
    "g": [
      6,
      8,
      5,
      0,
      5,
      5
    ]
  },
  {
    "id": "p51",
    "map": "m3_toledo",
    "tribe": "knight",
    "pal": [
      "#64748b",
      "#f97316",
      "#38bdf8"
    ],
    "rarity": "rare",
    "emoji": "⚙️",
    "evos": [
      "风车齿轮",
      "拉曼恰傀儡",
      "风车巨神兵"
    ],
    "es": "Molino Bot",
    "hp": 500,
    "atk": 50,
    "armor": 40,
    "shield": 1,
    "exp": 152,
    "catchBase": 0.3,
    "skill": "重甲减伤 +18%",
    "bonus": "def",
    "g": [
      3,
      7,
      3,
      0,
      5,
      1
    ]
  },
  {
    "id": "p52",
    "map": "m3_toledo",
    "tribe": "cat",
    "pal": [
      "#475569",
      "#f43f5e",
      "#fde047"
    ],
    "rarity": "common",
    "emoji": "🦇",
    "evos": [
      "钟楼小蝠",
      "夜翼声波蝠",
      "古城血月蝠"
    ],
    "es": "Murciélago",
    "hp": 392,
    "atk": 44,
    "armor": 27,
    "shield": 0,
    "exp": 112,
    "catchBase": 0.42,
    "skill": "盲听暴击 +20%",
    "bonus": "crit",
    "g": [
      10,
      8,
      3,
      8,
      3,
      6
    ]
  },
  {
    "id": "p53",
    "map": "m3_toledo",
    "tribe": "spirit",
    "pal": [
      "#0284c7",
      "#fde047",
      "#ffffff"
    ],
    "rarity": "rare",
    "emoji": "🪟",
    "evos": [
      "彩窗小精",
      "圣家光影灵",
      "哥特圣光使"
    ],
    "es": "Vitral Luz",
    "hp": 459,
    "atk": 52,
    "armor": 34,
    "shield": 1,
    "exp": 148,
    "catchBase": 0.32,
    "skill": "倒计时 +1.5秒",
    "bonus": "time",
    "g": [
      11,
      5,
      6,
      2,
      7,
      3
    ]
  },
  {
    "id": "p54",
    "map": "m3_toledo",
    "tribe": "beast",
    "pal": [
      "#64748b",
      "#cbd5e1",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🐺",
    "evos": [
      "比利牛斯幼狼",
      "雪原灰狼",
      "伊比利亚狼王"
    ],
    "es": "Lobo Ibérico",
    "hp": 486,
    "atk": 55,
    "armor": 33,
    "shield": 1,
    "exp": 155,
    "catchBase": 0.31,
    "skill": "攻速与破甲 +10",
    "bonus": "pen",
    "g": [
      2,
      4,
      8,
      1,
      3,
      3
    ]
  },
  {
    "id": "p18",
    "map": "m3_toledo",
    "tribe": "knight",
    "arch": "knight",
    "pal": [
      "#475569",
      "#f59e0b",
      "#ef4444"
    ],
    "rarity": "epic",
    "emoji": "🗿",
    "evos": [
      "古堡石像",
      "锻钢馆主",
      "托莱多巨像"
    ],
    "es": "Gólem Acero",
    "hp": 1850,
    "atk": 88,
    "armor": 92,
    "shield": 4,
    "exp": 290,
    "catchBase": 0.18,
    "skill": "古城道馆BOSS · 重甲",
    "bonus": "pen",
    "isBoss": true,
    "g": [
      7,
      7,
      9,
      0,
      2,
      7
    ]
  },
  {
    "id": "p19",
    "map": "m4_alhambra",
    "tribe": "bird",
    "pal": [
      "#0d9488",
      "#38bdf8",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦚",
    "evos": [
      "翠羽孔雀",
      "宫廷蓝雀",
      "极光凤雀"
    ],
    "es": "Pavo Real",
    "hp": 567,
    "atk": 58,
    "armor": 43,
    "shield": 0,
    "exp": 150,
    "catchBase": 0.42,
    "skill": "比较级/词汇 +20%",
    "bonus": "atk",
    "g": [
      4,
      10,
      3,
      8,
      0,
      1
    ]
  },
  {
    "id": "p20",
    "map": "m4_alhambra",
    "tribe": "cat",
    "pal": [
      "#ea580c",
      "#fed7aa",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦊",
    "evos": [
      "石榴小狐",
      "夜花园灵狐",
      "九尾幻狐"
    ],
    "es": "Zorro Granada",
    "hp": 608,
    "atk": 62,
    "armor": 47,
    "shield": 0,
    "exp": 165,
    "catchBase": 0.4,
    "skill": "捕捉成功率 +10%",
    "bonus": "loot",
    "g": [
      0,
      11,
      3,
      8,
      6,
      6
    ]
  },
  {
    "id": "p21",
    "map": "m4_alhambra",
    "tribe": "spirit",
    "pal": [
      "#2563eb",
      "#38bdf8",
      "#fde047"
    ],
    "rarity": "rare",
    "emoji": "🧞",
    "evos": [
      "瓷灯小灵",
      "宫殿灯神",
      "星辉魔神"
    ],
    "es": "Genio Alhambra",
    "hp": 702,
    "atk": 70,
    "armor": 53,
    "shield": 1,
    "exp": 210,
    "catchBase": 0.3,
    "skill": "答题倒计时 +2.0秒",
    "bonus": "time",
    "g": [
      4,
      9,
      6,
      2,
      4,
      3
    ]
  },
  {
    "id": "p22",
    "map": "m4_alhambra",
    "tribe": "bird",
    "pal": [
      "#e2e8f0",
      "#7dd3fc",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🦢",
    "evos": [
      "喷泉白天鹅",
      "水晶天鹅",
      "圣泉神鹅"
    ],
    "es": "Cisne Fuente",
    "hp": 729,
    "atk": 66,
    "armor": 58,
    "shield": 1,
    "exp": 220,
    "catchBase": 0.3,
    "skill": "每次答对回血 +12HP",
    "bonus": "heal",
    "g": [
      2,
      8,
      2,
      8,
      5,
      3
    ]
  },
  {
    "id": "p23",
    "map": "m4_alhambra",
    "tribe": "spirit",
    "pal": [
      "#a855f7",
      "#f472b6",
      "#fde047"
    ],
    "rarity": "epic",
    "emoji": "🦄",
    "evos": [
      "月光幼角",
      "星芒独角兽",
      "银河圣兽"
    ],
    "es": "Unicornio Luz",
    "hp": 837,
    "atk": 82,
    "armor": 63,
    "shield": 2,
    "exp": 280,
    "catchBase": 0.2,
    "skill": "暴击率 +25% · 破甲",
    "bonus": "crit",
    "g": [
      8,
      8,
      3,
      2,
      5,
      2
    ]
  },
  {
    "id": "p55",
    "map": "m4_alhambra",
    "tribe": "plant",
    "pal": [
      "#be123c",
      "#fda4af",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🌺",
    "evos": [
      "石榴仙芽",
      "红宝石花灵",
      "格拉纳达榴神"
    ],
    "es": "Granada Flor",
    "hp": 594,
    "atk": 60,
    "armor": 44,
    "shield": 0,
    "exp": 160,
    "catchBase": 0.4,
    "skill": "答对回血 +11 HP",
    "bonus": "heal",
    "g": [
      3,
      10,
      2,
      5,
      4,
      2
    ]
  },
  {
    "id": "p56",
    "map": "m4_alhambra",
    "tribe": "plant",
    "pal": [
      "#d97706",
      "#fef08a",
      "#111827"
    ],
    "rarity": "rare",
    "emoji": "🌾",
    "evos": [
      "藏红花蕾",
      "金色香料灵",
      "拉曼恰花皇"
    ],
    "es": "Azafrán Oro",
    "hp": 662,
    "atk": 67,
    "armor": 49,
    "shield": 1,
    "exp": 195,
    "catchBase": 0.33,
    "skill": "全属性 +16%",
    "bonus": "atk",
    "g": [
      6,
      8,
      4,
      5,
      5,
      1
    ]
  },
  {
    "id": "p57",
    "map": "m4_alhambra",
    "tribe": "cat",
    "pal": [
      "#10b981",
      "#f472b6",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🦎",
    "evos": [
      "变色小蜥",
      "花园隐身客",
      "幻彩魔术蜥"
    ],
    "es": "Camaleón",
    "hp": 628,
    "atk": 65,
    "armor": 46,
    "shield": 0,
    "exp": 175,
    "catchBase": 0.38,
    "skill": "极速暴击 +18%",
    "bonus": "crit",
    "g": [
      9,
      1,
      7,
      8,
      1,
      3
    ]
  },
  {
    "id": "p58",
    "map": "m4_alhambra",
    "tribe": "cat",
    "pal": [
      "#eab308",
      "#fef08a",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "✨",
    "evos": [
      "萤火小灯",
      "星泉萤灵",
      "夜穹提灯虫"
    ],
    "es": "Luciérnaga",
    "hp": 587,
    "atk": 61,
    "armor": 44,
    "shield": 0,
    "exp": 168,
    "catchBase": 0.4,
    "skill": "照明破盾 +10%",
    "bonus": "pen",
    "g": [
      10,
      8,
      4,
      8,
      3,
      4
    ]
  },
  {
    "id": "p59",
    "map": "m4_alhambra",
    "tribe": "spirit",
    "pal": [
      "#e11d48",
      "#fda4af",
      "#fde047"
    ],
    "rarity": "rare",
    "emoji": "🪭",
    "evos": [
      "折扇小灵",
      "丝绸扇舞灵",
      "安达卢西亚扇神"
    ],
    "es": "Abanico",
    "hp": 688,
    "atk": 71,
    "armor": 52,
    "shield": 1,
    "exp": 208,
    "catchBase": 0.31,
    "skill": "连击伤害 +25%",
    "bonus": "atk",
    "g": [
      11,
      5,
      3,
      2,
      7,
      2
    ]
  },
  {
    "id": "p60",
    "map": "m4_alhambra",
    "tribe": "beast",
    "pal": [
      "#d97706",
      "#78350f",
      "#facc15"
    ],
    "rarity": "epic",
    "emoji": "🐆",
    "evos": [
      "伊比利亚幼猞",
      "林影猞猁",
      "绝世星纹猞王"
    ],
    "es": "Lince Ibérico",
    "hp": 810,
    "atk": 79,
    "armor": 60,
    "shield": 2,
    "exp": 265,
    "catchBase": 0.22,
    "skill": "暴击破甲双加成",
    "bonus": "pen",
    "g": [
      2,
      4,
      3,
      0,
      3,
      4
    ]
  },
  {
    "id": "p24",
    "map": "m4_alhambra",
    "tribe": "spirit",
    "arch": "spirit",
    "pal": [
      "#4f46e5",
      "#fde047",
      "#ffffff"
    ],
    "rarity": "legendary",
    "emoji": "🌙",
    "evos": [
      "弯月侍者",
      "星辉馆主",
      "阿尔罕布拉月神"
    ],
    "es": "Luna Granada",
    "hp": 3100,
    "atk": 128,
    "armor": 142,
    "shield": 4,
    "exp": 440,
    "catchBase": 0.15,
    "skill": "夜花园BOSS · 4层星盾",
    "bonus": "pen",
    "isBoss": true,
    "g": [
      8,
      8,
      7,
      4,
      5,
      2
    ]
  },
  {
    "id": "p25",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "pal": [
      "#dc2626",
      "#facc15",
      "#111827"
    ],
    "rarity": "common",
    "emoji": "🌶️",
    "evos": [
      "魔鬼小椒",
      "喷火辣将",
      "熔岩椒王"
    ],
    "es": "Guindilla",
    "hp": 864,
    "atk": 82,
    "armor": 66,
    "shield": 0,
    "exp": 230,
    "catchBase": 0.38,
    "skill": "过去时伤害 +25%",
    "bonus": "conj",
    "g": [
      10,
      9,
      4,
      9,
      1,
      4
    ]
  },
  {
    "id": "p26",
    "map": "m5_sevilla",
    "tribe": "cat",
    "pal": [
      "#b91c1c",
      "#f97316",
      "#fde047"
    ],
    "rarity": "common",
    "emoji": "🦂",
    "evos": [
      "沙丘赤蝎",
      "烈焰毒蝎",
      "炽沙蝎皇"
    ],
    "es": "Escorpión",
    "hp": 932,
    "atk": 89,
    "armor": 70,
    "shield": 0,
    "exp": 250,
    "catchBase": 0.36,
    "skill": "破甲 +15",
    "bonus": "pen",
    "g": [
      0,
      11,
      4,
      8,
      6,
      4
    ]
  },
  {
    "id": "p27",
    "map": "m5_sevilla",
    "tribe": "spirit",
    "pal": [
      "#e11d48",
      "#facc15",
      "#ffffff"
    ],
    "rarity": "rare",
    "emoji": "💃",
    "evos": [
      "扇舞火灵",
      "弗拉门戈姬",
      "红裙舞神"
    ],
    "es": "Flamenca",
    "hp": 1026,
    "atk": 98,
    "armor": 78,
    "shield": 1,
    "exp": 310,
    "catchBase": 0.26,
    "skill": "连击伤害额外 +0.35×",
    "bonus": "crit",
    "g": [
      4,
      9,
      3,
      2,
      4,
      2
    ]
  },
  {
    "id": "p28",
    "map": "m5_sevilla",
    "tribe": "beast",
    "pal": [
      "#1c1917",
      "#ef4444",
      "#facc15"
    ],
    "rarity": "epic",
    "emoji": "🐂",
    "evos": [
      "黑焰小牛",
      "烈火斗牛",
      "安达卢西亚牛魔"
    ],
    "es": "Toro Fuego",
    "hp": 1188,
    "atk": 110,
    "armor": 90,
    "shield": 2,
    "exp": 390,
    "catchBase": 0.2,
    "skill": "攻防双加成 +22%",
    "bonus": "atk",
    "g": [
      1,
      3,
      3,
      1,
      4,
      4
    ]
  },
  {
    "id": "p29",
    "map": "m5_sevilla",
    "tribe": "bird",
    "pal": [
      "#ea580c",
      "#fde047",
      "#dc2626"
    ],
    "rarity": "legendary",
    "emoji": "🦅",
    "evos": [
      "烈阳雏凤",
      "不死火凤",
      "塞维利亚圣凰"
    ],
    "es": "Fénix Sol",
    "hp": 1323,
    "atk": 125,
    "armor": 98,
    "shield": 2,
    "exp": 480,
    "catchBase": 0.14,
    "skill": "复活护盾 + 吸血",
    "bonus": "heal",
    "g": [
      4,
      10,
      1,
      8,
      0,
      5
    ]
  },
  {
    "id": "p61",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "pal": [
      "#ea580c",
      "#fde047",
      "#dc2626"
    ],
    "rarity": "rare",
    "emoji": "🦎",
    "evos": [
      "熔岩火蜥",
      "赤鳞飞龙",
      "炽热火龙王"
    ],
    "es": "Salamandra",
    "hp": 1053,
    "atk": 103,
    "armor": 80,
    "shield": 1,
    "exp": 330,
    "catchBase": 0.26,
    "skill": "火焰穿甲 +20",
    "bonus": "pen",
    "g": [
      11,
      1,
      4,
      9,
      5,
      4
    ]
  },
  {
    "id": "p62",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "pal": [
      "#9a3412",
      "#f97316",
      "#fef08a"
    ],
    "rarity": "common",
    "emoji": "🔥",
    "evos": [
      "余烬小魔",
      "熔炉锻魔",
      "地心炽焰灵"
    ],
    "es": "Brasa Viva",
    "hp": 905,
    "atk": 91,
    "armor": 68,
    "shield": 0,
    "exp": 245,
    "catchBase": 0.35,
    "skill": "铁匠铺矿石掉率+",
    "bonus": "loot",
    "g": [
      3,
      10,
      7,
      9,
      7,
      2
    ]
  },
  {
    "id": "p63",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "pal": [
      "#b91c1c",
      "#f59e0b",
      "#fef08a"
    ],
    "rarity": "epic",
    "emoji": "🐲",
    "evos": [
      "岩浆幼龙",
      "裂地赤龙",
      "安达卢西亚炎龙"
    ],
    "es": "Dragón Lava",
    "hp": 1228,
    "atk": 115,
    "armor": 93,
    "shield": 2,
    "exp": 420,
    "catchBase": 0.18,
    "skill": "三连击火焰爆发",
    "bonus": "atk",
    "g": [
      1,
      4,
      8,
      9,
      3,
      1
    ]
  },
  {
    "id": "p64",
    "map": "m5_sevilla",
    "tribe": "beast",
    "pal": [
      "#78350f",
      "#d97706",
      "#fef08a"
    ],
    "rarity": "common",
    "emoji": "🐗",
    "evos": [
      "橡果小野猪",
      "伊比利亚猪将",
      "黑蹄烈焰猪王"
    ],
    "es": "Jabalí Oro",
    "hp": 952,
    "atk": 90,
    "armor": 76,
    "shield": 0,
    "exp": 260,
    "catchBase": 0.34,
    "skill": "高血重甲防护",
    "bonus": "def",
    "g": [
      0,
      1,
      3,
      1,
      0,
      4
    ]
  },
  {
    "id": "p65",
    "map": "m5_sevilla",
    "tribe": "bird",
    "pal": [
      "#92400e",
      "#facc15",
      "#dc2626"
    ],
    "rarity": "rare",
    "emoji": "🦅",
    "evos": [
      "高崖幼雕",
      "金翼猎鹰",
      "伊比利亚皇雕"
    ],
    "es": "Águila Real",
    "hp": 1094,
    "atk": 106,
    "armor": 82,
    "shield": 1,
    "exp": 345,
    "catchBase": 0.25,
    "skill": "极速秒杀暴击 +30%",
    "bonus": "crit",
    "g": [
      0,
      5,
      1,
      8,
      1,
      5
    ]
  },
  {
    "id": "p66",
    "map": "m5_sevilla",
    "tribe": "knight",
    "pal": [
      "#b45309",
      "#fef08a",
      "#38bdf8"
    ],
    "rarity": "epic",
    "emoji": "🛡️",
    "evos": [
      "赤金盾卫",
      "圣殿铁卫",
      "太阳神盾巨骑"
    ],
    "es": "Escudo Sol",
    "hp": 1208,
    "atk": 103,
    "armor": 100,
    "shield": 2,
    "exp": 400,
    "catchBase": 0.2,
    "skill": "防御提升 +30%",
    "bonus": "def",
    "g": [
      11,
      4,
      7,
      0,
      7,
      3
    ]
  },
  {
    "id": "p30",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "arch": "flame",
    "pal": [
      "#7f1d1d",
      "#f97316",
      "#fef08a"
    ],
    "rarity": "legendary",
    "emoji": "🌋",
    "evos": [
      "熔岩守卫",
      "炽焰馆主",
      "火山泰坦龙魔"
    ],
    "es": "Titán Sevilla",
    "hp": 4800,
    "atk": 185,
    "armor": 205,
    "shield": 5,
    "exp": 680,
    "catchBase": 0.12,
    "skill": "火山BOSS · 熔岩重甲",
    "bonus": "pen",
    "isBoss": true,
    "g": [
      3,
      9,
      8,
      9,
      1,
      4
    ]
  },
  {
    "id": "p31",
    "map": "m6_madrid",
    "tribe": "knight",
    "pal": [
      "#1e3a8a",
      "#60a5fa",
      "#fde047"
    ],
    "rarity": "rare",
    "emoji": "🤺",
    "evos": [
      "皇家剑士",
      "银霜决斗者",
      "宫廷首席剑圣"
    ],
    "es": "Esgrimista",
    "hp": 1485,
    "atk": 126,
    "armor": 113,
    "shield": 2,
    "exp": 420,
    "catchBase": 0.22,
    "skill": "极速秒杀伤害 +35%",
    "bonus": "crit",
    "g": [
      1,
      10,
      4,
      0,
      2,
      7
    ]
  },
  {
    "id": "p32",
    "map": "m6_madrid",
    "tribe": "dragon",
    "pal": [
      "#7c3aed",
      "#f43f5e",
      "#fde047"
    ],
    "rarity": "epic",
    "emoji": "🐉",
    "evos": [
      "语法幼龙",
      "虚拟式飞龙",
      "苍穹龙王"
    ],
    "es": "Dragón Subj",
    "hp": 1782,
    "atk": 146,
    "armor": 133,
    "shield": 3,
    "exp": 540,
    "catchBase": 0.16,
    "skill": "高难语法穿甲 +30",
    "bonus": "pen",
    "g": [
      11,
      1,
      2,
      9,
      5,
      3
    ]
  },
  {
    "id": "p33",
    "map": "m6_madrid",
    "tribe": "bird",
    "pal": [
      "#eab308",
      "#38bdf8",
      "#dc2626"
    ],
    "rarity": "epic",
    "emoji": "🦚",
    "evos": [
      "金羽使者",
      "皇宫星凰",
      "太阳门神鸟"
    ],
    "es": "Ave Real",
    "hp": 1890,
    "atk": 154,
    "armor": 140,
    "shield": 3,
    "exp": 580,
    "catchBase": 0.15,
    "skill": "倒计时 +2.5秒 · 暴击",
    "bonus": "time",
    "g": [
      8,
      0,
      1,
      8,
      4,
      5
    ]
  },
  {
    "id": "p34",
    "map": "m6_madrid",
    "tribe": "knight",
    "pal": [
      "#b45309",
      "#ef4444",
      "#fef08a"
    ],
    "rarity": "legendary",
    "emoji": "🐴",
    "evos": [
      "圣枪骑士",
      "唐吉诃德魂",
      "理想主义圣骑"
    ],
    "es": "Don Quijote",
    "hp": 2362,
    "atk": 174,
    "armor": 166,
    "shield": 4,
    "exp": 760,
    "catchBase": 0.12,
    "skill": "全属性 +30% · 破盾",
    "bonus": "atk",
    "g": [
      3,
      7,
      7,
      0,
      5,
      3
    ]
  },
  {
    "id": "p35",
    "map": "m6_madrid",
    "tribe": "knight",
    "pal": [
      "#7c2d12",
      "#fde047",
      "#38bdf8"
    ],
    "rarity": "legendary",
    "emoji": "📜",
    "evos": [
      "羽毛笔灵",
      "黄金文豪",
      "塞万提斯圣灵"
    ],
    "es": "Cervantes",
    "hp": 2768,
    "atk": 194,
    "armor": 188,
    "shield": 4,
    "exp": 920,
    "catchBase": 0.1,
    "skill": "全西语全能奥义",
    "bonus": "pen",
    "g": [
      1,
      10,
      9,
      0,
      2,
      4
    ]
  },
  {
    "id": "p67",
    "map": "m6_madrid",
    "tribe": "dragon",
    "pal": [
      "#1e1b4b",
      "#38bdf8",
      "#facc15"
    ],
    "rarity": "epic",
    "emoji": "🐉",
    "evos": [
      "星辰龙雏",
      "银翼雷龙",
      "马德里苍雷龙"
    ],
    "es": "Dragón Rayo",
    "hp": 1863,
    "atk": 151,
    "armor": 138,
    "shield": 3,
    "exp": 560,
    "catchBase": 0.16,
    "skill": "雷电连击穿甲",
    "bonus": "pen",
    "g": [
      11,
      1,
      8,
      9,
      5,
      1
    ]
  },
  {
    "id": "p68",
    "map": "m6_madrid",
    "tribe": "dragon",
    "pal": [
      "#047857",
      "#fde047",
      "#ef4444"
    ],
    "rarity": "legendary",
    "emoji": "🐲",
    "evos": [
      "翡翠龙幼",
      "翠玉古龙",
      "伊比利亚圣龙"
    ],
    "es": "Dragón Jade",
    "hp": 2457,
    "atk": 180,
    "armor": 173,
    "shield": 4,
    "exp": 800,
    "catchBase": 0.11,
    "skill": "超高攻击 + 吸血",
    "bonus": "heal",
    "g": [
      3,
      10,
      2,
      9,
      7,
      3
    ]
  },
  {
    "id": "p69",
    "map": "m6_madrid",
    "tribe": "spirit",
    "pal": [
      "#6d28d9",
      "#38bdf8",
      "#fde047"
    ],
    "rarity": "epic",
    "emoji": "⏳",
    "evos": [
      "沙漏小灵",
      "时态掌控者",
      "西语时空之神"
    ],
    "es": "Cronos Verbal",
    "hp": 1971,
    "atk": 158,
    "armor": 147,
    "shield": 3,
    "exp": 610,
    "catchBase": 0.15,
    "skill": "倒计时 +3.0秒！",
    "bonus": "time",
    "g": [
      6,
      10,
      2,
      2,
      0,
      7
    ]
  },
  {
    "id": "p70",
    "map": "m6_madrid",
    "tribe": "spirit",
    "pal": [
      "#db2777",
      "#fde047",
      "#ffffff"
    ],
    "rarity": "legendary",
    "emoji": "🔤",
    "evos": [
      "字母Ñ精灵",
      "西语韵律灵",
      "伊比利亚文字神"
    ],
    "es": "Espíritu Ñ",
    "hp": 2565,
    "atk": 187,
    "armor": 180,
    "shield": 4,
    "exp": 860,
    "catchBase": 0.11,
    "skill": "全词库伤害 +35%",
    "bonus": "atk",
    "g": [
      8,
      8,
      6,
      2,
      5,
      3
    ]
  },
  {
    "id": "p71",
    "map": "m6_madrid",
    "tribe": "beast",
    "pal": [
      "#334155",
      "#facc15",
      "#ef4444"
    ],
    "rarity": "epic",
    "emoji": "🐏",
    "evos": [
      "雪峰山羊",
      "金角岩羊",
      "比利牛斯山神"
    ],
    "es": "Íbice Real",
    "hp": 1823,
    "atk": 144,
    "armor": 150,
    "shield": 3,
    "exp": 550,
    "catchBase": 0.16,
    "skill": "极致护甲 + 减伤",
    "bonus": "def",
    "g": [
      3,
      2,
      8,
      1,
      1,
      3
    ]
  },
  {
    "id": "p72",
    "map": "m6_madrid",
    "tribe": "cat",
    "pal": [
      "#0f172a",
      "#f59e0b",
      "#38bdf8"
    ],
    "rarity": "legendary",
    "emoji": "🐈‍⬛",
    "evos": [
      "皇宫暗影猫",
      "星辰幻猫",
      "马德里九命灵皇"
    ],
    "es": "Gato Imperial",
    "hp": 2295,
    "atk": 178,
    "armor": 163,
    "shield": 4,
    "exp": 740,
    "catchBase": 0.12,
    "skill": "暴击翻倍 + 捕捉+15%",
    "bonus": "crit",
    "g": [
      2,
      2,
      0,
      8,
      5,
      2
    ]
  },
  {
    "id": "p36",
    "map": "m6_madrid",
    "tribe": "dragon",
    "arch": "dragon",
    "pal": [
      "#991b1b",
      "#facc15",
      "#fef08a"
    ],
    "rarity": "legendary",
    "emoji": "👑",
    "evos": [
      "王者龙蛋",
      "皇家赤龙",
      "西班牙语言龙神"
    ],
    "es": "Rey de Madrid",
    "hp": 7200,
    "atk": 265,
    "armor": 295,
    "shield": 6,
    "exp": 1600,
    "catchBase": 0.08,
    "skill": "终极王者BOSS · 5层圣盾 · 185护甲",
    "bonus": "atk",
    "isBoss": true,
    "g": [
      1,
      1,
      1,
      1,
      1,
      1
    ]
  },
  {
    "id": "p73",
    "map": "m1_sol",
    "tribe": "plant",
    "rarity": "common",
    "emoji": "🍋",
    "evos": [
      "穆尔西亚小柠",
      "青柠电灵",
      "柠檬风暴皇"
    ],
    "es": "Limoncito",
    "hp": 108,
    "atk": 14,
    "armor": 6,
    "shield": 0,
    "exp": 31,
    "catchBase": 0.58,
    "skill": "答对加速 +5%",
    "bonus": "crit",
    "g": [
      0,
      0,
      4,
      0,
      0,
      1
    ],
    "pal": [
      "#9333ea",
      "#38bdf8",
      "#ffffff"
    ]
  },
  {
    "id": "p74",
    "map": "m1_sol",
    "tribe": "plant",
    "rarity": "common",
    "emoji": "🍓",
    "evos": [
      "阿兰胡埃斯莓",
      "红莓舞灵",
      "皇室草莓后"
    ],
    "es": "Fresita",
    "hp": 116,
    "atk": 14,
    "armor": 7,
    "shield": 0,
    "exp": 33,
    "catchBase": 0.57,
    "skill": "答对回血 +5 HP",
    "bonus": "heal",
    "g": [
      3,
      10,
      0,
      0,
      4,
      0
    ],
    "pal": [
      "#c026d3",
      "#fef08a",
      "#111827"
    ]
  },
  {
    "id": "p75",
    "map": "m1_sol",
    "tribe": "beast",
    "rarity": "common",
    "emoji": "🐰",
    "evos": [
      "伊比利亚野兔",
      "草坪跳兔",
      "飞耳月兔王"
    ],
    "es": "Conejito",
    "hp": 113,
    "atk": 16,
    "armor": 6,
    "shield": 0,
    "exp": 32,
    "catchBase": 0.59,
    "skill": "极速暴击 +10%",
    "bonus": "crit",
    "g": [
      2,
      4,
      8,
      0,
      3,
      3
    ],
    "pal": [
      "#db2777",
      "#fde047",
      "#111827"
    ]
  },
  {
    "id": "p76",
    "map": "m1_sol",
    "tribe": "bird",
    "rarity": "common",
    "emoji": "🐤",
    "evos": [
      "金丝雏雀",
      "加那利歌雀",
      "太阳金丝雀王"
    ],
    "es": "Canario",
    "hp": 119,
    "atk": 16,
    "armor": 7,
    "shield": 0,
    "exp": 35,
    "catchBase": 0.55,
    "skill": "语音盲听加成",
    "bonus": "atk",
    "g": [
      2,
      8,
      5,
      8,
      5,
      2
    ],
    "pal": [
      "#e11d48",
      "#fda4af",
      "#111827"
    ]
  },
  {
    "id": "p77",
    "map": "m1_sol",
    "tribe": "cat",
    "rarity": "rare",
    "emoji": "🦡",
    "evos": [
      "林间小獾",
      "花纹掘地獾",
      "松林巨爪獾"
    ],
    "es": "Tejón",
    "hp": 151,
    "atk": 18,
    "armor": 10,
    "shield": 0,
    "exp": 46,
    "catchBase": 0.45,
    "skill": "基础破甲 +4",
    "bonus": "pen",
    "g": [
      10,
      8,
      1,
      8,
      3,
      0
    ],
    "pal": [
      "#991b1b",
      "#facc15",
      "#fef08a"
    ]
  },
  {
    "id": "p78",
    "map": "m1_sol",
    "tribe": "spirit",
    "rarity": "common",
    "emoji": "🔔",
    "evos": [
      "广场小铃",
      "太阳门钟灵",
      "午夜跨年钟神"
    ],
    "es": "Campanita",
    "hp": 130,
    "atk": 17,
    "armor": 8,
    "shield": 0,
    "exp": 38,
    "catchBase": 0.52,
    "skill": "倒计时 +0.8s",
    "bonus": "time",
    "g": [
      11,
      5,
      2,
      2,
      7,
      7
    ],
    "pal": [
      "#b45309",
      "#fef3c7",
      "#111827"
    ]
  },
  {
    "id": "p79",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "rarity": "common",
    "emoji": "🐚",
    "evos": [
      "朝圣小贝",
      "珍珠圣贝",
      "圣地亚哥贝皇"
    ],
    "es": "Conchita",
    "hp": 219,
    "atk": 25,
    "armor": 17,
    "shield": 0,
    "exp": 58,
    "catchBase": 0.51,
    "skill": "防御减伤 +12%",
    "bonus": "def",
    "g": [
      0,
      6,
      4,
      1,
      4,
      0
    ],
    "pal": [
      "#78350f",
      "#fb923c",
      "#fef08a"
    ]
  },
  {
    "id": "p80",
    "map": "m2_bcn",
    "tribe": "aquatic",
    "rarity": "rare",
    "emoji": "🦞",
    "evos": [
      "红螯龙虾",
      "铁甲龙虾将",
      "地中海赤虾皇"
    ],
    "es": "Langosta",
    "hp": 294,
    "atk": 35,
    "armor": 22,
    "shield": 0,
    "exp": 90,
    "catchBase": 0.37,
    "skill": "重甲破盾 +8",
    "bonus": "pen",
    "g": [
      5,
      8,
      7,
      1,
      6,
      2
    ],
    "pal": [
      "#334155",
      "#38bdf8",
      "#fef08a"
    ]
  },
  {
    "id": "p81",
    "map": "m2_bcn",
    "tribe": "bird",
    "rarity": "common",
    "emoji": "🦆",
    "evos": [
      "湿地绿鸭",
      "阿尔布费拉鸭",
      "湖泊羽王"
    ],
    "es": "Patito",
    "hp": 227,
    "atk": 26,
    "armor": 16,
    "shield": 0,
    "exp": 61,
    "catchBase": 0.5,
    "skill": "美食掉率 +15%",
    "bonus": "loot",
    "g": [
      4,
      10,
      5,
      8,
      0,
      2
    ],
    "pal": [
      "#1e293b",
      "#f59e0b",
      "#ef4444"
    ]
  },
  {
    "id": "p82",
    "map": "m2_bcn",
    "tribe": "plant",
    "rarity": "common",
    "emoji": "🍉",
    "evos": [
      "安达卢西亚瓜",
      "清凉西瓜将",
      "夏日巨瓜神"
    ],
    "es": "Sandía",
    "hp": 238,
    "atk": 25,
    "armor": 18,
    "shield": 0,
    "exp": 63,
    "catchBase": 0.49,
    "skill": "答对回血 +8 HP",
    "bonus": "heal",
    "g": [
      3,
      10,
      2,
      4,
      4,
      2
    ],
    "pal": [
      "#0f766e",
      "#a7f3d0",
      "#111827"
    ]
  },
  {
    "id": "p83",
    "map": "m2_bcn",
    "tribe": "spirit",
    "rarity": "rare",
    "emoji": "⛵",
    "evos": [
      "白帆风灵",
      "哥伦布航灵",
      "大航海风神"
    ],
    "es": "Velero",
    "hp": 286,
    "atk": 34,
    "armor": 20,
    "shield": 1,
    "exp": 89,
    "catchBase": 0.36,
    "skill": "倒计时 +1.4s",
    "bonus": "time",
    "g": [
      4,
      9,
      2,
      2,
      4,
      7
    ],
    "pal": [
      "#4338ca",
      "#a5b4fc",
      "#fde047"
    ]
  },
  {
    "id": "p84",
    "map": "m2_bcn",
    "tribe": "dragon",
    "rarity": "rare",
    "emoji": "🐍",
    "evos": [
      "海湾水蛟",
      "碧波海蛇龙",
      "巴塞苍海龙"
    ],
    "es": "Serpiente Mar",
    "hp": 310,
    "atk": 36,
    "armor": 22,
    "shield": 1,
    "exp": 98,
    "catchBase": 0.34,
    "skill": "动词变位 +18%",
    "bonus": "conj",
    "g": [
      1,
      4,
      4,
      9,
      3,
      4
    ],
    "pal": [
      "#be123c",
      "#fde047",
      "#111827"
    ]
  },
  {
    "id": "p85",
    "map": "m3_toledo",
    "tribe": "knight",
    "rarity": "common",
    "emoji": "🏹",
    "evos": [
      "城墙弩手",
      "银箭游侠",
      "卡斯蒂亚神射手"
    ],
    "es": "Arquero",
    "hp": 371,
    "atk": 43,
    "armor": 28,
    "shield": 0,
    "exp": 104,
    "catchBase": 0.43,
    "skill": "极速暴击 +18%",
    "bonus": "crit",
    "g": [
      1,
      10,
      9,
      1,
      2,
      4
    ],
    "pal": [
      "#65a30d",
      "#facc15",
      "#111827"
    ]
  },
  {
    "id": "p86",
    "map": "m3_toledo",
    "tribe": "beast",
    "rarity": "common",
    "emoji": "🐑",
    "evos": [
      "美利奴小羊",
      "金毛绵羊卫",
      "卡斯蒂亚牧羊王"
    ],
    "es": "Oveja Merino",
    "hp": 385,
    "atk": 40,
    "armor": 33,
    "shield": 0,
    "exp": 106,
    "catchBase": 0.44,
    "skill": "生命上限 +18%",
    "bonus": "def",
    "g": [
      3,
      2,
      0,
      1,
      1,
      0
    ],
    "pal": [
      "#0369a1",
      "#f97316",
      "#ffffff"
    ]
  },
  {
    "id": "p87",
    "map": "m3_toledo",
    "tribe": "cat",
    "rarity": "rare",
    "emoji": "🦝",
    "evos": [
      "马德里小浣熊",
      "怪盗海鲜饭",
      "神偷暗影浣熊"
    ],
    "es": "Mapache",
    "hp": 459,
    "atk": 50,
    "armor": 33,
    "shield": 1,
    "exp": 142,
    "catchBase": 0.33,
    "skill": "矿石与装备掉率+",
    "bonus": "loot",
    "g": [
      2,
      2,
      1,
      8,
      5,
      0
    ],
    "pal": [
      "#581c87",
      "#f43f5e",
      "#fde047"
    ]
  },
  {
    "id": "p88",
    "map": "m3_toledo",
    "tribe": "dragon",
    "rarity": "rare",
    "emoji": "🦕",
    "evos": [
      "古堡岩龙",
      "灰鳞地行龙",
      "托莱多石龙王"
    ],
    "es": "Dragón Piedra",
    "hp": 506,
    "atk": 54,
    "armor": 38,
    "shield": 1,
    "exp": 158,
    "catchBase": 0.3,
    "skill": "护甲穿透 +12",
    "bonus": "pen",
    "g": [
      1,
      4,
      1,
      9,
      3,
      7
    ],
    "pal": [
      "#15803d",
      "#f43f5e",
      "#111827"
    ]
  },
  {
    "id": "p89",
    "map": "m3_toledo",
    "tribe": "bird",
    "rarity": "rare",
    "emoji": "🐦",
    "evos": [
      "雨燕信使",
      "疾风黑燕",
      "古城雷羽燕"
    ],
    "es": "Golondrina",
    "hp": 446,
    "atk": 52,
    "armor": 30,
    "shield": 1,
    "exp": 138,
    "catchBase": 0.34,
    "skill": "3秒秒杀 +25%",
    "bonus": "crit",
    "g": [
      4,
      10,
      7,
      4,
      0,
      0
    ],
    "pal": [
      "#c2410c",
      "#fef08a",
      "#111827"
    ]
  },
  {
    "id": "p90",
    "map": "m3_toledo",
    "tribe": "spirit",
    "rarity": "epic",
    "emoji": "🗝️",
    "evos": [
      "古堡钥灵",
      "迷宫锁魂",
      "托莱多秘钥神"
    ],
    "es": "Llave Antigua",
    "hp": 540,
    "atk": 56,
    "armor": 39,
    "shield": 2,
    "exp": 180,
    "catchBase": 0.25,
    "skill": "连击倍率 +0.25×",
    "bonus": "atk",
    "g": [
      11,
      5,
      7,
      7,
      7,
      5
    ],
    "pal": [
      "#1d4ed8",
      "#67e8f9",
      "#fde047"
    ]
  },
  {
    "id": "p91",
    "map": "m4_alhambra",
    "tribe": "plant",
    "rarity": "common",
    "emoji": "🌹",
    "evos": [
      "庭院红玫",
      "荆棘玫瑰姬",
      "格拉纳达蔷薇神"
    ],
    "es": "Rosal",
    "hp": 580,
    "atk": 61,
    "armor": 44,
    "shield": 0,
    "exp": 158,
    "catchBase": 0.4,
    "skill": "答对回血 +12 HP",
    "bonus": "heal",
    "g": [
      6,
      8,
      5,
      5,
      5,
      5
    ],
    "pal": [
      "#ef4444",
      "#facc15",
      "#111827"
    ]
  },
  {
    "id": "p92",
    "map": "m4_alhambra",
    "tribe": "cat",
    "rarity": "rare",
    "emoji": "🦋",
    "evos": [
      "月夜蓝蝶",
      "幻彩梦蝶",
      "阿尔罕布拉蝶皇"
    ],
    "es": "Mariposa",
    "hp": 668,
    "atk": 68,
    "armor": 49,
    "shield": 1,
    "exp": 198,
    "catchBase": 0.32,
    "skill": "捕捉率 +12%",
    "bonus": "loot",
    "g": [
      9,
      1,
      1,
      8,
      1,
      0
    ],
    "pal": [
      "#f97316",
      "#fde047",
      "#111827"
    ]
  },
  {
    "id": "p93",
    "map": "m4_alhambra",
    "tribe": "aquatic",
    "rarity": "rare",
    "emoji": "🐠",
    "evos": [
      "喷泉锦鲤",
      "金鳞花园鱼",
      "星池龙鲤王"
    ],
    "es": "Koi Palacio",
    "hp": 682,
    "atk": 67,
    "armor": 52,
    "shield": 1,
    "exp": 202,
    "catchBase": 0.31,
    "skill": "水波减伤 +16%",
    "bonus": "def",
    "g": [
      6,
      5,
      6,
      1,
      0,
      3
    ],
    "pal": [
      "#eab308",
      "#ef4444",
      "#111827"
    ]
  },
  {
    "id": "p94",
    "map": "m4_alhambra",
    "tribe": "knight",
    "rarity": "epic",
    "emoji": "🗡️",
    "evos": [
      "摩尔弯刀灵",
      "星月弯刃将",
      "格拉纳达刃圣"
    ],
    "es": "Cimitarra",
    "hp": 824,
    "atk": 80,
    "armor": 62,
    "shield": 2,
    "exp": 272,
    "catchBase": 0.21,
    "skill": "无视 18% 护甲",
    "bonus": "pen",
    "g": [
      7,
      1,
      7,
      0,
      1,
      3
    ],
    "pal": [
      "#84cc16",
      "#22c55e",
      "#111827"
    ]
  },
  {
    "id": "p95",
    "map": "m4_alhambra",
    "tribe": "dragon",
    "rarity": "epic",
    "emoji": "🐉",
    "evos": [
      "夜雾幼龙",
      "月影紫翼龙",
      "星穹幻梦龙"
    ],
    "es": "Dragón Luna",
    "hp": 871,
    "atk": 84,
    "armor": 66,
    "shield": 2,
    "exp": 295,
    "catchBase": 0.19,
    "skill": "夜间暴击 +25%",
    "bonus": "crit",
    "g": [
      3,
      10,
      7,
      4,
      7,
      2
    ],
    "pal": [
      "#16a34a",
      "#bef264",
      "#111827"
    ]
  },
  {
    "id": "p96",
    "map": "m4_alhambra",
    "tribe": "beast",
    "rarity": "rare",
    "emoji": "🦌",
    "evos": [
      "雪山羚羊",
      "内华达白鹿",
      "星月圣鹿王"
    ],
    "es": "Gamo Nieve",
    "hp": 709,
    "atk": 70,
    "armor": 54,
    "shield": 1,
    "exp": 215,
    "catchBase": 0.29,
    "skill": "全西语攻击 +18%",
    "bonus": "atk",
    "g": [
      1,
      3,
      0,
      1,
      4,
      0
    ],
    "pal": [
      "#10b981",
      "#38bdf8",
      "#111827"
    ]
  },
  {
    "id": "p97",
    "map": "m5_sevilla",
    "tribe": "dragon",
    "rarity": "epic",
    "emoji": "🔥",
    "evos": [
      "黑曜幼龙",
      "熔岩双翼龙",
      "塞维利亚灾炎龙"
    ],
    "es": "Dragón Obsid",
    "hp": 1215,
    "atk": 114,
    "armor": 92,
    "shield": 2,
    "exp": 410,
    "catchBase": 0.19,
    "skill": "过去时暴击 +28%",
    "bonus": "conj",
    "g": [
      10,
      9,
      2,
      9,
      1,
      3
    ],
    "pal": [
      "#0d9488",
      "#fde047",
      "#111827"
    ]
  },
  {
    "id": "p98",
    "map": "m5_sevilla",
    "tribe": "beast",
    "rarity": "rare",
    "emoji": "🐎",
    "evos": [
      "安达卢西亚驹",
      "烈焰纯血马",
      "炽阳皇家骏马"
    ],
    "es": "Caballo Sol",
    "hp": 1060,
    "atk": 101,
    "armor": 79,
    "shield": 1,
    "exp": 335,
    "catchBase": 0.26,
    "skill": "攻防双加成 +18%",
    "bonus": "atk",
    "g": [
      3,
      2,
      1,
      1,
      1,
      7
    ],
    "pal": [
      "#06b6d4",
      "#f43f5e",
      "#111827"
    ]
  },
  {
    "id": "p99",
    "map": "m5_sevilla",
    "tribe": "knight",
    "rarity": "rare",
    "emoji": "🪓",
    "evos": [
      "熔炉斧卫",
      "炎钢巨斧将",
      "火山狂战斧皇"
    ],
    "es": "Hacha Fuego",
    "hp": 1087,
    "atk": 107,
    "armor": 83,
    "shield": 1,
    "exp": 350,
    "catchBase": 0.25,
    "skill": "破甲 +22",
    "bonus": "pen",
    "g": [
      11,
      4,
      7,
      1,
      7,
      3
    ],
    "pal": [
      "#0284c7",
      "#bae6fd",
      "#111827"
    ]
  },
  {
    "id": "p100",
    "map": "m5_sevilla",
    "tribe": "cat",
    "rarity": "epic",
    "emoji": "🕷️",
    "evos": [
      "熔岩织蛛",
      "赤焰魔蛛",
      "火山炎网蛛后"
    ],
    "es": "Araña Lava",
    "hp": 1168,
    "atk": 109,
    "armor": 88,
    "shield": 2,
    "exp": 380,
    "catchBase": 0.21,
    "skill": "减速控场 +1.8s",
    "bonus": "time",
    "g": [
      9,
      1,
      4,
      8,
      1,
      4
    ],
    "pal": [
      "#2563eb",
      "#facc15",
      "#111827"
    ]
  },
  {
    "id": "p101",
    "map": "m5_sevilla",
    "tribe": "spirit",
    "rarity": "epic",
    "emoji": "☀️",
    "evos": [
      "烈阳火灵",
      "金乌太阳魂",
      "安达卢西亚日神"
    ],
    "es": "Sol Divino",
    "hp": 1242,
    "atk": 118,
    "armor": 94,
    "shield": 2,
    "exp": 430,
    "catchBase": 0.18,
    "skill": "回血 + 灼烧穿甲",
    "bonus": "heal",
    "g": [
      8,
      8,
      3,
      7,
      5,
      2
    ],
    "pal": [
      "#4f46e5",
      "#f472b6",
      "#ffffff"
    ]
  },
  {
    "id": "p102",
    "map": "m5_sevilla",
    "tribe": "plant",
    "rarity": "epic",
    "emoji": "🌵",
    "evos": [
      "炽沙仙人掌",
      "刺甲沙漠王",
      "黄金仙人掌神"
    ],
    "es": "Cactus Rey",
    "hp": 1141,
    "atk": 104,
    "armor": 93,
    "shield": 2,
    "exp": 375,
    "catchBase": 0.22,
    "skill": "反伤重甲 +25%",
    "bonus": "def",
    "g": [
      3,
      10,
      2,
      1,
      4,
      2
    ],
    "pal": [
      "#7c3aed",
      "#fde047",
      "#ffffff"
    ]
  },
  {
    "id": "p103",
    "map": "m6_madrid",
    "tribe": "aquatic",
    "rarity": "epic",
    "emoji": "🐳",
    "evos": [
      "大西洋幼鲸",
      "深海星辰鲸",
      "伊比利亚苍穹鲸"
    ],
    "es": "Ballena Real",
    "hp": 1877,
    "atk": 149,
    "armor": 143,
    "shield": 3,
    "exp": 575,
    "catchBase": 0.15,
    "skill": "血量上限 +30%",
    "bonus": "def",
    "g": [
      0,
      6,
      6,
      5,
      4,
      3
    ],
    "pal": [
      "#9333ea",
      "#38bdf8",
      "#ffffff"
    ]
  },
  {
    "id": "p104",
    "map": "m6_madrid",
    "tribe": "plant",
    "rarity": "legendary",
    "emoji": "🌳",
    "evos": [
      "世界树幼苗",
      "伊比利亚圣树",
      "生命之源古树神"
    ],
    "es": "Árbol Vida",
    "hp": 2430,
    "atk": 178,
    "armor": 176,
    "shield": 4,
    "exp": 790,
    "catchBase": 0.11,
    "skill": "每回合回血 +25 HP",
    "bonus": "heal",
    "g": [
      11,
      5,
      0,
      0,
      6,
      0
    ],
    "pal": [
      "#c026d3",
      "#fef08a",
      "#111827"
    ]
  },
  {
    "id": "p105",
    "map": "m6_madrid",
    "tribe": "bird",
    "rarity": "legendary",
    "emoji": "🦢",
    "evos": [
      "星穹银鹤",
      "极光神羽凰",
      "皇家天穹圣凰"
    ],
    "es": "Grulla Astral",
    "hp": 2511,
    "atk": 185,
    "armor": 178,
    "shield": 4,
    "exp": 830,
    "catchBase": 0.11,
    "skill": "极速秒杀 +40%",
    "bonus": "crit",
    "g": [
      4,
      10,
      2,
      4,
      0,
      3
    ],
    "pal": [
      "#db2777",
      "#fde047",
      "#111827"
    ]
  },
  {
    "id": "p106",
    "map": "m6_madrid",
    "tribe": "beast",
    "rarity": "legendary",
    "emoji": "🦁",
    "evos": [
      "太阳门圣狮",
      "双皇冠金狮",
      "西班牙皇家雄狮神"
    ],
    "es": "León Corona",
    "hp": 2619,
    "atk": 190,
    "armor": 183,
    "shield": 4,
    "exp": 880,
    "catchBase": 0.1,
    "skill": "全属性 +32%",
    "bonus": "atk",
    "g": [
      3,
      2,
      0,
      0,
      1,
      0
    ],
    "pal": [
      "#e11d48",
      "#fda4af",
      "#111827"
    ]
  },
  {
    "id": "p107",
    "map": "m6_madrid",
    "tribe": "cat",
    "rarity": "epic",
    "emoji": "🦊",
    "evos": [
      "星夜九尾狐",
      "马德里幻灵狐",
      "皇家银河妖狐"
    ],
    "es": "Zorro Astral",
    "hp": 1944,
    "atk": 156,
    "armor": 146,
    "shield": 3,
    "exp": 600,
    "catchBase": 0.14,
    "skill": "暴击 + 捕捉率+18%",
    "bonus": "loot",
    "g": [
      2,
      2,
      1,
      6,
      5,
      0
    ],
    "pal": [
      "#991b1b",
      "#facc15",
      "#fef08a"
    ]
  },
  {
    "id": "p108",
    "map": "m6_madrid",
    "tribe": "dragon",
    "rarity": "legendary",
    "emoji": "🐲",
    "evos": [
      "创世星龙雏",
      "银河黄金圣龙",
      "塞万提斯创世神龙"
    ],
    "es": "Dragón Cosmos",
    "hp": 2970,
    "atk": 206,
    "armor": 200,
    "shield": 4,
    "exp": 1050,
    "catchBase": 0.09,
    "skill": "终极破甲 +45 · B2奥义",
    "bonus": "pen",
    "g": [
      10,
      10,
      7,
      8,
      7,
      2
    ],
    "pal": [
      "#1e1b4b",
      "#facc15",
      "#38bdf8"
    ]
  }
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
    title: '周末巅峰盛典：口袋西语 & 筑城盖楼 (2.5× 暴击 XP!)',
    sub: '周末狂欢！【口袋西语】与【西语筑城盖楼】2.5× 经验！',
    games: ['espamon', 'puzzle', 'simvida'], mult: 2.5, color: '#9333ea', icon: '🐉'
  }
];
