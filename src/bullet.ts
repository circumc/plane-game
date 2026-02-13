import type { Rect } from './types';

export class Bullet {
  x: number;
  y: number;
  width = 6;
  height = 16;
  speed = -500; // moving upward
  active = true;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  update(dt: number) {
    this.y += this.speed * dt;
    if (this.y < -20) {
      this.active = false;
    }
  }

  getRect(): Rect {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height / 2,
      width: this.width,
      height: this.height,
    };
  }
}

export class BulletPool {
  bullets: Bullet[] = [];

  spawn(x: number, y: number) {
    this.bullets.push(new Bullet(x, y));
  }

  update(dt: number) {
    for (const b of this.bullets) {
      b.update(dt);
    }
    this.bullets = this.bullets.filter(b => b.active);
  }

  clear() {
    this.bullets = [];
  }
}
