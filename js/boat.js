import { flowAngle } from './flow.js';
import { CONFIG } from './config.js';

// 흐름에 떠밀리되 사용자 추진력이 일시적으로 더해지는 배.
// thrust의 매 프레임 감쇠가 "방향은 줄 수 있으나 항로는 내 것이 아니다"를 구현한다.
export class Boat {
  constructor(W, H) {
    this.cfg = CONFIG.boat;
    this.W = W; this.H = H;
    this.x = W / 2; this.y = H / 2;
    this.vx = 0; this.vy = 0;
    this.thrustX = 0; this.thrustY = 0;          // 매 프레임 실제로 가해지는 추진력
    this.thrustTargetX = 0; this.thrustTargetY = 0; // 클릭이 설정하는 목표치(서서히 차오른다)
    this.heading = 0;
    this.trail = [];
  }

  setBounds(W, H) {
    this.W = W; this.H = H;
    this.x = Math.min(this.x, W);
    this.y = Math.min(this.y, H);
  }

  // 클릭/터치 지점 방향으로 추진력 목표를 설정 — 실제 힘은 update에서 서서히 차오른다
  pushTo(cx, cy) {
    const dx = cx - this.x, dy = cy - this.y;
    const len = Math.hypot(dx, dy) || 1;
    this.thrustTargetX = (dx / len) * this.cfg.thrust;
    this.thrustTargetY = (dy / len) * this.cfg.thrust;
  }

  update(t) {
    const c = this.cfg;

    // 추진력: 목표치를 향해 부드럽게 차올랐다가(노 젓는 swell), 목표가 잦아들면 함께 사그라든다
    this.thrustX += (this.thrustTargetX - this.thrustX) * c.thrustRamp;
    this.thrustY += (this.thrustTargetY - this.thrustY) * c.thrustRamp;
    this.thrustTargetX *= c.thrustDecay;
    this.thrustTargetY *= c.thrustDecay;

    const a = flowAngle(this.x, this.y, t);
    this.vx += Math.cos(a) * c.flowStrength + this.thrustX;
    this.vy += Math.sin(a) * c.flowStrength + this.thrustY;
    this.vx *= c.friction;
    this.vy *= c.friction;
    this.x += this.vx;
    this.y += this.vy;

    // 화면 밖으로 나가면 반대편에서 재등장 — 끝없는 바다
    // wrap 시 화면 중앙 방향으로 살짝 추진력을 줘 경계에서 바로 되돌아오지 않게 한다
    const m = c.wrapMargin;
    let wrapped = false;
    if (this.x < -m) {
      this.x = this.W + m - 1; wrapped = true;
      this.vx = -c.wrapNudge; // 오른쪽에서 나타나 왼쪽(중앙)으로
    } else if (this.x > this.W + m) {
      this.x = -m + 1; wrapped = true;
      this.vx = c.wrapNudge; // 왼쪽에서 나타나 오른쪽(중앙)으로
    }
    if (this.y < -m) {
      this.y = this.H + m - 1; wrapped = true;
      this.vy = -c.wrapNudge; // 아래쪽에서 나타나 위쪽(중앙)으로
    } else if (this.y > this.H + m) {
      this.y = -m + 1; wrapped = true;
      this.vy = c.wrapNudge; // 위쪽에서 나타나 아래쪽(중앙)으로
    }

    // 진행 방향으로 서서히 선회 — 즉시 꺾이지 않고 배가 도는 맛이 난다
    if (Math.hypot(this.vx, this.vy) > 0.05) {
      const target = Math.atan2(this.vy, this.vx);
      let d = target - this.heading;
      while (d > Math.PI) d -= Math.PI * 2;   // 최단 회전 방향으로 보정
      while (d < -Math.PI) d += Math.PI * 2;
      this.heading += d * c.turnRate;
    }

    this.trail.push({ x: this.x, y: this.y, jump: wrapped });
    if (this.trail.length > c.trailMax) this.trail.shift();
  }

  drawTrail(ctx) {
    const { trailColor } = CONFIG.boatRender;
    const n = this.trail.length;
    for (let i = 1; i < n; i++) {
      if (this.trail[i].jump) continue; // 순간이동 구간은 건너뛴다
      ctx.strokeStyle = `rgba(${trailColor}, ${(i / n) * 0.25})`;
      ctx.beginPath();
      ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y);
      ctx.lineTo(this.trail[i].x, this.trail[i].y);
      ctx.stroke();
    }
  }

  // 배를 감싸는 부드러운 발광 — 화면의 초점. 물마루보다 먼저 깔아 위로 떠 보인다.
  drawGlow(ctx) {
    const { radius, color, alpha } = CONFIG.glow;
    const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius);
    g.addColorStop(0, `rgba(${color}, ${alpha})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  draw(ctx) {
    const { color, alpha, lineWidth } = CONFIG.boatRender;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.heading);
    ctx.strokeStyle = `rgba(${color}, ${alpha})`;
    ctx.lineWidth = lineWidth;

    // 선체 — 앞이 뾰족한 측면 실루엣, 이물(bow)이 +x 방향
    ctx.beginPath();
    ctx.moveTo(-12, 3);
    ctx.lineTo(14, 5);   // 이물 (뾰족한 선수)
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.stroke();

    // 갑판 선 (선체 상단)
    ctx.beginPath();
    ctx.moveTo(-11, 3);
    ctx.lineTo(12, 4);
    ctx.stroke();

    // 돛대
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(-2, -17);
    ctx.stroke();

    // 메인세일 (삼각형 — 돛대 꼭대기 → 붐 끝 → 돛대 아래)
    ctx.beginPath();
    ctx.moveTo(-2, -16);
    ctx.lineTo(11, 3);
    ctx.lineTo(-2, 3);
    ctx.closePath();
    ctx.stroke();

    // 집 (앞 삼각돛)
    ctx.beginPath();
    ctx.moveTo(-2, -9);
    ctx.lineTo(14, 5);
    ctx.lineTo(-2, 3);
    ctx.closePath();
    ctx.stroke();

    // 꼭대기 깃발 (작은 삼각형)
    ctx.beginPath();
    ctx.moveTo(-2, -17);
    ctx.lineTo(3, -14);
    ctx.lineTo(-2, -13);
    ctx.stroke();

    ctx.restore();
  }
}
