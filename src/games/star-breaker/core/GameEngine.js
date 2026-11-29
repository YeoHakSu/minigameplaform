
import Player from "../entities/Player.js";
import Enemy from "../entities/Enemy.js";
import WeaponManager from "../weapons/weapons/WeaponManager.js";
import GameState from "./GameState.js";

export default class GameEngine {
  constructor(canvas, config = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.width = canvas.width;
    this.height = canvas.height;

    this.config = {
      duration: 90,
      enemySpawnInterval: 1.2,
      ...config,
    };

    this.state = new GameState(this.config.duration);
    this.player = new Player(this.width / 2, this.height / 2);
    this.weaponManager = new WeaponManager();

    this.enemies = [];
    this.keys = {};
    this.lastTime = 0;
    this.spawnTimer = 0;
    this.animationId = null;
    this.running = false;
    this.lastShot = 0;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.loop = this.loop.bind(this);

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
  }

  start() {
    if (this.running) return;

    this.running = true;
    this.state.start();
    this.lastTime = performance.now();
    this.animationId = requestAnimationFrame(this.loop);
  }

  handleKeyDown(event) {
    this.keys[event.key.toLowerCase()] = true;

    if (
      ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(event.key.toLowerCase())
    ) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    this.keys[event.key.toLowerCase()] = false;
  }

  update(deltaTime) {
    if (this.state.gameOver || this.state.paused) return;

    this.state.update(deltaTime);

    if (this.state.gameOver) return;

    let dx = 0;
    let dy = 0;

    if (this.keys.w || this.keys.arrowup) dy -= 1;
    if (this.keys.s || this.keys.arrowdown) dy += 1;
    if (this.keys.a || this.keys.arrowleft) dx -= 1;
    if (this.keys.d || this.keys.arrowright) dx += 1;

    const length = Math.hypot(dx, dy);

    if (length > 0) {
      dx /= length;
      dy /= length;
    }

    this.player.move(dx, dy, deltaTime, {
      width: this.width,
      height: this.height,
    });

    this.spawnTimer += deltaTime;

    if (this.spawnTimer >= this.config.enemySpawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }

    this.enemies.forEach((enemy) => {
      enemy.update(deltaTime, this.player);
    });

    this.enemies = this.enemies.filter((enemy) => enemy.hp > 0);

    this.autoAttack(deltaTime);

    this.weaponManager.update(deltaTime, {
      player: this.player,
      enemies: this.enemies,
    });

    this.checkCollisions();
  }

  spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x;
    let y;

    if (side === 0) {
      x = Math.random() * this.width;
      y = -30;
    } else if (side === 1) {
      x = this.width + 30;
      y = Math.random() * this.height;
    } else if (side === 2) {
      x = Math.random() * this.width;
      y = this.height + 30;
    } else {
      x = -30;
      y = Math.random() * this.height;
    }

    const enemy = new Enemy(x, y);
    this.enemies.push(enemy);
  }

  autoAttack(deltaTime) {
    this.lastShot += deltaTime;

    if (this.lastShot < 0.7 || this.enemies.length === 0) {
      return;
    }

    this.lastShot = 0;

    const target = this.findNearestEnemy();

    if (target) {
      this.weaponManager.fireWeapon(
        "laser",
        this.player,
        target
      );
    }
  }

  findNearestEnemy() {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const enemy of this.enemies) {
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (distance < nearestDistance) {
        nearest = enemy;
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  checkCollisions() {
    for (const enemy of this.enemies) {
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (distance < enemy.radius + this.player.radius) {
        this.player.takeDamage(enemy.damage);
      }
    }

    if (!this.player.alive) {
      this.state.end();
      this.running = false;
    }
  }

  render() {
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = "#080b18";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = "rgba(120, 150, 255, 0.07)";

    for (let x = 0; x < this.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    for (let y = 0; y < this.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    this.enemies.forEach((enemy) => enemy.draw?.(ctx));

    this.drawPlayer(ctx);
    this.drawProjectiles(ctx);
  }

  drawPlayer(ctx) {
    const p = this.player;

    const gradient = ctx.createRadialGradient(
      p.x, p.y, 2,
      p.x, p.y, p.radius * 2.5
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.3, "#8cecff");
    gradient.addColorStop(1, "rgba(80,180,255,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8cecff";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawProjectiles(ctx) {
    const projectiles = this.weaponManager.getProjectiles?.() ?? [];

    projectiles.forEach((projectile) => {
      ctx.fillStyle = projectile.color || "#8cecff";
      ctx.beginPath();
      ctx.arc(
        projectile.x,
        projectile.y,
        projectile.radius || 4,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });
  }

  loop(timestamp) {
    if (!this.running) return;

    const deltaTime = Math.min(
      (timestamp - this.lastTime) / 1000,
      0.05
    );

    this.lastTime = timestamp;

    this.update(deltaTime);
    this.render();

    if (this.running) {
      this.animationId = requestAnimationFrame(this.loop);
    }
  }

  pause() {
    this.state.pause();
  }

  resume() {
    this.state.resume();
  }

  destroy() {
    this.running = false;

    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
  }
}

