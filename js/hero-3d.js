// ── hero 3D: вращающийся wireframe torus knot ──
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

(function() {
  var container = document.getElementById('hero-3d');
  if (!container) return;

  var size = container.clientWidth || 140;

  var scene  = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 5;

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(size, size);
  container.appendChild(renderer.domElement);

  // акцентный цвет из CSS-переменной
  var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2D7FF9';

  var geometry = new THREE.TorusKnotGeometry(1, 0.32, 120, 16);
  var material = new THREE.MeshBasicMaterial({ color: accent, wireframe: true });
  var mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  function resize() {
    var s = container.clientWidth;
    if (!s || s === size) return;
    size = s;
    renderer.setSize(size, size);
  }

  var visible = true;
  new IntersectionObserver(function(entries) {
    visible = entries[0].isIntersecting;
    if (visible) requestAnimationFrame(tick);
  }, { threshold: 0 }).observe(container);

  window.addEventListener('resize', resize);

  function tick() {
    if (!visible) return;
    mesh.rotation.x += 0.004;
    mesh.rotation.y += 0.007;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
