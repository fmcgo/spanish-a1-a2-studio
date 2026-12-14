/* ==========================================================================
   v21 Unified 3-Level Visual Encyclopedia (大类 -> 中类 -> 小类 + Uniform Card Grid)
   - Completely eliminates scattered top/middle/bottom sections and mixed big/small images.
   - Merges ALL 137 high-res photos, 6 illness cartoons, 8 action diagrams,
     interactive body/face lab, steak/color/number tools, AND all 6,416 A1-C2 PCIC entries
     (2,324 ARASAAC images) under ONE clean 3-level taxonomy at the top!
   - Every card in the grid uses ONE uniform image frame (h-32 / 4:3 consistent aspect)
     with Spanish + Chinese + CEFR badge + TTS + 「+ 记入每日记忆」 button.
   ========================================================================== */
(function () {
  'use strict';

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const escJs = s => String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');

  // Clean 5-Primary-Category (大类) -> Secondary (中类) taxonomy
  const TAXONOMY = [
    {
      id: 'life', icon: '🧍', label: '人与生活',
      mids: [
        { id: 'd1',    label: '人体与外貌',   kind: 'pcic', domId: 1 },
        { id: 'body',  label: '互动人体点选图', kind: 'special_body' },
        { id: 'd13',   label: '健康与医疗',   kind: 'pcic', domId: 13 },
        { id: 'd12',   label: '服饰与购物',   kind: 'pcic', domId: 12 },
        { id: 'd4',    label: '家庭与社交',   kind: 'pcic', domId: 4 },
        { id: 'd2',    label: '性格与情绪',   kind: 'pcic', domId: 2 }
      ]
    },
    {
      id: 'food_sport', icon: '🥗', label: '饮食与运动',
      mids: [
        { id: 'd5',     label: '饮食与蔬果',   kind: 'pcic', domId: 5, includeLegacyCats: ['sausage', 'veg', 'fruit', 'seafood', 'meat', 'staple', 'drink', 'dessert'] },
        { id: 'd8',     label: '体育与休闲',   kind: 'pcic', domId: 8 },
        { id: 'steak',  label: '牛排熟度与切法', kind: 'special_steak' },
        { id: 'action', label: '动作图解',     kind: 'special_action' }
      ]
    },
    {
      id: 'city_nature', icon: '🏠', label: '城市与自然',
      mids: [
        { id: 'd10', label: '家居与建筑',   kind: 'pcic', domId: 10, includeLegacyCats: ['home', 'daily'] },
        { id: 'd14', label: '旅行与交通',   kind: 'pcic', domId: 14, includeLegacyCats: ['travel', 'city'] },
        { id: 'd20', label: '自然与动植物', kind: 'pcic', domId: 20, includeLegacyCats: ['nature', 'animal', 'weather'] },
        { id: 'd3',  label: '身份与空间',   kind: 'pcic', domId: 3 }
      ]
    },
    {
      id: 'society', icon: '💼', label: '社会与文化',
      mids: [
        { id: 'd7',  label: '职业与学习', kind: 'pcic', domId: 7, includeLegacyCats: ['job', 'school'] },
        { id: 'd18', label: '文化与艺术', kind: 'pcic', domId: 18 },
        { id: 'd16', label: '科技与科学', kind: 'pcic', domId: 16 },
        { id: 'd9',  label: '媒体与通讯', kind: 'pcic', domId: 9 },
        { id: 'd15', label: '经济与商业', kind: 'pcic', domId: 15 },
        { id: 'd17', label: '社会与法律', kind: 'pcic', domId: 17 },
        { id: 'd11', label: '公共服务',   kind: 'pcic', domId: 11 },
        { id: 'd19', label: '宗教与哲学', kind: 'pcic', domId: 19 },
        { id: 'd6',  label: '状态与评价', kind: 'pcic', domId: 6 }
      ]
    },
    {
      id: 'ref', icon: '🔢', label: '基础速查',
      mids: [
        { id: 'refchart', label: '颜色 · 数字 · 日历速查', kind: 'special_refchart' }
      ]
    }
  ];

  // Crisp Chinese display names for frequent PCIC sub-categories (小类) so users scan effortlessly!
  const SUB_ZH_MAP = {
    'Partes del cuerpo': '身体部位',
    'Características físicas': '外貌特征',
    'Acciones y posiciones que se realiza': '身体动作与姿势',
    'Acciones y posiciones que se realizan con el cuerpo': '身体动作与姿势',
    'Ciclo de la vida y reproducción': '生命与成长',
    'Alimentos': '食材与食物',
    'Bebidas': '饮品',
    'Dieta y nutrición': '饮食与营养',
    'Restaurantes y bares': '餐厅与酒吧',
    'Deportes': '体育运动',
    'Tiempo libre y entretenimiento': '休闲娱乐',
    'Juegos': '棋牌游戏',
    'Salud y enfermedades': '健康与疾病',
    'Centros de asistencia sanitaria': '医院与诊所',
    'Higiene': '日常卫生',
    'Ropa, calzado y complementos': '服饰鞋帽',
    'Pagos': '购物支付',
    'Acciones relacionadas con la vivienda': '租房与置业',
    'Características de la vivienda': '房屋结构',
    'Actividades domésticas': '家务活动',
    'Sistema de transporte': '交通工具',
    'Viajes': '旅行出行',
    'Alojamiento': '酒店住宿',
    'Geografía': '自然地理',
    'Espacios urbanos o rústicos': '城乡景观',
    'Fauna': '动物世界',
    'Flora': '植物花卉',
    'Relaciones familiares': '家庭亲属',
    'Relaciones sociales': '社交关系',
    'Carácter y personalidad': '性格特质',
    'Sentimientos y estados de ánimo': '情绪心情',
    'Medidas': '度量单位',
    'Música y danza': '音乐舞蹈',
    'Arquitectura, escultura y pintura': '建筑绘画雕塑',
    'Informática y nuevas tecnologías': '计算机与科技',
    'Física y química': '物理与化学',
    'Sociedad': '社会民生',
    'Ley y justicia': '法律司法',
    'Política y gobierno': '政治政府',
    'Comercio': '商业贸易',
    'Industria y energía': '工业能源',
    'Finanzas y bolsa': '金融理财',
    'Religión': '宗教文化',
    'Filosofía': '哲学思辨',
    'Existencia, inexistencia': '存在与有无',
    'Certeza, incertidumbre': '确定与推测',
    'Presencia, ausencia': '在场与缺席',
    'Realidad, ficción': '现实与虚构',
    'Cualidad general': '通用属性',
    'Generalidad, especificidad': '泛指与特指',
    'Necesidad, contingencia, obligación': '必需与义务',
    'Acontecimiento': '事件动态',
    'Disponibilidad, no disponibilidad': '可用状态'
  };
  const zhSub = s => SUB_ZH_MAP[s] || s;

  let atlasData = null;
  let curBig = 'life';
  let curMid = 'd1';
  let curSub = 'ALL';
  let curLvl = 'ALL';
  let onlyImg = false;
  let query = '';
  let pageLimit = 48;

  async function ensureData() {
    if (atlasData) return atlasData;
    try {
      const r = await fetch('data/v20_atlas_20domains.json?v=a43full-20261215-072542');
      if (r.ok) atlasData = await r.json();
    } catch (_) {}
    return atlasData;
  }

  function injectAtlasCss() {
    if (document.getElementById('v21-atlas-css')) return;
    const st = document.createElement('style');
    st.id = 'v21-atlas-css';
    st.textContent = `
      .v21-tier-row { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
      .v21-tier-lbl { font-size:11px; font-weight:800; color:var(--muted-foreground); min-width:34px; }
      .v21-pill { padding:6px 12px; border-radius:12px; font-size:12px; font-weight:700; border:1px solid var(--border); background:var(--content); color:var(--foreground); cursor:pointer; transition:all .15s ease; }
      .v21-pill.on { background:var(--primary); color:var(--primary-foreground); border-color:var(--primary); }
      .v21-pill.sub { padding:4px 10px; font-size:11px; border-radius:999px; }
      .v21-ugrid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:12px; }
      @media (max-width:900px){ .v21-ugrid { grid-template-columns:repeat(3, minmax(0, 1fr)); } }
      @media (max-width:600px){ .v21-ugrid { grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px; } }
      .v21-ucard { background:var(--card); border:1px solid var(--border); border-radius:18px; overflow:hidden; display:flex; flex-direction:column; transition:transform .15s ease, border-color .15s ease; }
      .v21-ucard:hover { transform:translateY(-2px); border-color:var(--primary); }
      .v21-uimg { width:100%; height:132px; background:#fff; display:flex; align-items:center; justify-content:center; overflow:hidden; border-bottom:1px solid var(--border); position:relative; }
      .v21-uimg.photo img { width:100%; height:100%; object-fit:cover; }
      .v21-uimg.picto img { max-width:92%; max-height:92%; object-fit:contain; }
      .v21-uimg.placeholder { background:var(--content); color:var(--muted-foreground); flex-direction:column; gap:4px; }
      .v21-lvl-tag { position:absolute; top:8px; left:8px; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:800; background:rgba(20,18,16,0.72); color:#faf5eb; backdrop-filter:blur(4px); }
    `;
    document.head.appendChild(st);
  }

  function getMergedItemsForMid(midObj) {
    const list = [];
    const seen = new Set();

    // 1. Merge matching high-res legacy photos first (uniformly formatted into the exact same card shape!)
    const legacy = Array.isArray(window.ENCYCLOPEDIA_ITEMS) ? window.ENCYCLOPEDIA_ITEMS : [];
    const catMap = {
      d1: ['body', 'face', 'appearance'],
      d5: ['sausage', 'veg', 'fruit', 'seafood', 'meat', 'staple', 'drink', 'dessert', 'food'],
      d8: ['sport', 'hobby', 'leisure'],
      d10: ['home', 'room', 'furniture'],
      d12: ['clothes', 'shop'],
      d13: ['health', 'illness'],
      d14: ['travel', 'city', 'transport'],
      d20: ['nature', 'animal', 'weather']
    };
    const matchCats = new Set([...(midObj.includeLegacyCats || []), ...(catMap[midObj.id] || [])]);
    const subZhMap = {
      sausage: '香肠火腿', veg: '蔬菜', fruit: '水果', seafood: '海鲜', meat: '肉类',
      staple: '主食小吃', drink: '饮品', dessert: '甜点', body: '身体部位',
      clothes: '服饰', home: '家居', city: '城市', nature: '自然', animal: '动物'
    };

    legacy.forEach(p => {
      if (!p || !p.es) return;
      const c = String(p.cat || '').toLowerCase();
      if (matchCats.has(c)) {
        const k = p.es.toLowerCase();
        seen.add(k);
        list.push({
          es: p.es,
          zh: p.zh || '',
          lvl: p.level || 'A1',
          sub: subZhMap[c] || p.subCat || '实拍精选',
          img: p.img || '',
          isPhoto: true,
          ex: p.example || '',
          src: '高清实拍图库'
        });
      }
    });

    // 2. Append all PCIC A1-C2 items for this domain (deduped against legacy photos)
    if (atlasData && Array.isArray(atlasData.items) && midObj.domId) {
      atlasData.items.forEach(it => {
        if (it.d !== midObj.domId) return;
        const k = (it.es || '').toLowerCase();
        if (seen.has(k)) return;
        seen.add(k);
        list.push({
          es: it.es,
          zh: it.zh || '',
          lvl: it.lvl || 'A1',
          sub: zhSub(it.sub || '分类词条'),
          img: it.img || '',
          isPhoto: false,
          ex: it.ex || '',
          src: it.src || 'PCIC 五板块'
        });
      });
    }
    return list;
  }

  function hideLegacyAtlasSections(atlasSec) {
    // Keep legacy special panels in DOM so their JS widgets still work when mounted inside our unified stage,
    // but hide ALL scattered legacy sections from top-level flow!
    Array.from(atlasSec.children).forEach(el => {
      if (el.id !== 'v21-atlas-unified') {
        el.classList.add('hidden');
      }
    });
  }

  window.renderV21UnifiedAtlas = async function () {
    injectAtlasCss();
    const atlasSec = document.getElementById('tab-atlas');
    if (!atlasSec) return;

    let root = document.getElementById('v21-atlas-unified');
    if (!root) {
      root = document.createElement('div');
      root.id = 'v21-atlas-unified';
      root.className = 'space-y-4';
      atlasSec.insertBefore(root, atlasSec.firstChild);
    }
    hideLegacyAtlasSections(atlasSec);

    if (!atlasData) {
      root.innerHTML = `<div class="card-elevated rounded-3xl p-6 text-center text-xs text-[var(--muted-foreground)]">正在加载统一三级百科图鉴（A1–C2 全库 6,416 词 + 2,460+ 实图）…</div>`;
      await ensureData();
    }

    const bigObj = TAXONOMY.find(b => b.id === curBig) || TAXONOMY[0];
    const midObj = bigObj.mids.find(m => m.id === curMid) || bigObj.mids[0];
    curMid = midObj.id;

    // Build Level-3 subcategories dynamically when viewing a unified grid mid-category
    let items = [];
    let subCats = [];
    if (midObj.kind === 'pcic') {
      items = getMergedItemsForMid(midObj);
      const subCounts = new Map();
      items.forEach(it => {
        const s = it.sub || '其他';
        subCounts.set(s, (subCounts.get(s) || 0) + 1);
      });
      subCats = Array.from(subCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 14);
    }

    const q = query.trim().toLowerCase();
    const filtered = items.filter(it => {
      if (curSub !== 'ALL' && it.sub !== curSub) return false;
      if (curLvl !== 'ALL' && it.lvl !== curLvl) return false;
      if (onlyImg && !it.img) return false;
      if (q && !((it.es || '') + ' ' + (it.zh || '') + ' ' + (it.sub || '')).toLowerCase().includes(q)) return false;
      return true;
    });
    const slice = filtered.slice(0, pageLimit);

    root.innerHTML = `
      <div class="g-head">
        <div>
          <div class="g-eyebrow">大类 · 中类 · 小类三级统一结构 · 统一图幅 · A1–C2 全覆盖</div>
          <h2 class="g-large mt-1">百科图鉴</h2>
        </div>
        <input id="v21-atlas-q" type="search" value="${esc(query)}" oninput="window._v21AtlasSearch(this.value)"
          placeholder="搜词汇、人体部位、蔬果、运动…" class="px-3.5 py-2 rounded-2xl bg-[var(--card)] border border-[var(--border)] text-xs w-52 sm:w-64" />
      </div>

      <!-- UNIFIED 3-LEVEL CLASSIFICATION BAR AT TOP -->
      <div class="card-elevated rounded-3xl p-4 space-y-3">
        <div class="v21-tier-row">
          <span class="v21-tier-lbl">大类</span>
          ${TAXONOMY.map(b => `<button type="button" onclick="window._v21PickBig('${b.id}')" class="v21-pill ${b.id === curBig ? 'on' : ''}">${b.icon} ${esc(b.label)}</button>`).join('')}
        </div>
        <div class="v21-tier-row pt-2 border-t border-[var(--border)]/70">
          <span class="v21-tier-lbl">中类</span>
          ${bigObj.mids.map(m => `<button type="button" onclick="window._v21PickMid('${m.id}')" class="v21-pill ${m.id === curMid ? 'on' : ''}">${esc(m.label)}</button>`).join('')}
        </div>
        ${midObj.kind === 'pcic' ? `
          <div class="v21-tier-row pt-2 border-t border-[var(--border)]/70">
            <span class="v21-tier-lbl">小类</span>
            <button type="button" onclick="window._v21PickSub('ALL')" class="v21-pill sub ${curSub === 'ALL' ? 'on' : ''}">全部 (${items.length})</button>
            ${subCats.map(([s, cnt]) => `<button type="button" onclick="window._v21PickSub('${escJs(s)}')" class="v21-pill sub ${curSub === s ? 'on' : ''}">${esc(s)} (${cnt})</button>`).join('')}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]/70 text-xs">
            <div class="flex flex-wrap items-center gap-1">
              <span class="v21-tier-lbl">等级</span>
              ${['ALL','A1','A2','B1','B2','C1','C2'].map(l => `<button type="button" onclick="window._v21PickLvl('${l}')" class="v21-pill sub ${curLvl === l ? 'on' : ''}">${l === 'ALL' ? 'A1–C2' : l}</button>`).join('')}
            </div>
            <label class="flex items-center gap-1.5 font-bold cursor-pointer select-none">
              <input type="checkbox" ${onlyImg ? 'checked' : ''} onchange="window._v21OnlyImg(this.checked)" class="accent-[var(--primary)]"/>
              <span>仅看已配图 (${items.filter(x => x.img).length})</span>
            </label>
          </div>
        ` : ''}
      </div>

      <!-- UNIFIED CONTENT STAGE -->
      <div id="v21-atlas-stage" class="space-y-3">
        ${midObj.kind === 'pcic' ? `
          <div class="text-xs text-[var(--muted-foreground)] flex items-center justify-between">
            <span>${bigObj.icon} ${esc(bigObj.label)} › ${esc(midObj.label)}${curSub !== 'ALL' ? ' › ' + esc(curSub) : ''} · 共 <strong>${filtered.length}</strong> 条（统一 4:3 图幅）</span>
          </div>
          <div class="v21-ugrid">
            ${slice.map(it => {
              const isRealPhoto = !!(it.isPhoto || (it.img && /\/wm_/.test(it.img)));
              return `
              <div class="v21-ucard lp-mem-card select-none" style="-webkit-touch-callout:none"
                data-lp-es="${esc(it.es)}" data-lp-zh="${esc(it.zh || '')}" data-lp-lvl="${esc(it.lvl)}" data-lp-kind="单词" data-lp-src="百科图鉴 · ${esc(midObj.label)}" data-lp-img="${esc(it.img || '')}">
                <div class="v21-uimg ${it.img ? (isRealPhoto ? 'photo' : 'picto') : 'placeholder'}">
                  <span class="v21-lvl-tag">${esc(it.lvl)}</span>
                  ${it.img
                    ? `<img src="${esc(it.img)}" alt="${esc(it.es)}" loading="lazy"/>`
                    : `<span class="text-2xl opacity-50">${bigObj.icon}</span><span class="text-[10px]">图片占位</span>`}
                </div>
                <div class="p-3 flex-1 flex flex-col justify-between gap-2 text-xs">
                  <div>
                    <div class="flex items-start justify-between gap-1">
                      <strong class="text-sm font-black g-es leading-tight">${esc(it.es)}</strong>
                      <button type="button" onclick="speakES('${escJs(it.es)}')" class="px-1.5 py-0.5 rounded bg-[var(--content)] border border-[var(--border)] cursor-pointer shrink-0">🔊</button>
                    </div>
                    <div class="text-[var(--primary)] font-bold mt-0.5">${esc(it.zh || it.sub || it.es)}</div>
                    <div class="text-[10px] text-[var(--muted-foreground)] mt-0.5 truncate">${esc(it.sub)}</div>
                  </div>
                  <button type="button" onclick="window._v21AtlasAddMem(this, '${escJs(it.es)}', '${escJs(it.zh)}', '${escJs(it.lvl)}', '${escJs(midObj.label)}', '${escJs(it.img)}')"
                    class="w-full py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition ${window.isInUnifiedMemory && window.isInUnifiedMemory(it.es) ? 'bg-green-500/15 border-green-600/45 text-green-700' : 'bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)]'}">
                    ${window.isInUnifiedMemory && window.isInUnifiedMemory(it.es) ? '✓ 已在每日记忆' : '+ 加入每日记忆'}
                  </button>
                </div>
              </div>`;
            }).join('') || '<div class="col-span-full text-center py-8 text-xs text-[var(--muted-foreground)]">当前筛选无匹配词条。</div>'}
          </div>
          ${filtered.length > slice.length ? `<div class="text-center pt-2"><button type="button" onclick="window._v21AtlasMore()" class="v21-pill on">展开更多（还有 ${filtered.length - slice.length} 条）</button></div>` : ''}
        ` : `<div id="v21-special-host" class="space-y-4"></div>`}
      </div>
    `;

    // Mount special interactive modules cleanly into #v21-special-host when selected
    if (midObj.kind !== 'pcic') {
      const host = document.getElementById('v21-special-host');
      if (midObj.kind === 'special_body') {
        const bp = document.getElementById('enc-body-panel');
        if (bp && host) { bp.classList.remove('hidden'); host.appendChild(bp); if (typeof renderBodyView === 'function') renderBodyView('full'); }
      } else if (midObj.kind === 'special_steak') {
        const sp = document.getElementById('enc-steak-panel');
        if (sp && host) { sp.classList.remove('hidden'); host.appendChild(sp); if (typeof renderSteakLab === 'function') renderSteakLab(); }
      } else if (midObj.kind === 'special_refchart') {
        const rp = document.getElementById('enc-refchart-panel');
        if (rp && host) { rp.classList.remove('hidden'); host.appendChild(rp); if (typeof renderRefCharts === 'function') renderRefCharts(); }
      } else if (midObj.kind === 'special_action') {
        const ag = document.getElementById('action-gallery-grid');
        if (ag && host) {
          const wrap = document.createElement('div');
          wrap.className = 'card-elevated rounded-3xl p-4 space-y-3';
          wrap.innerHTML = `<div class="text-sm font-black">🎬 西语核心动作视觉图解（8 组）</div>`;
          wrap.appendChild(ag);
          host.appendChild(wrap);
          if (typeof renderActionGallery === 'function') renderActionGallery();
        }
      }
    }
  };

  window._v21PickBig = id => {
    curBig = id;
    const b = TAXONOMY.find(x => x.id === id) || TAXONOMY[0];
    curMid = b.mids[0].id;
    curSub = 'ALL';
    pageLimit = 48;
    window.renderV21UnifiedAtlas();
  };
  window._v21PickMid = id => { curMid = id; curSub = 'ALL'; pageLimit = 48; window.renderV21UnifiedAtlas(); };
  window._v21PickSub = s => { curSub = s; pageLimit = 48; window.renderV21UnifiedAtlas(); };
  window._v21PickLvl = l => { curLvl = l; pageLimit = 48; window.renderV21UnifiedAtlas(); };
  window._v21OnlyImg = f => { onlyImg = !!f; pageLimit = 48; window.renderV21UnifiedAtlas(); };
  window._v21AtlasMore = () => { pageLimit += 48; window.renderV21UnifiedAtlas(); };
  window._v21AtlasAddMem = (btn, es, zh, lvl, catLbl, img) => {
    const already = window.isInUnifiedMemory && window.isInUnifiedMemory(es);
    if (already && typeof window.removeWordFromUnifiedMemory === 'function') {
      window.removeWordFromUnifiedMemory(es, false);
      if (btn) {
        btn.textContent = '+ 加入每日记忆';
        btn.style.background = ''; btn.style.borderColor = ''; btn.style.color = '';
        btn.className = 'w-full py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition bg-[var(--content)] border-[var(--border)] hover:border-[var(--primary)]';
      }
      if (typeof playSfx === 'function') playSfx('jump');
      return;
    }
    if (typeof window.addWordToUnifiedMemory === 'function') {
      window.addWordToUnifiedMemory({ es, zh, level: lvl, kind: '单词', source: '百科图鉴·' + catLbl, img }, false);
    }
    if (btn) {
      btn.textContent = '✓ 已记（再点取消）';
      btn.className = 'w-full py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition bg-green-500/15 border-green-600/45 text-green-700';
    }
    if (typeof playSfx === 'function') playSfx('ok');
  };
  window._v21AtlasSearch = v => {
    query = String(v || '');
    pageLimit = 48;
    window.renderV21UnifiedAtlas().then(() => {
      const inp = document.getElementById('v21-atlas-q');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
  };

  function bootstrapV21Atlas() {
    window.renderEncyclopedia = () => window.renderV21UnifiedAtlas();
    const prevSetTab = window.setBottomTab;
    if (typeof prevSetTab === 'function' && !window._v21AtlasTabHooked) {
      window._v21AtlasTabHooked = true;
      window.setBottomTab = function (tab) {
        prevSetTab.apply(this, arguments);
        if (tab === 'atlas') window.renderV21UnifiedAtlas();
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapV21Atlas, 110));
  } else {
    setTimeout(bootstrapV21Atlas, 110);
  }
})();
