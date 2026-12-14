/* ==========================================================================
   v22 Software-Level Global Adaptive Engine & Official DELE 4-Skill Exam
   - Single global brain at the top of 「西语工作站」 driving ALL 5 tabs + 《口袋西语》
   - Official Instituto Cervantes DELE 100-Point Dual-Group Grading:
       * Grupo 1 (读写组 · 50 分): 阅读与词句 CL (25) + 书面表达 EIE (25) -> 需 ≥ 30
       * Grupo 2 (听说组 · 50 分): 听力理解 CA (25) + 口语表达 EIO (25) -> 需 ≥ 30
       * Strict APTO: ONLY passes level-up / skip-level when BOTH groups ≥ 30/50!
   - Certified effective vocabulary baseline + anti-farming filter for lower-level words
   ========================================================================== */
(function () {
  'use strict';

  const LVL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const BASELINE_BY_PLACEMENT = {
    '': 0,
    A1: 0,
    A2: 559,
    B1: 559 + 666,
    B2: 559 + 666 + 993,
    C1: 559 + 666 + 993 + 1635,
    C2: 559 + 666 + 993 + 1635 + 1808
  };

  // Authentic DELE Writing (EIE) & Speaking (EIO) tasks by target certification level
  const DELE_TASKS = {
    A2: {
      minWrite: 25,
      minSpeak: 15,
      writePrompt: '【DELE A2 书面表达 · 电子邮件】给西班牙朋友写一封简短邮件（至少 25 个西语词）：介绍你平时的一天、你喜欢吃的食物，以及本周末的计划。',
      speakPrompt: '【DELE A2 口语表达 · 个人陈述】请用西班牙语介绍你自己（至少 15 个西语词）：你的日常作息、最喜欢的城市或业余爱好，以及为什么学西班牙语。'
    },
    B1: {
      minWrite: 45,
      minSpeak: 25,
      writePrompt: '【DELE B1 书面表达 · 经历叙述】写一段短文（至少 45 个西语词）：回忆一次令你印象深刻的旅行或学习经历（请尽量用到过去时态），并说明你从中学到了什么。',
      speakPrompt: '【DELE B1 口语表达 · 观点表达】请用西班牙语谈谈（至少 25 个西语词）：你更喜欢住在繁华的大城市还是安静的小镇？请给出至少两个理由和例子。'
    },
    B2: {
      minWrite: 70,
      minSpeak: 35,
      writePrompt: '【DELE B2 书面表达 · 议论文】撰写一篇短评（至少 70 个西语词）：讨论远程办公或人工智能对现代生活的影响，要求有明确立场、至少两个论据及自然衔接词。',
      speakPrompt: '【DELE B2 口语表达 · 深度陈述】请用西班牙语阐述（至少 35 个西语词）：在现代社会学习一门外语最大的优势和挑战是什么？你建议如何克服？'
    },
    C1: {
      minWrite: 90,
      minSpeak: 45,
      writePrompt: '【DELE C1 书面表达 · 正式评论】撰写一篇结构严谨的评论（至少 90 个西语词）：分析社交媒体时代信息过载对公众判断力的影响，并提出可行对策（注意高级连接词与虚拟式运用）。',
      speakPrompt: '【DELE C1 口语表达 · 专题论证】请用西班牙语作即兴陈述（至少 45 个西语词）：在全球化背景下，如何平衡科技效率与传统文化保护？请条理清晰地论证。'
    },
    C2: {
      minWrite: 110,
      minSpeak: 55,
      writePrompt: '【DELE C2 书面表达 · 精通级论述】撰写一篇高水准论述（至少 110 个西语词）：探讨算法推荐对文化多样性与个人自主决策的深层塑造，语言需精准、凝练且具学术或评论质感。',
      speakPrompt: '【DELE C2 口语表达 · 精通级思辨】请用西班牙语作深度即兴演讲（至少 55 个西语词）：评价当代教育体系应如何重构以应对快速变化的未来社会。'
    }
  };

  function lvlRank(lv) {
    const idx = LVL_ORDER.indexOf(String(lv || '').toUpperCase());
    return idx >= 0 ? idx : 0;
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function countSpanishWords(txt) {
    return (String(txt || '').match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []).length;
  }

  function isStandaloneWord(it) {
    if (!it || it._deleted || it.kind !== '单词') return false;
    const es = String(it.es || '').trim();
    if (es.length < 2) return false;
    const latin = (es.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length;
    const cjk = (es.match(/[\u4e00-\u9fff]/g) || []).length;
    if (latin < 2 || cjk > latin) return false;
    const toks = es.replace(/[¡¿!?.,;:()[\]"'—–]/g, ' ').trim().split(/\s+/).filter(Boolean);
    return toks.length <= 3;
  }

  // ==================== 1. CERTIFIED EFFECTIVE VOCABULARY ENGINE ====================
  window.getEffectiveVocabBreakdown = function () {
    const st = (typeof state !== 'undefined' && state) ? state : {};
    const pl = LVL_ORDER.includes(String(st.placementLevel || '').toUpperCase())
      ? String(st.placementLevel).toUpperCase()
      : '';
    const base = BASELINE_BY_PLACEMENT[pl] || 0;
    const minRank = pl ? lvlRank(pl) : 0;

    const pool = (st.v21MemoryPool && typeof st.v21MemoryPool === 'object') ? st.v21MemoryPool : {};
    let newlyMastered = 0;
    let ignoredLowLevel = 0;

    Object.values(pool).forEach(it => {
      if (!isStandaloneWord(it)) return;
      const mastered = (Number(it.stage) >= 3 && !it.isMistake) || !!it.instantMastered;
      if (!mastered) return;
      const itemLv = String(it.level || 'A1').toUpperCase();
      if (pl && LVL_ORDER.includes(itemLv) && lvlRank(itemLv) < minRank) {
        ignoredLowLevel++;
      } else {
        newlyMastered++;
      }
    });

    return {
      total: base + newlyMastered,
      baseline: base,
      newlyMastered,
      ignoredLowLevel,
      placementLevel: pl
    };
  };

  window.getEffectiveVocabCount = function () {
    return window.getEffectiveVocabBreakdown().total;
  };

  // ==================== 2. OFFICIAL DELE 4-SKILL EXAM ENGINE ====================
  let exam = null; // null = Global Center overview
  let selectedTarget = 'A2';
  let timerIv = null;
  // Local Whisper mic state for Speaking (EIO)
  let examMicState = 'idle'; // 'idle' | 'listening' | 'transcribing'
  let examMediaRec = null;
  let examMediaStream = null;
  let examMediaChunks = [];
  let examMicTimerIv = null;
  let examMicStart = 0;
  let examMicCanceled = false;

  function stopExamTimer() {
    if (timerIv) { clearInterval(timerIv); timerIv = null; }
  }

  function cleanupExamMic() {
    if (examMicTimerIv) { clearInterval(examMicTimerIv); examMicTimerIv = null; }
    if (examMediaStream) {
      try { examMediaStream.getTracks().forEach(t => t.stop()); } catch (_) {}
      examMediaStream = null;
    }
    examMediaRec = null;
    examMicState = 'idle';
  }

  function cleanGloss(zh) {
    return String(zh || '').replace(/【[^】]*】/g, '').replace(/\s+/g, ' ').trim();
  }

  function collectItems(lv, kind) {
    const units = (window.V19_AULA_UNITS && window.V19_AULA_UNITS[lv]) || [];
    const out = [];
    const seen = new Set();
    units.forEach(u => {
      const arr = (u && u.pillars && u.pillars[kind]) || [];
      arr.forEach(x => {
        const es = String(x && (x.es || x.title) || '').trim();
        const zh = cleanGloss(x && (x.zh || x.explain) || '');
        if (!es || !zh || zh.length < 2 || zh.length > 48) return;
        if (/待补充|待校补|点击下方|补全西语/.test(zh)) return;
        const k = es.toLowerCase();
        if (seen.has(k)) return;
        seen.add(k);
        out.push({ es, zh, lv, kind });
      });
    });
    return out;
  }

  function buildMcQuestions(targetLvl, mode) {
    // Exam for upgrading TO targetLvl tests mastery of prerequisite level + core targetLvl
    const r = Math.max(1, lvlRank(targetLvl));
    const prevLvl = LVL_ORDER[Math.max(0, r - 1)];
    const wPrev = collectItems(prevLvl, 'words');
    const wCurr = collectItems(targetLvl, 'words');
    const cPrev = collectItems(prevLvl, 'collocs');
    const cCurr = collectItems(targetLvl, 'collocs');

    let pool = [];
    if (mode === 'CL') {
      // 3 core vocabulary + 2 collocation/phrase comprehension
      const wordsPool = [...wPrev, ...wCurr].sort(() => Math.random() - 0.5);
      const collPool = [...cPrev, ...cCurr].sort(() => Math.random() - 0.5);
      pool = [...wordsPool.slice(0, 3), ...collPool.slice(0, 2)];
      if (pool.length < 5) pool = [...pool, ...wordsPool.slice(3, 8)].slice(0, 5);
    } else {
      // CA (Listening): prefer natural phrases/collocations + spoken words
      const listenPool = [...cPrev, ...cCurr, ...wPrev, ...wCurr].sort(() => Math.random() - 0.5);
      pool = listenPool.slice(0, 5);
    }

    const allDistract = [...wPrev, ...wCurr, ...cPrev, ...cCurr];
    return pool.map((it, idx) => {
      const seenZh = new Set([it.zh]);
      const dist = [];
      let tries = 0;
      while (dist.length < 3 && tries < 240) {
        tries++;
        const cand = allDistract[Math.floor(Math.random() * allDistract.length)];
        if (!cand || seenZh.has(cand.zh) || cand.es.toLowerCase() === it.es.toLowerCase()) continue;
        seenZh.add(cand.zh);
        dist.push(cand.zh);
      }
      while (dist.length < 3) dist.push(['常见日常表达', '时间与地点状语', '动作与状态描述'][dist.length] || '其他含义');
      const options = [it.zh, ...dist].sort(() => Math.random() - 0.5);
      return {
        idx,
        mode,
        lv: it.lv,
        es: it.es,
        zh: it.zh,
        options,
        ansIdx: options.indexOf(it.zh),
        replaysLeft: 2
      };
    });
  }

  function offlineGradeProduction(answer, minWords) {
    const tokens = String(answer || '').match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || [];
    const wc = tokens.length;
    const uniq = new Set(tokens.map(t => t.toLowerCase())).size;
    if (wc < 3 || uniq < 3) {
      return {
        score: 0, maxScore: 25, wordCount: wc, minWords,
        rubric: { task: 0, coherence: 0, grammar: 0, lexicon: 0 },
        feedback: `作答字数过少（仅 ${wc} 个西语词，要求 ≥ ${minWords} 词），按 DELE 标准判 0 分。`,
        engine: 'offline-guard'
      };
    }
    const ratio = wc / Math.max(1, minWords);
    const maxCap = ratio >= 0.85 ? 25 : (ratio >= 0.6 ? 18 : 11);
    const div = uniq / Math.max(1, wc);
    const lower = String(answer).toLowerCase();
    const conn = ['porque', 'pero', 'además', 'también', 'cuando', 'aunque', 'sin embargo', 'primero', 'luego', 'después', 'por eso', 'creo que', 'me gusta'].filter(k => lower.includes(k)).length;
    const tS = Math.min(7, Math.round(Math.min(1, ratio) * 6 + (wc >= minWords ? 1 : 0)));
    const cS = Math.min(6, 2 + Math.min(4, conn + (/[.,]/.test(answer) ? 1 : 0)));
    const gS = Math.min(6, Math.round(Math.min(1, ratio) * 4.5 + (div >= 0.6 ? 1.5 : 0.5)));
    const lS = Math.min(6, Math.round(Math.min(1, uniq / Math.max(8, minWords * 0.7)) * 6));
    const score = Math.min(maxCap, tS + cS + gS + lS);
    return {
      score, maxScore: 25, wordCount: wc, minWords,
      rubric: { task: tS, coherence: cS, grammar: gS, lexicon: lS },
      feedback: `离线 DELE 量表评分：词数 ${wc}/${minWords}，词汇多样性 ${Math.round(div * 100)}%，衔接词 ${conn} 处。`,
      engine: 'offline-rubric'
    };
  }

  function ensureModalRoot() {
    let el = document.getElementById('v22-placement-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v22-placement-modal';
      el.className = 'fixed inset-0 z-[120] hidden items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto';
      document.body.appendChild(el);
    }
    return el;
  }

  window.closeAdaptivePlacementModal = function () {
    stopExamTimer();
    cleanupExamMic();
    const el = document.getElementById('v22-placement-modal');
    if (el) { el.classList.add('hidden'); el.classList.remove('flex'); }
  };

  window.applyPlacementResult = function (lv) {
    if (typeof state === 'undefined') return;
    const valid = LVL_ORDER.includes(lv) ? lv : '';
    state.placementLevel = valid === 'A1' ? '' : valid;
    state.placementUpdatedAt = Date.now();
    if (valid && valid !== 'A1') state.activeLevel = valid;
    if (typeof saveState === 'function') saveState();
    if (typeof window.refreshUnifiedSystemUI === 'function') window.refreshUnifiedSystemUI();
    if (typeof window.renderV19Path === 'function') window.renderV19Path();
    if (typeof window.renderUnifiedMemoryTab === 'function') window.renderUnifiedMemoryTab();
    if (typeof window.updateAllUI === 'function') window.updateAllUI();
    window.closeAdaptivePlacementModal();
    if (typeof window.showXpFloat === 'function') {
      const bk = window.getEffectiveVocabBreakdown();
      window.showXpFloat(valid && valid !== 'A1'
        ? `🏆 DELE ${valid} 认证生效！基线词汇 ${bk.baseline} 词，低阶课自动「定级免修」`
        : '🔄 已恢复零基础起点 (A1)');
    }
  };

  window._selectDeleTarget = function (lv) {
    if (DELE_TASKS[lv]) {
      selectedTarget = lv;
      renderModal();
    }
  };

  function startMcTimer() {
    stopExamTimer();
    timerIv = setInterval(() => {
      if (!exam || (exam.stage !== 'CL' && exam.stage !== 'CA') || exam.answered !== null) {
        stopExamTimer();
        return;
      }
      exam.secLeft = Math.max(0, exam.secLeft - 1);
      const tEl = document.getElementById('v22-pl-timer');
      if (tEl) tEl.textContent = `⏱️ ${exam.secLeft}s`;
      if (exam.secLeft <= 0) {
        stopExamTimer();
        window._answerDeleMc(-1);
      }
    }, 1000);
  }

  function playCurrentListening(isReplay) {
    if (!exam || exam.stage !== 'CA') return;
    const q = exam.caQs[exam.qIdx];
    if (!q) return;
    if (isReplay) {
      if (q.replaysLeft <= 0) return;
      q.replaysLeft--;
      const btn = document.getElementById('v22-ca-replay-btn');
      if (btn) {
        btn.textContent = q.replaysLeft > 0 ? `🔊 重听音频（剩 ${q.replaysLeft} 次）` : '🔇 重听次数已用完';
        if (q.replaysLeft <= 0) btn.disabled = true;
      }
    }
    if (typeof window.speakES === 'function') {
      try { window.speakES(q.es); } catch (_) {}
    }
  }
  window._playDeleListening = () => playCurrentListening(true);

  window._startDeleExam = function (targetLv) {
    const lv = DELE_TASKS[targetLv] ? targetLv : selectedTarget;
    selectedTarget = lv;
    const clQs = buildMcQuestions(lv, 'CL');
    const caQs = buildMcQuestions(lv, 'CA');
    if (clQs.length < 5 || caQs.length < 5) {
      if (typeof window.showXpFloat === 'function') window.showXpFloat('课程语料正在加载，请稍候重试');
      return;
    }
    exam = {
      targetLvl: lv,
      stage: 'CL', // 'CL' -> 'CA' -> 'EIE' -> 'EIO' -> 'REPORT'
      qIdx: 0,
      secLeft: 15,
      answered: null,
      clQs,
      caQs,
      clScore: 0,
      caScore: 0,
      eieRes: null,
      eioRes: null,
      writeDraft: '',
      speakDraft: '',
      grading: false
    };
    renderModal();
    startMcTimer();
  };

  window._answerDeleMc = function (idx) {
    if (!exam || (exam.stage !== 'CL' && exam.stage !== 'CA') || exam.answered !== null) return;
    stopExamTimer();
    const arr = exam.stage === 'CL' ? exam.clQs : exam.caQs;
    const q = arr[exam.qIdx];
    const ok = idx === q.ansIdx;
    exam.answered = idx;
    if (ok) {
      if (exam.stage === 'CL') exam.clScore += 5;
      else exam.caScore += 5;
    }
    renderModal();
  };

  window._nextDeleStep = function () {
    if (!exam) return;
    stopExamTimer();
    if (exam.stage === 'CL') {
      if (exam.qIdx + 1 < exam.clQs.length) {
        exam.qIdx++;
        exam.answered = null;
        exam.secLeft = 15;
        renderModal();
        startMcTimer();
      } else {
        exam.stage = 'CA';
        exam.qIdx = 0;
        exam.answered = null;
        exam.secLeft = 18;
        renderModal();
        startMcTimer();
        setTimeout(() => playCurrentListening(false), 260);
      }
      return;
    }
    if (exam.stage === 'CA') {
      if (exam.qIdx + 1 < exam.caQs.length) {
        exam.qIdx++;
        exam.answered = null;
        exam.secLeft = 18;
        renderModal();
        startMcTimer();
        setTimeout(() => playCurrentListening(false), 260);
      } else {
        exam.stage = 'EIE';
        renderModal();
      }
      return;
    }
    if (exam.stage === 'EIE' && exam.eieRes) {
      exam.stage = 'EIO';
      renderModal();
      return;
    }
    if (exam.stage === 'EIO' && exam.eioRes) {
      finalizeDeleReport();
    }
  };

  window._submitDeleProduction = async function (skill) {
    if (!exam || exam.grading) return;
    const isWrite = skill === 'writing';
    const ta = document.getElementById(isWrite ? 'v22-eie-input' : 'v22-eio-input');
    const txt = ((ta && ta.value) || '').trim();
    if (isWrite) exam.writeDraft = txt;
    else exam.speakDraft = txt;
    const task = DELE_TASKS[exam.targetLvl] || DELE_TASKS.A2;
    const minW = isWrite ? task.minWrite : task.minSpeak;
    const promptTxt = isWrite ? task.writePrompt : task.speakPrompt;

    exam.grading = true;
    renderModal();

    let result = null;
    try {
      const r = await fetch('/api/exam/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill,
          targetLevel: exam.targetLvl,
          prompt: promptTxt,
          answer: txt,
          minWords: minW
        })
      });
      if (r.ok) result = await r.json();
    } catch (_) {}
    if (!result || typeof result.score !== 'number') {
      result = offlineGradeProduction(txt, minW);
    }

    if (isWrite) exam.eieRes = result;
    else exam.eioRes = result;
    exam.grading = false;
    renderModal();
  };

  // Speaking (EIO) local Whisper recording button
  window._toggleDeleSpeakMic = async function () {
    if (examMicState === 'transcribing') return;
    if (examMicState === 'listening') {
      examMicCanceled = false;
      if (examMediaRec && examMediaRec.state !== 'inactive') {
        try { examMediaRec.stop(); } catch (_) {}
      }
      return;
    }
    const hint = document.getElementById('v22-eio-mic-hint');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      if (hint) hint.textContent = '⚠️ 当前环境不支持录音，请直接在下方文本框输入你的口语作答。';
      return;
    }
    try {
      examMediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      examMediaChunks = [];
      examMicCanceled = false;
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
        : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
        : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : ''));
      examMediaRec = mime ? new MediaRecorder(examMediaStream, { mimeType: mime }) : new MediaRecorder(examMediaStream);
      examMediaRec.ondataavailable = ev => { if (ev.data && ev.data.size > 0) examMediaChunks.push(ev.data); };
      examMediaRec.onstop = async () => {
        const chunks = examMediaChunks.slice();
        const usedMime = (examMediaRec && examMediaRec.mimeType) || mime || 'audio/webm';
        cleanupExamMic();
        if (examMicCanceled || !chunks.length) {
          renderModal();
          return;
        }
        examMicState = 'transcribing';
        renderModal();
        try {
          const blob = new Blob(chunks, { type: usedMime });
          const r = await fetch('/api/oral/stt', { method: 'POST', headers: { 'Content-Type': usedMime }, body: blob });
          const d = await r.json();
          if (d && d.ok && d.text) {
            exam.speakDraft = ((exam.speakDraft ? exam.speakDraft + ' ' : '') + d.text).trim();
          } else if (typeof window.showXpFloat === 'function') {
            window.showXpFloat('未识别到清晰西语语音，请靠近麦克风重试或直接输入');
          }
        } catch (_) {
          if (typeof window.showXpFloat === 'function') window.showXpFloat('本机离线识别服务暂不可用，可直接文字输入口语作答');
        } finally {
          examMicState = 'idle';
          renderModal();
        }
      };
      examMediaRec.start();
      examMicStart = Date.now();
      examMicState = 'listening';
      renderModal();
      examMicTimerIv = setInterval(() => {
        const btn = document.getElementById('v22-eio-mic-btn');
        if (btn && examMicState === 'listening') {
          const sec = Math.floor((Date.now() - examMicStart) / 1000);
          btn.textContent = `🔴 正在录音 ${sec}s（点此结束并转写）`;
        }
      }, 500);
    } catch (_) {
      cleanupExamMic();
      if (hint) hint.textContent = '⚠️ 未获取到麦克风权限，可直接在下方输入框完成口语作答。';
    }
  };

  window._cancelDeleSpeakMic = function () {
    examMicCanceled = true;
    if (examMediaRec && examMediaRec.state !== 'inactive') {
      try { examMediaRec.stop(); } catch (_) {}
    }
    cleanupExamMic();
    renderModal();
  };

  function finalizeDeleReport() {
    const cl = exam.clScore;
    const ca = exam.caScore;
    const eie = Number(exam.eieRes && exam.eieRes.score) || 0;
    const eio = Number(exam.eioRes && exam.eioRes.score) || 0;
    const g1 = cl + eie; // Grupo 1: Reading + Writing (max 50, pass >= 30)
    const g2 = ca + eio; // Grupo 2: Listening + Speaking (max 50, pass >= 30)
    const apto = (g1 >= 30 && g2 >= 30);

    const record = {
      ts: Date.now(),
      targetLvl: exam.targetLvl,
      cl, eie, ca, eio, g1, g2,
      total: g1 + g2,
      apto
    };
    exam.report = record;
    exam.stage = 'REPORT';

    if (typeof state !== 'undefined') {
      if (!Array.isArray(state.deleExams)) state.deleExams = [];
      state.deleExams.unshift(record);
      state.deleExams = state.deleExams.slice(0, 30);
      if (apto) {
        state.xp = (Number(state.xp) || 0) + 120;
        state.xpUpdatedAt = Date.now();
      }
      if (typeof saveState === 'function') saveState();
      if (typeof updateAllUI === 'function') updateAllUI();
    }
    renderModal();
  }

  function renderModal() {
    const el = ensureModalRoot();
    el.classList.remove('hidden');
    el.classList.add('flex');

    const bk = window.getEffectiveVocabBreakdown();
    const prof = typeof window.getUnifiedSpanishProfile === 'function'
      ? window.getUnifiedSpanishProfile()
      : { cefrLevel: bk.placementLevel || 'A1', effVocab: bk.total, validOralMissions: 0 };

    // ==================== VIEW 0: SOFTWARE-LEVEL GLOBAL ADAPTIVE & DELE EXAM CENTER ====================
    if (!exam) {
      const minW = { A1: 4, A2: 6, B1: 10, B2: 12, C1: 14, C2: 14 }[prof.cefrLevel] || 4;
      const exams = (typeof state !== 'undefined' && Array.isArray(state.deleExams)) ? state.deleExams : [];
      const latest = exams[0] || null;
      const curRank = lvlRank(prof.cefrLevel);

      el.innerHTML = `
        <div class="w-full max-w-xl rounded-3xl bg-[var(--card)] border border-[var(--border)] p-5 space-y-4 shadow-2xl my-auto">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">GLOBAL ADAPTIVE ENGINE · 软件顶层全站打通</div>
              <h3 class="text-lg font-black mt-0.5">🧭 全站自适应能力 & DELE 升级/跳级考</h3>
            </div>
            <button type="button" onclick="window.closeAdaptivePlacementModal()" class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold cursor-pointer">✕</button>
          </div>

          <div class="grid grid-cols-3 gap-2 text-center text-xs">
            <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
              <div class="text-[10px] text-[var(--muted-foreground)]">全站自适应等级</div>
              <div class="text-xl font-black text-[var(--primary)] mt-0.5">${esc(prof.cefrLevel)}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
              <div class="text-[10px] text-[var(--muted-foreground)]">有效掌握词汇</div>
              <div class="text-xl font-black text-emerald-500 mt-0.5">${bk.total}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
              <div class="text-[10px] text-[var(--muted-foreground)]">有效口语达标</div>
              <div class="text-xl font-black mt-0.5">${prof.validOralMissions || 0} 次</div>
            </div>
          </div>

          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs space-y-2 leading-relaxed">
            <div class="font-extrabold">🏛️ 严格采用塞万提斯学院官方 DELE 100 分双组及格制（全站 5 大模块统一打通）：</div>
            <div class="grid grid-cols-2 gap-2 text-[11px]">
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="font-black text-[var(--primary)]">Grupo 1 · 读写组（50 分）</div>
                <div class="text-[var(--muted-foreground)] mt-0.5">📖 阅读词句 25 + ✍️ 书面表达 25<br><strong>需 ≥ 30 / 50 合格</strong></div>
              </div>
              <div class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div class="font-black text-emerald-500">Grupo 2 · 听说组（50 分）</div>
                <div class="text-[var(--muted-foreground)] mt-0.5">🎧 听力理解 25 + 🎙️ 口语表达 25<br><strong>需 ≥ 30 / 50 合格</strong></div>
              </div>
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)]">
              • <strong>仅两组同时 ≥ 30 分判 APTO 通过</strong>，全站自动认证该级：低阶闯关标为「定级免修」、有效词汇按该级基线起算（防刷低阶词）、口语陪练自动匹配 ${esc(prof.cefrLevel)}（≥${minW}词/句）、《口袋西语》同步读取统一词汇门槛。
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-extrabold">🎯 选择报考目标级别（升级考 / 跨级跳级考）：</div>
            <div class="grid grid-cols-5 gap-1.5 text-xs">
              ${['A2', 'B1', 'B2', 'C1', 'C2'].map(lv => {
                const isNext = lvlRank(lv) === curRank + 1;
                const active = selectedTarget === lv;
                return `<button type="button" onclick="window._selectDeleTarget('${lv}')"
                  class="py-2 px-1 rounded-xl border font-black cursor-pointer transition text-center ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)]'}">
                  <div>${lv}</div>
                  <div class="text-[9px] font-normal opacity-80">${isNext ? '升级考' : (lvlRank(lv) > curRank + 1 ? '跳级考' : '重测')}</div>
                </button>`;
              }).join('')}
            </div>
          </div>

          ${latest ? `
            <div class="px-3 py-2 rounded-xl bg-[var(--content)] border border-[var(--border)] text-[11px] flex items-center justify-between gap-2">
              <span>最近 DELE ${esc(latest.targetLvl)} 成绩：读写 ${latest.g1}/50 · 听说 ${latest.g2}/50</span>
              <span class="font-black ${latest.apto ? 'text-emerald-500' : 'text-amber-500'}">${latest.apto ? '🏆 APTO 通过' : '⚠️ NO APTO'}</span>
            </div>
          ` : ''}

          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="window._startDeleExam('${selectedTarget}')" class="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm cursor-pointer">
              🚀 开始 DELE ${selectedTarget} 四项官方升级/跳级考
            </button>
            ${bk.placementLevel ? `
              <button type="button" onclick="window.applyPlacementResult('A1')" class="px-4 py-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold cursor-pointer">
                🔄 重置 A1
              </button>
            ` : ''}
          </div>
        </div>
      `;
      return;
    }

    // Progress stepper header for all 4 active exam stages
    const stages = [
      { k: 'CL', label: '1.阅读25' },
      { k: 'CA', label: '2.听力25' },
      { k: 'EIE', label: '3.写作25' },
      { k: 'EIO', label: '4.口语25' }
    ];
    const stepBar = `
      <div class="grid grid-cols-4 gap-1 text-[10px] font-bold">
        ${stages.map(st => {
          const cur = exam.stage === st.k;
          return `<div class="py-1 px-1.5 rounded-lg text-center border ${cur ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)] text-[var(--muted-foreground)]'}">${st.label}</div>`;
        }).join('')}
      </div>
    `;

    // ==================== STAGE 1 & 2: READING (CL) & LISTENING (CA) ====================
    if (exam.stage === 'CL' || exam.stage === 'CA') {
      const isListen = exam.stage === 'CA';
      const arr = isListen ? exam.caQs : exam.clQs;
      const q = arr[exam.qIdx];
      const ok = exam.answered === q.ansIdx;
      el.innerHTML = `
        <div class="w-full max-w-xl rounded-3xl bg-[var(--card)] border border-[var(--border)] p-5 space-y-4 shadow-2xl my-auto">
          <div class="flex items-center justify-between text-xs">
            <span class="font-black text-[var(--primary)]">DELE ${exam.targetLvl} · ${isListen ? '🎧 听力理解 CA' : '📖 阅读与词句 CL'}（${exam.qIdx + 1}/${arr.length}）</span>
            <div class="flex items-center gap-2">
              <span id="v22-pl-timer" class="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 font-black">⏱️ ${exam.secLeft}s</span>
              <button type="button" onclick="window.closeAdaptivePlacementModal()" class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">退出</button>
            </div>
          </div>
          ${stepBar}
          <div class="p-4 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-center space-y-2">
            ${isListen ? `
              <div class="text-[11px] text-[var(--muted-foreground)]">盲听西语语音，选出最准确的中文含义（作答后展示原文）</div>
              <button id="v22-ca-replay-btn" type="button" onclick="window._playDeleListening()" ${q.replaysLeft <= 0 ? 'disabled' : ''}
                class="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-xs cursor-pointer">
                🔊 ${q.replaysLeft > 0 ? `播放/重听音频（剩 ${q.replaysLeft} 次）` : '重听次数已用完'}
              </button>
              ${exam.answered !== null ? `<div class="text-base font-black g-es pt-1 text-[var(--primary)]">${esc(q.es)}</div>` : ''}
            ` : `
              <div class="text-[11px] text-[var(--muted-foreground)]">阅读西语词句，选出最准确的中文释义（每题 5 分）</div>
              <div class="text-xl font-black g-es">${esc(q.es)}</div>
            `}
          </div>
          <div class="grid grid-cols-1 gap-2">
            ${q.options.map((opt, idx) => {
              let cls = 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)]';
              if (exam.answered !== null) {
                if (idx === q.ansIdx) cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300';
                else if (idx === exam.answered) cls = 'bg-red-500/20 border-red-500 text-red-300';
              }
              return `<button type="button" ${exam.answered !== null ? 'disabled' : ''} onclick="window._answerDeleMc(${idx})" class="w-full p-3 rounded-2xl border text-left text-sm font-bold cursor-pointer transition ${cls}">
                <span class="opacity-60 mr-2">${String.fromCharCode(65 + idx)}.</span>${esc(opt)}
              </button>`;
            }).join('')}
          </div>
          ${exam.answered !== null ? `
            <div class="flex items-center justify-between gap-2 pt-1">
              <span class="text-xs font-bold ${ok ? 'text-emerald-400' : 'text-amber-400'}">
                ${ok ? '✅ 正确 +5 分！' : `❌ 正解：${esc(q.zh)}`}
              </span>
              <button type="button" onclick="window._nextDeleStep()" class="px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-xs cursor-pointer">
                ${exam.qIdx + 1 < arr.length ? '下一题 →' : (isListen ? '进入 3. 书面表达 →' : '进入 2. 听力理解 →')}
              </button>
            </div>
          ` : ''}
        </div>
      `;
      return;
    }

    // ==================== STAGE 3 & 4: WRITING (EIE) & SPEAKING (EIO) ====================
    if (exam.stage === 'EIE' || exam.stage === 'EIO') {
      const isWrite = exam.stage === 'EIE';
      const task = DELE_TASKS[exam.targetLvl] || DELE_TASKS.A2;
      const minW = isWrite ? task.minWrite : task.minSpeak;
      const promptTxt = isWrite ? task.writePrompt : task.speakPrompt;
      const draft = isWrite ? exam.writeDraft : exam.speakDraft;
      const res = isWrite ? exam.eieRes : exam.eioRes;
      const wc = countSpanishWords(draft);

      el.innerHTML = `
        <div class="w-full max-w-xl rounded-3xl bg-[var(--card)] border border-[var(--border)] p-5 space-y-4 shadow-2xl my-auto">
          <div class="flex items-center justify-between text-xs">
            <span class="font-black text-[var(--primary)]">DELE ${exam.targetLvl} · ${isWrite ? '✍️ 书面表达 EIE（25 分）' : '🎙️ 口语表达 EIO（25 分）'}</span>
            <button type="button" onclick="window.closeAdaptivePlacementModal()" class="px-2 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] font-bold cursor-pointer">退出</button>
          </div>
          ${stepBar}
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs leading-relaxed">
            ${esc(promptTxt)}
          </div>

          ${!isWrite ? `
            <div class="flex flex-wrap items-center gap-2">
              <button id="v22-eio-mic-btn" type="button" onclick="window._toggleDeleSpeakMic()" ${examMicState === 'transcribing' || exam.grading ? 'disabled' : ''}
                class="px-4 py-2.5 rounded-2xl font-black text-xs cursor-pointer ${examMicState === 'listening' ? 'bg-red-600 text-white' : 'bg-[var(--primary)] text-[var(--primary-foreground)]'}">
                ${examMicState === 'listening' ? '🔴 正在录音（点此结束并转写）' : (examMicState === 'transcribing' ? '⏳ 本机 Whisper 识别中…' : '🎙️ 点击开始西语口语录音')}
              </button>
              ${examMicState === 'listening' ? `<button type="button" onclick="window._cancelDeleSpeakMic()" class="px-3 py-2.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold cursor-pointer">✕ 取消</button>` : ''}
              <span id="v22-eio-mic-hint" class="text-[11px] text-[var(--muted-foreground)]">录音后自动转写到下方（也可手动微调或直接输入）</span>
            </div>
          ` : ''}

          <div class="space-y-1.5">
            <textarea id="${isWrite ? 'v22-eie-input' : 'v22-eio-input'}" rows="5"
              oninput="const n=(this.value.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g)||[]).length;const c=document.getElementById('v22-wc-pill');if(c)c.textContent='当前西语词数：'+n+' / 要求 ≥ ${minW} 词';"
              placeholder="${isWrite ? '请用西班牙语作答（至少 ' + minW + ' 个西语词）…' : '点击上方「🎙️ 开始西语口语录音」自动转写，或在此直接输入你的口语陈述（至少 ' + minW + ' 个西语词）…'}"
              class="w-full p-3.5 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-sm g-es focus:outline-none focus:border-[var(--primary)]">${esc(draft)}</textarea>
            <div class="flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
              <span id="v22-wc-pill">当前西语词数：${wc} / 要求 ≥ ${minW} 词</span>
              <span>DELE 考官量表：任务 7 · 连贯 6 · 语法 6 · 词汇 6</span>
            </div>
          </div>

          ${res ? `
            <div class="p-3.5 rounded-2xl bg-[var(--content)] border ${res.score >= 15 ? 'border-emerald-500/50' : 'border-amber-500/50'} space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <strong class="text-sm ${res.score >= 15 ? 'text-emerald-400' : 'text-amber-400'}">本项得分：${res.score} / 25 分</strong>
                <span class="text-[10px] text-[var(--muted-foreground)]">任务 ${res.rubric.task}/7 · 连贯 ${res.rubric.coherence}/6 · 语法 ${res.rubric.grammar}/6 · 词汇 ${res.rubric.lexicon}/6</span>
              </div>
              <div class="leading-relaxed">${esc(res.feedback)}</div>
            </div>
          ` : ''}

          <div class="flex gap-2">
            ${!res ? `
              <button type="button" onclick="window._submitDeleProduction('${isWrite ? 'writing' : 'speaking'}')" ${exam.grading ? 'disabled' : ''}
                class="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm cursor-pointer">
                ${exam.grading ? '⏳ DELE 考官正在按官方四维量表批改…' : `📤 提交${isWrite ? '书面表达' : '口语表达'}评分`}
              </button>
            ` : `
              <button type="button" onclick="window._nextDeleStep()" class="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm cursor-pointer">
                ${isWrite ? '进入 4. 口语表达 (EIO) →' : '📊 生成 DELE 官方成绩单 →'}
              </button>
            `}
          </div>
        </div>
      `;
      return;
    }

    // ==================== STAGE 5: OFFICIAL DELE APTO / NO APTO REPORT ====================
    const r = exam.report;
    const baseV = BASELINE_BY_PLACEMENT[r.targetLvl] || 0;
    const g1Ok = r.g1 >= 30;
    const g2Ok = r.g2 >= 30;
    el.innerHTML = `
      <div class="w-full max-w-xl rounded-3xl bg-[var(--card)] border border-[var(--border)] p-5 space-y-4 shadow-2xl my-auto">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">OFFICIAL DELE SCORE REPORT</div>
            <h3 class="text-lg font-black mt-0.5">🏛️ DELE ${esc(r.targetLvl)} 官方四项测评成绩单</h3>
          </div>
          <button type="button" onclick="window.closeAdaptivePlacementModal()" class="px-2.5 py-1 rounded-xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold cursor-pointer">✕</button>
        </div>

        <div class="p-4 rounded-2xl border text-center space-y-1.5 ${r.apto ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-amber-500/10 border-amber-500/50'}">
          <div class="text-3xl font-black ${r.apto ? 'text-emerald-400' : 'text-amber-400'}">${r.apto ? '🏆 APTO · 通过升级认证！' : '⚠️ NO APTO · 暂未达到升级线'}</div>
          <div class="text-xs font-bold">总分 ${r.total} / 100 · 官方规则：Grupo 1 与 Grupo 2 均需 ≥ 30 / 50</div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border ${g1Ok ? 'border-emerald-500/40' : 'border-red-500/40'} space-y-1.5">
            <div class="flex items-center justify-between font-black">
              <span>Grupo 1 · 读写组</span>
              <span class="${g1Ok ? 'text-emerald-400' : 'text-red-400'}">${r.g1} / 50 ${g1Ok ? '✓' : '✗'}</span>
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)]">📖 阅读与词句 (CL)：<strong>${r.cl}</strong> / 25</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">✍️ 书面表达 (EIE)：<strong>${r.eie}</strong> / 25</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-[var(--content)] border ${g2Ok ? 'border-emerald-500/40' : 'border-red-500/40'} space-y-1.5">
            <div class="flex items-center justify-between font-black">
              <span>Grupo 2 · 听说组</span>
              <span class="${g2Ok ? 'text-emerald-400' : 'text-red-400'}">${r.g2} / 50 ${g2Ok ? '✓' : '✗'}</span>
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)]">🎧 听力理解 (CA)：<strong>${r.ca}</strong> / 25</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">🎙️ 口语表达 (EIO)：<strong>${r.eio}</strong> / 25</div>
          </div>
        </div>

        <div class="text-xs text-[var(--muted-foreground)] leading-relaxed p-3 rounded-2xl bg-[var(--content)] border border-[var(--border)]">
          ${r.apto
            ? `恭喜！你已全面通过 DELE ${esc(r.targetLvl)} 听说读写四项测评（+120 经验）。点击下方立即生效：低阶课自动标为「定级免修」，全站有效词汇按 <strong>${baseV} 词</strong>起点起算，并同步至《口袋西语》！`
            : `诊断建议：${!g1Ok ? `读写组差 ${30 - r.g1} 分（建议加强「每日记忆」与「闯关」阅读写作）` : ''}${!g1Ok && !g2Ok ? '；' : ''}${!g2Ok ? `听说组差 ${30 - r.g2} 分（建议加强「口语陪练」与「超级数字盲听」）` : ''}。补强短板后可随时重新参加 DELE ${esc(r.targetLvl)} 升级考！`}
        </div>

        <div class="flex gap-2">
          ${r.apto ? `
            <button type="button" onclick="window.applyPlacementResult('${r.targetLvl}')" class="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm cursor-pointer">
              ✅ 应用 DELE ${esc(r.targetLvl)} 全站认证（基线 ${baseV} 词）
            </button>
          ` : `
            <button type="button" onclick="window._startDeleExam('${r.targetLvl}')" class="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] font-black text-sm cursor-pointer">
              🔄 重新挑战 DELE ${esc(r.targetLvl)}
            </button>
          `}
          <button type="button" onclick="window.openAdaptivePlacementModal()" class="px-4 py-3 rounded-2xl bg-[var(--content)] border border-[var(--border)] text-xs font-bold cursor-pointer">
            返回中心
          </button>
        </div>
      </div>
    `;
  }

  window.openAdaptivePlacementModal = function () {
    exam = null;
    stopExamTimer();
    cleanupExamMic();
    const prof = typeof window.getUnifiedSpanishProfile === 'function' ? window.getUnifiedSpanishProfile() : { cefrLevel: 'A1' };
    const nextIdx = Math.min(LVL_ORDER.length - 1, Math.max(1, lvlRank(prof.cefrLevel) + 1));
    selectedTarget = LVL_ORDER[nextIdx];
    renderModal();
  };
})();
