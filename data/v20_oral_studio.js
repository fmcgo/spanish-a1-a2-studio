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

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  function getLevelForOral() {
    if (window.getUnifiedSpanishProfile) return window.getUnifiedSpanishProfile().cefrLevel || 'A1';
    return window.activeLevel || 'A1';
  }

  function initScenario(scId) {
    activeScId = scId;
    const sc = SCENARIOS.find(x => x.id === scId) || SCENARIOS[0];
    messages = [{
      role: 'assistant',
      es: sc.openerEs,
      zh: sc.openerZh,
      correction: '',
      tip: '点击上方「🎙️ 按下说西语」或直接输入西语发送，AI 会根据你说的内容自然接下一句！',
      vocab: []
    }];
    renderOralStudio();
  }

  async function refreshOllamaStatus() {
    try {
      const r = await fetch('/api/oral/status');
      if (r.ok) {
        const d = await r.json();
        ollamaStatus = { checked: true, running: !!d.ollamaRunning, models: d.models || [], defaultModel: d.defaultModel || '' };
        if (!selectedModel && ollamaStatus.defaultModel) selectedModel = ollamaStatus.defaultModel;
      }
    } catch (_) {
      ollamaStatus = { checked: true, running: false, models: [], defaultModel: '' };
    }
    const badge = document.getElementById('oral-engine-badge');
    if (badge) {
      badge.textContent = ollamaStatus.running
        ? `🟢 本机 Ollama 已连通 · ${selectedModel || ollamaStatus.defaultModel}`
        : '🟡 离线情景模式（启动本机 Ollama 即开启真 AI 自由聊）';
    }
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
            ${ollamaStatus.checked
              ? (ollamaStatus.running ? `🟢 本机 Ollama 已连通 · ${esc(selectedModel || ollamaStatus.defaultModel)}` : '🟡 离线情景模式（启动本机 Ollama 即开启真 AI 自由聊）')
              : '🔄 正在检测本机 Ollama 模型…'}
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
          <div class="flex justify-end">
            <div class="oral-bubble-me text-sm font-medium g-es">${esc(m.es)}</div>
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
          <input id="oral-text-in" type="text" placeholder="点击左侧开口说西语，或直接输入西语发送（如：Hola, hoy hace buen tiempo）…"
            class="flex-1 px-3.5 py-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-sm g-es focus:outline-none focus:border-[var(--primary)]"
            onkeydown="if(event.key==='Enter')window._oralSend()" />
          <button type="button" onclick="window._oralSend()" ${sending ? 'disabled' : ''}
            class="px-4 py-2.5 rounded-2xl bg-[var(--foreground)] text-[var(--background)] font-extrabold text-xs cursor-pointer shrink-0">
            发送
          </button>
        </div>
        <div id="oral-mic-hint" class="text-[11px] text-[var(--muted-foreground)]">
          当前场景：<strong>${esc(sc.title)}（${esc(sc.es)}）</strong> · 每完成 1 轮对话 +10 统一经验并计入全站能力画像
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

  window._oralToggleMic = () => {
    const btn = document.getElementById('oral-mic-btn');
    const hint = document.getElementById('oral-mic-hint');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (hint) hint.textContent = '⚠️ 当前浏览器未开放 Web Speech API，请直接输入西语发送（桌面 Chrome / Safari 支持实时语音识别）。';
      return;
    }
    if (rec) {
      try { rec.stop(); } catch (_) {}
      rec = null;
      return;
    }
    rec = new SR();
    rec.lang = 'es-ES';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    if (btn) { btn.classList.add('oral-mic-rec'); btn.textContent = '🔴 正在听…'; }
    if (hint) hint.textContent = '🎙️ 请大声说西班牙语，说完停顿 1 秒将自动识别并填入输入框…';
    rec.onresult = ev => {
      const t = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
      const inp = document.getElementById('oral-text-in');
      if (inp) inp.value = t;
      if (ev.results[ev.results.length - 1].isFinal && t) {
        setTimeout(() => window._oralSend(), 220);
      }
    };
    rec.onerror = err => {
      if (hint) hint.textContent = `⚠️ 麦克风提示（${err.error}）：可直接打字发送，或允许浏览器麦克风权限。`;
    };
    rec.onend = () => {
      if (btn) { btn.classList.remove('oral-mic-rec'); btn.textContent = '🎙️ 说西语'; }
      rec = null;
    };
    try { rec.start(); } catch (_) { rec = null; }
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
    try {
      const res = await fetch('/api/oral/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: hist,
          level: getLevelForOral(),
          scenario: `${sc.title} (${sc.es})`,
          model: localStorage.getItem('ws_oral_api_model') || selectedModel,
          customBaseUrl: localStorage.getItem('ws_oral_api_url') || '',
          customApiKey: localStorage.getItem('ws_oral_api_key') || ''
        })
      });
      const data = await res.json();
      messages.push({
        role: 'assistant',
        es: data.replyEs || '¡Muy bien! ¿Qué más me quieres contar?',
        zh: data.replyZh || '',
        correction: data.correction || '',
        tip: data.tip || '',
        vocab: data.vocab || []
      });
      // Award unified XP + increment unified oral turns
      if (typeof state !== 'undefined') {
        state.xp = (Number(state.xp) || 0) + 10;
        state.xpUpdatedAt = Date.now();
        state.oralTurns = (Number(state.oralTurns) || 0) + 1;
        if (typeof saveState === 'function') saveState();
        if (typeof updateAllUI === 'function') updateAllUI();
      }
      if (autoSpeak && typeof speakES === 'function' && data.replyEs) {
        speakES(data.replyEs);
      }
    } catch (e) {
      messages.push({
        role: 'assistant',
        es: 'Perdona, hubo un problema de conexión. ¿Puedes repetir tu frase?',
        zh: '抱歉，刚刚连接有点波动，你能再说一遍吗？',
        correction: '',
        tip: '网络/服务提示：' + e.message,
        vocab: []
      });
    } finally {
      sending = false;
      renderOralStudio();
    }
  };
})();
