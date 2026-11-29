
const ENEMY_TYPES = {
  normal: {
    hp: 30,
    speed: 75,
    radius: 13,
    damage: 10,
    score: 100,
    color: "#ff657a",
  },
  fast: {
    hp: 18,
    speed: 145,
    radius: 9,
    damage: 7,
    score: 150,
    color: "#ffb45e",
  },
  tank: {
    hp: 100,
    speed: 38,
    radius: 22,
    damage: 20,
    score: 300,
    color: "#b58cff",
  },
};

export default class Enemy {
  constructor(x, y, type = "normal") {
    const config = ENEMY_TYPES[type] || ENEMY_TYPES.normal;

    this.x = x;
    this.y = y;
    this.type = type;

    this.maxHp = config.hp;
    this.hp = config.hp;

    this.speed = config.speed;
    this.radius = config.radius;
    this.damage = config.damage;
    this.score = config.score;
    this.color = config.color;

    this.isAlive = true;
    this.statusEffects = [];
  }

  update(deltaTime, target) {
    if (!this.isAlive || !target) return;

    let dx = target.x - this.x;
    let dy = target.y - this.y;

    const distance = Math.hypot(dx, dy);

    if (distance > this.radius + target.radius) {
      dx /= distance;
      dy /= distance;

      this.x += dx * this.speed * deltaTime;
      this.y += dy * this.speed * deltaTime;
    }

    this.updateStatusEffects(deltaTime);
  }

  takeDamage(amount) {
    if (!this.isAlive || amount <= 0) return;

    this.hp = Math.max(0, this.hp - amount);

    if (this.hp <= 0) {
      this.isAlive = false;
    }
  }

  updateStatusEffects(deltaTime) {
    this.statusEffects = this.statusEffects
      .map((effect) => ({
        ...effect,
        remainingTime: effect.remainingTime - deltaTime,
      }))
      .filter((effect) => effect.remainingTime > 0);
  }

  addStatusEffect(effect) {
    this.statusEffects.push({
      ...effect,
      remainingTime: effect.duration,
    });
  }

  getReward() {
    return this.score;
  }

  static getTypes() {
    return Object.keys(ENEMY_TYPES);
  }
}

export { ENEMY_TYPES };
