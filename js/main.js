import { CONFIG, applyTheme } from './config.js';
import { Waves } from './waves.js';
import { Boat } from './boat.js';
// 호쿠사이 갈고리 물마루는 현재 비활성. 되살리려면 아래 crests 관련 줄을 함께 복구한다.
// import { Crests } from './crests.js';

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const hint = document.getElementById('hint');
const themeButtons = document.querySelectorAll('#theme-switch button');

let W = 0, H = 0;
let waves, boat;

// W,H는 항상 논리(CSS) 픽셀 기준 — 캔버스 내부 해상도만 devicePixelRatio로 키워 또렷하게 그린다
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); // 과도한 해상도는 성능 비용만 늘려 상한을 둔다
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // 매번 절대값으로 재설정(누적 스케일 방지)
  if (boat) boat.setBounds(W, H);
  if (waves) waves.seed(W, H);
}

let t = 0;
function frame() {
  t++;
  const s = CONFIG.scene;

  // 잔상: 완전히 지우지 않고 남색을 덧칠해 흐른 자취를 남긴다
  ctx.fillStyle = `rgba(${s.fadeColor}, ${s.fadeAlpha})`;
  ctx.fillRect(0, 0, W, H);

  boat.update(t);
  boat.drawGlow(ctx);   // 배 둘레 발광(초점) — 바다보다 먼저 깔아 은은히
  waves.draw(ctx, t);   // 먼 바다
  boat.drawTrail(ctx);
  boat.draw(ctx);

  // 시야 제한: 배 주변만 선명, 먼 바다는 어둠 — 도착지를 알 수 없다
  const g = ctx.createRadialGradient(
    boat.x, boat.y, s.vignetteInner,
    boat.x, boat.y, Math.max(W, H) * s.vignetteOuterRatio
  );
  g.addColorStop(0, `rgba(${s.vignetteColor}, 0)`);
  g.addColorStop(1, `rgba(${s.vignetteColor}, ${s.vignetteAlpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  requestAnimationFrame(frame);
}

function handlePush(cx, cy) {
  boat.pushTo(cx, cy);
  if (hint.style.opacity !== '0') hint.style.opacity = '0';
}

function setTheme(name) {
  const bg = applyTheme(name);
  if (!bg) return;
  document.body.style.background = bg;
  themeButtons.forEach((b) => b.classList.toggle('active', b.dataset.theme === name));
}

function init() {
  resize();
  boat = new Boat(W, H);
  waves = new Waves(W, H);

  canvas.addEventListener('click', (e) => handlePush(e.clientX, e.clientY));

  // 모바일: 탭 1회뿐 아니라 드래그하는 동안 계속 그 방향으로 밀어준다
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const tch = e.touches[0];
    handlePush(tch.clientX, tch.clientY);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const tch = e.touches[0];
    handlePush(tch.clientX, tch.clientY);
  }, { passive: false });

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resize);
  }

  themeButtons.forEach((b) => {
    b.addEventListener('click', () => setTheme(b.dataset.theme));
  });

  frame();
}

init();
