// 모든 튜닝 값의 단일 출처. 동작을 바꾸려면 여기만 손대면 된다.
export const CONFIG = {
  // 흐름장: 배 표류·파도·물마루가 모두 이 noise 장을 공유한다
  flow: {
    noiseScale: 0.0022,   // 공간 주파수 ↑ = 더 잘게 굽이치는 흐름
    timeScale: 0.00025,   // 시간 주파수 ↑ = 흐름장이 빠르게 변형
    turns: 3,             // noise(−1~1)에 곱해 각도 범위를 정함 (×π)
  },

  // 배: 흐름에 떠밀리되 사용자 추진력이 일시적으로 더해진다
  boat: {
    flowStrength: 0.035,  // 흐름이 배를 미는 세기 (↓ 낮을수록 배가 수렴 지점에 덜 갇힘)
    friction: 0.95,       // 속도 감쇠(관성). 1에 가까울수록 미끄러진다 (↓ 낮을수록 흐름에 덜 끌려다님)
    thrust: 1.8,          // 클릭 1회의 추진력 크기
    thrustRamp: 0.22,     // 추진력이 목표치까지 차오르는 속도 (↓ 낮을수록 더 부드럽게 swell)
    thrustDecay: 0.95,    // 추진력의 매 프레임 감쇠 → 결국 흐름이 이긴다
    turnRate: 0.12,       // 진행 방향으로 선회하는 속도 (↓ 낮을수록 크게 도는 느낌)
    trailMax: 90,         // 항적 점 개수
    wrapMargin: 40,       // 화면 밖 이 거리만큼 나가면 반대편에서 재등장
    wrapNudge: 15.0,      // wrap 직후 중앙 방향으로 주는 초기 velocity
  },

  // 배경 잔물결: 먼 바다 (따뜻한 황혼 윤슬). 수명을 짧게 둬 긴 곡선 줄무늬 대신 잔잔히 반짝이게 한다
  waves: {
    count: 1600,
    len: 35,              // 입자 수명(프레임)
    speed: 1.0,           // 흐름을 따라 흐르는 속도
    color: '224, 184, 142',
    alpha: 0.28,
  },

  // 큰 물마루: 호쿠사이의 갈고리 형태
  crests: {
    count: 9,
    scaleMin: 26,
    scaleRange: 46,       // scale ∈ [scaleMin, scaleMin+scaleRange]
    drift: 0.5,           // 흐름을 따라 떠다니는 속도
    speedMin: 0.012,      // 부서짐 주기 속도
    speedRange: 0.014,
    lifeMin: 220,         // 생애(프레임)
    lifeRange: 180,
    layers: 4,            // 동심 갈고리 겹 수
    curlMax: 1.1,         // 갈고리 말림 최대치
    // 깊이에 따른 색 보간: near(큰 마루) ← → far(작은 마루)
    colorNear: [210, 232, 255],
    colorFar: [80, 135, 190],
    baseAlpha: 0.62,
  },

  // 물보라: 갈고리 끝에서 흩날리는 포말
  foam: {
    breakThreshold: 0.82, // 이 이상 부서질 때만 물보라 발생
    spawnChance: 0.5,
    perBurst: 3,
    gravity: 0.04,
    lifeMin: 18,
    lifeRange: 22,
    color: '205, 228, 255',
  },

  // 배 실루엣 (따뜻한 상아빛) + 항적 색
  boatRender: {
    color: '255, 240, 220',
    alpha: 0.9,
    lineWidth: 1.4,
    trailColor: '206, 168, 134',
  },

  // 화면 잔상·시야 제한 (따뜻한 어둠)
  scene: {
    fadeColor: '24, 14, 13',  // 매 프레임 덧칠하는 어둠(잔상 길이 제어)
    fadeAlpha: 0.18,
    vignetteInner: 150,      // 이 반경까지는 선명
    vignetteOuterRatio: 0.85, // max(W,H) × 이 값 = 어둠이 완성되는 반경
    vignetteColor: '13, 7, 6',
    vignetteAlpha: 0.6,
  },

  // 배를 감싸는 은은한 발광 — 화면의 초점(호박색 등불)
  glow: {
    radius: 100,             // 발광 반경
    color: '236, 184, 128',
    alpha: 0.12,
  },
};

// 시간대 테마: 낮/저녁/밤. CONFIG의 해당 섹션을 덮어써서 적용한다.
// (저녁이 기본값이므로 dusk는 CONFIG 원본 값과 동일하게 둔다)
export const THEMES = {
  day: {
    label: '낮',
    bodyGradient: 'radial-gradient(ellipse at 50% 38%, #5c7282 0%, #3f5364 55%, #28394a 100%)',
    scene: { fadeColor: '58, 74, 88', vignetteColor: '18, 26, 34', vignetteAlpha: 0.62 },
    waves: { color: '215, 228, 232', alpha: 0.3 },
    boatRender: { color: '22, 26, 32', alpha: 0.85, trailColor: '40, 52, 64' },
    glow: { color: '255, 228, 178', alpha: 0.14 },
  },
  dusk: {
    label: '저녁',
    bodyGradient: 'radial-gradient(ellipse at 50% 38%, #33231d 0%, #1d1310 55%, #0a0605 100%)',
    scene: { fadeColor: '24, 14, 13', vignetteColor: '13, 7, 6', vignetteAlpha: 0.6 },
    waves: { color: '224, 184, 142', alpha: 0.28 },
    boatRender: { color: '255, 240, 220', alpha: 0.9, trailColor: '206, 168, 134' },
    glow: { color: '236, 184, 128', alpha: 0.12 },
  },
  night: {
    label: '밤',
    bodyGradient: 'radial-gradient(ellipse at 50% 38%, #0c1730 0%, #070d1c 55%, #020407 100%)',
    scene: { fadeColor: '6, 10, 22', vignetteColor: '2, 4, 9', vignetteAlpha: 0.68 },
    waves: { color: '170, 195, 225', alpha: 0.22 },
    boatRender: { color: '222, 232, 245', alpha: 0.85, trailColor: '120, 150, 190' },
    glow: { color: '170, 195, 230', alpha: 0.1 },
  },
};

// 테마를 CONFIG에 적용하고, body에 적용할 배경 그라데이션 문자열을 반환한다.
export function applyTheme(name) {
  const theme = THEMES[name];
  if (!theme) return null;
  Object.assign(CONFIG.scene, theme.scene);
  Object.assign(CONFIG.waves, theme.waves);
  Object.assign(CONFIG.boatRender, theme.boatRender);
  Object.assign(CONFIG.glow, theme.glow);
  return theme.bodyGradient;
}
