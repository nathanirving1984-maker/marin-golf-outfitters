/* Hero particle field: dimple dots and grass blades that scatter from the pointer. */
(function () {
  window.MGO = window.MGO || {};
  window.MGO.initField = function (canvas, opts) {
    var reduce = opts.reduce;
    var ctx = canvas.getContext('2d');
    var host = canvas.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, parts = [], raf = 0, visible = true;
    var pointer = { x: -9999, y: -9999, active: false };
    var palette = ['rgba(29,74,56,.30)', 'rgba(29,74,56,.18)', 'rgba(95,138,116,.35)', 'rgba(95,138,116,.22)', 'rgba(238,106,75,.40)'];

    function build() {
      var r = host.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(170, Math.max(60, (w * h) / 8500)));
      parts = [];
      for (var i = 0; i < n; i++) {
        var blade = Math.random() < 0.32;
        parts.push({
          hx: Math.random() * w, hy: Math.random() * h, x: 0, y: 0, vx: 0, vy: 0,
          s: blade ? 6 + Math.random() * 8 : 1.4 + Math.random() * 3.2,
          blade: blade, rot: (Math.random() - 0.5) * 0.9, ph: Math.random() * 6.28,
          c: palette[(Math.random() * palette.length) | 0]
        });
        parts[i].x = parts[i].hx; parts[i].y = parts[i].hy;
      }
      draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
        if (p.blade) {
          ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          var vel = Math.min(1.2, Math.hypot(p.vx, p.vy) * 0.08);
          var a = p.rot + (p.x - p.hx) * 0.01;
          ctx.beginPath(); ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(p.x + Math.sin(a) * p.s * 0.2 + vel * 3, p.y - p.s * 0.55, p.x + Math.sin(a) * p.s * 0.8, p.y - p.s);
          ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill();
        }
      }
    }

    function step(t) {
      var time = t * 0.001, R = 130, R2 = R * R;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var tx = p.hx + Math.sin(time * 0.6 + p.ph) * 5, ty = p.hy + Math.cos(time * 0.5 + p.ph) * 4;
        p.vx += (tx - p.x) * 0.045; p.vy += (ty - p.y) * 0.045;
        if (pointer.active) {
          var dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            var d = Math.sqrt(d2), f = (1 - d / R); f = f * f * 3.4;
            p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          }
        }
        p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
      }
      draw(t);
    }

    function loop(t) { raf = 0; if (!visible || document.hidden) return; step(t); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }

    function move(e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.active = pointer.y > -140 && pointer.y < r.height + 140;
    }
    function leave() { pointer.active = false; }

    if (!reduce) {
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', move, { passive: true });
      window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') leave(); }, { passive: true });
      window.addEventListener('pointercancel', leave, { passive: true });
      document.addEventListener('pointerleave', leave);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    }
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }, { rootMargin: '100px' }).observe(host);
    var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(build, 120); }).observe(host);
    build(); start();
  };
})();
