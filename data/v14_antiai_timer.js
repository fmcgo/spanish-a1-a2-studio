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
    // Strict hard cap: NEVER more than 10.0 seconds!
    const cap = Math.min(10.0, Math.max(4.0, Number(limitSec) || 10.0));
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
        <span class="text-[var(--muted-foreground)]">🛡️ 防AI限时 · ${labelText || `≤${cap}秒作答（超时揭晓答案）`}</span>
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

  window.AntiAiTimer = { start, stop };
})();
