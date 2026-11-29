
export default class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;

    this.radius = 14;

    this.baseSpeed = 240;
    this.speed = this.baseSpeed;

    this.maxHp = 100;
    this.hp = this.maxHp;

    this.isAlive = true;

    this.statusEffects = [];
    this.buffs = [];
    this.debuffs = [];
  }

  move(dx, dy, deltaTime, bounds) {
    if (!this.isAlive) return;

    const length = Math.hypot(dx, dy);

    if (length > 0) {
      dx /= length;
      dy /= length;
    }

    this.x += dx * this.speed * deltaTime;
    this.y += dy * this.speed * deltaTime;

    this.x = Math.max(
      this.radius,
      Math.min(bounds.width - this.radius, this.x)
    );

    this.y = Math.max(
      this.radius,
      Math.min(bounds.height - this.radius, this.y)
    );
  }

  takeDamage(amount) {
    if (!this.isAlive || amount <= 0) return;

    this.hp = Math.max(0, this.hp - amount);

    if (this.hp <= 0) {
      this.isAlive = false;
    }
  }

  heal(amount) {
    if (!this.isAlive || amount <= 0) return;

    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  setSpeedMultiplier(multiplier) {
    this.speed = Math.max(0, this.baseSpeed * multiplier);
  }

  resetSpeed() {
    this.speed = this.baseSpeed;
  }

  addStatusEffect(effect) {
    this.statusEffects.push({
      ...effect,
      remainingTime: effect.duration,
    });
  }

  updateStatusEffects(deltaTime) {
    this.statusEffects = this.statusEffects
      .map((effect) => ({
        ...effect,
        remainingTime: effect.remainingTime - deltaTime,
      }))
      .filter((effect) => effect.remainingTime > 0);
  }

  reset() {
    this.hp = this.maxHp;
    this.speed = this.baseSpeed;
    this.isAlive = true;
    this.statusEffects = [];
    this.buffs = [];
    this.debuffs = [];
  }
}

