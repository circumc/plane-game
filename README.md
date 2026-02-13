# 飞机大战 (Space Shooter)

一个基于 HTML5 Canvas + TypeScript 的经典飞机大战游戏。

## 游戏截图

![menu](./screenshots/menu.png)
![gameplay](./screenshots/gameplay.png)

## 游戏玩法

- **操作方式**: 方向键 / WASD / 鼠标移动控制飞船
- **自动射击**: 飞船自动发射子弹
- **消灭敌机**: 击中红色敌机得 10 分，击中灰色陨石得 5 分
- **生命系统**: 玩家有 3 条命，被敌机或陨石撞到扣 1 条命，受击后有 1 秒无敌时间
- **游戏状态**: 包含开始菜单、游戏进行中、游戏结束三个状态

## 技术栈

- **Vite** - 构建工具 + 开发服务器
- **TypeScript** - 类型安全
- **HTML5 Canvas** - 游戏渲染（纯手写，无游戏引擎）

## 项目结构

```
src/
├── main.ts        # 入口文件：初始化 Canvas，启动游戏
├── game.ts        # 游戏核心：游戏循环、状态机、碰撞处理
├── player.ts      # 玩家飞船：键盘/鼠标控制、自动射击、生命值
├── bullet.ts      # 子弹系统：发射、移动、回收
├── enemy.ts       # 敌机：随机生成、向下移动
├── meteor.ts      # 陨石：随机生成、旋转下落
├── collision.ts   # 碰撞检测：AABB 矩形碰撞
├── renderer.ts    # 渲染器：绘制所有游戏对象 + UI + 粒子特效
├── types.ts       # 类型定义
└── style.css      # 样式
```

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:5173` 即可游玩。

## 开发过程

### 第一轮：实现"能玩"的基础版本

1. 使用 `npm create vite@latest` 初始化 vanilla-ts 模板
2. 设计游戏架构：状态机（Menu / Playing / GameOver）+ requestAnimationFrame 游戏循环
3. 实现玩家飞船，支持方向键和鼠标两种控制方式
4. 实现子弹自动发射系统
5. 实现敌机和陨石的随机生成与下落
6. 实现 AABB 碰撞检测（子弹vs敌机、子弹vs陨石、敌机/陨石vs玩家）
7. 实现程序化图形渲染（无需外部图片资源）
8. 添加 HUD（分数、生命值）、爆炸粒子特效、滚动星空背景

### 核心技术点

- **游戏循环**: 使用 `requestAnimationFrame` + delta time 保证帧率无关的平滑运动
- **碰撞检测**: 简单高效的 AABB 矩形碰撞
- **程序化渲染**: 所有游戏对象（飞船、敌机、陨石、子弹、爆炸）均通过 Canvas API 程序化绘制
- **状态机**: 清晰的三态切换（菜单 → 游戏中 → 结束），便于扩展
- **无敌帧**: 受击后 1 秒无敌 + 闪烁视觉反馈
