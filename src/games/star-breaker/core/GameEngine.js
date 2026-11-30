import Fleet, { COLORS, START_GOLD } from "./Fleet.js";

export const BOSS_COLOR_ORDER = ["red", "orange", "yellow", "green", "blue", "purple"];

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
      duration: Infinity,
      enemySpawnInterval: 0.4,
      ...config,
    };

    this.state = new GameState(this.config.duration);
    this.player = new Player(this.width / 2, this.height / 2);
    this.weaponManager = new WeaponManager();
    this.gold = START_GOLD;
    this.fleet = new Fleet(this);
    this.shopLevels = { damage: 0, attackSpeed: 0, piercing: 0, maxHp: 0 };
    this.goldEffects = [];
    this.weaponManager.weapons.laser.range = Math.hypot(this.width, this.height) + 100;

    this.enemies = [];
    this.keys = {};
    this.mobileInput = { x: 0, y: 0 };

    this.lastTime = 0;
    this.spawnTimer = 0;
    this.lastShot = 0;
    this.nextBossTime = 30;
    this.bossSpawnCount = 0;

    this.animationId = null;
    this.running = false;
    this.revived = false;
    this.musicMuted = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.loop = this.loop.bind(this);

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
  }

  resize(width,height) {
    if(width===this.width&&height===this.height)return;
    const dx=(width-this.width)/2,dy=(height-this.height)/2;
    const move=o=>{if(Number.isFinite(o.x))o.x+=dx;if(Number.isFinite(o.y))o.y+=dy;if(Number.isFinite(o.tx))o.tx+=dx;if(Number.isFinite(o.ty))o.ty+=dy;};
    for(const list of [this.enemies,this.fleet.units,this.fleet.effects,this.fleet.healEffects,this.goldEffects,this.weaponManager.getProjectiles()])for(const o of list)move(o);
    for(const enemy of this.enemies)if(enemy.isComet)enemy.arenaWidth=width;
    this.width=width;this.height=height;this.canvas.width=width;this.canvas.height=height;
    this.player.x=width/2;this.player.y=height/2;
    this.weaponManager.weapons.laser.range=Math.hypot(width,height)+100;
  }

  initAudio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.audioContext = this.audioContext || new AudioContextClass();
      if (this.audioContext.state === "suspended") this.audioContext.resume().catch(() => {});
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
    if (!this.audioEnabled || !this.audioContext || this.musicTimer || this.musicMuted) return;
    const context = this.audioContext;
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.linearRampToValueAtTime(0.16, context.currentTime + 1.2);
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
    this.musicTimer = window.setInterval(playMusicNote, 220);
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

  setMusicMuted(muted) {
    this.musicMuted = muted;
    if (muted) this.stopBackgroundMusic();
    else if (this.running) {
      this.initAudio();
      this.startBackgroundMusic();
    }
  }

  revive() {
    if (this.running || !this.state.gameOver || this.revived) return false;
    this.revived = true;
    // Preserve score, gold, stage, upgrades and existing enemies.
    const remaining = Math.max(0, this.state.duration - this.state.elapsedTime);
    if (remaining <= 0) this.state.duration = this.state.elapsedTime + 30;
    this.state.remainingTime = this.state.duration - this.state.elapsedTime;
    this.player.alive = true;
    this.player.hp = this.player.maxHp;
    this.player.invulnerableTime = 3;
    this.start();
    return true;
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

    // Hard-lock the turret to the exact arena center every frame.
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;

    if (this.state.elapsedTime >= this.nextBossTime) {
      this.spawnBoss();
      this.nextBossTime += 30;
    }

    this.spawnTimer += deltaTime;
    const difficultyTime = this.state.elapsedTime;
    const density = difficultyTime < 20 ? 0.55 : difficultyTime < 40 ? 0.8 : difficultyTime < 80 ? 1 : 1.15;
    const spawnInterval = Math.max(0.28, this.config.enemySpawnInterval * Math.pow(0.88, Math.floor(difficultyTime / 15))) / density;

    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }

    this.enemies.forEach((enemy) => {
      enemy.update(deltaTime, this.player);
    });

    // Prevent any gameplay effect from displacing the stationary player.
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );

    this.goldEffects = this.goldEffects.filter(e => this.state.elapsedTime - e.time < 1.0);

    this.autoAttack(deltaTime);

    this.weaponManager.update(deltaTime, {
      player: this.player,
      enemies: this.enemies.filter(enemy=>!enemy.isComet),
      width: this.width,
      height: this.height,
    });
    this.fleet.update(deltaTime);

    this.checkProjectileCollisions();
    this.checkPlayerCollisions();

  }

  spawnBoss() {
    const boss = new Enemy(this.width / 2, -60, "boss");
    const stage = Math.floor(this.state.elapsedTime / 30);
    boss.maxHp = Math.round(900 * 1.04 * 0.8 * Math.pow(1.35, stage));
    boss.hp = boss.maxHp;
    boss.speed = (38 + stage * 4) * .8;
    boss.radius = 52;
    boss.damage = 25 + stage * 5;
    boss.score = 2500;
    boss.xp = 60;
    boss.colorId = BOSS_COLOR_ORDER[this.bossSpawnCount % BOSS_COLOR_ORDER.length];
    boss.color = COLORS[boss.colorId].hex;
    this.bossSpawnCount += 1;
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
    if(enemy.colorId==='rainbow'){
      enemy.isComet=true;enemy.shape='circle';enemy.radius=28;
      const direction=Math.random()<.5?1:-1;
      const startY=this.height*(.15+Math.random()*.7),endY=this.height*(.15+Math.random()*.7);
      enemy.x=direction>0?-enemy.radius:this.width+enemy.radius;enemy.y=startY;
      enemy.arenaWidth=this.width;enemy.vx=direction*720;enemy.vy=(endY-startY)*720/(this.width+2*enemy.radius);
      this.enemies.push(enemy);return;
    }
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
    if (!nearestEnemy) return;
    const laserTarget = nearestEnemy;

    if (this.weaponManager.fireWeapon("laser", this.player, laserTarget)) {
      this.playTone(520, 0.045, "triangle", 0.012, 300);
    }
  }

  findNearestEnemy() {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.alive || enemy.isComet) continue;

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
        if (!enemy.alive || enemy.isComet) continue;

        if(projectile.fleetHit && projectile.canHit(enemy))this.fleet.applyHitEffect(projectile.fleetHit.colorId,projectile.fleetHit.power,enemy);
        if (projectile.hit(enemy)) {
          if(projectile.fleetHit)this.fleet.chainAttack(projectile.fleetHit.colorId,projectile.fleetHit.power,enemy,projectile.damage);
          if (!enemy.alive && !enemy.rewardGiven) {
            this.awardEnemy(enemy);
          }
        }
      }
    }

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );
  }

  defeatEnemy(enemy) {
    if (!enemy.alive || enemy.rewardGiven) return;
    enemy.alive = false;
    this.awardEnemy(enemy);
  }

  awardEnemy(enemy) {
    if (enemy.isComet || enemy.rewardGiven || this.state.gameOver) return;
    enemy.rewardGiven = true;
    const reward = enemy.getReward();
    this.state.addKill(reward.score);
    const amount = Math.round(({ normal: 10, fast: 13, tank: 24, boss: 90 }[enemy.type] ?? 10) * (1 + this.fleet.bonuses.gold));
    this.gold += amount;
    this.goldEffects.push({ x: enemy.x, y: enemy.y, amount, time: this.state.elapsedTime });
  }

  getShop() {
    const w = this.weaponManager.weapons.laser;
    const definitions = [
      { id: "damage", name: "공격력", icon: "⚔", base: 20, max: 25, value: w.damage.toFixed(1), next: (w.damage + 5).toFixed(1) },
      { id: "attackSpeed", name: "공격속도", icon: "⚡", base: 25, max: 12, value: (1 / w.cooldown).toFixed(2), next: (1 / Math.max(0.20, w.cooldown * 0.90)).toFixed(2) },
      { id: "piercing", name: "관통", icon: "➤", base: 90, max: 5, value: String(w.piercing), next: String(w.piercing + 1) },
      { id: "maxHp", name: "최대 체력", icon: "♥", base: 20, max: 20, value: String(this.player.maxHp), next: String(this.player.maxHp + 20) },
    ];
    return definitions.map(item => ({ ...item, level: this.shopLevels[item.id], cost: Math.ceil(item.base * Math.pow(1.28, this.shopLevels[item.id])), capped: this.shopLevels[item.id] >= item.max }));
  }

  buyUpgrade(id) {
    if (!this.running || this.state.gameOver || this.state.paused) return false;
    const item = this.getShop().find(i => i.id === id);
    if (!item || item.capped || this.gold < item.cost) return false;
    const w = this.weaponManager.weapons.laser;
    this.gold -= item.cost;
    this.shopLevels[id] += 1;
    switch (id) {
      case "damage": w.damage += 5; break;
      case "attackSpeed": w.cooldown = Math.max(0.20, w.cooldown * 0.90); break;
      case "piercing": w.piercing += 1; break;
      case "maxHp": this.player.maxHp += 20; this.player.heal(20); break;
    }
    return true;
  }

  checkPlayerCollisions() {
    for (const enemy of this.enemies) {
      if(enemy.isComet)continue;
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (
        distance <
        enemy.radius + this.player.radius
      ) {
        if (enemy.alive) this.player.takeDamage(enemy.damage * (1 - this.fleet.bonuses.defense));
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

    this.enemies.forEach((enemy) => { enemy.draw(ctx); });

    ctx.save();
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd66b";
    for (const effect of this.goldEffects) {
      const age = this.state.elapsedTime - effect.time;
      ctx.globalAlpha = Math.max(0, 1 - age);
      ctx.fillText(`+${effect.amount}`, effect.x, effect.y - 22 - age * 45);
    }
    ctx.restore();
    this.fleet.draw(ctx);
    this.drawPlayer(ctx);
    this.drawProjectiles(ctx);
  }

  drawPlayer(ctx) {
    const player = this.player;
    const pulse = 0.88 + Math.sin(performance.now() * 0.012) * 0.12;

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(1.18,1.18);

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
    if (this.audioContext && this.audioContext.state !== "closed") {
      this.audioContext.close().catch(() => {});
    }
    this.audioContext = null;
    this.audioEnabled = false;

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
