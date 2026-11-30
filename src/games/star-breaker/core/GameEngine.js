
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
    this.bossUpgradeChoices = [];
    this.bossWeaponLevels = {};
    this.bossWeaponTimers = {};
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

  initAudio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.audioContext = this.audioContext || new AudioContextClass();
      if (this.audioContext.state === "suspended") this.audioContext.resume();
      this.audioEnabled = true;
    } catch { this.audioEnabled = false; }
  }

  playTone(frequency, duration = 0.07, type = "sine", volume = 0.025, endFrequency = null) {
    if (!this.audioEnabled || !this.audioContext) return;
    try {
      const now = this.audioContext.currentTime;
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.01);
    } catch { /* Audio is optional; never interrupt gameplay. */ }
  }

  playLightningSound() {
    this.playTone(900, 0.09, "sawtooth", 0.035, 180);
    this.playTone(1450, 0.055, "square", 0.018, 420);
  }

  startBackgroundMusic() {
    if (!this.audioEnabled || !this.audioContext || this.musicTimer) return;
    const context = this.audioContext;
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.linearRampToValueAtTime(0.018, context.currentTime + 1.2);
    master.connect(context.destination);
    this.musicGain = master;

    // Original, looping synth-arcade motif; intentionally softer than effects.
    const notes = [220, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 329.63,
      196, 246.94, 293.66, 369.99, 293.66, 261.63, 246.94, 293.66];
    let step = 0;
    const playMusicNote = () => {
      if (!this.audioContext || !this.musicGain || this.audioContext.state !== "running") return;
      const now = this.audioContext.currentTime;
      const frequency = notes[step % notes.length];
      const lead = context.createOscillator();
      const leadGain = context.createGain();
      lead.type = "triangle";
      lead.frequency.setValueAtTime(frequency, now);
      leadGain.gain.setValueAtTime(0.0001, now);
      leadGain.gain.linearRampToValueAtTime(0.22, now + 0.025);
      leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      lead.connect(leadGain);
      leadGain.connect(master);
      lead.start(now);
      lead.stop(now + 0.24);

      if (step % 4 === 0) {
        const bass = context.createOscillator();
        const bassGain = context.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(frequency / 2, now);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.linearRampToValueAtTime(0.28, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        bass.connect(bassGain);
        bassGain.connect(master);
        bass.start(now);
        bass.stop(now + 0.36);
      }
      step += 1;
    };
    playMusicNote();
    this.musicTimer = window.setInterval(playMusicNote, 250);
  }

  stopBackgroundMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain && this.audioContext) {
      const gain = this.musicGain;
      gain.gain.cancelScheduledValues(this.audioContext.currentTime);
      gain.gain.setTargetAtTime(0.0001, this.audioContext.currentTime, 0.08);
      window.setTimeout(() => {
        try { gain.disconnect(); } catch {}
      }, 500);
      this.musicGain = null;
    }
  }

  start() {
    if (this.running) return;

    this.initAudio();
    this.startBackgroundMusic();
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
      width: this.width,
      height: this.height,
    });
    this.updateBossWeapons(deltaTime);

    this.checkProjectileCollisions();
    this.checkPlayerCollisions();

  }

  spawnBoss() {
    const boss = new Enemy(this.width / 2, -60, "boss");
    const stage = Math.floor(this.state.elapsedTime / 30);
    boss.maxHp = Math.round(900 * 1.04 * Math.pow(1.35, stage));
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

    // The existing laser projectile gains curved homing only when that buff is selected.
    if (this.weaponManager.fireWeapon("laser", this.player, laserTarget)) {
      this.playTone(520, 0.045, "triangle", 0.012, 300);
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
    const magnetRadius = 186;
    // Include the orb's visible radius and a small tolerance so it cannot
    // remain visually stuck just outside the player's pickup boundary.
    const pickupRadius = this.player.radius + 7 + 8;
    const magnetSpeed = 78;

    this.experienceOrbs = this.experienceOrbs.filter((orb) => {
      if (this.state.paused) return true;

      let dx = this.player.x - orb.x;
      let dy = this.player.y - orb.y;
      let distance = Math.hypot(dx, dy);

      if (distance <= magnetRadius && distance > 0) {
        const pullDistance = Math.min(distance, magnetSpeed * 0.05);
        orb.x += (dx / distance) * pullDistance;
        orb.y += (dy / distance) * pullDistance;

        // Recalculate after moving; the old code tested the pre-move
        // distance, which could leave an orb sitting on the pickup edge.
        dx = this.player.x - orb.x;
        dy = this.player.y - orb.y;
        distance = Math.hypot(dx, dy);
      }

      if (distance <= pickupRadius) {
        this.state.addExperience(orb.value);
        if (this.state.paused) this.createUpgradeChoices();
        return false;
      }
      return true;
    });
  }

  createBossUpgradeChoices() {
    const pool = [
      { id: "guardianSword", name: "수호자의 검", icon: "⚔️", description: "플레이어 주위를 회전하며 적을 베어냅니다." },
      { id: "lightningOrb", name: "번개의 구슬", icon: "⚡", description: "가까운 적에게 번개를 내리치고 주변으로 연쇄 피해를 줍니다." },
      { id: "phoenixFlame", name: "불사조의 불꽃", icon: "🔥", description: "가장 가까운 적에게 불꽃을 날려 큰 피해를 줍니다." },
      { id: "spirit", name: "수호령", icon: "👻", description: "영혼 동료가 적을 추적해 공격합니다." },
      { id: "meteorSeal", name: "유성의 인장", icon: "☄️", description: "주기적으로 적 무리에 유성을 떨어뜨립니다." },
    ];
    // 이미 획득한 무기도 후보에서 제외하지 않습니다. 다시 선택하면 해당 무기의 레벨이 오릅니다.
    this.bossUpgradeChoices = [...pool]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((item) => ({
        ...item,
        level: (this.bossWeaponLevels[item.id] || 0) + 1,
        description: `${item.description} (선택 후 Lv.${(this.bossWeaponLevels[item.id] || 0) + 1})`,
      }));
    this.state.pause();
  }

  chooseBossUpgrade(id) {
    if (!this.state.paused || this.state.gameOver || !this.bossUpgradeChoices?.length) return false;
    const choice = this.bossUpgradeChoices.find((item) => item.id === id);
    if (!choice) return false;
    this.bossWeaponLevels[id] = (this.bossWeaponLevels[id] || 0) + 1;
    this.bossWeaponTimers[id] ??= 0;
    this.bossUpgradeChoices = [];
    this.state.resumeAfterUpgrade();
    return true;
  }

  updateBossWeapons(deltaTime) {
    const levels = this.bossWeaponLevels;
    const player = this.player;
    const enemies = this.enemies.filter((enemy) => enemy.alive);
    const nearest = () => enemies.reduce((best, enemy) => {
      const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      return !best || d < best.distance ? { enemy, distance: d } : best;
    }, null);

    for (const [id, level] of Object.entries(levels)) {
      this.bossWeaponTimers[id] = (this.bossWeaponTimers[id] || 0) - deltaTime;
      const target = nearest();
      if (id === "guardianSword") {
        this.bossWeaponTimers[id] = Math.max(0, this.bossWeaponTimers[id]);
        // Orbit around the player; the blade points radially outward without spinning.
        const angle = this.state.elapsedTime * (1.8 + level * 0.15);
        const orbitRadius = 58 + level * 4;
        const sx = player.x + Math.cos(angle) * orbitRadius;
        const sy = player.y + Math.sin(angle) * orbitRadius;
        if (this.bossWeaponTimers[id] <= 0) {
          for (const enemy of enemies) {
            if (Math.hypot(enemy.x - sx, enemy.y - sy) < enemy.radius + 17) {
              enemy.hp -= 24 + level * 14;
              if (enemy.hp <= 0) this.defeatEnemy(enemy);
            }
          }
          this.bossWeaponTimers[id] = 0.16;
        }
        this.bossWeaponPositions = { x: sx, y: sy };
      } else if (this.bossWeaponTimers[id] <= 0 && target) {
        if (id === "lightningOrb") {
          const damage = 42 + level * 24;
          target.enemy.hp -= damage;
          if (target.enemy.hp <= 0) this.defeatEnemy(target.enemy);
          const chain = enemies
            .filter((e) => e !== target.enemy && Math.hypot(e.x - target.enemy.x, e.y - target.enemy.y) < 150)
            .slice(0, 2 + level);
          chain.forEach((e) => {
            e.hp -= damage * 0.55;
            if (e.hp <= 0) this.defeatEnemy(e);
          });
          this.bossWeaponEffects = { type: id, x: target.enemy.x, y: target.enemy.y, until: this.state.elapsedTime + 0.24, seed: Math.random() };
          this.playLightningSound();
          this.bossWeaponTimers[id] = Math.max(0.65, 1.8 - level * 0.12);
        } else if (id === "phoenixFlame") {
          target.enemy.hp -= 85 + level * 42;
          if (target.enemy.hp <= 0) this.defeatEnemy(target.enemy);
          this.bossWeaponEffects = { type: id, x: target.enemy.x, y: target.enemy.y, until: this.state.elapsedTime + 0.3 };
          this.bossWeaponTimers[id] = Math.max(0.5, 1.35 - level * 0.1);
        } else if (id === "spirit") {
          target.enemy.hp -= 32 + level * 20;
          if (target.enemy.hp <= 0) this.defeatEnemy(target.enemy);
          this.bossWeaponEffects = { type: id, x: target.enemy.x, y: target.enemy.y, until: this.state.elapsedTime + 0.2 };
          this.bossWeaponTimers[id] = Math.max(0.3, 0.9 - level * 0.06);
        } else if (id === "meteorSeal") {
          const radius = 105 + level * 12;
          enemies.filter((e) => Math.hypot(e.x - target.enemy.x, e.y - target.enemy.y) < radius)
            .forEach((e) => {
              e.hp -= 95 + level * 45;
              if (e.hp <= 0) this.defeatEnemy(e);
            });
          this.bossWeaponEffects = { type: id, x: target.enemy.x, y: target.enemy.y, until: this.state.elapsedTime + 0.35, radius };
          this.bossWeaponTimers[id] = Math.max(1.2, 3.2 - level * 0.18);
        }
      }
    }
  }

  defeatEnemy(enemy) {
    if (!enemy.alive || enemy.rewardGiven) return;
    enemy.alive = false;
    enemy.rewardGiven = true;
    const reward = enemy.getReward();
    this.state.addKill(reward.score);
    if (enemy.isBoss) this.createBossUpgradeChoices();
    this.experienceOrbs.push({
      x: enemy.x, y: enemy.y, value: reward.xp, radius: 7,
      pulse: Math.random() * Math.PI * 2,
    });
  }

  createUpgradeChoices() {
    const pool = [
      { id: "attackSpeed", name: "공속 +30%", description: "발사 간격 감소", icon: "⚡" },
      { id: "damage", name: "공격력 +25%", description: "레이저 피해 증가", icon: "💥" },
      { id: "moveSpeed", name: "이동 속도 +15%", description: "이동 속도 증가", icon: "👟" },
      { id: "piercing", name: "관통 +1", description: "적 추가 관통", icon: "➤" },
      { id: "projectileCount", name: "발사체 +1", description: "한 번 공격할 때 발사되는 탄환 수 증가", icon: "✦" },
      { id: "homing", name: "유도 탄환", description: "일반 탄환을 유도 탄환으로 변환", icon: "🎯" },
    ];
    const availablePool = pool.filter((choice) => choice.id !== "homing" || !this.weaponManager.weapons.laser.homing);
    this.upgradeChoices = [...availablePool].sort(() => Math.random() - 0.5).slice(0, 3);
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
      case "projectileCount":
        weapon.projectileCount = Math.min(8, (weapon.projectileCount || 1) + 1);
        levels.projectileCount = (levels.projectileCount || 1) + 1;
        break;
      case "homing":
        if (weapon.homing) return false;
        weapon.homing = true;
        weapon.homingTurnRate = 2.1;
        levels.homing = 1;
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
    this.drawBossWeapons(ctx);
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

  drawBossWeapons(ctx) {
    const level = this.bossWeaponLevels.guardianSword || 0;
    if (level > 0 && this.bossWeaponPositions) {
      const dx = this.bossWeaponPositions.x - this.player.x;
      const dy = this.bossWeaponPositions.y - this.player.y;
      ctx.save();
      ctx.translate(this.bossWeaponPositions.x, this.bossWeaponPositions.y);
      ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
      ctx.shadowColor = "#e7f4ff";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#f4fbff";
      ctx.strokeStyle = "#7ddfff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.lineTo(10, -13);
      ctx.lineTo(7, 13);
      ctx.lineTo(0, 23);
      ctx.lineTo(-7, 13);
      ctx.lineTo(-10, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    const effect = this.bossWeaponEffects;
    if (effect && effect.until > this.state.elapsedTime) {
      ctx.save();
      ctx.strokeStyle = effect.type === "lightningOrb" ? "#ffe76a" : effect.type === "phoenixFlame" ? "#ff8748" : effect.type === "meteorSeal" ? "#ffb45e" : "#c7a7ff";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 20;
      ctx.lineWidth = effect.type === "lightningOrb" ? 3.5 : 5;
      if (effect.type === "lightningOrb") {
        // Sharp, branching electric arcs with a bright electrical core.
        for (let branch = 0; branch < 4; branch += 1) {
          const angle = Math.PI * 2 * branch / 4 + (effect.seed || 0) * 2;
          const length = 30 + branch * 6;
          ctx.beginPath();
          ctx.moveTo(effect.x, effect.y);
          for (let segment = 1; segment <= 5; segment += 1) {
            const progress = segment / 5;
            const jitter = segment === 5 ? 0 : Math.sin(this.state.elapsedTime * 95 + segment * 17 + branch * 11) * 9;
            const distance = length * progress;
            ctx.lineTo(effect.x + Math.cos(angle) * distance - Math.sin(angle) * jitter,
              effect.y + Math.sin(angle) * distance + Math.cos(angle) * jitter);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius || 25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawProjectiles(ctx) {
    this.weaponManager.getProjectiles().forEach((projectile) => {
      ctx.save();
      ctx.fillStyle = projectile.color;
      ctx.shadowColor = projectile.homing ? "#b9fbff" : projectile.color;
      ctx.shadowBlur = projectile.homing ? 13 : 8;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      ctx.fill();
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
      this.stopBackgroundMusic();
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
    this.stopBackgroundMusic();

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
