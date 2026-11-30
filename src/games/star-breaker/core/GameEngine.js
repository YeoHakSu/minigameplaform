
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

    const nearestEnemy = this.findNearestEnemy();
    const laserTarget = nearestEnemy || {
      x: this.player.x,
      y: this.player.y - 1,
    };

    // Laser fires continuously; homing missiles launch only when an enemy exists.
    this.weaponManager.fireWeapon("laser", this.player, laserTarget);
    if (nearestEnemy && this.weaponManager.weapons.missile) {
      this.weaponManager.fireWeapon("missile", this.player, nearestEnemy);
    }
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
    const missileWeapon = this.weaponManager.weapons.missile;
    if (!missileWeapon) {
      pool.push({ id: "missile", name: "유도탄 획득", description: "가장 가까운 적을 추적하는 미사일 자동 발사", icon: "🚀" });
    } else {
      pool.push({ id: "missile", name: "유도탄 강화", description: "미사일 피해량과 발사 속도 증가", icon: "🚀" });
    }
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
      case "missile": {
        if (!this.weaponManager.weapons.missile) {
          this.weaponManager.addWeapon("missile");
        } else {
          const missile = this.weaponManager.weapons.missile;
          missile.damage *= 1.3;
          missile.cooldown = Math.max(0.85, missile.cooldown * 0.85);
          missile.level += 1;
          if (missile.level % 3 === 0) missile.projectileCount = Math.min(3, missile.projectileCount + 1);
        }
        levels.missile = this.weaponManager.weapons.missile.level;
        break;
      }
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
    const pulse = 0.88 + Math.sin(performance.now() * 0.012) * 0.12;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Omnidirectional energy core: the four emitters make its attack coverage clear.
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 43);
    aura.addColorStop(0, "rgba(170,250,255,0.32)");
    aura.addColorStop(0.48, "rgba(48,190,255,0.16)");
    aura.addColorStop(1, "rgba(30,110,255,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fill();

    // Four radial weapon pods, evenly spaced around the central reactor.
    const podAngles = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
    podAngles.forEach((angle) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.shadowColor = "#38dfff";
      ctx.shadowBlur = 13;

      // Short energy barrel pointing outward.
      ctx.fillStyle = "#d9fbff";
      ctx.strokeStyle = "#46dfff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(-3, -24);
      ctx.lineTo(0, -29);
      ctx.lineTo(3, -24);
      ctx.lineTo(4, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blue armored pod around the emitter.
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#247fc9";
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(-7, -17);
      ctx.lineTo(0, -21);
      ctx.lineTo(7, -17);
      ctx.lineTo(8, -8);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#aaf8ff";
      ctx.beginPath();
      ctx.arc(0, -17, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Four short thruster flames reinforce the all-direction movement motif.
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.shadowColor = "#26cfff";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#54eaff";
    for (const angle of podAngles) {
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-2.5, 12);
      ctx.lineTo(0, 23 * pulse);
      ctx.lineTo(2.5, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Central reactor and segmented circular hull.
    ctx.shadowColor = "#50eaff";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#e7fdff";
    ctx.strokeStyle = "#56e6ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1678c9";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    const reactor = ctx.createRadialGradient(-2, -3, 1, 0, 0, 7);
    reactor.addColorStop(0, "#ffffff");
    reactor.addColorStop(0.45, "#a7ffff");
    reactor.addColorStop(1, "#26aaff");
    ctx.fillStyle = reactor;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Four small cyan markers between the weapon pods.
    ctx.fillStyle = "#c8fbff";
    for (let i = 0; i < 4; i += 1) {
      const angle = Math.PI / 4 + i * Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * 17, Math.sin(angle) * 17, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawProjectiles(ctx) {
    this.weaponManager.getProjectiles().forEach((projectile) => {
      ctx.save();
      if (projectile.weaponId === "missile") {
        const angle = Math.atan2(projectile.dy, projectile.dx);
        ctx.translate(projectile.x, projectile.y);
        ctx.rotate(angle);
        ctx.shadowColor = "#ff8a32";
        ctx.shadowBlur = 14;

        // Bright exhaust trail.
        const flame = ctx.createLinearGradient(-18, 0, 2, 0);
        flame.addColorStop(0, "rgba(255,90,30,0)");
        flame.addColorStop(0.65, "#ff8a32");
        flame.addColorStop(1, "#fff4c2");
        ctx.fillStyle = flame;
        ctx.beginPath();
        ctx.moveTo(-19, 0);
        ctx.lineTo(-5, -3);
        ctx.lineTo(-5, 3);
        ctx.closePath();
        ctx.fill();

        // Pointed orange missile body and small stabilizer fins.
        ctx.fillStyle = "#fff0c2";
        ctx.strokeStyle = "#ff9b45";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(3, -4);
        ctx.lineTo(-8, -3);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-8, 3);
        ctx.lineTo(3, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e45b27";
        ctx.beginPath();
        ctx.moveTo(-5, -2);
        ctx.lineTo(-11, -7);
        ctx.lineTo(-9, -1);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-5, 2);
        ctx.lineTo(-11, 7);
        ctx.lineTo(-9, 1);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = projectile.color;
        ctx.shadowColor = projectile.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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
