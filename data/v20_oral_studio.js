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

  const MIN_WORDS_BY_LVL = { A1: 4, A2: 6, B1: 10, B2: 12, C1: 14, C2: 14 };

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  function getLevelForOral() {
    if (window.getUnifiedSpanishProfile) return window.getUnifiedSpanishProfile().cefrLevel || 'A1';
    return window.activeLevel || 'A1';
  }

  function initScenario(scId) {
    activeScId = scId;
    sessionValidTurns = 0;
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
          当前场景：<strong>${esc(sc.title)}（${esc(sc.es)}）</strong> · 点「🎙️ 说西语」开始持续录音，说完再点一下自动识别并发送（本机 Whisper 离线识别，不依赖外网）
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
      if (inp) inp.value = t;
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
