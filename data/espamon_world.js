window.ESPAMON_MAPS = [
  {
    "id": "map_sol",
    "name": "🌿 太阳门青草地",
    "esName": "Pradera del Sol",
    "reqLv": 1,
    "badge": "推荐 Lv.1+",
    "bg": "linear-gradient(135deg,#bbf7d0,#86efac,#4ade80)",
    "desc": "马德里新手训练师起点，出没温和的西语入门小怪与稀有吉他松鼠！",
    "monsters": [
      "mon_tomato",
      "mon_cat",
      "mon_squirrel"
    ]
  },
  {
    "id": "map_bcn",
    "name": "🌊 巴塞罗那蔚蓝海岸",
    "esName": "Costa de Barcelona",
    "reqLv": 3,
    "badge": "推荐 Lv.3+",
    "bg": "linear-gradient(135deg,#bae6fd,#38bdf8,#0284c7)",
    "desc": "地中海海风吹拂，藏着墨鱼怪、火焰海鲜饭幼龙与史诗火烈鸟！",
    "monsters": [
      "mon_squid",
      "mon_paella",
      "mon_flamingo"
    ]
  },
  {
    "id": "map_granada",
    "name": "🏔️ 格拉纳达雪山秘境",
    "esName": "Sierra Nevada",
    "reqLv": 5,
    "badge": "推荐 Lv.5+",
    "bg": "linear-gradient(135deg,#e0e7ff,#a5b4fc,#6366f1)",
    "desc": "高阶语法魔兽栖息地！雷霆斗牛兽与史诗虚拟式魔导枭等你收服！",
    "monsters": [
      "mon_bull",
      "mon_owl",
      "mon_wolf"
    ]
  },
  {
    "id": "map_palace",
    "name": "🏰 马德里王者道馆",
    "esName": "Gimnasio Real",
    "reqLv": 7,
    "badge": "BOSS Lv.7+",
    "bg": "linear-gradient(135deg,#fef08a,#f59e0b,#dc2626)",
    "desc": "终极训练师试炼殿堂！迎战传说级伊比利亚金龙与塞万提斯语法魔神！",
    "monsters": [
      "mon_dragon",
      "mon_quijote",
      "mon_phoenix"
    ]
  }
];

window.ESPAMON_DEX = [
  {
    "id": "mon_tomato",
    "emoji": "🍅",
    "name": "番茄史莱姆",
    "es": "Tomatito",
    "rarity": "common",
    "rLabel": "⚪ 普通",
    "hp": 55,
    "atk": 12,
    "exp": 40,
    "catchBase": 0.65,
    "buff": "攻击 +3",
    "skill": "汁水飞溅 (el tomate 阳性词)",
    "map": "map_sol"
  },
  {
    "id": "mon_cat",
    "emoji": "🐱",
    "name": "方位灵猫",
    "es": "Gatito Caja",
    "rarity": "common",
    "rLabel": "⚪ 普通",
    "hp": 62,
    "atk": 14,
    "exp": 45,
    "catchBase": 0.6,
    "buff": "闪避 +5%",
    "skill": "闪现盒子 (encima/debajo de)",
    "map": "map_sol"
  },
  {
    "id": "mon_squirrel",
    "emoji": "🐿️",
    "name": "吉他松鼠",
    "es": "Ardilla Sol",
    "rarity": "rare",
    "rLabel": "🔵 稀有",
    "hp": 78,
    "atk": 18,
    "exp": 75,
    "catchBase": 0.42,
    "buff": "经验 +15%",
    "skill": "弗拉门戈扫弦 (tocar la guitarra)",
    "map": "map_sol"
  },
  {
    "id": "mon_squid",
    "emoji": "🐙",
    "name": "墨鱼卡拉玛",
    "es": "Calamarín",
    "rarity": "common",
    "rLabel": "⚪ 普通",
    "hp": 90,
    "atk": 20,
    "exp": 85,
    "catchBase": 0.55,
    "buff": "防御 +4",
    "skill": "墨汁迷雾 (calamares a la romana)",
    "map": "map_bcn"
  },
  {
    "id": "mon_paella",
    "emoji": "🐲",
    "name": "海鲜饭幼龙",
    "es": "Paelladragón",
    "rarity": "rare",
    "rLabel": "🔵 稀有",
    "hp": 115,
    "atk": 24,
    "exp": 120,
    "catchBase": 0.38,
    "buff": "攻击 +8",
    "skill": "藏红花吐息 (estar riquísimo)",
    "map": "map_bcn"
  },
  {
    "id": "mon_flamingo",
    "emoji": "🦩",
    "name": "弗拉门戈仙鹤",
    "es": "Flamenco Real",
    "rarity": "epic",
    "rLabel": "🟣 史诗",
    "hp": 135,
    "atk": 28,
    "exp": 165,
    "catchBase": 0.28,
    "buff": "暴击 +15%",
    "skill": "热舞连击 (¡Olé! 强力暴击)",
    "map": "map_bcn"
  },
  {
    "id": "mon_bull",
    "emoji": "🐂",
    "name": "雷霆斗牛兽",
    "es": "Toro Trueno",
    "rarity": "rare",
    "rLabel": "🔵 稀有",
    "hp": 150,
    "atk": 32,
    "exp": 190,
    "catchBase": 0.34,
    "buff": "攻击 +12",
    "skill": "简单过去冲撞 (fui / hice / tuve)",
    "map": "map_granada"
  },
  {
    "id": "mon_owl",
    "emoji": "🦉",
    "name": "虚拟式魔导枭",
    "es": "Búho Subjunto",
    "rarity": "epic",
    "rLabel": "🟣 史诗",
    "hp": 175,
    "atk": 36,
    "exp": 240,
    "catchBase": 0.25,
    "buff": "防御 +10",
    "skill": "元音互换咒 (¡Que tengas suerte!)",
    "map": "map_granada"
  },
  {
    "id": "mon_wolf",
    "emoji": "🐺",
    "name": "雪山冰晶狼",
    "es": "Lobo Nevado",
    "rarity": "epic",
    "rLabel": "🟣 史诗",
    "hp": 190,
    "atk": 38,
    "exp": 260,
    "catchBase": 0.24,
    "buff": "捕捉 +10%",
    "skill": "双宾语冰刃 (le + lo → se lo)",
    "map": "map_granada"
  },
  {
    "id": "mon_dragon",
    "emoji": "🐉",
    "name": "伊比利亚金龙",
    "es": "Dragón Ibérico",
    "rarity": "legendary",
    "rLabel": "🌟 传说",
    "hp": 260,
    "atk": 45,
    "exp": 450,
    "catchBase": 0.16,
    "buff": "全属性 +20",
    "skill": "西语全时态龙息 (BOSS 绝招!)",
    "map": "map_palace"
  },
  {
    "id": "mon_quijote",
    "emoji": "⚔️",
    "name": "堂吉诃德骑士",
    "es": "Don Quijote",
    "rarity": "legendary",
    "rLabel": "🌟 传说",
    "hp": 290,
    "atk": 48,
    "exp": 500,
    "catchBase": 0.15,
    "buff": "暴击 +25%",
    "skill": "风车长枪突刺 (por vs para 终极考)",
    "map": "map_palace"
  },
  {
    "id": "mon_phoenix",
    "emoji": "🔥",
    "name": "太阳门不死鸟",
    "es": "Fénix del Sol",
    "rarity": "legendary",
    "rLabel": "🌟 传说",
    "hp": 320,
    "atk": 52,
    "exp": 600,
    "catchBase": 0.14,
    "buff": "每回合回血",
    "skill": "浴火重生 (¡Ojalá! 终极守护)",
    "map": "map_palace"
  }
];

window.ESPAMON_GEAR = [
  {
    "slot": "weapon",
    "icon": "⚔️",
    "name": "西语动词武器",
    "tiers": [
      {
        "lv": 1,
        "title": "木质词根剑",
        "bonus": "基础攻击 +0",
        "cost": 0,
        "atk": 0
      },
      {
        "lv": 2,
        "title": "托莱多变位钢剑",
        "bonus": "攻击 +12",
        "cost": 150,
        "atk": 12
      },
      {
        "lv": 3,
        "title": "塞万提斯圣剑",
        "bonus": "攻击 +28",
        "cost": 450,
        "atk": 28
      },
      {
        "lv": 4,
        "title": "伊比利亚传说神刃",
        "bonus": "攻击 +50",
        "cost": 900,
        "atk": 50
      }
    ]
  },
  {
    "slot": "armor",
    "icon": "🛡️",
    "name": "语法护甲",
    "tiers": [
      {
        "lv": 1,
        "title": "学徒布衣",
        "bonus": "基础减伤 0",
        "cost": 0,
        "def": 0
      },
      {
        "lv": 2,
        "title": "冠词锁子甲",
        "bonus": "减伤 +6 / 血量 +25",
        "cost": 150,
        "def": 6,
        "hp": 25
      },
      {
        "lv": 3,
        "title": "虚拟式秘银铠",
        "bonus": "减伤 +14 / 血量 +60",
        "cost": 450,
        "def": 14,
        "hp": 60
      },
      {
        "lv": 4,
        "title": "圣家堂光辉圣铠",
        "bonus": "减伤 +24 / 血量 +120",
        "cost": 900,
        "def": 24,
        "hp": 120
      }
    ]
  },
  {
    "slot": "ball",
    "icon": "🔴",
    "name": "西语精灵球",
    "tiers": [
      {
        "lv": 1,
        "title": "红白精灵球",
        "bonus": "基础捕捉率",
        "cost": 0,
        "catchAdd": 0.0
      },
      {
        "lv": 2,
        "title": "超级蔚蓝球",
        "bonus": "捕捉率 +15%",
        "cost": 180,
        "catchAdd": 0.15
      },
      {
        "lv": 3,
        "title": "高级黑金球",
        "bonus": "捕捉率 +30%",
        "cost": 500,
        "catchAdd": 0.3
      },
      {
        "lv": 4,
        "title": "马德里大师球",
        "bonus": "捕捉率 +50%",
        "cost": 1000,
        "catchAdd": 0.5
      }
    ]
  },
  {
    "slot": "boots",
    "icon": "👟",
    "name": "疾风战靴",
    "tiers": [
      {
        "lv": 1,
        "title": "旅人草鞋",
        "bonus": "基础暴击 10%",
        "cost": 0,
        "crit": 0.1
      },
      {
        "lv": 2,
        "title": "太阳门疾风靴",
        "bonus": "暴击 22%",
        "cost": 160,
        "crit": 0.22
      },
      {
        "lv": 3,
        "title": "斗牛士闪电靴",
        "bonus": "暴击 36%",
        "cost": 480,
        "crit": 0.36
      },
      {
        "lv": 4,
        "title": "高迪星辰飞靴",
        "bonus": "暴击 50%",
        "cost": 950,
        "crit": 0.5
      }
    ]
  }
];

window.WEEKLY_SCHEDULE = [
  {
    "id": "mwf",
    "days": [
      1,
      3,
      5
    ],
    "label": "周一 · 三 · 五",
    "mult": 2,
    "games": [
      "frog",
      "bomb"
    ],
    "primaryGame": "frog",
    "icon": "🐸",
    "title": "周一三五狂欢：荷塘青蛙 & 黄金拆弹 (2× 双倍XP!)",
    "sub": "今天玩【青蛙过河】与【连贯拆弹】全场 2× 双倍经验！",
    "color": "#15803d"
  },
  {
    "id": "tt",
    "days": [
      2,
      4
    ],
    "label": "周二 · 四",
    "mult": 2,
    "games": [
      "chase",
      "puzzle"
    ],
    "primaryGame": "chase",
    "icon": "🚓",
    "title": "周二四狂欢：马德里大追捕 & 西语筑城盖楼 (2× 双倍XP!)",
    "sub": "今天玩【马德里大追捕】与【西语筑城盖楼】全场 2× 双倍经验！",
    "color": "#2563eb"
  },
  {
    "id": "wknd",
    "days": [
      0,
      6
    ],
    "label": "周六 · 周日",
    "mult": 2.5,
    "games": [
      "espamon",
      "aibot",
      "simvida"
    ],
    "primaryGame": "espamon",
    "icon": "🐉",
    "title": "周末巅峰盛典：口袋西语 & 抢答人机 & 模拟人生 (2.5× 超级倍率!)",
    "sub": "周末限定！玩【口袋西语 / 抢答人机 / 模拟人生】狂享 2.5× 超级经验，传说怪兽爆率 UP！",
    "color": "#c84b2c"
  }
];
