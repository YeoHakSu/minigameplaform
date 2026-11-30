
import Player from "../entities/Player.js";
import Enemy from "../entities/Enemy.js";
import WeaponManager from "../weapons/WeaponManager.js";
import GameState from "./GameState.js";

export default class GameEngine {
  constructor(canvas, config = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.width = canvas.width;
    this.height = canvas.height;

    this.config = {
      duration: 90,
      enemySpawnInterval: 0.4,
      ...config,
    };

    this.state = new GameState(this.config.duration);
    this.player = new Player(this.width / 2, this.height / 2);
    this.weaponManager = new WeaponManager();

    this.enemies = [];
    this.experienceOrbs = [];
    this.upgradeChoices = [];
    this.keys = {};
    this.mobileInput = { x: 0, y: 0 };

    this.lastTime = 0;
    this.spawnTimer = 0;
    this.lastShot = 0;
    this.nextBossTime = 30;

    this.animationId = null;
    this.running = false;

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
    this.render();
    this.animationId = requestAnimationFrame(this.loop);
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();
    this.keys[key] = true;

    if (
      ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    this.keys[event.key.toLowerCase()] = false;
  }

  setMobileInput(x, y) {
    this.mobileInput = { x, y };
  }

  update(deltaTime) {
    if (this.state.gameOver || this.state.paused) return;

    this.state.update(deltaTime);

    if (this.state.gameOver) return;

    this.player.updateStatusEffects(deltaTime);

    let dx = 0;
    let dy = 0;

    if (this.keys.w || this.keys.arrowup) dy -= 1;
    dy += this.mobileInput.y;
    if (this.keys.s || this.keys.arrowdown) dy += 1;
    if (this.keys.a || this.keys.arrowleft) dx -= 1;
    dx += this.mobileInput.x;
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

    if (this.state.elapsedTime >= this.nextBossTime) {
      this.spawnBoss();
      this.nextBossTime += 30;
    }

    this.spawnTimer += deltaTime;
    const difficultyTime = this.state.elapsedTime;
    const spawnInterval = Math.max(0.28, this.config.enemySpawnInterval * Math.pow(0.88, Math.floor(difficultyTime / 15)));

    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }

    this.enemies.forEach((enemy) => {
      enemy.update(deltaTime, this.player);
    });

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );

    this.collectExperienceOrbs();

    this.autoAttack(deltaTime);

    this.weaponManager.update(deltaTime, {
      player: this.player,
      enemies: this.enemies,
    });

    this.checkProjectileCollisions();
    this.checkPlayerCollisions();

  }

  spawnBoss() {
    const boss = new Enemy(this.width / 2, -60, "boss");
    const stage = Math.floor(this.state.elapsedTime / 30);
    boss.maxHp = 900 * Math.pow(1.35, stage);
    boss.hp = boss.maxHp;
    boss.speed = 38 + stage * 4;
    boss.radius = 46;
    boss.damage = 25 + stage * 5;
    boss.score = 2500;
    boss.xp = 60;
    boss.color = "#ff335d";
    boss.isBoss = true;
    this.enemies.push(boss);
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

    const roll = Math.random();

    let type = "normal";

    if (roll < 0.15) {
      type = "tank";
    } else if (roll < 0.4) {
      type = "fast";
    }

    const enemy = new Enemy(x, y, type);
    const difficultyStage = Math.floor(this.state.elapsedTime / 15);
    const hpMultiplier = Math.pow(1.18, difficultyStage);
    const speedMultiplier = Math.pow(1.07, difficultyStage);
    const damageMultiplier = Math.pow(1.10, difficultyStage);
    enemy.maxHp = Math.round(enemy.maxHp * hpMultiplier);
    enemy.hp = enemy.maxHp;
    enemy.speed *= speedMultiplier;
    enemy.damage = Math.round(enemy.damage * damageMultiplier);
    this.enemies.push(enemy);
  }

  autoAttack(deltaTime) {
    const weapon = this.weaponManager.weapons.laser;
    if (!weapon) return;

    const target = this.findNearestEnemy() || {
      x: this.player.x,
      y: this.player.y - 1,
    };

    // WeaponManager cooldown is the single source of truth for firing cadence.
    this.weaponManager.fireWeapon("laser", this.player, target);
  }

  findNearestEnemy() {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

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

  checkProjectileCollisions() {
    const projectiles = this.weaponManager.getProjectiles();

    for (const projectile of projectiles) {
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;

        if (projectile.hit(enemy)) {
          if (!enemy.alive && !enemy.rewardGiven) {
            enemy.rewardGiven = true;

            const reward = enemy.getReward();

            this.state.addKill(reward.score);
            if (enemy.isBoss) this.createBossUpgradeChoices();
            this.experienceOrbs.push({
              x: enemy.x,
              y: enemy.y,
              value: reward.xp,
              radius: 7,
              pulse: Math.random() * Math.PI * 2,
            });
          }
        }
      }
    }

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );
  }

  collectExperienceOrbs() {
    const magnetRadius = 124;
    const pickupRadius = this.player.radius + 9;
    const magnetSpeed = 78;

    this.experienceOrbs = this.experienceOrbs.filter((orb) => {
      const dx = this.player.x - orb.x;
      const dy = this.player.y - orb.y;
      const distance = Math.hypot(dx, dy);

      if (distance <= magnetRadius && distance > pickupRadius) {
        const pullDistance = Math.min(distance - pickupRadius, magnetSpeed * 0.05);
        orb.x += (dx / distance) * pullDistance;
        orb.y += (dy / distance) * pullDistance;
      }

      if (distance <= pickupRadius) {
        if (this.state.paused) return true;
        this.state.addExperience(orb.value);
        if (this.state.paused) this.createUpgradeChoices();
        return false;
      }
      return true;
    });
  }

  createBossUpgradeChoices() {
    this.bossUpgradeChoices = [
      { id: "attackSpeed", name: "초고속 연사", description: "공격 속도 대폭 증가", icon: "⚡" },
      { id: "piercing", name: "절대 관통", description: "레이저 관통 +2", icon: "➤" },
      { id: "moveSpeed", name: "초가속", description: "이동 속도 +30%", icon: "👟" },
      { id: "damage", name: "파괴력 폭증", description: "공격력 +50%", icon: "💥" },
    ];
    this.state.pause();
  }

  chooseBossUpgrade(id) {
    if (!this.state.paused || this.state.gameOver || !this.bossUpgradeChoices?.length) return false;
    const weapon = this.weaponManager.weapons.laser;
    const levels = this.player.buffLevels || (this.player.buffLevels = {});
    switch (id) {
      case "attackSpeed":
        weapon.cooldown = Math.max(0.08, weapon.cooldown * 0.7);
        levels.attackSpeed = (levels.attackSpeed || 1) + 1;
        break;
      case "piercing":
        weapon.piercing = (weapon.piercing || 0) + 2;
        levels.piercing = (levels.piercing || 0) + 2;
        break;
      case "moveSpeed":
        this.player.setSpeedMultiplier(this.player.speed / this.player.baseSpeed * 1.3);
        levels.moveSpeed = (levels.moveSpeed || 1) + 1;
        break;
      case "damage":
        weapon.damage *= 1.5;
        levels.damage = (levels.damage || 1) + 1;
        break;
      default:
        return false;
    }
    this.bossUpgradeChoices = [];
    this.state.resumeAfterUpgrade();
    return true;
  }

  createUpgradeChoices() {
    const pool = [
      { id: "attackSpeed", name: "공속 +30%", description: "발사 간격 감소", icon: "⚡" },
      { id: "damage", name: "공격력 +25%", description: "레이저 피해 증가", icon: "💥" },
      { id: "moveSpeed", name: "이동 속도 +15%", description: "이동 속도 증가", icon: "👟" },
      { id: "piercing", name: "관통 +1", description: "적 추가 관통", icon: "➤" },
    ];
    this.upgradeChoices = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  }

  chooseUpgrade(id) {
    if (!this.state.paused || this.state.gameOver) return false;
    const weapon = this.weaponManager.weapons.laser;
    const levels = this.player.buffLevels || (this.player.buffLevels = {});
    switch (id) {
      case "attackSpeed":
        weapon.cooldown = Math.max(0.18, weapon.cooldown * 0.7);
        levels.attackSpeed = (levels.attackSpeed || 1) + 1;
        break;
      case "damage":
        weapon.damage *= 1.25;
        levels.damage = (levels.damage || 1) + 1;
        break;
      case "moveSpeed":
        this.player.setSpeedMultiplier(this.player.speed / this.player.baseSpeed * 1.15);
        levels.moveSpeed = (levels.moveSpeed || 1) + 1;
        break;
      case "piercing":
        weapon.piercing = (weapon.piercing || 0) + 1;
        levels.piercing = (levels.piercing || 0) + 1;
        break;
      default:
        return false;
    }
    this.upgradeChoices = [];
    this.state.resumeAfterUpgrade();
    return true;
  }

  checkPlayerCollisions() {
    for (const enemy of this.enemies) {
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (
        distance <
        enemy.radius + this.player.radius
      ) {
        this.player.takeDamage(enemy.damage);
      }
    }

    if (!this.player.alive) {
      this.state.end();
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

    this.enemies.forEach((enemy) => {
      enemy.draw(ctx);
    });

    this.drawExperienceOrbs(ctx);
    this.drawPlayer(ctx);
    this.drawProjectiles(ctx);
  }

  drawExperienceOrbs(ctx) {
    this.experienceOrbs.forEach((orb) => {
      orb.pulse += 0.08;
      const glow = orb.radius + 3 + Math.sin(orb.pulse) * 2;
      ctx.save();
      ctx.shadowColor = "#65f5ff";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#75f7ff";
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, glow, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#eaffff";
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  drawPlayer(ctx) {
    const player = this.player;
    const t = performance.now() * 0.012;
    const enginePulse = 0.82 + Math.sin(t) * 0.18;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Soft cyan energy field keeps the ship readable in crowded battles.
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 42);
    glow.addColorStop(0, "rgba(80,220,255,0.30)");
    glow.addColorStop(0.55, "rgba(45,150,255,0.13)");
    glow.addColorStop(1, "rgba(45,150,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();

    // Twin blue engine trails.
    ctx.save();
    ctx.shadowColor = "#28cfff";
    ctx.shadowBlur = 18;
    const flame = ctx.createLinearGradient(0, 10, 0, 34 * enginePulse);
    flame.addColorStop(0, "#eaffff");
    flame.addColorStop(0.35, "#45eaff");
    flame.addColorStop(1, "rgba(30,115,255,0)");
    ctx.fillStyle = flame;
    for (const x of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(x - 3, 9);
      ctx.lineTo(x, 34 * enginePulse);
      ctx.lineTo(x + 3, 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // White-and-blue fighter silhouette, pointing toward the top of the arena.
    ctx.shadowColor = "#42dfff";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "#dffaff";
    ctx.strokeStyle = "#55ddff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(6, -13);
    ctx.lineTo(10, -2);
    ctx.lineTo(23, 11);
    ctx.lineTo(22, 16);
    ctx.lineTo(9, 12);
    ctx.lineTo(6, 19);
    ctx.lineTo(0, 15);
    ctx.lineTo(-6, 19);
    ctx.lineTo(-9, 12);
    ctx.lineTo(-22, 16);
    ctx.lineTo(-23, 11);
    ctx.lineTo(-10, -2);
    ctx.lineTo(-6, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blue wing panels and center fuselage.
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#238bdc";
    ctx.beginPath();
    ctx.moveTo(-17, 10);
    ctx.lineTo(-8, -1);
    ctx.lineTo(-6, 12);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(17, 10);
    ctx.lineTo(8, -1);
    ctx.lineTo(6, 12);
    ctx.lineTo(12, 14);
    ctx.closePath();
    ctx.fill();

    const body = ctx.createLinearGradient(-5, -20, 6, 16);
    body.addColorStop(0, "#ffffff");
    body.addColorStop(0.5, "#8cecff");
    body.addColorStop(1, "#287bd8");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(5, -8);
    ctx.lineTo(4, 13);
    ctx.lineTo(0, 17);
    ctx.lineTo(-4, 13);
    ctx.lineTo(-5, -8);
    ctx.closePath();
    ctx.fill();

    // Cockpit highlight.
    ctx.fillStyle = "#07528f";
    ctx.beginPath();
    ctx.ellipse(0, -6, 2.6, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d8ffff";
    ctx.beginPath();
    ctx.ellipse(-0.8, -8, 0.9, 3.2, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Small glowing wing lights.
    ctx.fillStyle = "#a8f7ff";
    for (const x of [-17, 17]) {
      ctx.beginPath();
      ctx.arc(x, 11, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawProjectiles(ctx) {
    this.weaponManager.getProjectiles().forEach((projectile) => {
      ctx.fillStyle = projectile.color;

      ctx.beginPath();
      ctx.arc(
        projectile.x,
        projectile.y,
        projectile.radius,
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

    if (this.state.gameOver) {
      this.running = false;
      this.animationId = null;
      return;
    }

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

    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    window.removeEventListener(
      "keydown",
      this.handleKeyDown
    );

    window.removeEventListener(
      "keyup",
      this.handleKeyUp
    );
  }
}
