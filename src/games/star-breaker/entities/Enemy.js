
export const ENEMY_TYPES = {
  normal: {
    id: "normal",
    hp: 30,
    speed: 75,
    radius: 12,
    damage: 8,
    score: 100,
    xp: 5,
    color: "#ff6688",
  },

  fast: {
    id: "fast",
    hp: 18,
    speed: 145,
    radius: 9,
    damage: 5,
    score: 150,
    xp: 7,
    color: "#ffb45c",
  },

  boss: { id: "boss", hp: 900, speed: 38, radius: 46, damage: 25, score: 2500, xp: 60, color: "#ff335d" },

  tank: {
    id: "tank",
    hp: 100,
    speed: 42,
    radius: 21,
    damage: 18,
    score: 300,
    xp: 15,
    color: "#bd83ff",
  },
};

export default class Enemy {
  constructor(x, y, type = "normal") {
    const config = ENEMY_TYPES[type] ?? ENEMY_TYPES.normal;

    this.x = x;
    this.y = y;

    this.type = type;
    this.maxHp = Math.round(config.hp * 1.04);
    this.hp = this.maxHp;

    this.speed = config.speed;
    this.radius = config.radius;
    this.damage = config.damage;

    this.score = config.score;
    this.xp = config.xp;
    this.color = config.color;

    this.statusEffects = [];
    this.alive = true;
    this.rewardGiven = false;
  }

  get isAlive() {
    return this.alive;
  }

  update(deltaTime, target) {
    if (!this.alive || !target) return;

    let speedMultiplier = 1;

    for (const effect of this.statusEffects) {
      if (effect.id === "slow") {
        speedMultiplier *= 1 - (effect.value ?? 0);
      }

      if (effect.id === "root") {
        speedMultiplier = 0;
      }
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance > this.radius + target.radius && distance > 0) {
      const movement = this.speed * speedMultiplier * deltaTime;

      this.x += (dx / distance) * movement;
      this.y += (dy / distance) * movement;
    }

    this.updateStatusEffects(deltaTime);
  }

  takeDamage(amount) {
    if (!this.alive || amount <= 0) return false;

    let damage = amount;

    for (const effect of this.statusEffects) {
      if (effect.id === "weaken") {
        damage *= 1 - (effect.value ?? 0);
      }
    }

    this.hp = Math.max(0, this.hp - damage);

    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }

    return false;
  }

  addStatusEffect(effect) {
    const existing = this.statusEffects.find(
      (item) => item.id === effect.id
    );

    if (existing) {
      existing.duration = effect.duration;
      existing.value = effect.value;
      existing.stacks = Math.min(
        (existing.stacks ?? 1) + 1,
        effect.maxStacks ?? 1
      );
    } else {
      this.statusEffects.push({
        ...effect,
        stacks: 1,
      });
    }
  }

  updateStatusEffects(deltaTime) {
    this.statusEffects = this.statusEffects.filter((effect) => {
      effect.duration -= deltaTime;
      return effect.duration > 0;
    });
  }

  getReward() {
    return {
      score: this.score,
      xp: this.xp,
    };
  }

  draw(ctx) {
    ctx.save();

    ctx.fillStyle = this.color;
    if (this.isBoss) { ctx.shadowColor = "#ff335d"; ctx.shadowBlur = 22; }
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (this.isBoss) { ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("BOSS", this.x, this.y - this.radius - 14); }

    const barWidth = this.radius * 2;
    const healthRatio = Math.max(0, this.hp / this.maxHp);

    ctx.fillStyle = "#333";
    ctx.fillRect(
      this.x - this.radius,
      this.y - this.radius - 8,
      barWidth,
      3
    );

    ctx.fillStyle = "#65e6a5";
    ctx.fillRect(
      this.x - this.radius,
      this.y - this.radius - 8,
      barWidth * healthRatio,
      3
    );

    ctx.restore();
  }

  static getTypes() {
    return Object.keys(ENEMY_TYPES);
  }
}
