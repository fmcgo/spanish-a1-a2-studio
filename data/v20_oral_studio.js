/* ==========================================================================
   v20 「🗣️ 口语陪练」 Interactive Spanish Conversation Studio
   - Powered by local Ollama (e.g. qwen3.5:9b) via /api/oral/chat, with optional
     custom API Key override and graceful offline scenario fallback.
   - Real-time Spanish voice input (Web Speech API es-ES) + text input.
   - Automatically plays AI Spanish reply via macOS Mónica TTS (speakES).
   - Displays Chinese translation, gentle grammar/expression polish, and
     one-click 「+ 加入每日记忆」 into state.customDailyVocab & SRS!
   - Adapts dynamically to the Workstation's Unified CEFR Capability Level!
   ========================================================================== */
(function () {
  'use strict';

  const SCENARIOS = [
    { id: 'free',       lvl: '全级', title: '自由畅聊',   es: 'Charla libre',           openerEs: '¡Hola! ¿Qué tal estás hoy? Cuéntame un poco qué has hecho o qué te apetece charlar en español.', openerZh: '你好！你今天怎么样？跟我聊聊你今天做了什么，或者想用西语聊点什么吧。' },
    { id: 'cn2es',      lvl: '全级', title: '🔄 中译西引导', es: 'Traducción guiada CN→ES（先出中文，引导你说出地道西语并点评多种表达）', openerEs: '¡Empecemos! 下面请你用西班牙语表达这句话：「你好，我想学西班牙语，因为明年想去马德里旅行。」请开口说或直接输入你的西语！', openerZh: '中译西实战模式：我每次给一句日常中文，你自由用西语表达（不限唯一答案），我来点评并给出地道替换说法，再出下一句！' },
    { id: 'intro',      lvl: 'A1',   title: '自我介绍',   es: 'Presentación personal',  openerEs: '¡Hola, buenos días! Encantado de conocerte. ¿Cómo te llamas y de dónde eres?', openerZh: '你好，早上好！很高兴认识你。你叫什么名字，来自哪里？' },
    { id: 'restaurant', lvl: 'A1',   title: '餐厅点餐',   es: 'En el restaurante',      openerEs: 'Buenas tardes, bienvenido a nuestro restaurante. ¿Qué desea tomar de primero y para beber?', openerZh: '下午好，欢迎光临我们的餐厅。头盘和饮品您想点什么？' },
    { id: 'doctor',     lvl: 'A2',   title: '看病买药',   es: 'En el médico / farmacia', openerEs: 'Buenos días, pase por favor. ¿Qué le ocurre? ¿Desde cuándo se encuentra mal?', openerZh: '早上好，请进。您哪里不舒服？从什么时候开始的？' },
    { id: 'housing',    lvl: 'A2',   title: '租房问路',   es: 'Alquilar piso y barrio', openerEs: '¡Hola! He visto tu mensaje sobre el piso en el centro. ¿Qué tipo de barrio prefieres?', openerZh: '你好！我看到你关于市中心房子的留言了。你更喜欢什么样的街区？' },
    { id: 'travel',     lvl: 'B1',   title: '旅行突发',   es: 'Viaje e imprevistos',    openerEs: 'Buenas, recepción del hotel. ¿Ha tenido algún problema con su reserva o con el equipaje?', openerZh: '您好，这里是酒店前台。您的预订或行李遇到什么问题了吗？' },
    { id: 'work',       lvl: 'B2',   title: '职场面试',   es: 'Entrevista laboral',     openerEs: 'Gracias por venir a la entrevista. Hábleme un poco de su experiencia y de por qué le interesa este puesto.', openerZh: '感谢您来参加面试。请谈谈您的经历，以及为什么对这个岗位感兴趣。' },
    { id: 'dele',       lvl: 'C1–C2',title: 'DELE 口试辩论', es: 'Debate DELE C1/C2',   openerEs: 'Hoy debatimos sobre el impacto de la inteligencia artificial en la educación y el empleo. ¿Cuál es su postura inicial?', openerZh: '今天我们探讨人工智能对教育与就业的影响。您最初的立场是什么？' }
  ];

  let activeScId = 'free';
  let messages = [];
  let ollamaStatus = { checked: false, running: false, models: [], defaultModel: '' };
  let selectedModel = '';
  let autoSpeak = true;
  let sending = false;
  let rec = null;
  let mediaRec = null;
  let mediaStream = null;
  let mediaChunks = [];
  let micCancelFlag = false;
  let micTimerIv = null;
  let micStartTs = 0;
  let micState = 'idle'; // 'idle' | 'listening' | 'transcribing'
  let sessionValidTurns = 0;
  let cn2esIdx = 0;

  const MIN_WORDS_BY_LVL = { A1: 4, A2: 6, B1: 10, B2: 12, C1: 14, C2: 14 };

  const isLocalBackendHost = () =>
    location.hostname === '127.0.0.1' ||
    location.hostname === 'localhost' ||
    /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(location.hostname);

  const CN2ES_BANK = [
    {
      zh: '你好，我想学西班牙语，因为明年想去马德里旅行。',
      ref: 'Hola, quiero aprender español porque el año que viene quiero viajar a Madrid.',
      alt: 'Hola, estoy aprendiendo español porque me gustaría visitar Madrid el próximo año.',
      kw: ['español', 'espanol', 'madrid', 'viajar', 'aprender', 'quiero', 'ano', 'año'],
      vocab: [{ es: 'el año que viene', zh: '明年' }, { es: 'viajar a', zh: '去……旅行' }]
    },
    {
      zh: '请问附近有不错的咖啡馆吗？我想喝一杯拿铁。',
      ref: 'Perdone, ¿hay una buena cafetería por aquí cerca? Quiero tomar un café con leche.',
      alt: 'Disculpa, ¿conoces alguna cafetería buena cerca de aquí? Me apetece un café con leche.',
      kw: ['cafetería', 'cafeteria', 'café', 'cafe', 'cerca', 'leche', 'perdone', 'hay'],
      vocab: [{ es: 'por aquí cerca', zh: '在这附近' }, { es: 'café con leche', zh: '拿铁/牛奶咖啡' }]
    },
    {
      zh: '我每天早上七点起床，然后吃早饭去上班。',
      ref: 'Todos los días me levanto a las siete de la mañana, desayuno y voy al trabajo.',
      alt: 'Me despierto a las siete cada mañana, tomo el desayuno y salgo para trabajar.',
      kw: ['levanto', 'siete', 'mañana', 'desayuno', 'trabajo', 'trabajar', 'días', 'dias'],
      vocab: [{ es: 'levantarse', zh: '起床' }, { es: 'todos los días', zh: '每天' }]
    },
    {
      zh: '周末我喜欢和朋友一起去看电影或者散步。',
      ref: 'Los fines de semana me gusta ir al cine o dar un paseo con mis amigos.',
      alt: 'El fin de semana suelo quedar con amigos para ver una película o pasear.',
      kw: ['fin', 'semana', 'amigos', 'cine', 'película', 'pelicula', 'paseo', 'pasear', 'gusta'],
      vocab: [{ es: 'dar un paseo', zh: '散步' }, { es: 'los fines de semana', zh: '每逢周末' }]
    },
    {
      zh: '不好意思，您能说慢一点吗？我还在学西班牙语。',
      ref: 'Disculpe, ¿puede hablar un poco más despacio? Todavía estoy aprendiendo español.',
      alt: 'Perdona, ¿puedes hablar más lento? Es que aún estoy estudiando español.',
      kw: ['despacio', 'lento', 'hablar', 'puede', 'puedes', 'todavía', 'aprendiendo', 'estudiando'],
      vocab: [{ es: 'más despacio', zh: '更慢一点' }, { es: 'todavía', zh: '仍然、还在' }]
    },
    {
      zh: '这件外套多少钱？我可以试穿一下吗？',
      ref: '¿Cuánto cuesta este abrigo? ¿Me lo puedo probar?',
      alt: '¿Qué precio tiene esta chaqueta? ¿Puedo probármela?',
      kw: ['cuánto', 'cuanto', 'cuesta', 'abrigo', 'chaqueta', 'probar', 'puedo'],
      vocab: [{ es: 'probarse', zh: '试穿' }, { es: '¿Cuánto cuesta?', zh: '多少钱？' }]
    },
    {
      zh: '今天天气很好，阳光明媚，一点也不冷。',
      ref: 'Hoy hace muy buen tiempo, hace sol y no hace nada de frío.',
      alt: 'Qué buen día hace hoy, está soleado y la temperatura es muy agradable.',
      kw: ['hoy', 'tiempo', 'sol', 'frío', 'frio', 'hace', 'buen'],
      vocab: [{ es: 'hacer buen tiempo', zh: '天气好' }, { es: 'nada de frío', zh: '一点也不冷' }]
    },
    {
      zh: '我昨天去了一家西班牙餐厅，海鲜饭非常好吃。',
      ref: 'Ayer fui a un restaurante español y la paella estaba deliciosa.',
      alt: 'Ayer cené en un restaurante español; la paella me encantó, estaba riquísima.',
      kw: ['ayer', 'fui', 'restaurante', 'paella', 'deliciosa', 'buena', 'rica', 'comí'],
      vocab: [{ es: 'estar delicioso/a', zh: '非常美味' }, { es: 'la paella', zh: '西班牙海鲜饭' }]
    },
    {
      zh: '请问去火车站怎么走？走路需要多久？',
      ref: 'Perdone, ¿cómo se va a la estación de tren? ¿Cuánto se tarda andando?',
      alt: 'Disculpe, ¿para ir a la estación de tren? ¿Está lejos a pie?',
      kw: ['estación', 'estacion', 'tren', 'cómo', 'como', 'tarda', 'andando', 'pie', 'caminar'],
      vocab: [{ es: '¿Cuánto se tarda?', zh: '需要多久？' }, { es: 'andando / a pie', zh: '步行' }]
    },
    {
      zh: '虽然工作很忙，但我每天都会坚持听十五分钟西语。',
      ref: 'Aunque estoy muy ocupado en el trabajo, escucho español quince minutos todos los días.',
      alt: 'A pesar de tener mucho trabajo, practico la escucha en español quince minutos al día.',
      kw: ['aunque', 'trabajo', 'ocupado', 'escucho', 'quince', 'minutos', 'español', 'días'],
      vocab: [{ es: 'aunque', zh: '虽然、尽管' }, { es: 'al día', zh: '每天' }]
    }
  ];

  const SCENARIO_SCRIPTS = {
    intro: [
      { es: '¡Mucho gusto! Es un placer conocerte. ¿A qué te dedicas y qué te gusta hacer en tu tiempo libre?', zh: '很高兴认识你！你是做什么工作的？空闲时间喜欢做什么呢？', vocab: [{ es: '¿A qué te dedicas?', zh: '你是做什么工作的？' }, { es: 'tiempo libre', zh: '空闲时间' }] },
      { es: '¡Qué interesante! ¿Y desde cuándo estudias español? ¿Qué te parece más difícil hasta ahora?', zh: '真有意思！你学西语多久了？到目前为止觉得哪部分最难？', vocab: [{ es: '¿Desde cuándo...?', zh: '从什么时候起……？' }, { es: 'hasta ahora', zh: '到目前为止' }] },
      { es: 'Lo estás haciendo genial. ¿Tienes planes de viajar a España o a Latinoamérica algún día?', zh: '你做得太棒了！你计划以后去西班牙或拉丁美洲旅行吗？', vocab: [{ es: 'tener planes de', zh: '计划做……' }, { es: 'algún día', zh: '有朝一日' }] },
      { es: '¡Me encantaría oírlo! Si pudieras vivir un mes en una ciudad hispana, ¿cuál elegirías y por qué?', zh: '我很想听听！如果你能在一个西语城市住一个月，你会选哪座，为什么？', vocab: [{ es: 'elegir', zh: '选择' }, { es: 'me encantaría', zh: '我会非常乐意' }] }
    ],
    restaurant: [
      { es: '¡Estupenda elección! ¿Y de segundo plato prefiere carne, pescado o prefiere compartir unas tapas?', zh: '很棒的选择！主菜您想吃肉、鱼，还是想分享几道西班牙小吃（tapas）？', vocab: [{ es: 'de segundo plato', zh: '作为主菜' }, { es: 'compartir', zh: '分享' }] },
      { es: 'Perfecto, tomo nota. ¿Tiene alguna alergia alimentaria o prefiere la comida poco hecha o muy hecha?', zh: '好的，我记下了。您有食物过敏吗？或者食物偏好几分熟？', vocab: [{ es: 'tomar nota', zh: '记下、点单记录' }, { es: 'alergia alimentaria', zh: '食物过敏' }] },
      { es: 'Enseguida se lo traigo. Mientras tanto, ¿quiere un poco de pan con aceite de oliva o algo más para beber?', zh: '马上给您端上来。在此期间，您要一点橄榄油面包，或者再喝点别的吗？', vocab: [{ es: 'enseguida', zh: '马上、立刻' }, { es: 'mientras tanto', zh: '与此同时' }] },
      { es: '¿Qué tal ha estado todo? ¿Desea ver la carta de postres o le traigo la cuenta?', zh: '菜品还合口味吗？您想看看甜点单，还是我把账单给您拿来？', vocab: [{ es: 'la carta de postres', zh: '甜点单' }, { es: 'la cuenta', zh: '账单' }] }
    ],
    doctor: [
      { es: 'Entiendo. ¿Tiene fiebre, dolor de cabeza o tos? ¿Ha tomado algún medicamento ya?', zh: '我明白了。您有发烧、头痛或咳嗽吗？之前吃过什么药吗？', vocab: [{ es: 'tener fiebre', zh: '发烧' }, { es: 'medicamento', zh: '药物' }] },
      { es: 'Gracias por decírmelo. Vamos a revisarlo bien. ¿Duerme bien por la noche y tiene buen apetito?', zh: '感谢告诉我。我们仔细检查一下。您晚上睡得好吗？胃口怎么样？', vocab: [{ es: 'revisar', zh: '检查' }, { es: 'tener apetito', zh: '有胃口' }] },
      { es: 'No parece nada grave. Le recomiendo descansar dos días, beber mucha agua y tomar estas pastillas después de comer. ¿Tiene alguna duda?', zh: '看起来不算严重。建议您休息两天、多喝水，并在饭后吃这些药片。还有什么疑问吗？', vocab: [{ es: 'descansar', zh: '休息' }, { es: 'pastillas', zh: '药片' }] },
      { es: 'Si los síntomas no mejoran en tres días, vuelva a la consulta. ¡Cuídese mucho!', zh: '如果三天后症状没有好转，请再回来复诊。请多保重！', vocab: [{ es: 'mejorar', zh: '好转' }, { es: '¡Cuídese mucho!', zh: '请多保重！' }] }
    ],
    housing: [
      { es: 'Ese tipo de barrio suena genial. ¿Qué presupuesto mensual tienes pensado y cuántas habitaciones necesitas?', zh: '听起来是很棒的街区。你每月的预算是多少，需要几间卧室呢？', vocab: [{ es: 'presupuesto mensual', zh: '每月预算' }, { es: 'habitación', zh: '房间/卧室' }] },
      { es: 'Tengo un piso luminoso cerca del metro, con balcón y cocina equipada. ¿Cuándo te vendría bien venir a verlo?', zh: '我有一套地铁附近采光很好的公寓，带阳台和配齐的厨房。你什么时候方便来看房？', vocab: [{ es: 'luminoso/a', zh: '采光好的' }, { es: 'venir bien', zh: '合适、方便' }] },
      { es: 'Perfecto. La fianza es de un mes y los gastos de agua e internet van aparte. ¿Necesitas también plaza de garaje o ascensor?', zh: '太好了。押金是一个月房租，水费和网费另算。你还需要车位或电梯吗？', vocab: [{ es: 'la fianza', zh: '押金' }, { es: 'gastos aparte', zh: '费用另算' }] },
      { es: 'Trato hecho, te envío la dirección exacta por mensaje. Si te pierdes al llegar, llámame sin problema.', zh: '就这么定了，我把具体地址发消息给你。到了要是迷路随时给我打电话。', vocab: [{ es: 'trato hecho', zh: '一言为定/成交' }, { es: 'perderse', zh: '迷路' }] }
    ],
    travel: [
      { es: 'Lamento mucho las molestias. Voy a comprobar su reserva ahora mismo. ¿Podría indicarme su apellido y el número de confirmación?', zh: '非常抱歉给您带来不便。我现在就核对您的预订。能告诉我您的姓氏和确认号吗？', vocab: [{ es: 'lamentar las molestias', zh: '对造成的不便深表歉意' }, { es: 'comprobar', zh: '核对、检查' }] },
      { es: 'Ya lo tengo localizado en el sistema. Podemos ofrecerle una habitación superior sin coste adicional o cambiar las fechas. ¿Qué prefiere?', zh: '我已经在系统里找到了。我们可以为您免费升级高级房，或者帮您更改日期。您更倾向哪种？', vocab: [{ es: 'sin coste adicional', zh: '免费/无额外费用' }, { es: 'cambiar las fechas', zh: '更改日期' }] },
      { es: 'Sin problema, lo gestiono enseguida. Respecto a su equipaje o traslado al aeropuerto, ¿necesita que pidamos un taxi?', zh: '没问题，我马上为您办理。关于您的行李或去机场的交通，需要我们帮您叫出租车吗？', vocab: [{ es: 'gestionar', zh: '处理、办理' }, { es: 'traslado', zh: '接送、转运' }] },
      { es: 'Todo queda resuelto. Aquí tiene su nueva tarjeta de acceso y el desayuno está incluido mañana. ¡Que disfrute de su estancia!', zh: '全部妥善解决了。这是您的新房卡，明天的早餐已包含在内。祝您入住愉快！', vocab: [{ es: 'quedar resuelto', zh: '已解决' }, { es: 'disfrutar de la estancia', zh: '享受入住时光' }] }
    ],
    work: [
      { es: 'Muy buena presentación. ¿Podría contarme un proyecto reciente del que se sienta especialmente orgulloso y qué papel desempeñó?', zh: '非常精彩的介绍。能讲一个您最近特别自豪的项目，以及您在其中承担的角色吗？', vocab: [{ es: 'sentirse orgulloso/a', zh: '感到自豪' }, { es: 'desempeñar un papel', zh: '担任角色' }] },
      { es: 'Eso demuestra mucha iniciativa. ¿Cómo suele organizarse cuando tiene varios plazos urgentes al mismo tiempo?', zh: '这体现了很强的主动性。当同时有多个紧急截止日期时，您通常怎么安排？', vocab: [{ es: 'tener iniciativa', zh: '有主动性' }, { es: 'plazo urgente', zh: '紧急期限' }] },
      { es: 'Me parece un enfoque muy práctico. ¿Qué espera aprender o aportar en los primeros seis meses con nuestro equipo?', zh: '我觉得这是一个非常务实的做法。入职前六个月，您希望在团队里学到什么或贡献什么？', vocab: [{ es: 'enfoque práctico', zh: '务实的方法' }, { es: 'aportar', zh: '贡献、带来' }] },
      { es: 'Gracias por su claridad. Antes de terminar, ¿tiene usted alguna pregunta sobre el puesto o la cultura de la empresa?', zh: '感谢您清晰的回答。在结束前，您对这个岗位或公司文化有什么问题想问吗？', vocab: [{ es: 'antes de terminar', zh: '在结束之前' }, { es: 'cultura de la empresa', zh: '企业文化' }] }
    ],
    dele: [
      { es: 'Es un argumento sólido. Sin embargo, algunos críticos señalan que la automatización podría ampliar la brecha social. ¿Cómo respondería a esa objeción?', zh: '这是一个很有说服力的论点。不过也有批评者指出自动化可能拉大社会差距。您会如何回应这一质疑？', vocab: [{ es: 'sin embargo', zh: '然而、不过' }, { es: 'brecha social', zh: '社会鸿沟' }] },
      { es: 'Interesante matiz. Desde el punto de vista ético y normativo, ¿cree que deberían existir límites estrictos antes de implantar estas herramientas en las aulas?', zh: '很有见地的区分。从伦理与监管角度看，您认为把这些工具引入课堂前应当设立严格限制吗？', vocab: [{ es: 'desde el punto de vista', zh: '从……角度来看' }, { es: 'implantar', zh: '推行、实施' }] },
      { es: 'Si miramos a diez años vista, ¿qué competencias humanas cree que seguirán siendo insustituibles frente a cualquier algoritmo?', zh: '放眼十年后，您认为哪些人类能力面对任何算法都依然不可替代？', vocab: [{ es: 'a diez años vista', zh: '放眼十年后' }, { es: 'insustituible', zh: '不可替代的' }] },
      { es: 'Excelente exposición y muy buen uso de conectores. Para concluir, ¿podría resumir su postura en una sola frase contundente?', zh: '非常出色的陈述，连接词运用也很好。最后，您能用一句有力的话总结您的核心立场吗？', vocab: [{ es: 'para concluir', zh: '总结来说' }, { es: 'contundente', zh: '有力的、确凿的' }] }
    ]
  };

  function countSpanishWords(text) {
    const tokens = String(text || '').match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}|[aeyouAEYOU]/g) || [];
    return tokens.length;
  }

  function detectSpanishCorrections(text) {
    const raw = String(text || '').trim();
    const low = raw.toLowerCase();
    const notes = [];
    if (/\bsoy\s+\d+\s*a[ñn]os\b/.test(low) || /\bsoy\s+(un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|treinta|cuarenta)\w*\s+a[ñn]os\b/.test(low)) {
      notes.push('表达年龄要用动词 tener：请说「Tengo ... años」，不用「soy ... años」。');
    }
    if (/\bme\s+gusto\b/.test(low)) {
      notes.push('表达“我喜欢”应说「Me gusta + 单数/动词原形」或「Me gustan + 复数」，不是「me gusto」。');
    }
    if (/\bme\s+llamo\s+es\b/.test(low)) {
      notes.push('「Me llamo + 名字」后面不需要再加 es（或者直接说「Mi nombre es ...」）。');
    }
    if (/\byo\s+(es|eres|son)\b/.test(low)) {
      notes.push('第一人称 yo 搭配 ser 应为「yo soy」（如：Yo soy estudiante）。');
    }
    if (/\bbuenos\s+(tardes|noches)\b/.test(low)) {
      notes.push('tardes / noches 为阴性，问候应说「Buenas tardes / Buenas noches」。');
    }
    if (/\bbuenas\s+d[ií]as\b/.test(low)) {
      notes.push('día 为阳性名词，早上好应说「Buenos días」。');
    }
    if (/\bmuch[oa]\s+gracias\b/.test(low)) {
      notes.push('gracias 是阴性复数，应说「Muchas gracias」。');
    }
    if (/\bsoy\s+(bien|mal|cansad[oa]|enferm[oa]|ocupad[oa]|content[oa])\b/.test(low)) {
      notes.push('描述当前状态/心情/身体状况要用 estar：「Estoy bien / cansado / ocupado」。');
    }
    if (/\bsoy\s+(calor|fr[ií]o|hambre|sed|sue[ñn]o)\b/.test(low)) {
      notes.push('冷、热、饿、渴、困在西语里用 tener：「Tengo calor / frío / hambre / sed / sueño」。');
    }
    if (/\bquiero\s+un\s+agua\b/.test(low)) {
      notes.push('点餐更地道的说法是「Quisiera / Me pone un vaso de agua, por favor」。');
    }
    return notes.join(' ');
  }

  function generateOfflineOralReply(text, sc, hist, lvl) {
    const raw = String(text || '').trim();
    const low = raw.toLowerCase();
    const minW = MIN_WORDS_BY_LVL[lvl] || 4;
    const wordCount = countSpanishWords(raw);
    const hasCjk = /[\u4e00-\u9fff]/.test(raw);
    const norm = low.replace(/[^a-záéíóúüñ0-9]+/g, ' ').trim();
    const prevUsers = (hist || []).filter(m => m.role === 'user').map(m => String(m.content || '').toLowerCase().replace(/[^a-záéíóúüñ0-9]+/g, ' ').trim());
    const isRepeat = norm.length > 0 && prevUsers.includes(norm);

    let validTurn = true;
    let validReason = '';
    if (wordCount === 0 && hasCjk) {
      validTurn = false;
      validReason = '检测到主要是中文，请尽量用西班牙语表达哦';
    } else if (wordCount < minW) {
      validTurn = false;
      validReason = `${lvl} 级每句需 ≥ ${minW} 个西语词（本句 ${wordCount} 词），试着补充一个原因或细节`;
    } else if (isRepeat) {
      validTurn = false;
      validReason = '和前面说过的句子重复啦，换一种表达再试试';
    }

    const correction = detectSpanishCorrections(raw);
    const userTurnIdx = prevUsers.length; // 0 for first user message

    // Special mode 1: Guided CN -> ES translation
    if (sc.id === 'cn2es') {
      const cur = CN2ES_BANK[cn2esIdx % CN2ES_BANK.length];
      const next = CN2ES_BANK[(cn2esIdx + 1) % CN2ES_BANK.length];
      const hits = cur.kw.filter(k => low.includes(k)).length;
      const praise = wordCount === 0
        ? '别紧张，先试着用西语把关键词拼出来也没关系！'
        : (hits >= 3 ? '¡Excelente traducción! 语义完整又自然！' : (hits >= 1 ? '¡Muy buen intento! 关键意思已经表达出来了。' : '¡Buen esfuerzo! 你可以对照参考说法感受一下地道语序。'));
      cn2esIdx = (cn2esIdx + 1) % CN2ES_BANK.length;
      return {
        validTurn,
        validReason,
        wordCount,
        replyEs: `${praise} 参考表达：「${cur.ref}」 下一句请你用西语说说：「${next.zh}」`,
        replyZh: `更口语的替换说法：「${cur.alt}」｜下一题中文：「${next.zh}」`,
        correction: correction || `地道对比：${cur.ref}`,
        tip: '中译西没有唯一标准答案，只要语义到位、动词变位自然就很棒！说完继续下一句。',
        vocab: cur.vocab
      };
    }

    // Special mode 2: Free chat with smart topic branching
    if (sc.id === 'free') {
      const topicRules = [
        { re: /\b(comida|comer|cenar|desayun|almorz|paella|tapas|caf[eé]|restaurante|cocin)\w*/,
          es: '¡Qué rico suena eso! A mí también me encanta hablar de gastronomía. ¿Sueles cocinar en casa o prefieres salir a comer fuera?',
          zh: '听起来真香！我也超爱聊美食。你平时喜欢在家做饭还是出去吃？',
          vocab: [{ es: 'soler + 动词原形', zh: '通常做……' }, { es: 'salir a comer fuera', zh: '出去下馆子' }] },
        { re: /\b(viaj|espa[ñn]a|madrid|barcelona|sevilla|valencia|playa|hotel|avi[oó]n|vuelo)\w*/,
          es: '¡Viajar siempre trae recuerdos increíbles! ¿Qué es lo que más te atrae de ese destino: la cultura, la comida o el ambiente?',
          zh: '旅行总能带来超棒的回忆！那个地方最吸引你的是文化、美食还是氛围？',
          vocab: [{ es: 'atraer', zh: '吸引' }, { es: 'el ambiente', zh: '氛围、气氛' }] },
        { re: /\b(trabaj|oficina|jefe|proyecto|estudi|universidad|clase|examen|espa[ñn]ol)\w*/,
          es: '¡Qué constancia tienes! Compaginar el trabajo o los estudios con el español tiene mucho mérito. ¿En qué momento del día te concentras mejor?',
          zh: '你真有毅力！一边工作/学习一边学西语太厉害了。你一天里什么时候最容易专注？',
          vocab: [{ es: 'tener mucho mérito', zh: '非常难得/值得称赞' }, { es: 'concentrarse', zh: '集中注意力' }] },
        { re: /\b(m[uú]sica|pel[ií]cula|serie|libro|leer|deporte|correr|gimnasio|f[uú]tbol|paseo)\w*/,
          es: '¡Qué buen plan para desconectar! ¿Me recomiendas alguno que te haya gustado mucho últimamente?',
          zh: '真是放松的好方式！最近有没有你特别喜欢的，可以推荐给我吗？',
          vocab: [{ es: 'desconectar', zh: '放松、放空' }, { es: 'últimamente', zh: '最近' }] },
        { re: /\b(cansad|sue[ñn]o|estr[eé]s|mal|triste|enferm|dolor|fr[ií]o)\w*/,
          es: 'Vaya, lo siento mucho. Es importante cuidarse y tomarse un respiro. ¿Qué sueles hacer cuando necesitas recuperar energía?',
          zh: '哎呀，听起来有点辛苦。好好照顾自己、喘口气很重要。你通常怎么恢复精力？',
          vocab: [{ es: 'tomarse un respiro', zh: '喘口气、歇一会儿' }, { es: 'recuperar energía', zh: '恢复精力' }] },
        { re: /\b(hola|buenos d[ií]as|buenas tardes|buenas noches|bien|genial|muy bien|content[oa])\w*/,
          es: '¡Me alegro mucho de escucharte con tanta energía! Cuéntame, ¿cuál ha sido el mejor momento de tu semana hasta ahora?',
          zh: '听到你这么有精神真开心！跟我说说，这周到现在最开心的一件事是什么？',
          vocab: [{ es: 'alegrarse de', zh: '因……而高兴' }, { es: 'hasta ahora', zh: '到目前为止' }] }
      ];
      const freeFallbacks = [
        { es: '¡Muy bien expresado! Me gusta cómo construyes la frase. ¿Puedes contarme un poco más de detalle sobre eso?', zh: '表达得很不错！我很喜欢你造句的方式。能跟我多讲一点细节吗？', vocab: [{ es: 'contar más detalles', zh: '多讲些细节' }, { es: 'expresarse', zh: '表达自己' }] },
        { es: '¡Interesante! Y si tuvieras que explicárselo a un amigo español en una cafetería, ¿qué otra cosa añadirías?', zh: '真有意思！如果要在咖啡馆里讲给一位西班牙朋友听，你还会补充什么？', vocab: [{ es: 'añadir', zh: '补充、添加' }, { es: 'explicárselo', zh: '向某人解释它' }] },
        { es: '¡Genial, vas muy fluido! Cambiando un poco de tema, ¿qué planes tienes para este fin de semana?', zh: '太棒了，越来越流畅了！稍微换个话题，这个周末你有什么计划？', vocab: [{ es: 'cambiar de tema', zh: '换个话题' }, { es: 'tener planes', zh: '有计划' }] },
        { es: '¡Qué bien lo cuentas! ¿Por qué te parece importante eso para ti hoy en día?', zh: '讲得真好！为什么你觉得这件事在今天对你很重要呢？', vocab: [{ es: 'hoy en día', zh: '如今、现今' }, { es: 'parecer importante', zh: '显得重要' }] }
      ];
      const matched = topicRules.find(r => r.re.test(low));
      const pick = matched && (userTurnIdx === 0 || !prevUsers.some(p => matched.re.test(p)))
        ? matched
        : freeFallbacks[userTurnIdx % freeFallbacks.length];
      return {
        validTurn,
        validReason,
        wordCount,
        replyEs: pick.es,
        replyZh: pick.zh,
        correction,
        tip: validTurn
          ? '内置口语陪练已回复并计入本轮达标！多用 porque（因为）/ pero（但是）/ también（也）能让表达更地道。'
          : '再加长一点句子（比如补上时间、地点或原因）就能计入本轮有效口语达标啦！',
        vocab: pick.vocab
      };
    }

    // Roleplay scenarios (intro, restaurant, doctor, housing, travel, work, dele)
    const steps = SCENARIO_SCRIPTS[sc.id] || SCENARIO_SCRIPTS.intro;
    const step = steps[userTurnIdx % steps.length];
    return {
      validTurn,
      validReason,
      wordCount,
      replyEs: step.es,
      replyZh: step.zh,
      correction,
      tip: validTurn
        ? `场景「${sc.title}」第 ${userTurnIdx + 1} 轮已完成！可以点击下方词卡一键加入每日记忆。`
        : `试着说满 ${minW} 个西语词来推进「${sc.title}」对话，就能累计有效口语达标！`,
      vocab: step.vocab
    };
  }

  async function callDirectCustomApi(text, sc, hist, lvl) {
    const baseUrl = (localStorage.getItem('ws_oral_api_url') || '').trim().replace(/\/+$/, '');
    const apiKey = (localStorage.getItem('ws_oral_api_key') || '').trim();
    const apiModel = (localStorage.getItem('ws_oral_api_model') || '').trim() || 'deepseek-chat';
    if (!baseUrl || !apiKey) return null;
    const endpoint = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
    const sysPrompt = `You are a warm, practical Spanish conversation coach (level ${lvl}, scenario: ${sc.title} - ${sc.es}). Reply ONLY with a JSON object: {"replyEs":"natural Spanish reply","replyZh":"Chinese translation","correction":"gentle Chinese grammar polish if needed or empty string","tip":"short Chinese tip","vocab":[{"es":"phrase","zh":"meaning"}]}.`;
    const apiMsgs = [{ role: 'system', content: sysPrompt }]
      .concat((hist || []).slice(-6))
      .concat([{ role: 'user', content: text }]);
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model: apiModel, messages: apiMsgs, temperature: 0.7 })
    });
    if (!resp.ok) throw new Error('Custom API HTTP ' + resp.status);
    const j = await resp.json();
    const rawContent = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    const m = rawContent.match(/\{[\s\S]*\}/);
    const parsed = m ? JSON.parse(m[0]) : { replyEs: rawContent.trim(), replyZh: '' };
    const offCheck = generateOfflineOralReply(text, sc, hist, lvl);
    return {
      validTurn: offCheck.validTurn,
      validReason: offCheck.validReason,
      wordCount: offCheck.wordCount,
      replyEs: parsed.replyEs || offCheck.replyEs,
      replyZh: parsed.replyZh || '',
      correction: parsed.correction || offCheck.correction,
      tip: parsed.tip || `已通过自定义模型 ${apiModel} 生成回复`,
      vocab: Array.isArray(parsed.vocab) ? parsed.vocab.slice(0, 3) : []
    };
  }

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  function getLevelForOral() {
    if (window.getUnifiedSpanishProfile) return window.getUnifiedSpanishProfile().cefrLevel || 'A1';
    return window.activeLevel || 'A1';
  }

  function initScenario(scId) {
    activeScId = scId;
    sessionValidTurns = 0;
    cn2esIdx = 0;
    const sc = SCENARIOS.find(x => x.id === scId) || SCENARIOS[0];
    messages = [{
      role: 'assistant',
      es: sc.openerEs,
      zh: sc.openerZh,
      correction: '',
      tip: '点击下方「🎙️ 说西语」或直接输入西语发送，西语陪练会根据你说的内容自然接下一句！',
      vocab: []
    }];
    renderOralStudio();
  }

  function getEngineBadgeText() {
    const customUrl = (localStorage.getItem('ws_oral_api_url') || '').trim();
    const customKey = (localStorage.getItem('ws_oral_api_key') || '').trim();
    const customMod = (localStorage.getItem('ws_oral_api_model') || '').trim();
    if (customUrl && customKey) return `🟢 自定义云端 AI 已配置 · ${customMod || 'OpenAI 兼容接口'}`;
    if (ollamaStatus.running) return `🟢 本机 Ollama 已连通 · ${selectedModel || ollamaStatus.defaultModel}`;
    return '🟢 内置离线口语陪练已就绪（手机/断网可用 · 连家里 Mac 或配 API 自动升级大模型）';
  }

  async function refreshOllamaStatus() {
    if (isLocalBackendHost()) {
      try {
        const r = await fetch('/api/oral/status');
        if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
          const d = await r.json();
          ollamaStatus = { checked: true, running: !!d.ollamaRunning, sttReady: !!d.sttReady, models: d.models || [], defaultModel: d.defaultModel || '' };
          if (!selectedModel && ollamaStatus.defaultModel) selectedModel = ollamaStatus.defaultModel;
        } else {
          ollamaStatus = { checked: true, running: false, models: [], defaultModel: '' };
        }
      } catch (_) {
        ollamaStatus = { checked: true, running: false, models: [], defaultModel: '' };
      }
    } else {
      ollamaStatus = { checked: true, running: false, models: [], defaultModel: '' };
    }
    const badge = document.getElementById('oral-engine-badge');
    if (badge) badge.textContent = getEngineBadgeText();
    const sel = document.getElementById('oral-model-sel');
    if (sel && ollamaStatus.models.length) {
      sel.innerHTML = ollamaStatus.models.map(m => `<option value="${esc(m)}" ${m === selectedModel ? 'selected' : ''}>${esc(m)}</option>`).join('');
    }
  }

  function injectOralCss() {
    if (document.getElementById('v20-oral-css')) return;
    const st = document.createElement('style');
    st.id = 'v20-oral-css';
    st.textContent = `
      .oral-bubble-ai { background: var(--card); border: 1px solid var(--border); border-radius: 18px 18px 18px 4px; padding: 13px 15px; }
      .oral-bubble-me { background: var(--primary); color: var(--primary-foreground); border-radius: 18px 18px 4px 18px; padding: 11px 14px; margin-left: auto; max-width: 86%; }
      .oral-mic-rec { background: #dc2626 !important; color: #fff !important; animation: oralPulse 1.1s infinite; }
      @keyframes oralPulse { 0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.4)} 50%{box-shadow:0 0 0 8px rgba(220,38,38,0)} }
    `;
    document.head.appendChild(st);
  }

  window.renderOralStudio = function () {
    injectOralCss();
    const root = document.getElementById('oral-studio-root');
    if (!root) return;
    if (!messages.length) { initScenario(activeScId); return; }

    const lvl = getLevelForOral();
    const minW = MIN_WORDS_BY_LVL[lvl] || 4;
    const totalMissions = (typeof state !== 'undefined' && Number(state.validOralMissions)) || 0;
    const sc = SCENARIOS.find(x => x.id === activeScId) || SCENARIOS[0];
    const customUrl = localStorage.getItem('ws_oral_api_url') || '';
    const customKey = localStorage.getItem('ws_oral_api_key') || '';
    const customMod = localStorage.getItem('ws_oral_api_model') || '';

    root.innerHTML = `
      <div class="g-head">
        <div>
          <div class="g-eyebrow">实时语音识别 · AI 根据你的回答自然接下一句 · 当前适配 ${esc(lvl)}</div>
          <h2 class="g-large mt-1">口语陪练</h2>
        </div>
        <button type="button" onclick="window._oralReset()" class="g-quiet cursor-pointer">🔄 新对话</button>
      </div>

      <div class="card-elevated rounded-3xl p-4 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span id="oral-engine-badge" class="font-bold text-[var(--primary)]">
            ${ollamaStatus.checked ? esc(getEngineBadgeText()) : '🔄 正在检测口语陪练引擎…'}
          </span>
          <div class="flex items-center gap-2">
            <label class="flex items-center gap-1 cursor-pointer select-none">
              <input type="checkbox" ${autoSpeak ? 'checked' : ''} onchange="window._oralToggleAutoSpeak(this.checked)" class="accent-[var(--primary)]"/>
              <span>自动读出回复</span>
            </label>
            <details class="inline-block">
              <summary class="cursor-pointer font-bold text-[var(--muted-foreground)] select-none">⚙️ 模型/API设置</summary>
              <div class="mt-2 p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] space-y-2 w-72 sm:w-80">
                <div>
                  <label class="block text-[11px] font-bold mb-1">本机 Ollama 模型（免费优先）</label>
                  <select id="oral-model-sel" onchange="window._oralSetModel(this.value)" class="w-full px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs">
                    ${ollamaStatus.models.length ? ollamaStatus.models.map(m => `<option value="${esc(m)}" ${m === selectedModel ? 'selected' : ''}>${esc(m)}</option>`).join('') : '<option value="">未检测到 Ollama 模型</option>'}
                  </select>
                </div>
                <div class="pt-1 border-t border-[var(--border)] space-y-1.5">
                  <div class="text-[11px] font-bold text-[var(--muted-foreground)]">可选：自定义 OpenAI 兼容 API（留空则走本机 Ollama）</div>
                  <input id="oral-api-url" type="text" value="${esc(customUrl)}" placeholder="Base URL（如 https://api.deepseek.com/v1）" class="w-full px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)]"/>
                  <input id="oral-api-key" type="password" value="${esc(customKey)}" placeholder="API Key（仅存本机浏览器）" class="w-full px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)]"/>
                  <input id="oral-api-model" type="text" value="${esc(customMod)}" placeholder="模型名（如 deepseek-chat）" class="w-full px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)]"/>
                  <button type="button" onclick="window._oralSaveApi()" class="w-full py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-bold cursor-pointer">保存配置</button>
                </div>
              </div>
            </details>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-[11px]">
          <span class="font-bold">🎯 本轮有效口语达标：<strong class="text-[var(--primary)]">${sessionValidTurns} / 3</strong> 轮 · 累计达标 <strong>${totalMissions}</strong> 次</span>
          <span class="text-[var(--muted-foreground)]">防刷水规则：${esc(lvl)} 级每句 ≥ <strong>${minW}</strong> 个西语词且不重复，满 3 轮计 1 次有效达标（+30 经验）</span>
        </div>

        <div class="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          ${SCENARIOS.map(s => `
            <button type="button" onclick="window._oralPickScenario('${s.id}')"
              class="shrink-0 px-3 py-1.5 rounded-xl font-bold border cursor-pointer transition ${s.id === activeScId ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] text-[var(--foreground)] border-[var(--border)]'}">
              ${esc(s.title)} <span class="opacity-70 text-[10px]">${esc(s.lvl)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div id="oral-chat-log" class="space-y-3 min-h-[260px] max-h-[52vh] overflow-y-auto pr-1">
        ${messages.map((m, idx) => m.role === 'user' ? `
          <div class="flex flex-col items-end gap-1">
            <div class="oral-bubble-me text-sm font-medium g-es">${esc(m.es)}</div>
            ${m.validTurn === true ? `<span class="text-[10px] font-bold text-emerald-500">✓ 有效口语轮数 +1（${m.wordCount || 0} 词）</span>`
              : (m.validTurn === false ? `<span class="text-[10px] font-bold text-amber-500">⚠️ 未计入有效达标：${esc(m.validReason || '请说完整西语句子')}</span>` : '')}
          </div>
        ` : `
          <div class="oral-bubble-ai space-y-2 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div class="text-sm font-bold leading-relaxed g-es">${esc(m.es)}</div>
              <button type="button" onclick="speakES('${escJs(m.es)}')" class="px-2.5 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] cursor-pointer shrink-0">🔊 朗读</button>
            </div>
            ${m.zh ? `<div class="text-[var(--muted-foreground)]">🇨🇳 ${esc(m.zh)}</div>` : ''}
            ${m.correction ? `<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300"><strong>✏️ 地道润色与纠错：</strong>${esc(m.correction)}</div>` : ''}
            ${m.tip ? `<div class="text-[11px] text-[var(--primary)]">💡 ${esc(m.tip)}</div>` : ''}
            ${(m.vocab && m.vocab.length) ? `
              <div class="flex flex-wrap gap-1.5 pt-1 border-t border-[var(--border)]/60">
                ${m.vocab.map(v => `
                  <button type="button" onclick="window._oralAddToMemory('${escJs(v.es)}','${escJs(v.zh)}')"
                    class="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--border)] hover:border-[var(--primary)] text-[11px] font-bold cursor-pointer">
                    + 记入每日记忆：${esc(v.es)}（${esc(v.zh)}）
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
        ${sending ? `<div class="oral-bubble-ai text-xs text-[var(--muted-foreground)] animate-pulse">🤔 西语私教正在组织地道回复…</div>` : ''}
      </div>

      <div class="card-elevated rounded-3xl p-3.5 space-y-2.5">
        <div class="flex items-center gap-2">
          <button type="button" id="oral-mic-btn" onclick="window._oralToggleMic()"
            class="px-3.5 py-2.5 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold text-xs cursor-pointer shrink-0">
            🎙️ 说西语
          </button>
          <button type="button" id="oral-mic-cancel" onclick="window._oralCancelMic()"
            class="hidden px-2.5 py-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold text-[var(--muted-foreground)] hover:text-red-500 cursor-pointer shrink-0">
            ✕ 取消
          </button>
          <input id="oral-text-in" type="text" placeholder="点左侧「说西语」开始录音，说完再点停止识别；也可直接打字…"
            class="flex-1 px-3.5 py-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-sm g-es focus:outline-none focus:border-[var(--primary)]"
            onkeydown="if(event.key==='Enter')window._oralSend()" />
          <button type="button" onclick="window._oralSend()" ${sending ? 'disabled' : ''}
            class="px-4 py-2.5 rounded-2xl bg-[var(--foreground)] text-[var(--background)] font-extrabold text-xs cursor-pointer shrink-0">
            发送
          </button>
        </div>
        <div id="oral-mic-hint" class="text-[11px] text-[var(--muted-foreground)]">
          当前场景：<strong>${esc(sc.title)}（${esc(sc.es)}）</strong> · 点「🎙️ 说西语」开口说西语，说完再点结束自动发送（${isLocalBackendHost() ? '本机 Whisper 离线识别' : '手机语音识别 + 内置口语陪练，无需连电脑也能练'}）
        </div>
      </div>
    `;

    const logEl = document.getElementById('oral-chat-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    if (!ollamaStatus.checked) refreshOllamaStatus();
  };

  window._oralPickScenario = id => initScenario(id);
  window._oralReset = () => initScenario(activeScId);
  window._oralToggleAutoSpeak = v => { autoSpeak = !!v; };
  window._oralSetModel = m => { selectedModel = m; refreshOllamaStatus(); };
  window._oralSaveApi = () => {
    localStorage.setItem('ws_oral_api_url', (document.getElementById('oral-api-url').value || '').trim());
    localStorage.setItem('ws_oral_api_key', (document.getElementById('oral-api-key').value || '').trim());
    localStorage.setItem('ws_oral_api_model', (document.getElementById('oral-api-model').value || '').trim());
    const badge = document.getElementById('oral-engine-badge');
    if (badge) badge.textContent = getEngineBadgeText();
    if (typeof showXpFloat === 'function') showXpFloat('已保存 API 设置');
  };

  window._oralAddToMemory = (es, zh) => {
    if (typeof state === 'undefined') return;
    if (!Array.isArray(state.customDailyVocab)) state.customDailyVocab = [];
    const id = 'oral_' + es.toLowerCase().replace(/[^a-z0-9]/g, '_');
    if (!state.customDailyVocab.some(x => x.id === id)) {
      state.customDailyVocab.unshift({ id, es, zh, level: getLevelForOral(), cat: '口语陪练生词', addedAt: Date.now() });
      if (typeof saveState === 'function') saveState();
      if (typeof showXpFloat === 'function') showXpFloat(`✅ 已加入每日记忆：${es}`);
    } else if (typeof showXpFloat === 'function') {
      showXpFloat(`已在每日记忆中：${es}`);
    }
  };

  function setMicUi(mode, hintText) {
    micState = mode;
    const btn = document.getElementById('oral-mic-btn');
    const cxl = document.getElementById('oral-mic-cancel');
    const hint = document.getElementById('oral-mic-hint');
    if (btn) {
      btn.classList.toggle('oral-mic-rec', mode === 'listening');
      btn.disabled = (mode === 'transcribing');
      if (mode === 'idle') btn.textContent = '🎙️ 说西语';
      else if (mode === 'transcribing') btn.textContent = '⏳ 识别中…';
      else {
        const sec = Math.max(0, Math.floor((Date.now() - micStartTs) / 1000));
        btn.textContent = `🔴 正在听 ${sec}s（点此结束）`;
      }
    }
    if (cxl) cxl.classList.toggle('hidden', mode !== 'listening');
    if (hint && hintText) hint.textContent = hintText;
  }

  function cleanupMediaMic() {
    if (micTimerIv) { clearInterval(micTimerIv); micTimerIv = null; }
    if (mediaStream) {
      try { mediaStream.getTracks().forEach(t => t.stop()); } catch (_) {}
      mediaStream = null;
    }
    mediaRec = null;
  }

  window._oralCancelMic = () => {
    micCancelFlag = true;
    if (mediaRec && mediaRec.state !== 'inactive') {
      try { mediaRec.stop(); } catch (_) {}
    }
    cleanupMediaMic();
    if (rec) {
      try { rec.abort(); } catch (_) {}
      rec = null;
    }
    setMicUi('idle', '已取消本次录音。点击「🎙️ 说西语」可随时重新开始。');
  };

  window._oralToggleMic = async () => {
    // 1. If already listening -> STOP & transcribe/send!
    if (micState === 'listening') {
      micCancelFlag = false;
      if (mediaRec && mediaRec.state !== 'inactive') {
        try { mediaRec.stop(); } catch (_) {}
        return;
      }
      if (rec) {
        try { rec.stop(); } catch (_) {}
        return;
      }
      setMicUi('idle');
      return;
    }
    if (micState === 'transcribing') return;

    // 2. Prefer Local Whisper STT via MediaRecorder when talking to Mac local/LAN server (ZERO Chrome Google network error!)
    const useLocalStt = !!(ollamaStatus.sttReady || location.hostname === '127.0.0.1' || location.hostname === 'localhost' || /^192\.168\.|^10\.|^172\./.test(location.hostname));
    if (useLocalStt && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaChunks = [];
        micCancelFlag = false;
        const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
          : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
          : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : ''));
        mediaRec = mime ? new MediaRecorder(mediaStream, { mimeType: mime }) : new MediaRecorder(mediaStream);
        mediaRec.ondataavailable = ev => { if (ev.data && ev.data.size > 0) mediaChunks.push(ev.data); };
        mediaRec.onstop = async () => {
          const blob = new Blob(mediaChunks, { type: (mediaRec && mediaRec.mimeType) || mime || 'audio/webm' });
          cleanupMediaMic();
          if (micCancelFlag || blob.size < 400) {
            setMicUi('idle', micCancelFlag ? '已取消录音。' : '录音时间太短，请再点「🎙️ 说西语」大声说一句西语。');
            return;
          }
          setMicUi('transcribing', '⏳ 本机 Whisper 正在识别你的西语发音…');
          try {
            const resp = await fetch('/api/oral/stt', {
              method: 'POST',
              headers: { 'Content-Type': blob.type || 'audio/webm' },
              body: blob
            });
            const data = await resp.json();
            if (data && data.ok && data.text) {
              const inp = document.getElementById('oral-text-in');
              if (inp) inp.value = data.text;
              setMicUi('idle', `✅ 已识别西语：「${data.text}」`);
              setTimeout(() => window._oralSend(), 220);
            } else {
              setMicUi('idle', '⚠️ 没听清西语内容，请靠近麦克风重试，或直接打字发送。');
            }
          } catch (e) {
            setMicUi('idle', '⚠️ 本地语音识别服务暂不可用，请确认同步服务已启动或直接打字发送。');
          }
        };
        micStartTs = Date.now();
        mediaRec.start(250);
        setMicUi('listening', '🎙️ 正在录音（持续录入你的西语）… 说完再点「🔴 正在听」自动识别发送，或点「✕ 取消」放弃。');
        micTimerIv = setInterval(() => {
          if (micState === 'listening') setMicUi('listening');
        }, 500);
        return;
      } catch (err) {
        cleanupMediaMic();
        setMicUi('idle', `⚠️ 无法打开麦克风（${err && err.name ? err.name : '权限未开启'}）：请在浏览器地址栏允许麦克风权限。`);
        return;
      }
    }

    // 3. Fallback on pure static HTTPS (GitHub Pages): Continuous Web Speech API (stays listening until clicked again!)
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMicUi('idle', '⚠️ 当前浏览器不支持网页麦克风识别，建议连家中 Wi-Fi 使用本机离线 Whisper 或直接打字。');
      return;
    }
    micCancelFlag = false;
    rec = new SR();
    rec.lang = 'es-ES';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    micStartTs = Date.now();
    setMicUi('listening', '🎙️ 正在持续听写西语… 说完再点「🔴 正在听」结束并发送，或点「✕ 取消」放弃。');
    micTimerIv = setInterval(() => { if (micState === 'listening') setMicUi('listening'); }, 500);
    rec.onresult = ev => {
      const t = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
      const inp = document.getElementById('oral-text-in');
      if (inp && t) inp.value = t;
    };
    rec.onerror = err => {
      if (micTimerIv) { clearInterval(micTimerIv); micTimerIv = null; }
      rec = null;
      const msg = err.error === 'network'
        ? '⚠️ 当前网页版 Chrome 语音服务受网络限制；在电脑本机/同Wi-Fi下会自动启用本机离线 Whisper 语音识别，或请使用 Safari / 直接打字。'
        : `⚠️ 麦克风提示（${err.error}）：请允许浏览器麦克风权限或直接打字发送。`;
      setMicUi('idle', msg);
    };
    rec.onend = () => {
      if (micTimerIv) { clearInterval(micTimerIv); micTimerIv = null; }
      const wasListening = (micState === 'listening');
      rec = null;
      setMicUi('idle');
      if (!micCancelFlag && wasListening) {
        const inp = document.getElementById('oral-text-in');
        if (inp && inp.value.trim()) setTimeout(() => window._oralSend(), 180);
      }
    };
    try { rec.start(); } catch (_) { rec = null; setMicUi('idle'); }
  };

  window._oralSend = async () => {
    if (sending) return;
    const inp = document.getElementById('oral-text-in');
    const text = ((inp && inp.value) || '').trim();
    if (!text) return;
    if (inp) inp.value = '';
    messages.push({ role: 'user', es: text });
    sending = true;
    renderOralStudio();

    const sc = SCENARIOS.find(x => x.id === activeScId) || SCENARIOS[0];
    const hist = messages.slice(0, -1).map(m => ({ role: m.role, content: m.es }));
    const lvl = getLevelForOral();
    try {
      let data = null;

      // 1. Try local Mac / LAN Ollama backend ONLY when running on local/LAN host
      if (isLocalBackendHost()) {
        try {
          const res = await fetch('/api/oral/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: text,
              history: hist,
              level: lvl,
              scenario: `${sc.title} (${sc.es})`,
              model: localStorage.getItem('ws_oral_api_model') || selectedModel,
              customBaseUrl: localStorage.getItem('ws_oral_api_url') || '',
              customApiKey: localStorage.getItem('ws_oral_api_key') || ''
            })
          });
          if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
            const parsed = await res.json();
            if (parsed && parsed.replyEs) data = parsed;
          }
        } catch (_) {}
      }

      // 2. If not on local backend (e.g. GitHub Pages / mobile 4G), try user's optional direct OpenAI-compatible API
      if (!data) {
        try {
          data = await callDirectCustomApi(text, sc, hist, lvl);
        } catch (_) {
          data = null;
        }
      }

      // 3. Seamless built-in offline Spanish oral coach fallback (NEVER fails with connection error!)
      if (!data) {
        data = generateOfflineOralReply(text, sc, hist, lvl);
      }

      const isValidTurn = data.validTurn !== false;
      const lastUser = messages[messages.length - 1];
      if (lastUser && lastUser.role === 'user') {
        lastUser.validTurn = isValidTurn;
        lastUser.validReason = data.validReason || '';
        lastUser.wordCount = data.wordCount || 0;
      }
      messages.push({
        role: 'assistant',
        es: data.replyEs || '¡Muy bien! ¿Qué más me quieres contar?',
        zh: data.replyZh || '',
        correction: data.correction || '',
        tip: data.tip || '',
        vocab: data.vocab || []
      });
      // Anti-cheese: ONLY valid turns earn XP and progress toward Valid Oral Mission (3 valid turns = 1 mission)
      if (typeof state !== 'undefined') {
        if (isValidTurn) {
          state.xp = (Number(state.xp) || 0) + 10;
          state.xpUpdatedAt = Date.now();
          state.oralTurns = (Number(state.oralTurns) || 0) + 1;
          sessionValidTurns++;
          if (sessionValidTurns >= 3) {
            state.validOralMissions = (Number(state.validOralMissions) || 0) + 1;
            const bjToday = new Date(Date.now() + 28800000).toISOString().slice(0, 10);
            if (state.oralDailyDate !== bjToday) {
              state.oralDailyDate = bjToday;
              state.oralDailyMissions = 0;
            }
            state.oralDailyMissions = (Number(state.oralDailyMissions) || 0) + 1;
            state.xp += 30;
            sessionValidTurns = 0;
            if (typeof showXpFloat === 'function') showXpFloat(`🎉 完成 1 次有效口语达标（今日 ${state.oralDailyMissions} 次 · 累计 ${state.validOralMissions} 次）！+30 经验`);
          }
          if (typeof saveState === 'function') saveState();
          if (typeof updateAllUI === 'function') updateAllUI();
        } else if (typeof showXpFloat === 'function') {
          showXpFloat('⚠️ 本句太短或重复，不计入有效口语轮数');
        }
      }
      if (autoSpeak && typeof speakES === 'function' && data.replyEs) {
        speakES(data.replyEs);
      }
    } catch (_) {
      const fallback = generateOfflineOralReply(text, sc, hist, lvl);
      messages.push({
        role: 'assistant',
        es: fallback.replyEs,
        zh: fallback.replyZh,
        correction: fallback.correction,
        tip: fallback.tip,
        vocab: fallback.vocab
      });
    } finally {
      sending = false;
      renderOralStudio();
    }
  };
})();
