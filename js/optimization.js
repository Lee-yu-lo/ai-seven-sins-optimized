/* ============================================================
   OPTIMIZATION BEHAVIOR LAYER v1212a — 交互落地（无依赖，defer 执行）
   1) 苦路滚动进度 HUD：滚动进度 → I–XV 站计数（走完 XIV 显示 NO XV.）
   2) 首屏苦路轨道当前站高亮
   3) 研究 8 节并为 3 组抽屉（默认折叠，锚点自动展开）
   4) 技术资产折叠（3 卡摘要 + 查看全部）
   5) 首屏宣言精简（保留首段与结语，中段折叠）
   6) 面板入场统一律（IntersectionObserver）
   ============================================================ */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* 告解标语：剥离原句尾句号，由 unified.css ::after 提供唯一血红句点 */
  document.querySelectorAll('.hero-script').forEach(function (el) {
    el.textContent = el.textContent.replace(/[.。]\s*$/, '');
  });

  /* ── 1+2. 苦路滚动进度 ─────────────────────────────── */
  var ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
  var hud = document.createElement('div');
  hud.id = 'station-hud';
  hud.innerHTML = '<span class="hud-label">STATION</span>' +
    '<span class="hud-num">I</span><span class="hud-sep">/</span><span class="hud-total">XV</span>' +
    '<i class="hud-bar"><b></b></i>';
  document.body.appendChild(hud);
  var hudNum = hud.querySelector('.hud-num');
  var hudBar = hud.querySelector('.hud-bar b');
  var railSpans = document.querySelectorAll('.hero-rail span');
  var lastStation = -1;

  function updateStation() {
    var doc = document.documentElement;
    var max = (doc.scrollHeight - window.innerHeight) || 1;
    var p = Math.min(0.999999, Math.max(0, window.scrollY / max));
    var station = Math.min(15, Math.floor(p * 15) + 1);
    if (station === lastStation) { hudBar.style.width = (p * 100).toFixed(1) + '%'; return; }
    lastStation = station;
    hudBar.style.width = (p * 100).toFixed(1) + '%';
    if (station >= 15) {
      hud.classList.add('hud-void');
      hudNum.textContent = 'NO XV.';
      hud.querySelector('.hud-label').textContent = '—';
    } else {
      hud.classList.remove('hud-void');
      hudNum.textContent = ROMAN[station - 1];
      hud.querySelector('.hud-label').textContent = 'STATION';
    }
    railSpans.forEach(function (sp, i) {
      sp.classList.toggle('rail-active', station >= 15 ? i === 14 : i === station - 1);
    });
  }
  window.addEventListener('scroll', updateStation, { passive: true });
  window.addEventListener('resize', updateStation);
  updateStation();

  /* ── 3. 研究档案：8 节并为 3 组抽屉 ───────────────── */
  var GROUPS = [
    { title: '档案 · 背景与问题', sub: '前期调研 ／ 背景与意义 ／ 研究问题', ids: ['rf-survey', 'rf-bg', 'rf-rq'] },
    { title: '档案 · 理论与方法', sub: '理论基础 ／ 研究方法 ／ 创新点', ids: ['rf-theory', 'rf-method', 'rf-innovation'] },
    { title: '档案 · 案例与文献', sub: '文献综述 ／ 参考案例', ids: ['rf-lit', 'rf-cases'] }
  ];
  var idToGroup = {};
  GROUPS.forEach(function (g, gi) { g.ids.forEach(function (id) { idToGroup[id] = gi; }); });

  function makeGroupHead(g) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rf-group-head';
    btn.innerHTML = '<span class="rf-group-title">' + g.title + '</span>' +
      '<span class="rf-group-sub">' + g.sub + '</span>' +
      '<span class="rf-group-caret">▾</span>';
    return btn;
  }

  var groupHeads = [];
  GROUPS.forEach(function (g) {
    var members = g.ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!members.length) return;
    var head = makeGroupHead(g);
    members[0].parentNode.insertBefore(head, members[0]);
    groupHeads.push(head);
    members.forEach(function (m) {
      m.classList.add('rf-member', 'rf-collapsed');
      m.style.marginTop = '1.6rem';
    });
    function setOpen(open) {
      head.classList.toggle('open', open);
      members.forEach(function (m) { m.classList.toggle('rf-collapsed', !open); });
    }
    head.addEventListener('click', function () {
      setOpen(!head.classList.contains('open'));
    });
    g._setOpen = setOpen;
  });

  function expandForHash() {
    var id = (location.hash || '').replace('#', '');
    if (id && idToGroup.hasOwnProperty(id)) {
      var g = GROUPS[idToGroup[id]];
      if (g._setOpen) g._setOpen(true);
    }
  }
  window.addEventListener('hashchange', expandForHash);
  expandForHash();
  /* 导航「研究框架」点击时展开第一组，避免落地空白 */
  document.querySelectorAll('a[href="#research"]').forEach(function (a) {
    a.addEventListener('click', function () {
      GROUPS.forEach(function (g) { if (g._setOpen) g._setOpen(true); });
    });
  });

  /* ── 4. 技术资产折叠：保留前 3 卡为摘要 ───────────── */
  document.querySelectorAll('.files-grid').forEach(function (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(':scope > .file-card'));
    if (cards.length <= 3) return;
    cards.slice(3).forEach(function (c) { c.classList.add('file-hidden'); });
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'files-collapse-btn';
    btn.textContent = '查看全部资产（+' + (cards.length - 3) + '）▾';
    var open = false;
    btn.addEventListener('click', function () {
      open = !open;
      grid.classList.toggle('files-expanded', open);
      btn.textContent = open ? '收起技术资产 ▴' : '查看全部资产（+' + (cards.length - 3) + '）▾';
    });
    grid.parentNode.insertBefore(btn, grid.nextSibling);
  });

  /* ── 5. 首屏宣言精简：中段折叠，保留首段 + 结语 ───── */
  var overview = document.querySelector('.hero-overview');
  if (overview) {
    var ps = overview.querySelectorAll(':scope > p');
    var middle = [];
    ps.forEach(function (pp) {
      if (!pp.classList.contains('hero-overview-close') && !pp.classList.contains('hero-overview-final') && pp !== ps[0]) middle.push(pp);
    });
    if (middle.length) {
      middle.forEach(function (pp) { pp.classList.add('hero-copy-hidden'); });
      var tbtn = document.createElement('button');
      tbtn.type = 'button';
      tbtn.className = 'hero-overview-toggle';
      tbtn.textContent = '展开宣言全文 ▾';
      var topen = false;
      tbtn.addEventListener('click', function () {
        topen = !topen;
        middle.forEach(function (pp) { pp.classList.toggle('hero-copy-hidden', !topen); });
        tbtn.textContent = topen ? '收起宣言 ▴' : '展开宣言全文 ▾';
      });
      overview.appendChild(tbtn);
    }
  }

  /* ── 6. 面板入场统一律 ────────────────────────────── */
  var revealTargets = document.querySelectorAll(
    '#research .section-inner, #exhibition .section-inner, #process .section-inner, #plan .section-inner, #files .section-inner, #press-kit .section-inner'
  );
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); }
      });
    }, { threshold: 0.06 });
    revealTargets.forEach(function (t) { io.observe(t); });
  } else {
    revealTargets.forEach(function (t) { t.classList.add('revealed'); });
  }
})();

/* ============================================================
   EXHIBITION v1212l — 长页导航层
   1) 顶部滚动进度条（砖红 2px）
   2) 右侧极简目录：作品信息 / 研究框架 / 七罪图鉴 / 展览方案
   3) 首屏 SCROLL 提示滚过首屏后淡出
   ============================================================ */
(function () {
  'use strict';

  /* 进度条 */
  var prog = document.createElement('div');
  prog.id = 'page-progress';
  document.body.appendChild(prog);

  /* 侧目录 */
  var NODES = [
    ['about', '作品信息'],
    ['research', '研究框架'],
    ['sins', '七罪图鉴'],
    ['exhibition', '展览方案']
  ];
  var toc = document.createElement('nav');
  toc.id = 'toc';
  toc.setAttribute('aria-label', '页面目录');
  var tocLinks = {};
  NODES.forEach(function (n) {
    var a = document.createElement('a');
    a.href = '#' + n[0];
    a.innerHTML = '<span>' + n[1] + '</span>';
    toc.appendChild(a);
    tocLinks[n[0]] = a;
  });
  document.body.appendChild(toc);

  /* 当前节点高亮：以视口中线为界 */
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          NODES.forEach(function (n) { tocLinks[n[0]].classList.remove('on'); });
          if (tocLinks[e.target.id]) tocLinks[e.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
    NODES.forEach(function (n) {
      var el = document.getElementById(n[0]);
      if (el) secIO.observe(el);
    });
  }

  /* 滚动统一更新：进度条 + SCROLL 提示淡出（挂在既有 scroll 监听上） */
  var hint = document.querySelector('.hero-scroll-hint');
  function updateExhibition() {
    var doc = document.documentElement;
    var max = (doc.scrollHeight - window.innerHeight) || 1;
    prog.style.width = (Math.min(1, Math.max(0, window.scrollY / max)) * 100).toFixed(2) + '%';
    if (hint) hint.style.opacity = window.scrollY > window.innerHeight * 0.55 ? '0' : '1';
  }
  window.addEventListener('scroll', updateExhibition, { passive: true });
  window.addEventListener('resize', updateExhibition);
  updateExhibition();
})();

/* ============================================================
   PROTAGONIST v1212n — 首屏七罪符号预览条
   从徽章墙克隆 7 枚符号 SVG（单一来源），挂在首屏宣言下方，
   点击跳转图鉴墙。数据 --sc 与徽章墙同源。
   ============================================================ */
(function () {
  'use strict';
  var content = document.querySelector('#hero .hero-content');
  var wall = document.querySelector('.sin-badge-wall');
  if (!content || !wall) return;

  var bar = document.createElement('div');
  bar.className = 'hero-sin-preview';
  bar.setAttribute('aria-label', '七罪符号预览');
  var badges = wall.querySelectorAll('.sin-badge');
  badges.forEach(function (b, i) {
    if (i > 0) {
      var sep = document.createElement('i');
      sep.className = 'sp-sep';
      bar.appendChild(sep);
    }
    var a = document.createElement('a');
    a.href = '#symbols';
    a.style.setProperty('--sc', getComputedStyle(b).getPropertyValue('--sc').trim() || 'rgba(255,255,255,0.6)');
    a.title = (b.querySelector('.sin-badge-label b') || {}).textContent || '';
    var svg = b.querySelector('svg');
    if (svg) a.appendChild(svg.cloneNode(true));
    bar.appendChild(a);
  });
  content.appendChild(bar);
})();
