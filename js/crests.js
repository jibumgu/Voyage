import { flowAngle } from './flow.js';
import { lerp } from './noise.js';
import { CONFIG } from './config.js';

// 호쿠사이 파도의 핵심: 큰 물마루가 갈고리처럼 말려 부서지고 끝에서 물보라가 튄다.
export class Crests {
  constructor(W, H) {
    this.cfg = CONFIG.crests;
    this.foamCfg = CONFIG.foam;
    this.foam = [];
    this.seed(W, H);
  }

  seed(W, H) {
    this.W = W; this.H = H;
    this.crests = [];
    for (let i = 0; i < this.cfg.count; i++) {
      const c = this.spawn();
      c.age = Math.random() * c.life; // 출현 시점을 흩어 동시 부서짐 방지
      this.crests.push(c);
    }
  }

  spawn() {
    const c = this.cfg;
    return {
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      scale: c.scaleMin + Math.random() * c.scaleRange,
      phase: Math.random() * Math.PI * 2,
      speed: c.speedMin + Math.random() * c.speedRange,
      age: 0,
      life: c.lifeMin + Math.random() * c.lifeRange,
      side: Math.random() < 0.5 ? 1 : -1, // 말리는 방향
    };
  }

  // 갈고리 곡선 한 줄. 끝으로 갈수록(f²) 말림이 급격해져 호쿠사이의 갈고리가 된다.
  _stroke(ctx, cx, cy, ang, scale, curl, side, alpha, lw, rgb) {
    const N = 18;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const f = i / N;                  // 0(뿌리) → 1(갈고리 끝)
      const along = (f - 0.15) * scale; // 진행 방향 길이
      const roll = side * curl * f * f * scale * 0.9;
      const dx = Math.cos(ang) * along + Math.cos(ang + Math.PI / 2) * roll;
      const dy = Math.sin(ang) * along + Math.sin(ang + Math.PI / 2) * roll;
      const px = cx + dx, py = cy + dy;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  _drawCrest(ctx, c, t) {
    const cfg = this.cfg;
    c.age++;
    const a = flowAngle(c.x, c.y, t);  // 흐름을 타고 이동
    c.x += Math.cos(a) * cfg.drift;
    c.y += Math.sin(a) * cfg.drift;
    c.phase += c.speed;

    // 부서짐 주기: curl이 0→최대→0 진동. 최대일 때 갈고리 완성 + 물보라
    const breaking = (Math.sin(c.phase) + 1) / 2;
    const curl = breaking * cfg.curlMax;

    // 생애 페이드(태어남/사라짐)
    const lifeFade = Math.min(c.age / 30, 1) * Math.min((c.life - c.age) / 40, 1);
    const baseAlpha = cfg.baseAlpha * Math.max(0, lifeFade);

    // 깊이 색: 큰 마루(가까움)=밝은 청백, 작은 마루(멀리)=어두운 청
    const depth = Math.min(1, (c.scale - cfg.scaleMin) / cfg.scaleRange);
    const [nr, ng, nb] = cfg.colorNear;
    const [fr, fg, fb] = cfg.colorFar;
    for (let L = 0; L < cfg.layers; L++) {
      const s = c.scale * (1 - L * 0.16);
      const al = baseAlpha * (1 - L * 0.18);
      const innerLight = 1 - L / cfg.layers; // 안쪽 겹(능선)일수록 흰빛
      const r = Math.round(lerp(fr, nr, depth) + innerLight * 35);
      const g = Math.round(lerp(fg, ng, depth) + innerLight * 20);
      const b = Math.round(lerp(fb, nb, depth));
      this._stroke(ctx, c.x, c.y, a, s, curl, c.side, al, 1.3 - L * 0.15, `${r}, ${g}, ${b}`);
    }

    // 갈고리 끝이 가장 말렸을 때 물보라를 흩뿌린다
    const fc = this.foamCfg;
    if (breaking > fc.breakThreshold && Math.random() < fc.spawnChance) {
      const along = (1 - 0.15) * c.scale;
      const roll = c.side * curl * c.scale * 0.9;
      const tx = c.x + Math.cos(a) * along + Math.cos(a + Math.PI / 2) * roll;
      const ty = c.y + Math.sin(a) * along + Math.sin(a + Math.PI / 2) * roll;
      for (let k = 0; k < fc.perBurst; k++) {
        this.foam.push({
          x: tx, y: ty,
          vx: Math.cos(a) * (0.6 + Math.random()) + (Math.random() - 0.5),
          vy: Math.sin(a) * (0.6 + Math.random()) - Math.random() * 1.2, // 위로 튄다
          life: fc.lifeMin + Math.random() * fc.lifeRange,
        });
      }
    }

    if (c.age >= c.life) Object.assign(c, this.spawn());
  }

  _drawFoam(ctx) {
    const fc = this.foamCfg;
    for (let i = this.foam.length - 1; i >= 0; i--) {
      const f = this.foam[i];
      f.x += f.vx; f.y += f.vy;
      f.vy += fc.gravity;
      f.vx *= 0.98;
      f.life--;
      const al = Math.max(0, f.life / 40) * 0.7;
      ctx.fillStyle = `rgba(${fc.color}, ${al})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 1.1, 0, Math.PI * 2);
      ctx.fill();
      if (f.life <= 0) this.foam.splice(i, 1);
    }
  }

  draw(ctx, t) {
    for (const c of this.crests) this._drawCrest(ctx, c, t);
    this._drawFoam(ctx);
  }
}
