/* Marin Golf Outfitters: demo store. All products, prices and claims are made up. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = mq.matches;
  if (mq.addEventListener) mq.addEventListener('change', function (e) { reduce = e.matches; });
  var MGO = window.MGO, P = MGO.PRODUCTS, CATS = MGO.CATS, art = MGO.art;
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; });
  var root = document.documentElement;
  var EASE = 'cubic-bezier(.2,.8,.2,1)';
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function anim(el, kf, o) { return el.animate ? el.animate(kf, o) : { finished: Promise.resolve(), cancel: function () {} }; }

  /* shared heart clip + markup */
  var HEART = 'M12 21s-8.5-5.2-8.5-11.2A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8.5 2.8C20.5 15.8 12 21 12 21z';
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="heartClip"><path d="' + HEART + '"/></clipPath></defs></svg>');
  function heartHTML() {
    var dr = '';
    for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283; dr += '<circle cx="12" cy="12" r="1.7" style="--k:' + i + ';--dx:' + (Math.cos(a) * 15).toFixed(1) + 'px;--dy:' + (Math.sin(a) * 15 - 2).toFixed(1) + 'px"/>'; }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><g clip-path="url(#heartClip)"><g class="liquid"><path class="wave" d="M-24 8q6-3 12 0t12 0 12 0 12 0 12 0V30H-24z" fill="#E8553A"/></g></g><path class="h-out" d="' + HEART + '"/><g class="drops">' + dr + '</g></svg>';
  }

  /* ---------- NAV ---------- */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });

  var searchToggle = $('#searchToggle'), searchInput = $('#searchInput'), searchForm = $('#searchForm');
  function setSearch(open) {
    nav.classList.toggle('search-open', open);
    searchToggle.setAttribute('aria-expanded', String(open)); searchToggle.setAttribute('aria-label', open ? 'Close search' : 'Open search');
    searchInput.tabIndex = open ? 0 : -1;
    if (open) { setMenu(false); setTimeout(function () { searchInput.focus(); }, 60); }
    else { searchInput.blur(); if (searchInput.value) { searchInput.value = ''; applyQuery(''); } }
  }
  searchToggle.addEventListener('click', function () { setSearch(!nav.classList.contains('search-open')); });
  searchForm.addEventListener('submit', function (e) { e.preventDefault(); searchInput.blur(); $('#shop').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  var qTimer; searchInput.addEventListener('input', function () { clearTimeout(qTimer); qTimer = setTimeout(function () { applyQuery(searchInput.value.trim()); }, 140); });

  /* ---------- HERO ---------- */
  (function () {
    var h = $('#headline'), words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true" style="--i:' + i + '"><span>' + esc(w) + '</span></span>'; }).join(' ');
    MGO.initField($('#field'), { reduce: reduce });
    MGO.initBall($('#ball'), { reduce: reduce });

    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
      var mags = $$('.magnetic');
      window.addEventListener('pointermove', function (e) {
        mags.forEach(function (b) {
          var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), reach = 110;
          if (d < reach + r.width / 2) { b.style.transition = 'transform .18s ease-out'; b.style.transform = 'translate(' + clamp(dx * .32, -14, 14) + 'px,' + clamp(dy * .4, -12, 12) + 'px)'; }
          else if (b.style.transform) { b.style.transition = 'transform .6s cubic-bezier(.34,1.56,.64,1)'; b.style.transform = ''; }
        });
      }, { passive: true });
    }
  })();

  /* ---------- STATS (rolling digits) ---------- */
  (function () {
    var rolls = $$('.roll');
    rolls.forEach(function (el) {
      var s = Number(el.dataset.value).toLocaleString('en-US'), i = 0, html = '';
      s.split('').forEach(function (ch) {
        if (ch === ',') { html += '<span class="sep">,</span>'; return; }
        var strip = ''; for (var k = 0; k < 20; k++) strip += '<span>' + (k % 10) + '</span>';
        html += '<span class="d"><span class="strip" data-t="' + (10 + Number(ch)) + '" style="--i:' + (i++) + '">' + strip + '</span></span>';
      });
      el.innerHTML = html;
      el.querySelectorAll('.strip').forEach(function (s) { s.setAttribute('aria-hidden', 'true'); });
    });
    function go(el) { el.querySelectorAll('.strip').forEach(function (s) { s.style.transform = 'translateY(-' + s.dataset.t + 'em)'; }); }
    if (reduce) { rolls.forEach(function (r) { r.querySelectorAll('.strip').forEach(function (s) { s.style.transition = 'none'; }); go(r); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } }); }, { threshold: .6 });
    rolls.forEach(function (r) { io.observe(r); });
  })();

  /* ---------- CART, TOASTS, CONFETTI ---------- */
  var cart = [], cartCountEl = $('#cartCount'), cartBtn = $('#cartBtn');
  function count() { return cart.reduce(function (a, i) { return a + i.qty; }, 0); }
  function total() { return cart.reduce(function (a, i) { return a + i.qty * byId[i.id].price; }, 0); }
  function updateCart(pop) {
    var n = count();
    cartCountEl.textContent = n > 99 ? '99+' : n; cartCountEl.classList.toggle('has', n > 0);
    cartBtn.setAttribute('aria-label', 'Open bag, ' + n + (n === 1 ? ' item' : ' items'));
    if (pop) { cartCountEl.classList.remove('pop'); void cartCountEl.offsetWidth; cartCountEl.classList.add('pop'); }
    renderDrawer();
  }
  function addItem(id, opt) {
    var key = id + '|' + opt, it = cart.filter(function (i) { return i.key === key; })[0];
    if (it) it.qty++; else cart.push({ key: key, id: id, opt: opt, qty: 1 });
    updateCart(true); return key;
  }
  function removeOne(key, all) {
    var idx = -1; cart.forEach(function (i, k) { if (i.key === key) idx = k; });
    if (idx < 0) return;
    if (all || cart[idx].qty <= 1) cart.splice(idx, 1); else cart[idx].qty--;
    updateCart(true);
  }

  var toasts = $('#toasts');
  function dismiss(el) {
    if (!el.parentNode || el.classList.contains('out')) return;
    el.classList.add('out'); setTimeout(function () { el.remove(); }, 180);
  }
  function toast(msg, undoFn) {
    var el = document.createElement('div'); el.className = 'toast'; el.style.setProperty('--dur', '5s');
    el.innerHTML = '<span class="t-ic"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="t-msg">' + esc(msg) + '</span>' + (undoFn ? '<button class="t-undo" type="button">Undo</button>' : '') + '<span class="t-bar"></span>';
    toasts.appendChild(el);
    while (toasts.children.length > 3) dismiss(toasts.children[0]);
    var timer = setTimeout(function () { dismiss(el); }, 5000);
    if (undoFn) $('.t-undo', el).addEventListener('click', function () {
      clearTimeout(timer); undoFn(); el.classList.add('undone');
      $('.t-msg', el).textContent = 'Removed from your bag';
      $('.t-ic', el).innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10"/></svg>';
      this.remove(); var bar = $('.t-bar', el); if (bar) bar.remove();
      setTimeout(function () { dismiss(el); }, 1000);
    });
    return el;
  }

  var cf = $('#confetti'), cctx = cf.getContext('2d'), pieces = [], cfRaf = 0;
  var CF_COLORS = ['#FFFFFF', '#E5412D', '#F6C945', '#2E7D4F', '#63AEDD', '#EE6A4B'];
  function confetti(x, y) {
    if (reduce) return;
    var dpr = 1; cf.width = innerWidth * dpr; cf.height = innerHeight * dpr;
    for (var i = 0; i < 96; i++) {
      var a = -Math.PI / 2 + (Math.random() - .5) * 2.3, sp = 6 + Math.random() * 11;
      pieces.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, s: 5 + Math.random() * 6, c: CF_COLORS[(Math.random() * CF_COLORS.length) | 0], k: ['ball', 'flag', 'chip'][(Math.random() * 3) | 0], life: 70 + Math.random() * 60, age: 0 });
    }
    if (!cfRaf) cfRaf = requestAnimationFrame(cfTick);
  }
  function cfTick() {
    cctx.clearRect(0, 0, cf.width, cf.height);
    pieces = pieces.filter(function (p) { return p.age < p.life && p.y < cf.height + 40; });
    pieces.forEach(function (p) {
      p.vy += .34; p.vx *= .985; p.vy *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.age++;
      cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.r); cctx.globalAlpha = clamp((p.life - p.age) / 24, 0, 1);
      cctx.fillStyle = p.c;
      if (p.k === 'ball') { cctx.beginPath(); cctx.arc(0, 0, p.s * .62, 0, 6.283); cctx.fill(); cctx.strokeStyle = 'rgba(18,36,28,.35)'; cctx.lineWidth = 1; cctx.stroke(); }
      else if (p.k === 'flag') { cctx.beginPath(); cctx.moveTo(-p.s * .3, -p.s); cctx.lineTo(p.s * .9, -p.s * .4); cctx.lineTo(-p.s * .3, p.s * .2); cctx.closePath(); cctx.fill(); cctx.fillStyle = '#12241C'; cctx.fillRect(-p.s * .42, -p.s, 2, p.s * 2); }
      else { cctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      cctx.restore();
    });
    if (pieces.length) cfRaf = requestAnimationFrame(cfTick); else { cfRaf = 0; cctx.clearRect(0, 0, cf.width, cf.height); }
  }

  function addWithToast(p, opt, origin) {
    var key = addItem(p.id, opt);
    toast(p.name + ' added to your bag', function () { removeOne(key); });
    if (origin) confetti(origin.x, origin.y);
  }

  /* ---------- OVERLAYS (sheet, drawer) ---------- */
  var scrim = $('#scrim'), sheet = $('#sheet'), drawer = $('#drawer'), lastFocus = null, openLayer = null;
  function lockScroll(on) { document.body.style.overflow = on ? 'hidden' : ''; root.style.overflow = on ? 'hidden' : ''; }
  function trap(e, el) {
    if (e.key !== 'Tab') return;
    var f = $$('button:not([disabled]),[href],input,[tabindex]:not([tabindex="-1"])', el).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (openLayer === 'sheet') closeSheet();
      else if (openLayer === 'drawer') closeDrawer();
      else if (nav.classList.contains('search-open')) setSearch(false);
      else setMenu(false);
    }
    if (openLayer === 'sheet') trap(e, $('.sheet-card', sheet));
    if (openLayer === 'drawer') trap(e, drawer);
  });
  scrim.addEventListener('click', function () { if (openLayer === 'sheet') closeSheet(); else if (openLayer === 'drawer') closeDrawer(); });

  function showScrim() { scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('on'); }
  function hideScrim() { scrim.classList.remove('on'); setTimeout(function () { if (!scrim.classList.contains('on')) scrim.hidden = true; }, 300); }

  // drawer
  function openDrawer() {
    if (openLayer) return; openLayer = 'drawer'; lastFocus = document.activeElement; showScrim(); lockScroll(true);
    drawer.classList.remove('closing'); drawer.setAttribute('aria-hidden', 'false'); drawer.classList.add('on'); renderDrawer();
    setTimeout(function () { $('#drawerClose').focus(); }, 60);
  }
  function closeDrawer() {
    if (openLayer !== 'drawer') return; openLayer = null; drawer.classList.add('closing'); drawer.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true');
    hideScrim(); lockScroll(false); if (lastFocus) lastFocus.focus();
  }
  cartBtn.addEventListener('click', openDrawer); $('#drawerClose').addEventListener('click', closeDrawer);
  function renderDrawer() {
    var ul = $('#drawerList');
    if (!cart.length) { ul.innerHTML = '<li class="drawer-empty">Your bag is empty. Drag something into it, or tap the + on any card.</li>'; }
    else ul.innerHTML = cart.map(function (i) {
      var p = byId[i.id];
      return '<li><span class="thumb" style="--accent:' + CATS[p.cat || 'clubs'].accent + '">' + art(p.art, p.c) + '</span><span><b>' + esc(p.name) + '</b><small>' + esc(i.opt) + ' · ' + i.qty + ' × ' + fmt(p.price) + '</small></span><button class="rm" data-key="' + esc(i.key) + '" aria-label="Remove ' + esc(p.name) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
    }).join('');
    $('#drawerTotal').textContent = fmt(total());
  }
  $('#drawerList').addEventListener('click', function (e) { var b = e.target.closest('.rm'); if (b) removeOne(b.dataset.key, true); });

  /* hold-to-add */
  function makeHold(btn, onDone) {
    var p = 0, dir = 0, raf = 0, last = 0, done = false, idle = $('.hl-idle', btn);
    function setP(v) { p = v; btn.style.setProperty('--p', v); }
    function tick(t) {
      var dt = Math.min(40, t - last); last = t;
      setP(clamp(p + (dir > 0 ? dt / 850 : -dt / 260), 0, 1));
      if (p >= 1 && !done) { complete(); return; }
      if (p <= 0 && dir <= 0) { raf = 0; btn.classList.remove('holding'); return; }
      raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function start() { if (done) return; dir = 1; btn.classList.add('holding'); kick(); }
    function stop() { if (done) return; dir = -1; kick(); }
    function complete() {
      raf = 0; done = true; dir = 0; btn.classList.remove('holding'); btn.classList.add('done'); setP(1);
      var r = btn.getBoundingClientRect(); onDone({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      setTimeout(function () {
        btn.classList.remove('done');
        (function back() { setP(Math.max(0, p - .07)); if (p > 0) requestAnimationFrame(back); else done = false; })();
      }, 1100);
    }
    function reset() { cancelAnimationFrame(raf); raf = 0; done = false; dir = 0; setP(0); btn.classList.remove('holding', 'done'); }
    btn.addEventListener('pointerdown', function (e) { if (reduce || (e.button && e.button !== 0)) return; start(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { btn.addEventListener(ev, function () { if (!reduce) stop(); }); });
    btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (reduce) { if (!done) complete(); } else start(); } });
    btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stop(); });
    btn.addEventListener('click', function (e) { if (reduce && !done) complete(); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function setReduceLabels() { if (reduce) { idle.textContent = 'Add to bag'; var h = $('#holdHint'); if (h) h.textContent = 'Reduced motion is on, so a single press adds it.'; btn.setAttribute('aria-label', 'Add to bag'); } }
    setReduceLabels();
    return { reset: reset };
  }

  // sheet
  var cur = null, curOpt = null;
  var hold = makeHold($('#holdBtn'), function (pt) { if (cur) addWithToast(cur, curOpt, pt); });
  function setFavUI(id) {
    var on = favs[id] === true;
    $$('.heart[data-id="' + id + '"]').forEach(function (h) { h.setAttribute('aria-pressed', String(on)); });
  }
  function openSheet(p, trigger) {
    if (openLayer) return;
    openLayer = 'sheet'; cur = p; curOpt = p.opt.values[0]; lastFocus = trigger || document.activeElement;
    sheet.style.setProperty('--accent', CATS[p.cat].accent);
    $('#sheetArt').innerHTML = art(p.art, p.c); $('#sheetType').textContent = p.type + ' · ' + p.spec; $('#sheetTitle').textContent = p.name;
    $('#sheetDesc').textContent = p.desc; $('#sheetPrice').textContent = fmt(p.price);
    $('#sheetOptLabel').textContent = p.opt.label;
    $('#sheetOptRow').innerHTML = p.opt.values.map(function (v, i) { return '<button type="button" class="chip" aria-pressed="' + (i === 0) + '" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('');
    var h = $('#sheetHeart'); h.dataset.id = p.id; h.innerHTML = heartHTML(); h.setAttribute('aria-label', 'Favorite ' + p.name); setFavUI(p.id);
    hold.reset(); showScrim(); lockScroll(true);
    sheet.hidden = false; sheet.classList.remove('closing'); void sheet.offsetWidth; sheet.classList.add('on');
    setTimeout(function () { $('#sheetClose').focus(); }, 80);
  }
  function closeSheet() {
    if (openLayer !== 'sheet') return; openLayer = null;
    sheet.classList.add('closing'); sheet.classList.remove('on'); hideScrim(); lockScroll(false);
    setTimeout(function () { if (!sheet.classList.contains('on')) sheet.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetOptRow').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    curOpt = c.dataset.v; $$('.chip', $('#sheetOptRow')).forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
  });
  $('#sheetHeart').addEventListener('click', function () { toggleFav(this.dataset.id); });

  /* favorites (liquid heart) */
  var favs = {};
  function toggleFav(id) {
    favs[id] = !favs[id]; setFavUI(id);
    if (favs[id]) $$('.heart[data-id="' + id + '"]').forEach(function (h) { h.classList.remove('burst'); void h.offsetWidth; h.classList.add('burst'); });
    if (favs[id]) toast((byId[id] ? byId[id].name : 'Item') + ' saved to favorites', function () { favs[id] = false; setFavUI(id); });
  }

  /* ---------- SHOP ---------- */
  var state = { cat: 'clubs', sort: 'featured', query: '' };
  var grid = $('#grid'), tabs = $('#tabs'), pill = $('#pill'), note = $('#resultsNote');
  var SORTS = ['featured', 'asc', 'desc'], SORT_LABEL = { featured: 'Featured', asc: 'Price: low to high', desc: 'Price: high to low' };

  function list() {
    var arr = state.query
      ? P.filter(function (p) { return (p.name + ' ' + p.type + ' ' + p.spec + ' ' + p.cat).toLowerCase().indexOf(state.query.toLowerCase()) > -1; })
      : P.filter(function (p) { return p.cat === state.cat; });
    if (state.sort === 'asc') arr = arr.slice().sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'desc') arr = arr.slice().sort(function (a, b) { return b.price - a.price; });
    return arr;
  }
  function cardEl(p) {
    var el = document.createElement('article'); el.className = 'card'; el.dataset.id = p.id;
    el.innerHTML = '<div class="card-art">' + art(p.art, p.c) + '<button class="grip" type="button" aria-label="Drag ' + esc(p.name) + ' into your bag" title="Drag into your bag"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></button><button class="heart fav" type="button" data-id="' + p.id + '" aria-pressed="' + (favs[p.id] === true) + '" aria-label="Favorite ' + esc(p.name) + '">' + heartHTML() + '</button></div>' +
      '<div class="card-body"><span class="card-type">' + esc(p.type) + '</span><h3 class="card-name">' + esc(p.name) + '</h3><span class="card-spec">' + esc(p.spec) + '</span>' +
      '<div class="card-foot"><span class="price">' + fmt(p.price) + '</span><button class="quick" type="button" aria-label="Quick add ' + esc(p.name) + '"><span class="q-plus"></span><span class="q-txt">Add</span></button></div></div>' +
      '<button class="card-hit" type="button" aria-label="View details for ' + esc(p.name) + '"></button>';
    return el;
  }
  function skelEl() {
    var el = document.createElement('article'); el.className = 'card skel'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="card-art"></div><div class="card-body"><div class="bar s"></div><div class="bar m"></div><div class="bar s"></div></div>'; return el;
  }
  function growHeight(h0) {
    var h1 = grid.offsetHeight; if (reduce || Math.abs(h1 - h0) < 2) return;
    grid.getAnimations().forEach(function (a) { a.cancel(); });
    anim(grid, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 480, easing: EASE });
  }
  function accentFor(p) { return state.query ? CATS[p.cat].accent : ''; }

  function reconcile(arr) {
    var h0 = grid.offsetHeight;
    var olds = {}, firsts = {};
    $$('.card:not(.skel)', grid).forEach(function (n) { olds[n.dataset.id] = n; firsts[n.dataset.id] = n.getBoundingClientRect(); });
    var keep = {}; arr.forEach(function (p) { keep[p.id] = 1; });
    Object.keys(olds).forEach(function (id) { if (!keep[id]) olds[id].remove(); });
    var empty = $('.empty', grid); if (empty) empty.remove();
    var fresh = [];
    arr.forEach(function (p) {
      var n = olds[p.id] || (fresh.push(cardEl(p)), fresh[fresh.length - 1]);
      if (state.query) n.style.setProperty('--accent', CATS[p.cat].accent); else n.style.removeProperty('--accent');
      grid.appendChild(n);
    });
    if (!arr.length) { var e = document.createElement('p'); e.className = 'empty'; e.style.cssText = 'grid-column:1/-1;padding:40px 0;color:var(--ink-2)'; e.textContent = 'Nothing matches “' + state.query + '”. Try “driver”, “glove” or “jacket”.'; grid.appendChild(e); }
    arr.forEach(function (p) {
      var n = grid.querySelector('.card[data-id="' + p.id + '"]'), f = firsts[p.id];
      if (!n || reduce) return;
      n.getAnimations().forEach(function (a) { a.cancel(); });
      if (f) { var l = n.getBoundingClientRect(), dx = f.left - l.left, dy = f.top - l.top; if (dx || dy) anim(n, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: EASE }); }
      else anim(n, [{ opacity: 0, transform: 'scale(.92) translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    });
    growHeight(h0);
    updateNote();
  }
  function updateNote() {
    if (state.query) { note.hidden = false; note.textContent = list().length + (list().length === 1 ? ' result' : ' results') + ' for “' + state.query + '”'; }
    else note.hidden = true;
    tabs.classList.toggle('muted', !!state.query);
  }

  var token = 0;
  async function showCat(arr, h0, my) {
    grid.innerHTML = ''; arr.forEach(function () { grid.appendChild(skelEl()); }); growHeight(h0);
    await wait(560); if (my !== token) return;
    var h1 = grid.offsetHeight; grid.innerHTML = '';
    arr.forEach(function (p, i) {
      var n = cardEl(p); if (state.query) n.style.setProperty('--accent', CATS[p.cat].accent); grid.appendChild(n);
      if (!reduce) anim(n, [{ opacity: 0, transform: 'translateY(16px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 55, easing: EASE, fill: 'backwards' });
    });
    growHeight(h1);
  }
  async function setCat(cat) {
    if (cat === state.cat && !state.query) return;
    var my = ++token; state.cat = cat; state.query = ''; searchInput.value = '';
    root.dataset.cat = cat; updateTabs();
    var h0 = grid.offsetHeight;
    $$('.card', grid).forEach(function (n, i) { n.getAnimations().forEach(function (a) { a.cancel(); }); anim(n, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94) translateY(8px)' }], { duration: 180, delay: i * 16, easing: 'ease-in', fill: 'forwards' }); });
    await wait(240); if (my !== token) return;
    updateNote(); showCat(list(), h0, my);
  }
  function applyQuery(q) {
    if (q === state.query) return;
    token++; state.query = q;
    if (grid.querySelector('.skel')) { var h0 = grid.offsetHeight; grid.innerHTML = ''; reconcile(list()); return; }
    reconcile(list());
  }
  function updateTabs() {
    $$('.tab', tabs).forEach(function (t) { var on = t.dataset.cat === state.cat; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    $('#grid').setAttribute('aria-labelledby', 'tab-' + state.cat);
    var t = $('.tab[data-cat="' + state.cat + '"]', tabs);
    pill.style.width = t.offsetWidth + 'px'; pill.style.transform = 'translateX(' + t.offsetLeft + 'px)';
  }
  tabs.addEventListener('click', function (e) { var t = e.target.closest('.tab'); if (t) setCat(t.dataset.cat); });
  tabs.addEventListener('keydown', function (e) {
    var order = ['clubs', 'balls', 'gear'], i = order.indexOf(state.cat);
    if (e.key === 'ArrowRight') i = (i + 1) % 3; else if (e.key === 'ArrowLeft') i = (i + 2) % 3; else return;
    e.preventDefault(); setCat(order[i]); $('.tab[data-cat="' + order[i] + '"]', tabs).focus();
  });
  window.addEventListener('resize', updateTabs);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateTabs);

  $('#sortBtn').addEventListener('click', function () {
    var i = (SORTS.indexOf(state.sort) + 1) % 3; state.sort = SORTS[i];
    this.dataset.sort = state.sort; $('#sortLabel').textContent = SORT_LABEL[state.sort]; this.setAttribute('aria-label', 'Sort: ' + SORT_LABEL[state.sort].toLowerCase() + '. Press to change.');
    if (!grid.querySelector('.skel')) reconcile(list());
  });
  $('#sortBtn').dataset.sort = 'featured';

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.card'); if (!card || card.classList.contains('skel')) return;
    var p = byId[card.dataset.id];
    if (e.target.closest('.fav')) { toggleFav(p.id); return; }
    if (e.target.closest('.grip')) return;
    var q = e.target.closest('.quick');
    if (q) {
      var r = q.getBoundingClientRect(); q.classList.add('did'); setTimeout(function () { q.classList.remove('did'); }, 700);
      addWithToast(p, p.opt.values[0], { x: r.left + r.width / 2, y: r.top }); return;
    }
    openSheet(p, $('.card-hit', card));
  });

  /* drag a card into the bag dock */
  grid.addEventListener('pointerdown', function (e) {
    var g = e.target.closest('.grip'); if (!g || (e.button && e.button !== 0)) return;
    e.preventDefault();
    var card = g.closest('.card'), p = byId[card.dataset.id], dock = $('#dock'), over = false, id = e.pointerId;
    var ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.innerHTML = art(p.art, p.c); document.body.appendChild(ghost);
    document.body.classList.add('dragging'); card.classList.add('ghosted');
    try { g.setPointerCapture(id); } catch (err) {}
    function pos(ev) {
      ghost.style.transform = 'translate(' + (ev.clientX - 55) + 'px,' + (ev.clientY - 78) + 'px) rotate(-5deg) scale(1.04)';
      var r = dock.getBoundingClientRect();
      over = ev.clientX > r.left - 24 && ev.clientX < r.right + 24 && ev.clientY > r.top - 36 && ev.clientY < r.bottom + 36;
      dock.classList.toggle('over', over);
    }
    function end(ev, cancel) {
      g.removeEventListener('pointermove', pos); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', cn); document.removeEventListener('keydown', esc);
      document.body.classList.remove('dragging'); dock.classList.remove('over'); card.classList.remove('ghosted');
      var gr = ghost.getBoundingClientRect();
      if (over && !cancel) {
        var d = dock.getBoundingClientRect(), tx = d.left + d.width / 2 - 55, ty = d.top + d.height / 2 - 78;
        var a = anim(ghost, [{ transform: ghost.style.transform, opacity: 1 }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.2)', opacity: 0 }], { duration: reduce ? 1 : 380, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
        addWithToast(p, p.opt.values[0], { x: d.left + d.width / 2, y: d.top });
        (a.finished || Promise.resolve()).then(function () { ghost.remove(); });
      } else {
        var cr = card.getBoundingClientRect();
        var b = anim(ghost, [{ transform: ghost.style.transform, opacity: 1 }, { transform: 'translate(' + (cr.left + cr.width / 2 - 55) + 'px,' + (cr.top + cr.height / 3 - 78) + 'px) scale(.9)', opacity: 0 }], { duration: reduce ? 1 : 320, easing: EASE, fill: 'forwards' });
        (b.finished || Promise.resolve()).then(function () { ghost.remove(); });
      }
    }
    function up(ev) { end(ev, false); } function cn(ev) { end(ev, true); } function esc(ev) { if (ev.key === 'Escape') end(ev, true); }
    g.addEventListener('pointermove', pos); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', cn); document.addEventListener('keydown', esc);
    pos(e);
  });
  // keyboard path for the grip: Enter adds
  grid.addEventListener('keydown', function (e) {
    var g = e.target.closest && e.target.closest('.grip'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); var p = byId[g.closest('.card').dataset.id]; addWithToast(p, p.opt.values[0], null); }
  });

  /* initial load: skeleton hand-off */
  updateTabs();
  showCat(list(), grid.offsetHeight, ++token);

  /* ---------- FITTER ---------- */
  (function () {
    var CLUBS = [
      { k: 'driver', label: 'Driver', art: 'driver', price: 389, c: ['#1D4A38', '#EE6A4B'] },
      { k: 'irons', label: 'Irons', art: 'irons', price: 749, c: ['#9DB3A6', '#1D4A38'] },
      { k: 'wedge', label: 'Wedge', art: 'wedge', price: 119, c: ['#D9CDB4', '#EE6A4B'] },
      { k: 'putter', label: 'Putter', art: 'putter', price: 179, c: ['#23405A', '#EE6A4B'] }
    ];
    function flexFor(s) {
      if (s < 70) return { i: 0, n: 'Ladies (L)', adj: 10 };
      if (s < 85) return { i: 1, n: 'Senior (A)', adj: 10 };
      if (s < 97) return { i: 2, n: 'Regular (R)', adj: 0 };
      if (s < 110) return { i: 3, n: 'Stiff (S)', adj: 25 };
      return { i: 4, n: 'Extra stiff (X)', adj: 45 };
    }
    var fit = { club: 0, speed: 92, step: 0 }, angle = 0, swapTok = 0;
    var spinner = $('#fitSpinner'), clubEl = $('#fitClub'), cap = $('#fitCaption'), picks = $('#clubPicks');
    var speed = $('#speed'), tag = $('#speedTag'), valEl = $('#speedVal'), recSwap = $('#recSwap'), recPrice = $('#recPrice');
    var panels = $$('.fit-panel'), panelsBox = $('#fitPanels'), dots = $$('#fitDots li');

    picks.innerHTML = CLUBS.map(function (c, i) { return '<button type="button" class="club-pick" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + art(c.art, c.c) + '<span>' + c.label + '</span></button>'; }).join('');
    clubEl.innerHTML = art(CLUBS[0].art, CLUBS[0].c);

    async function setClub(i) {
      if (i === fit.club) return; fit.club = i; var my = ++swapTok;
      $$('.club-pick', picks).forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      angle += 360; spinner.style.transform = 'rotate(' + angle + 'deg)';
      clubEl.classList.add('swap'); await wait(300); if (my !== swapTok) return;
      clubEl.innerHTML = art(CLUBS[i].art, CLUBS[i].c); cap.textContent = CLUBS[i].label; clubEl.classList.remove('swap');
      updateRec();
    }
    picks.addEventListener('click', function (e) { var b = e.target.closest('.club-pick'); if (b) setClub(+b.dataset.i); });

    /* counting price */
    var shown = 389, priceTok = 0;
    function countTo(v) {
      var my = ++priceTok, from = shown, t0 = performance.now(), dur = 520;
      if (reduce) { shown = v; recPrice.textContent = fmt(v); return; }
      (function f(t) { if (my !== priceTok) return; var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); shown = from + (v - from) * e; recPrice.textContent = fmt(shown); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    var lastFlex = flexFor(fit.speed).i;
    function setFlex(fx) {
      var cur = $('span', recSwap);
      if (cur && cur.textContent === fx.n) return;
      var dir = fx.i > lastFlex ? 1 : -1; lastFlex = fx.i;
      $$('span', recSwap).forEach(function (s, k, a) { if (k < a.length - 1) s.remove(); });
      var old = $('span', recSwap), nu = document.createElement('span'); nu.textContent = fx.n; recSwap.appendChild(nu);
      if (reduce) { if (old) old.remove(); return; }
      var o = { duration: 380, easing: EASE, fill: 'forwards' };
      anim(nu, [{ transform: 'translateY(' + dir * 100 + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], o);
      if (old) { var a = anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(' + -dir * 100 + '%)', opacity: 0 }], o); a.finished.then(function () { old.remove(); }, function () {}); }
    }
    function updateRec() {
      var fx = flexFor(fit.speed); setFlex(fx); countTo(CLUBS[fit.club].price + fx.adj);
    }

    /* slider + tilting tag */
    var tilt = 0, tiltV = 0, tiltT = 0, lastX = null, lastT = 0, tiltRaf = 0;
    function place() {
      var min = +speed.min, max = +speed.max, w = speed.clientWidth, x = 15 + (speed.value - min) / (max - min) * (w - 30);
      tag.style.left = x + 'px'; speed.style.setProperty('--fill', ((speed.value - min) / (max - min) * 100) + '%'); return x;
    }
    function tiltLoop() {
      tiltV += (tiltT - tilt) * .2; tiltV *= .72; tilt += tiltV; tiltT *= .86;
      tag.style.transform = 'translateX(-50%) rotate(' + tilt.toFixed(2) + 'deg)';
      if (Math.abs(tilt) > .05 || Math.abs(tiltT) > .05 || Math.abs(tiltV) > .05) tiltRaf = requestAnimationFrame(tiltLoop); else { tiltRaf = 0; tag.style.transform = 'translateX(-50%)'; }
    }
    speed.addEventListener('input', function () {
      fit.speed = +speed.value; valEl.textContent = speed.value;
      var x = place(), now = performance.now();
      if (lastX !== null && !reduce) { var v = (x - lastX) / Math.max(8, now - lastT) * 16; tiltT = clamp(-v * 3.2, -32, 32); if (!tiltRaf) tiltRaf = requestAnimationFrame(tiltLoop); }
      lastX = x; lastT = now; updateRec();
    });
    window.addEventListener('resize', place);

    /* steps with direction-aware slide */
    function goStep(n) {
      if (n === fit.step) return;
      panels.forEach(function (p) { p.getAnimations().forEach(function (a) { a.finish(); }); }); panelsBox.getAnimations().forEach(function (a) { a.cancel(); });
      var dir = n > fit.step ? 1 : -1, c = panels[fit.step], nx = panels[n], h0 = panelsBox.offsetHeight;
      if (n === 2) renderSummary();
      c.classList.remove('is-active'); c.classList.add('leaving'); nx.classList.add('is-active'); fit.step = n;
      dots.forEach(function (d, i) { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); });
      var h1 = nx.offsetHeight + 4;
      if (!reduce) {
        var o = { duration: 460, easing: EASE, fill: 'both' };
        anim(nx, [{ transform: 'translateX(' + dir * 48 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], o);
        var out = anim(c, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + -dir * 48 + 'px)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'both' });
        out.finished.then(function () { c.classList.remove('leaving'); out.cancel(); }, function () {});
        anim(panelsBox, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 460, easing: EASE });
      } else c.classList.remove('leaving');
      (nx.querySelector('h3') || nx).setAttribute('tabindex', '-1'); nx.querySelector('h3').focus({ preventScroll: true });
    }
    function renderSummary() {
      var c = CLUBS[fit.club], fx = flexFor(fit.speed);
      $('#fitSum').innerHTML = '<div><dt>Club</dt><dd>' + c.label + '</dd></div><div><dt>Swing speed</dt><dd>' + fit.speed + ' mph</dd></div><div><dt>Shaft flex</dt><dd>' + fx.n + '</dd></div><div><dt>Fitted price</dt><dd>' + fmt(c.price + fx.adj) + '</dd></div>';
    }
    $('#fitNext1').addEventListener('click', function () { goStep(1); });
    $('#fitBack2').addEventListener('click', function () { goStep(0); });
    $('#fitNext2').addEventListener('click', function () { goStep(2); });
    $('#fitBack3').addEventListener('click', function () { goStep(1); });
    $('#fitAdd').addEventListener('click', function () {
      var c = CLUBS[fit.club], fx = flexFor(fit.speed), id = 'fit-' + c.k + '-' + fx.i;
      byId[id] = { id: id, cat: 'clubs', type: 'Fitted', name: 'Fitted ' + c.label, spec: fx.n, price: c.price + fx.adj, art: c.art, c: c.c, opt: { label: 'Flex', values: [fx.n] }, desc: '' };
      var r = this.getBoundingClientRect(); addWithToast(byId[id], fx.n, { x: r.left + r.width / 2, y: r.top });
    });
    setTimeout(function () { place(); }, 0); if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { place(); } }); io.observe($('#fitter'));
  })();

  /* ---------- LOOKBOOK ---------- */
  (function () {
    var LOOKS = [
      { t: 'Fog morning', d: 'Shell jacket, tapered pant', cat: 'gear', sky: ['#C9D6D0', '#EAF0EC'], hill: ['#7FA08E', '#4E7B64'], sun: null },
      { t: 'Back nine', d: 'Bucket hat and a soft glove', cat: 'gear', sky: ['#F5C9A8', '#FBE8D2'], hill: ['#5F8A74', '#2F6A4C'], sun: '#F4A261' },
      { t: 'Clubhouse', d: 'Spikeless shoes, stand bag', cat: 'gear', sky: ['#AFC8DB', '#E3EEF5'], hill: ['#8BB19A', '#3F7A5A'], sun: '#fff' },
      { t: 'Twilight round', d: 'Optic yellow balls, a warm layer', cat: 'balls', sky: ['#23405A', '#5B6F95'], hill: ['#2C5A47', '#16372B'], sun: '#F6E7A3', stars: true }
    ];
    function scene(l, i) {
      var stars = l.stars ? '<g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="1.2"/><circle cx="80" cy="18" r="1"/><circle cx="130" cy="40" r="1.4"/><circle cx="170" cy="22" r="1"/><circle cx="60" cy="60" r="1"/></g>' : '';
      var sun = l.sun ? '<circle cx="' + (i === 1 ? 140 : i === 2 ? 60 : 150) + '" cy="' + (i === 3 ? 56 : 90) + '" r="' + (i === 3 ? 16 : 26) + '" fill="' + l.sun + '" opacity="' + (i === 2 ? .85 : .9) + '"/>' : '';
      var fog = i === 0 ? '<rect x="0" y="120" width="200" height="40" fill="#fff" opacity=".35"/><rect x="0" y="150" width="200" height="40" fill="#fff" opacity=".3"/>' : '';
      return '<svg class="scene" viewBox="0 0 200 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + l.sky[0] + '"/><stop offset="1" stop-color="' + l.sky[1] + '"/></linearGradient></defs><rect width="200" height="270" fill="url(#sk' + i + ')"/>' + stars + sun +
        '<path d="M0 150Q50 110 110 140T200 125V270H0z" fill="' + l.hill[0] + '"/>' + fog + '<path d="M0 190Q70 150 140 180T200 170V270H0z" fill="' + l.hill[1] + '"/>' +
        '<path d="M128 178V130" stroke="#12241C" stroke-width="2"/><path d="M128 130l22 8-22 8z" fill="#EE6A4B"/><ellipse cx="128" cy="180" rx="9" ry="2.6" fill="#12241C" opacity=".3"/></svg>';
    }
    var stack = $('#stack');
    stack.innerHTML = LOOKS.map(function (l, i) { return '<a class="look" href="#shop" data-cat="' + l.cat + '" aria-label="' + esc(l.t + ': ' + l.d + '. Shop ' + l.cat) + '">' + scene(l, i) + '<span class="look-cap"><b>' + esc(l.t) + '</b>' + esc(l.d) + '</span></a>'; }).join('');
    function fan(on) { stack.classList.toggle('fanned', on); }
    stack.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') fan(true); });
    stack.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fan(false); });
    stack.addEventListener('focusin', function () { fan(true); });
    stack.addEventListener('focusout', function (e) { if (!stack.contains(e.relatedTarget)) fan(false); });
    stack.addEventListener('keydown', function (e) { if (e.target === stack && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fan(!stack.classList.contains('fanned')); } });
    stack.addEventListener('click', function (e) {
      var l = e.target.closest('.look'); if (!l) { fan(!stack.classList.contains('fanned')); return; }
      e.preventDefault();
      if (!stack.classList.contains('fanned')) { fan(true); return; }
      setCat(l.dataset.cat); $('#shop').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
    function spot(e) {
      var l = e.target.closest ? e.target.closest('.look') : null; $$('.look.lit', stack).forEach(function (x) { if (x !== l) x.classList.remove('lit'); });
      if (!l) return; var r = l.getBoundingClientRect();
      l.style.setProperty('--mx', (e.clientX - r.left) + 'px'); l.style.setProperty('--my', (e.clientY - r.top) + 'px'); l.classList.add('lit');
    }
    stack.addEventListener('pointermove', spot);
    stack.addEventListener('pointerleave', function () { $$('.look.lit', stack).forEach(function (x) { x.classList.remove('lit'); }); });
    stack.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(function () { $$('.look.lit', stack).forEach(function (x) { x.classList.remove('lit'); }); }, 400); });
  })();

  /* ---------- FAQ ---------- */
  (function () {
    var Q = [
      ['Do you offer club fittings?', 'Yes. A 30-minute fitting on our demo range covers a launch-monitor session and three shaft options. Book a bay by walking in on a weekday, or join the Range Club for first pick of weekend slots.'],
      ['Can I try clubs before I buy?', 'Every driver, iron set and putter on this page has a demo version you can hit on the range for free. Bring your own glove and we’ll supply the balls.'],
      ['What’s the return policy?', 'Unused gear can come back within 30 days. Clubs you’ve hit on the course earn a fitting credit toward your next set instead of a refund.'],
      ['Do you ship outside Marin?', 'We ship from the shop in two business days. Local pickup is free, and we can hold a bag at the pro desk of most courses within an hour’s drive.'],
      ['Is this a real shop?', 'No. Marin Golf Outfitters is a demo store. The products, prices and claims are made up, and nothing here can be bought.']
    ];
    var list = $('#faqList');
    list.innerHTML = Q.map(function (q, i) {
      return '<div class="faq-item"><h3><button class="faq-q" type="button" aria-expanded="false" aria-controls="fa' + i + '" id="fq' + i + '"><span>' + esc(q[0]) + '</span><span class="faq-ic" aria-hidden="true"></span></button></h3><div class="faq-a" id="fa' + i + '" role="region" aria-labelledby="fq' + i + '"><div><p>' + esc(q[1]) + '</p></div></div></div>';
    }).join('');
    list.addEventListener('click', function (e) {
      var b = e.target.closest('.faq-q'); if (!b) return;
      var open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open)); b.closest('.faq-item').classList.toggle('open', open);
    });
  })();

  /* ---------- RANGE CLUB ---------- */
  (function () {
    var form = $('#joinForm'), field = $('#joinField'), email = $('#email'), msg = $('#joinMsg');
    field.addEventListener('animationend', function () { field.classList.remove('bad'); });
    email.addEventListener('input', function () { if (field.classList.contains('ok')) return; msg.textContent = ''; msg.className = 'join-msg'; email.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (field.classList.contains('ok')) return;
      var v = email.value.trim(), valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (!valid) {
        field.classList.remove('bad'); void field.offsetWidth; field.classList.add('bad');
        msg.className = 'join-msg err'; msg.textContent = v ? 'That doesn’t look like an email. Try name@example.com.' : 'Enter your email to join.';
        email.setAttribute('aria-invalid', 'true'); email.focus(); return;
      }
      field.classList.add('ok'); email.readOnly = true; msg.className = 'join-msg'; msg.textContent = 'You’re in the Range Club. This is a demo, so nothing was sent or saved.';
      var r = $('#joinBtn').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top);
    });
  })();

  renderDrawer();
})();
