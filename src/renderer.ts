import { CANVAS_WIDTH, CANVAS_HEIGHT } from './types';
import type { Star, Particle } from './types';
import { Player } from './player';
import { Bullet } from './bullet';
import { Enemy } from './enemy';
import { Meteor } from './meteor';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];
  particles: Particle[] = [];

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.initStars();
  }

  private initStars() {
    for (let i = 0; i < 80; i++) {
      this.stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        speed: 20 + Math.random() * 60,
        size: 0.5 + Math.random() * 2,
        brightness: 0.3 + Math.random() * 0.7,
      });
    }
  }

  updateStars(dt: number) {
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > CANVAS_HEIGHT) {
        s.y = -2;
        s.x = Math.random() * CANVAS_WIDTH;
      }
    }
  }

  updateParticles(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }

  spawnExplosion(x: number, y: number, color: string, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 80 + Math.random() * 150;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  clear() {
    const ctx = this.ctx;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawStars() {
    const ctx = this.ctx;
    for (const s of this.stars) {
      ctx.globalAlpha = s.brightness;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawPlayer(player: Player, now: number) {
    const ctx = this.ctx;
    const { x, y } = player;

    // Blink when invincible
    if (player.isInvincible(now) && Math.floor(now / 80) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(x, y);

    // Engine glow
    ctx.fillStyle = '#0088ff';
    ctx.globalAlpha = 0.4 + Math.random() * 0.3;
    ctx.beginPath();
    ctx.moveTo(-8, 20);
    ctx.lineTo(8, 20);
    ctx.lineTo(0, 30 + Math.random() * 10);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Ship body (triangle pointing up)
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(24, 26);
    ctx.lineTo(0, 18);
    ctx.lineTo(-24, 26);
    ctx.closePath();
    ctx.fill();

    // Ship cockpit
    ctx.fillStyle = '#0088ff';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // Wing details
    ctx.fillStyle = '#00aadd';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-24, 26);
    ctx.lineTo(-8, 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 10);
    ctx.lineTo(24, 26);
    ctx.lineTo(8, 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawBullet(bullet: Bullet) {
    const ctx = this.ctx;
    // Glow effect
    ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 6, 0, Math.PI * 2);
    ctx.fill();

    // Bullet core
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(bullet.x - 2, bullet.y - 8, 4, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bullet.x - 1, bullet.y - 8, 2, 16);
  }

  drawEnemy(enemy: Enemy) {
    const ctx = this.ctx;
    const { x, y } = enemy;

    ctx.save();
    ctx.translate(x, y);

    // Enemy body (inverted triangle)
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(22, -22);
    ctx.lineTo(0, -12);
    ctx.lineTo(-22, -22);
    ctx.closePath();
    ctx.fill();

    // Enemy core
    ctx.fillStyle = '#aa0000';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // Eyes/lights
    ctx.fillStyle = '#ff8888';
    ctx.beginPath();
    ctx.arc(-6, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -6, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawMeteor(meteor: Meteor) {
    const ctx = this.ctx;
    const { x, y, radius, rotation } = meteor;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Main body
    ctx.fillStyle = '#888888';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Craters
    ctx.fillStyle = '#666666';
    ctx.beginPath();
    ctx.arc(-radius * 0.3, -radius * 0.2, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(radius * 0.2, radius * 0.3, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(radius * 0.1, -radius * 0.4, radius * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = '#999999';
    ctx.beginPath();
    ctx.arc(-radius * 0.15, -radius * 0.35, radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawParticles() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawHUD(score: number, health: number, maxHealth: number) {
    const ctx = this.ctx;

    // Score
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE: ${score}`, 16, 32);

    // Health hearts
    ctx.font = '22px sans-serif';
    let healthStr = '';
    for (let i = 0; i < maxHealth; i++) {
      healthStr += i < health ? '\u2764 ' : '\u2661 ';
    }
    ctx.fillStyle = '#ff4444';
    ctx.fillText(healthStr, 16, 60);
  }

  drawMenuScreen() {
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    // Title
    ctx.save();
    ctx.shadowColor = '#0066ff';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE SHOOTER', cx, 180);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u98de\u673a\u5927\u6218', cx, 230);

    // Start button
    const btnX = cx - 100;
    const btnY = 300;
    const btnW = 200;
    const btnH = 56;

    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 8);
    ctx.fill();

    ctx.fillStyle = '#0a0a1a';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('START GAME', cx, btnY + 36);

    // Instructions
    ctx.fillStyle = '#888888';
    ctx.font = '16px monospace';
    ctx.fillText('\u64cd\u4f5c: \u65b9\u5411\u952e / WASD / \u9f20\u6807\u79fb\u52a8', cx, 440);
    ctx.fillText('\u81ea\u52a8\u5c04\u51fb | \u6d88\u706d\u654c\u673a\u5f97\u5206', cx, 466);

    // Blinking hint
    const alpha = 0.4 + Math.sin(Date.now() / 400) * 0.4;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px monospace';
    ctx.fillText('\u70b9\u51fb\u5f00\u59cb', cx, 520);
    ctx.globalAlpha = 1;
  }

  drawGameOverScreen(score: number) {
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    // Overlay
    ctx.fillStyle = 'rgba(10, 10, 26, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Game Over text
    ctx.save();
    ctx.shadowColor = '#880000';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', cx, 200);
    ctx.restore();

    // Score
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`FINAL SCORE: ${score}`, cx, 280);

    // Restart button
    const btnX = cx - 90;
    const btnY = 340;
    const btnW = 180;
    const btnH = 50;

    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 8);
    ctx.fill();

    ctx.fillStyle = '#0a0a1a';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RESTART', cx, btnY + 33);

    // Menu button
    const mbtnY = 410;
    ctx.fillStyle = '#666666';
    ctx.beginPath();
    ctx.roundRect(btnX, mbtnY, btnW, btnH, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText('MENU', cx, mbtnY + 33);

    // Hint
    const alpha = 0.4 + Math.sin(Date.now() / 400) * 0.4;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText('\u70b9\u51fb\u6309\u94ae\u6216\u6309\u7a7a\u683c\u952e\u91cd\u65b0\u5f00\u59cb', cx, 510);
    ctx.globalAlpha = 1;
  }
}
