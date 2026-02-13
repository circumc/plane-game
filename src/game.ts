import { CANVAS_WIDTH, CANVAS_HEIGHT } from './types';
import type { GameState } from './types';
import { Player } from './player';
import { BulletPool } from './bullet';
import { EnemyManager } from './enemy';
import { MeteorManager } from './meteor';
import { rectsOverlap } from './collision';
import { Renderer } from './renderer';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: Renderer;
  private state: GameState = 'menu';
  private player: Player;
  private bullets: BulletPool;
  private enemyManager: EnemyManager;
  private meteorManager: MeteorManager;
  private score = 0;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.renderer = new Renderer(this.ctx);
    this.player = new Player();
    this.bullets = new BulletPool();
    this.enemyManager = new EnemyManager();
    this.meteorManager = new MeteorManager();

    this.setupInput();
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  private setupInput() {
    // Keyboard
    window.addEventListener('keydown', (e) => {
      if (this.state === 'playing') {
        this.player.handleKeyDown(e.key);
      }
      if (this.state === 'gameover' && e.key === ' ') {
        this.startGame();
      }
      if (this.state === 'menu' && (e.key === ' ' || e.key === 'Enter')) {
        this.startGame();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (this.state === 'playing') {
        this.player.handleKeyUp(e.key);
      }
    });

    // Mouse move on canvas
    this.canvas.addEventListener('mousemove', (e) => {
      if (this.state === 'playing') {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = CANVAS_WIDTH / rect.width;
        const canvasX = (e.clientX - rect.left) * scaleX;
        this.player.handleMouseMove(canvasX);
      }
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.player.handleMouseLeave();
    });

    // Click for menu / game over
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const scaleY = CANVAS_HEIGHT / rect.height;
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;

      if (this.state === 'menu') {
        // Check start button area
        const btnX = CANVAS_WIDTH / 2 - 100;
        const btnY = 300;
        if (cx >= btnX && cx <= btnX + 200 && cy >= btnY && cy <= btnY + 56) {
          this.startGame();
        }
      } else if (this.state === 'gameover') {
        const btnX = CANVAS_WIDTH / 2 - 90;
        // Restart button
        if (cx >= btnX && cx <= btnX + 180 && cy >= 340 && cy <= 390) {
          this.startGame();
        }
        // Menu button
        if (cx >= btnX && cx <= btnX + 180 && cy >= 410 && cy <= 460) {
          this.goToMenu();
        }
      }
    });
  }

  private startGame() {
    this.state = 'playing';
    this.score = 0;
    this.player.reset();
    this.bullets.clear();
    this.enemyManager.clear();
    this.meteorManager.clear();
    this.renderer.particles = [];
  }

  private goToMenu() {
    this.state = 'menu';
    this.bullets.clear();
    this.enemyManager.clear();
    this.meteorManager.clear();
    this.renderer.particles = [];
  }

  private gameOver() {
    this.state = 'gameover';
    this.renderer.spawnExplosion(this.player.x, this.player.y, '#00d4ff', 20);
  }

  private loop = (timestamp: number) => {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05); // cap at 50ms
    this.lastTime = timestamp;

    this.update(dt, timestamp);
    this.render(timestamp);

    requestAnimationFrame(this.loop);
  };

  private update(dt: number, now: number) {
    this.renderer.updateStars(dt);
    this.renderer.updateParticles(dt);

    if (this.state !== 'playing') return;

    this.player.update(dt);
    this.bullets.update(dt);
    this.enemyManager.update(dt, now);
    this.meteorManager.update(dt, now);

    // Auto fire
    if (this.player.canFire(now)) {
      this.bullets.spawn(this.player.x, this.player.y - 30);
    }

    // Collision: bullets vs enemies
    for (const bullet of this.bullets.bullets) {
      if (!bullet.active) continue;
      for (const enemy of this.enemyManager.enemies) {
        if (!enemy.active) continue;
        if (rectsOverlap(bullet.getRect(), enemy.getRect())) {
          bullet.active = false;
          enemy.active = false;
          this.score += enemy.scoreValue;
          this.renderer.spawnExplosion(enemy.x, enemy.y, '#ff4444');
        }
      }
    }

    // Collision: bullets vs meteors
    for (const bullet of this.bullets.bullets) {
      if (!bullet.active) continue;
      for (const meteor of this.meteorManager.meteors) {
        if (!meteor.active) continue;
        if (rectsOverlap(bullet.getRect(), meteor.getRect())) {
          bullet.active = false;
          meteor.active = false;
          this.score += meteor.scoreValue;
          this.renderer.spawnExplosion(meteor.x, meteor.y, '#888888');
        }
      }
    }

    // Collision: enemies vs player
    const playerRect = this.player.getRect();
    for (const enemy of this.enemyManager.enemies) {
      if (!enemy.active) continue;
      if (rectsOverlap(playerRect, enemy.getRect())) {
        enemy.active = false;
        this.renderer.spawnExplosion(enemy.x, enemy.y, '#ff4444');
        const isDead = this.player.takeDamage(now);
        if (isDead) {
          this.gameOver();
          return;
        }
      }
    }

    // Collision: meteors vs player
    for (const meteor of this.meteorManager.meteors) {
      if (!meteor.active) continue;
      if (rectsOverlap(playerRect, meteor.getRect())) {
        meteor.active = false;
        this.renderer.spawnExplosion(meteor.x, meteor.y, '#888888');
        const isDead = this.player.takeDamage(now);
        if (isDead) {
          this.gameOver();
          return;
        }
      }
    }
  }

  private render(now: number) {
    this.renderer.clear();
    this.renderer.drawStars();

    if (this.state === 'menu') {
      this.renderer.drawMenuScreen();
      return;
    }

    // Draw game objects
    for (const bullet of this.bullets.bullets) {
      this.renderer.drawBullet(bullet);
    }
    for (const enemy of this.enemyManager.enemies) {
      this.renderer.drawEnemy(enemy);
    }
    for (const meteor of this.meteorManager.meteors) {
      this.renderer.drawMeteor(meteor);
    }

    if (this.state === 'playing') {
      this.renderer.drawPlayer(this.player, now);
    }

    this.renderer.drawParticles();
    this.renderer.drawHUD(this.score, this.player.health, this.player.maxHealth);

    if (this.state === 'gameover') {
      this.renderer.drawGameOverScreen(this.score);
    }
  }
}
