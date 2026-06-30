import { flowAngle } from './flow.js';
import { CONFIG } from './config.js';

// 먼 바다의 잔물결. 흐름장을 따라 흐르는 짧은 선분 입자들.
export class Waves {
  constructor(W, H) {
    this.cfg = CONFIG.waves;
    this.seed(W, H);
  }

  seed(W, H) {
    this.W = W; this.H = H;
    this.particles = [];
    for (let i = 0; i < this.cfg.count; i++) {
      this.particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        life: Math.random() * this.cfg.len,
      });
    }
  }

  // 흐른 흔적을 한 번의 path로 모아 그린다(성능). update와 draw를 겸한다.
  draw(ctx, t) {
    const { speed, len, color, alpha } = this.cfg;
    ctx.strokeStyle = `rgba(${color}, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const p of this.particles) {
      const a = flowAngle(p.x, p.y, t);
      const px = p.x, py = p.y;
      p.x += Math.cos(a) * speed;
      p.y += Math.sin(a) * speed;
      p.life -= 1;
      if (p.life <= 0 || p.x < 0 || p.x > this.W || p.y < 0 || p.y > this.H) {
        p.x = Math.random() * this.W;
        p.y = Math.random() * this.H;
        p.life = len;
        continue; // 재배치된 프레임은 선분을 잇지 않는다(점프 방지)
      }
      ctx.moveTo(px, py);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
}
