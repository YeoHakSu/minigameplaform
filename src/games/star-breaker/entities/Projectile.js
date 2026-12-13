import {leadTarget} from '../core/projectileAim.js';

// Frame-local positions never go into saved runs.
const sweeps = new WeakMap();
const validTarget = (target, visited) => target?.alive && !target.isComet &&
  !(target.recruitShield > 0) && !visited.has(target);

export default class Projectile {
  constructor({
    x,
    y,
    target,
    damage = 10,
    speed = 500,
    radius = 5,
    color = "#67e8ff",
    lifetime = 2,
    piercing = false,
    homing = false,
    homingTurnRate = 0,
  }) {
    this.x = x;
    this.y = y;

    this.target = target;
    this.damage = damage;
    this.speed = speed;
    this.radius = radius;
    this.color = color;

    this.lifetime = lifetime;
    this.piercing = piercing;
    this.homing = homing;
    this.homingTurnRate = homingTurnRate;

    this.destroyed = false;
    this.hitTargets = new Set();

    const dx = target.x - x;
    const dy = target.y - y;
    const distance = Math.hypot(dx, dy) || 1;

    this.dx = dx / distance;
    this.dy = dy / distance;
  }

  get isAlive() {
    return !this.destroyed;
  }

  update(deltaTime, targets = [], canAcquireTarget) {
    if (this.destroyed) return;

    sweeps.delete(this);
    const startX = this.x, startY = this.y;
    this.lifetime -= deltaTime;

    if (this.lifetime <= 0) {
      this.destroyed = true;
      return;
    }

    this.homingDelay=Math.max(0,(this.homingDelay||0)-deltaTime);
    if (this.homing && !this.homingDelay) {
      const current = this.homingTarget;
      const target = targets.includes(current) && validTarget(current, this.hitTargets)
        ? current : this.findNearestTarget(targets, canAcquireTarget);
      this.homingTarget = target;
      if (target) {
        const close = Math.hypot(target.x - this.x, target.y - this.y) <= 2 * (this.radius + target.radius);
        const point = close ? target : leadTarget(this, target, this.speed, .32);
        const desiredAngle = Math.atan2(point.y - this.y, point.x - this.x);
        const currentAngle = Math.atan2(this.dy, this.dx);
        let angleDelta = desiredAngle - currentAngle;
        while (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
        while (angleDelta < -Math.PI) angleDelta += Math.PI * 2;

        // Rotate gradually so the laser visibly follows a curved path instead of snapping.
        const maxTurn = this.homingTurnRate * deltaTime;
        const turn = Math.max(-maxTurn, Math.min(maxTurn, angleDelta));
        const newAngle = currentAngle + turn;
        this.dx = Math.cos(newAngle);
        this.dy = Math.sin(newAngle);
      }
    }

    this.x += this.dx * this.speed * deltaTime;
    this.y += this.dy * this.speed * deltaTime;
    if (deltaTime > 0 && (this.homing || this.ricochetShot || this.orbitalShot || this.customBodySweep)) {
      sweeps.set(this,{startX,startY,endX:this.x,endY:this.y,dt:deltaTime});
    }
  }

  findNearestTarget(targets, canAcquireTarget) {
    let nearest = null, forward = null;
    let nearestDistance = Infinity, forwardDistance = Infinity;
    for (const target of targets) {
      if (!validTarget(target, this.hitTargets) || (canAcquireTarget&&!canAcquireTarget(target))) continue;
      const x = target.x - this.x, y = target.y - this.y;
      const distance = x * x + y * y;
      if (distance < nearestDistance) {
        nearest = target;
        nearestDistance = distance;
      }
      // Prefer a target already in front when first entering a homing sector.
      if (x*this.dx + y*this.dy >= 0 && distance < forwardDistance) {
        forward = target;
        forwardDistance = distance;
      }
    }
    return forward || nearest;
  }

  get sweptSegment() { return this.hasSweptPath?sweeps.get(this):null; }

  shiftSweptPath(x,y) {
    const s=sweeps.get(this);
    if(s&&x*this.dx+y*this.dy<1e-7) {s.startX+=x;s.startY+=y;s.endX+=x;s.endY+=y;}
  }

  get hasSweptPath() {
    const s = sweeps.get(this);
    // A sector can reposition parallel lanes after the projectile moved.
    return !!s && s.endX === this.x && s.endY === this.y;
  }

  contactTime(target) {
    if (this.destroyed || this.hitTargets.has(target)) return null;
    if (target.projectileContactTime) return target.projectileContactTime(this);
    const r = this.radius + target.radius;
    const ex = this.x - target.x, ey = this.y - target.y;
    if (!this.hasSweptPath) return ex*ex + ey*ey <= r*r ? 1 : null;
    const s = sweeps.get(this);
    const tx = Number.isFinite(target.motionX) ? target.motionX*s.dt : 0;
    const ty = Number.isFinite(target.motionY) ? target.motionY*s.dt : 0;
    const x = s.startX - target.x + tx, y = s.startY - target.y + ty;
    const c = x*x + y*y - r*r;
    if (c <= 0) return 0;
    const dx = ex-x, dy = ey-y;
    const a = dx*dx + dy*dy, b = x*dx + y*dy;
    const d = b*b - a*c;
    if (!a || b >= 0 || d < 0) return null;
    const t = c / (-b + Math.sqrt(d));
    return t <= 1 ? t : null;
  }

  canHit(target) {
    return this.contactTime(target) !== null;
  }

  hit(target,exact=false) {
    if (!this.canHit(target)) return false;

    target.takeDamage(this.damage,exact?{exact:true}:undefined);
    this.hitTargets.add(target);

    if (this.hitTargets.size > this.piercing) {
      this.destroyed = true;
    }

    return true;
  }

  isOutside(width, height, view) {
    if (view) return this.x < view.left - 50 || this.x > view.right + 50 || this.y < view.top - 50 || this.y > view.bottom + 50;
    return (
      this.x < -50 ||
      this.x > width + 50 ||
      this.y < -50 ||
      this.y > height + 50
    );
  }

  destroy() {
    this.destroyed = true;
  }
}
