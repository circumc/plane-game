import { CANVAS_WIDTH } from './types';
import type { Rect } from './types';

export class Meteor {
  x: number;
  y: number;
  radius: number;
  speed: number;
  rotation = 0;
  rotationSpeed: number;
  scoreValue = 5;
  active = true;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.radius = 16 + Math.random() * 14; // 16~30
    this.speed = 80 + Math.random() * 80; // 80~160
    this.rotationSpeed = (Math.random() - 0.5) * 3;
  }

  update(dt: number) {
    this.y += this.speed * dt;
    this.rotation += this.rotationSpeed * dt;
    if (this.y > 650) {
      this.active = false;
    }
  }

  getRect(): Rect {
    const size = this.radius * 1.2;
    return {
      x: this.x - size,
      y: this.y - size,
      width: size * 2,
      height: size * 2,
    };
  }
}

export class MeteorManager {
  meteors: Meteor[] = [];
  private spawnTimer = 0;
  private spawnInterval = 2500; // ms

  update(dt: number, _now: number) {
    this.spawnTimer += dt * 1000;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer -= this.spawnInterval;
      const x = 50 + Math.random() * (CANVAS_WIDTH - 100);
      this.meteors.push(new Meteor(x, -40));
    }
    for (const m of this.meteors) {
      m.update(dt);
    }
    this.meteors = this.meteors.filter(m => m.active);
  }

  clear() {
    this.meteors = [];
    this.spawnTimer = 0;
  }
}
