// ── чернильный след за курсором ──
// круги спавнятся на каждом mousemove и плавно уменьшаются + блекнут за LIFE ms.
// canvas с filter: blur+contrast даёт «gooey» эффект — при медленном движении
// круги сливаются в одну ленту, при быстром — рассыпаются на отдельные точки.

(function() {
  // пропускаем тач-устройства — там нет курсора
  if (!window.matchMedia('(hover: hover)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'cursor-trail-canvas';
  canvas.style.cssText = [
    'position:fixed',
    'inset:0',
    'width:100vw',
    'height:100vh',
    'pointer-events:none',
    'z-index:9999'
  ].join(';');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2D7FF9';

  var points = [];
  var MAX_RADIUS = 10;
  var LIFE = 1100; // ms

  window.addEventListener('mousemove', function(e) {
    points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  }, { passive: true });

  function tick() {
    var now = performance.now();
    // выкидываем старые точки
    var fresh = [];
    for (var i = 0; i < points.length; i++) {
      if (now - points[i].t < LIFE) fresh.push(points[i]);
    }
    points = fresh;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.fillStyle = accent;

    for (var j = 0; j < points.length; j++) {
      var p = points[j];
      var age = (now - p.t) / LIFE;       // 0 → 1
      var size = MAX_RADIUS * (1 - age);  // уменьшение
      if (size <= 0.2) continue;
      ctx.globalAlpha = 1 - age * 0.4;    // лёгкое блёкание (gooey filter сам по себе резкий)
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
