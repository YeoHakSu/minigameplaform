
export default class Projectile {
  constructor({
    x,
    y,
    target = null,
    damage = 10,
    speed = 400,
    radius = 5,
    color = "#8cecff",
    lifetime = 3,
    piercing = 0,
    homing = false,
    owner = "player",
  }) {
    this.x = x;
    this.y = y;

    this.target = target;

    this.damage = damage;
    this.speed = speed;
    this.radius = radius;
    this.color = color;

    this.lifetime = lifetime;
    this.maxLifetime = lifetime;

    this.piercing = piercing;
    this.homing = homing;
    this.owner = owner;

    this.hitTargets = new Set();
    this.isAlive = true;

    this.angle = target
      ? Math.atan2(target.y - y, target.x - x)
      : -Math.PI / 2;
  }

  update(deltaTime, targets = []) {
    if (!this.isAlive) return;

    this.lifetime -= deltaTime;

    if (this.lifetime <= 0) {
      this.destroy();
      return;
    }

    if (this.homing) {
      this.updateHoming(deltaTime, targets);
    }

    this.x += Math.cos(this.angle) * this.speed * deltaTime;
    this.y += Math.sin(this.angle) * this.speed * deltaTime;
  }

  updateHoming(deltaTime, targets) {
    const availableTargets = targets.filter(
      (target) =>
        target.isAlive &&
        !this.hitTargets.has(target)
    );

    if (availableTargets.length === 0) return;

    let nearest = null;
    let nearestDistance = Infinity;

    for (const target of availableTargets) {
      const distance = Math.hypot(
        target.x - this.x,
        target.y - this.y
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = target;
      }
    }

    if (!nearest) return;

    const desiredAngle = Math.atan2(
      nearest.y - this.y,
      nearest.x - this.x
    );

    let difference = desiredAngle - this.angle;

    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;

    const turnSpeed = 4;
    const maxTurn = turnSpeed * deltaTime;

    difference = Math.max(
      -maxTurn,
      Math.min(maxTurn, difference)
    );

    this.angle += difference;
  }

  canHit(target) {
    if (!this.isAlive || this.hitTargets.has(target)) {
      return false;
    }

    const distance = Math.hypot(
      target.x - this.x,
      target.y - this.y
    );

    return distance <= this.radius + target.radius;
  }

  hit(target) {
    if (!this.canHit(target)) return false;

    this.hitTargets.add(target);

    target.takeDamage(this.damage);

    if (this.piercing <= 0) {
      this.destroy();
    } else {
      this.piercing -= 1;
    }

    return true;
  }

  isOutside(bounds) {
    return (
      this.x < -50 ||
      this.y < -50 ||
      this.x > bounds.width + 50 ||
      this.y > bounds.height + 50
    );
  }

  destroy() {
    this.isAlive = false;
  }
}
