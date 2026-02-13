export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export type GameState = 'menu' | 'playing' | 'gameover';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Star {
  x: number;
  y: number;
  speed: number;
  size: number;
  brightness: number;
}
