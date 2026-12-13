// ==================== V14 UNIVERSAL ANTI-AI <=10s COUNTDOWN & TAB-SWITCH GUARD ====================
// Prevents friends/players from switching to AI/translators to look up answers:
// - Hard max cap: 10.0 seconds on EVERY quiz/game question (never > 10s!)
// - Auto-reveals the correct answer & triggers penalty the instant time hits 0.0s
// - Tab-switch / backgrounding guard: switching away mid-question triggers instant timeout!

(function () {
  let activeIv = null;
  let activeHostId = null;
  let activeStartTs = 0;
  let activeLimitSec = 10;
  let activeOnTimeout = null;
  let activeFired = false;
  let leftTabTs = 0;

  function stop() {
    if (activeIv) { clearInterval(activeIv); activeIv = null; }
    activeOnTimeout = null;
    activeHostId = null;
    activeFired = true;
    leftTabTs = 0;
  }

  function triggerTimeout(reason) {
    if (activeFired) return;
    activeFired = true;
    const cb = activeOnTimeout;
    const hostId = activeHostId;
    stop();
    if (hostId) {
      const bar = document.getElementById('antiai-bar-' + hostId);
      const txt = document.getElementById('antiai-txt-' + hostId);
      if (bar) { bar.style.width = '0%'; bar.style.background = '#dc2626'; }
      if (txt) {
        txt.textContent = reason === 'tab' ? '🚨 切屏判超时！' : '⏰ 0.0s 超时！';
        txt.style.color = '#dc2626';
      }
    }
    if (typeof cb === 'function') {
      try { cb(reason || 'time'); } catch (e) {}
    }
  }

  // Detect tab-switching / leaving app to ask AI mid-question!
  document.addEventListener('visibilitychange', () => {
    if (!activeIv || activeFired) return;
    if (document.hidden) {
      leftTabTs = Date.now();
    } else if (leftTabTs > 0 && (Date.now() - leftTabTs) >= 900) {
      triggerTimeout('tab');
    }
  });

  function start(hostElId, limitSec, onTimeout, labelText) {
    stop();
    const host = document.getElementById(hostElId);
    if (!host) return;
    // Comfortable human-paced countdown for non-Pocket-Spanish games:
    // Minimum 15.0s (never 5s!), 20-25s for sentence building/matching/listening!
    const raw = Number(limitSec) || 15.0;
    const isComplex = /puzzle|pz|memory|match|listen|quiz|tower|mine|num/i.test(hostElId || '');
    const cap = Math.max(isComplex ? 20.0 : 15.0, Math.min(45.0, raw < 12 ? raw * 2.2 : raw));
    activeHostId = hostElId;
    activeLimitSec = cap;
    activeStartTs = performance.now();
    activeOnTimeout = onTimeout;
    activeFired = false;
    leftTabTs = 0;

    // Remove stale timer widget if already inside host
    const oldW = document.getElementById('antiai-wrap-' + hostElId);
    if (oldW) oldW.remove();

    const wrap = document.createElement('div');
    wrap.id = 'antiai-wrap-' + hostElId;
    wrap.className = 'mb-2.5 p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1 text-[11px]';
    wrap.innerHTML = `
      <div class="flex items-center justify-between gap-2 font-black">
        <span class="text-[var(--muted-foreground)]">⏱️ 专注限时 · ${Math.round(cap)}秒作答</span>
        <span id="antiai-txt-${hostElId}" class="font-mono text-xs text-[#16a34a]">⏱️ ${cap.toFixed(1)}s</span>
      </div>
      <div class="h-1.5 rounded-full bg-[var(--content)] overflow-hidden">
        <div id="antiai-bar-${hostElId}" class="h-full bg-[#16a34a] transition-all duration-75" style="width:100%"></div>
      </div>
    `;
    host.insertBefore(wrap, host.firstChild);

    activeIv = setInterval(() => {
      // Auto-stop if host was unmounted or hidden (user switched tab/panel)
      const h = document.getElementById(hostElId);
      if (!h || h.offsetParent === null) { stop(); return; }
      const elap = (performance.now() - activeStartTs) / 1000;
      const rem = Math.max(0, activeLimitSec - elap);
      const pct = Math.max(0, Math.round((rem / activeLimitSec) * 100));
      const bar = document.getElementById('antiai-bar-' + hostElId);
      const txt = document.getElementById('antiai-txt-' + hostElId);
      if (bar) {
        bar.style.width = pct + '%';
        bar.style.background = rem <= 2.5 ? '#dc2626' : rem <= 5.0 ? '#f59e0b' : '#16a34a';
      }
      if (txt) {
        txt.textContent = `⏱️ ${rem.toFixed(1)}s`;
        txt.style.color = rem <= 2.5 ? '#dc2626' : rem <= 5.0 ? '#d97706' : '#16a34a';
      }
      if (rem <= 0) {
        triggerTimeout('time');
      }
    }, 65);
  }

  function escH(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escJ(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' '); }

  // Manual Wrong-Answer Review Gate: NEVER auto-skip wrong answers!
  // Pauses countdown, displays full Spanish explanation, and ONLY advances + restarts timer when user clicks!
  function showWrongReview(info, onContinue) {
    stop();
    let modal = document.getElementById('antiai-wrong-review-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'antiai-wrong-review-modal';
      modal.className = 'fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm flex items-center justify-center p-3';
      document.body.appendChild(modal);
    }
    const qTxt = info.q || '';
    const chosen = info.chosen || '（答错/超时）';
    const ans = info.ans || '';
    const exp = info.exp || '请牢记这条西语表达，下次一定秒答！';
    const tts = info.tts || ans;
    window._antiaiReviewContinue = () => {
      modal.classList.add('hidden');
      window._antiaiReviewContinue = null;
      if (typeof onContinue === 'function') onContinue();
    };
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="bg-[#fff7ed] border-2 border-[#ea580c] rounded-3xl max-w-md w-full p-4 sm:p-5 space-y-3 shadow-2xl text-xs anim-pop">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-full bg-[#dc2626] text-white font-black">📖 错题精讲 · 计时已暂停</span>
          ${tts ? `<button type="button" onclick="speakES('${escJ(tts)}')" class="px-3 py-1 rounded-xl bg-[var(--primary)] text-white font-black cursor-pointer">🔊 朗读正解</button>` : ''}
        </div>
        <div onclick="window._antiaiReviewContinue && window._antiaiReviewContinue()" class="p-3.5 rounded-2xl bg-white border border-[#fdba74] space-y-2 cursor-pointer hover:border-[#ea580c]">
          ${qTxt ? `<div class="font-bold text-[var(--muted-foreground)]">${escH(qTxt)}</div>` : ''}
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-lg bg-[#fee2e2] text-[#b91c1c] font-bold">❌ 你的选择：${escH(chosen)}</span>
            <span class="px-2 py-0.5 rounded-lg bg-[#dcfce7] text-[#15803d] font-black">✅ 正确答案：${escH(ans)}</span>
          </div>
          <div class="p-2.5 rounded-xl bg-[#fefce8] border border-[#fde047] text-[var(--foreground)] leading-relaxed">
            <strong>💡 详细解析（点击解析卡片或下方按钮进入下一题）：</strong><br/>${escH(exp)}
          </div>
        </div>
        <button type="button" onclick="window._antiaiReviewContinue && window._antiaiReviewContinue()" class="w-full py-3 rounded-2xl duo-btn font-black text-sm cursor-pointer shadow-md">✅ 我看懂解析了，点击进入下一题（开始计时） →</button>
      </div>
    `;
  }

  window.AntiAiTimer = { start, stop, showWrongReview };
})();
