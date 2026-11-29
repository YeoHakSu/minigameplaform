
import Projectile from "../entities/Projectile.js";

export default class WeaponManager {
  constructor() {
    this.weapons = [];
    this.projectiles = [];

    this.elapsedTime = 0;
  }

  addWeapon(weaponConfig) {
    const weapon = {
      id: weaponConfig.id,
      type: weaponConfig.type,

      damage: weaponConfig.damage ?? 10,
      cooldown: weaponConfig.cooldown ?? 1,
      attackRange: weaponConfig.attackRange ?? 500,

      projectileSpeed: weaponConfig.projectileSpeed ?? 400,
      projectileCount: weaponConfig.projectileCount ?? 1,

      piercing: weaponConfig.piercing ?? 0,
      homing: weaponConfig.homing ?? false,

      color: weaponConfig.color ?? "#8cecff",
      radius: weaponConfig.radius ?? 5,

      timer: 0,
      level: weaponConfig.level ?? 1,

      ...weaponConfig,
    };

    this.weapons.push(weapon);

    return weapon;
  }

  removeWeapon(id) {
    this.weapons = this.weapons.filter(
      (weapon) => weapon.id !== id
    );
  }

  update(deltaTime, player, enemies) {
    this.elapsedTime += deltaTime;

    this.updateWeapons(deltaTime, player, enemies);
    this.updateProjectiles(deltaTime, enemies);
  }

  updateWeapons(deltaTime, player, enemies) {
    for (const weapon of this.weapons) {
      weapon.timer -= deltaTime;

      if (weapon.timer > 0) continue;

      const target = this.findTarget(
        player,
        enemies,
        weapon.attackRange
      );

      if (!target) continue;

      this.fireWeapon(weapon, player, target);

      weapon.timer = weapon.cooldown;
    }
  }

  findTarget(player, enemies, range) {
    let nearest = null;
    let nearestDistance = range;

    for (const enemy of enemies) {
      if (!enemy.isAlive) continue;

      const distance = Math.hypot(
        enemy.x - player.x,
        enemy.y - player.y
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = enemy;
      }
    }

    return nearest;
  }

  fireWeapon(weapon, player, target) {
    const count = Math.max(1, weapon.projectileCount);

    for (let i = 0; i < count; i++) {
      const spread = count > 1
        ? (i - (count - 1) / 2) * 0.12
        : 0;

      const projectile = new Projectile({
        x: player.x,
        y: player.y,
        target,
        damage: weapon.damage,
        speed: weapon.projectileSpeed,
        radius: weapon.radius,
        color: weapon.color,
        piercing: weapon.piercing,
        homing: weapon.homing,
      });

      projectile.angle += spread;

      this.projectiles.push(projectile);
    }
  }

  updateProjectiles(deltaTime, enemies) {
    for (const projectile of this.projectiles) {
      projectile.update(deltaTime, enemies);

      if (!projectile.isAlive) continue;

      for (const enemy of enemies) {
        if (!enemy.isAlive) continue;

        if (projectile.hit(enemy)) {
          if (!projectile.isAlive) break;
        }
      }
    }

    this.projectiles = this.projectiles.filter(
      (projectile) => projectile.isAlive
    );
  }

  getProjectiles() {
    return this.projectiles;
  }

  upgradeWeapon(id, upgrades) {
    const weapon = this.weapons.find(
      (item) => item.id === id
    );

    if (!weapon) return false;

    Object.assign(weapon, upgrades);

    weapon.level += 1;

    return true;
  }

  reset() {
    this.weapons = [];
    this.projectiles = [];
    this.elapsedTime = 0;
  }
}
