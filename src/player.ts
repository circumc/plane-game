import { CANVAS_WIDTH, CANVAS_HEIGHT } from './types';
import type { Rect } from './types';

export class Player {
  x: number;
  y: number;
  width = 48;
  height = 52;
  speed = 400;
  health = 3;
  maxHealth = 3;
  private lastFireTime = 0;
  private fireRate = 200; // ms between shots
  private invincibleUntil = 0;
  private moveLeft = false;
  private moveRight = false;
  private mouseX: number | null = null;

  constructor() {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT - 60;
  }

  reset() {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT - 60;
    this.health = this.maxHealth;
    this.lastFireTime = 0;
    this.invincibleUntil = 0;
    this.moveLeft = false;
    this.moveRight = false;
    this.mouseX = null;
  }

  handleKeyDown(key: string) {
    if (key === 'ArrowLeft' || key === 'a') this.moveLeft = true;
    if (key === 'ArrowRight' || key === 'd') this.moveRight = true;
  }

  handleKeyUp(key: string) {
    if (key === 'ArrowLeft' || key === 'a') this.moveLeft = false;
    if (key === 'ArrowRight' || key === 'd') this.moveRight = false;
  }

  handleMouseMove(canvasX: number) {
    this.mouseX = canvasX;
  }

  handleMouseLeave() {
    this.mouseX = null;
  }

  update(dt: number) {
    if (this.mouseX !== null) {
      // Mouse control: smoothly move toward mouse X
      const diff = this.mouseX - this.x;
      if (Math.abs(diff) > 2) {
        this.x += diff * 8 * dt;
      }
    } else {
      // Keyboard control
      if (this.moveLeft) this.x -= this.speed * dt;
      if (this.moveRight) this.x += this.speed * dt;
    }

    // Clamp to canvas bounds
    const half = this.width / 2;
    if (this.x < half) this.x = half;
    if (this.x > CANVAS_WIDTH - half) this.x = CANVAS_WIDTH - half;
  }

  canFire(now: number): boolean {
    if (now - this.lastFireTime >= this.fireRate) {
      this.lastFireTime = now;
      return true;
    }
    return false;
  }

  takeDamage(now: number): boolean {
    if (now < this.invincibleUntil) return false;
    this.health--;
    this.invincibleUntil = now + 1000; // 1s invincibility
    return this.health <= 0;
  }

  isInvincible(now: number): boolean {
    return now < this.invincibleUntil;
  }

  getRect(): Rect {
    return {
      x: this.x - this.width * 0.3,
      y: this.y - this.height * 0.3,
      width: this.width * 0.6,
      height: this.height * 0.6,
    };
  }
}
