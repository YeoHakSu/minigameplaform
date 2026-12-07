// Short-horizon lead for moving enemies in the game arena.
export function leadTarget(origin, target, speed, maxTime) {
  const vx = target.motionX, vy = target.motionY;
  if (!Number.isFinite(vx) || !Number.isFinite(vy) || !(vx || vy) || !(speed > 0)) return target;
  const x = target.x - origin.x, y = target.y - origin.y;
  const a = vx * vx + vy * vy - speed * speed;
  const b = x * vx + y * vy;
  const c = x * x + y * y;
  const discriminant = b * b - a * c;
  if (!c || discriminant < 0) return target;
  const q = -b - (b < 0 ? -1 : 1) * Math.sqrt(discriminant);
  const t1 = q / a, t2 = c / q;
  const t = Math.min(Number.isFinite(t1) && t1 > 0 ? t1 : Infinity,
    Number.isFinite(t2) && t2 > 0 ? t2 : Infinity);
  if (!Number.isFinite(t)) return target;
  const ahead = Math.min(maxTime, t);
  return {x: target.x + vx * ahead, y: target.y + vy * ahead};
}
