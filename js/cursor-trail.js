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
    'z-index:9999',
    // gooey: лёгкий blur склеивает соседние круги, высокий contrast возвращает резкие края.
    // глаз видит чёткую форму, но соседние точки сливаются в единое пятно
    'filter:blur(3px) contrast(14)',
    'will-change:filter'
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

    // полная непрозрачность — контраст gooey-фильтра сам отсечёт «хвост» по размеру
    for (var j = 0; j < points.length; j++) {
      var p = points[j];
      var age = (now - p.t) / LIFE;       // 0 → 1
      var size = MAX_RADIUS * (1 - age);  // линейное уменьшение
      if (size <= 0.3) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
