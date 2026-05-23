// ── прелоадер: полоска прогресса ──
// показываем только при самом первом заходе в сессию (sessionStorage сбрасывается при закрытии вкладки)
(function() {
  var preloader = document.getElementById('preloader');
  if (!preloader) return;

  var seen = false;
  try { seen = sessionStorage.getItem('preloaderSeen') === '1'; } catch (e) {}

  if (seen) {
    preloader.remove();
    document.body.classList.add('loaded');
    return;
  }

  var barFill = document.getElementById('preloader-bar-fill');

  document.body.classList.add('preloading');

  var DURATION  = 3000;
  var startTime = performance.now();

  function tick(now) {
    var elapsed  = now - startTime;
    var progress = Math.min(elapsed / DURATION, 1);
    barFill.style.width = (progress * 100).toFixed(2) + '%';

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      barFill.style.width = '100%';
      setTimeout(function() {
        preloader.classList.add('done');
        document.body.classList.remove('preloading');
        document.body.classList.add('loaded');
        try { sessionStorage.setItem('preloaderSeen', '1'); } catch (e) {}
        setTimeout(function() { preloader.remove(); }, 450);
      }, 180);
    }
  }
  requestAnimationFrame(tick);
})();

// ── плавный скролл (лёрп) — только десктоп ──
if (window.innerWidth > 1024) {
  (function() {
    var scrollTarget = window.scrollY;
    var scrollCurrent = window.scrollY;
    var rafId = null;
    var EASE = 0.07;

    function maxScroll() {
      return document.documentElement.scrollHeight - window.innerHeight;
    }
    function clamp(v) { return Math.max(0, Math.min(maxScroll(), v)); }

    function tick() {
      scrollCurrent += (scrollTarget - scrollCurrent) * EASE;
      var diff = scrollTarget - scrollCurrent;
      if (Math.abs(diff) < 0.5) {
        scrollCurrent = scrollTarget;
        window.scrollTo(0, scrollTarget);
        rafId = null;
      } else {
        window.scrollTo(0, scrollCurrent);
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('wheel', function(e) {
      e.preventDefault();
      if (!rafId) {
        scrollCurrent = window.scrollY;
        scrollTarget = scrollCurrent;
      }
      scrollTarget = clamp(scrollTarget + e.deltaY);
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }, { passive: false });

    window.__smoothScrollTo = function(pos) {
      scrollTarget = clamp(pos);
      if (!rafId) {
        scrollCurrent = window.scrollY;
        rafId = requestAnimationFrame(tick);
      }
    };
  })();
}

// ── burger + мобильное меню ──
var burgerBtn  = document.getElementById('burger-btn');
var mobileMenu = document.getElementById('mobile-menu');

function closeMobileMenu() {
  if (!mobileMenu || !burgerBtn) return;
  mobileMenu.classList.remove('open');
  burgerBtn.classList.remove('open');
  burgerBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (burgerBtn && mobileMenu) {
  burgerBtn.addEventListener('click', function() {
    var isOpen = mobileMenu.classList.toggle('open');
    burgerBtn.classList.toggle('open', isOpen);
    burgerBtn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // закрываем меню при клике на любую ссылку внутри него
  mobileMenu.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', closeMobileMenu);
  });
}

// ── кнопка "наверх" ──
(function() {
  var btn = document.createElement('button');
  btn.className = 'scroll-top';
  btn.setAttribute('aria-label', 'наверх');
  btn.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M8 13 V3 M3 8 L8 3 L13 8"/></svg>';
  document.body.appendChild(btn);

  var SHOW_AFTER = 300;

  function update() {
    if (window.scrollY > SHOW_AFTER) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();

  btn.addEventListener('click', function() {
    if (window.__smoothScrollTo) {
      window.__smoothScrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
})();

// ── плавная прокрутка по якорям (только главная) ──
document.querySelectorAll('nav a[href^="#"], .mobile-nav a[href^="#"]').forEach(function(link) {
  link.addEventListener('click', function(e) {
    var targetEl = document.querySelector(this.getAttribute('href'));
    if (!targetEl) return;
    e.preventDefault();
    closeMobileMenu();
    if (window.__smoothScrollTo) {
      var top = targetEl.getBoundingClientRect().top + window.scrollY;
      window.__smoothScrollTo(top);
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
