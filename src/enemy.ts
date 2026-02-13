import { CANVAS_WIDTH } from './types';
import type { Rect } from './types';

export class Enemy {
  x: number;
  y: number;
  width = 44;
  height = 44;
  speed: number;
  scoreValue = 10;
  active = true;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.speed = 120 + Math.random() * 100; // 120~220
  }

  update(dt: number) {
    this.y += this.speed * dt;
    if (this.y > 650) {
      this.active = false;
    }
  }

  getRect(): Rect {
    return {
      x: this.x - this.width * 0.35,
      y: this.y - this.height * 0.35,
      width: this.width * 0.7,
      height: this.height * 0.7,
    };
  }
}

export class EnemyManager {
  enemies: Enemy[] = [];
  private spawnTimer = 0;
  private spawnInterval = 1500; // ms

  update(dt: number, _now: number) {
    this.spawnTimer += dt * 1000;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer -= this.spawnInterval;
      const x = 50 + Math.random() * (CANVAS_WIDTH - 100);
      this.enemies.push(new Enemy(x, -40));
    }
    for (const e of this.enemies) {
      e.update(dt);
    }
    this.enemies = this.enemies.filter(e => e.active);
  }

  clear() {
    this.enemies = [];
    this.spawnTimer = 0;
  }
}
