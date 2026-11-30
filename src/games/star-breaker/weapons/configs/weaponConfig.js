const WEAPONS = {
  laser: {
    name: "Laser",
    damage: 20,
    attackRange: 441,
    cooldown: 0.35,
    projectileSpeed: 520,
    projectileCount: 1,
    radius: 5,
    color: "#67e8ff",
    lifetime: 2,
    piercing: 0,
    homing: false,
  },
  missile: {
    name: "Homing Missile",
    damage: 58,
    attackRange: 900,
    cooldown: 2.6,
    projectileSpeed: 310,
    projectileCount: 1,
    radius: 7,
    color: "#ffb347",
    lifetime: 3.8,
    piercing: 0,
    homing: true,
  },
};

export function getWeaponConfig(id) {
  return WEAPONS[id] ?? null;
}

export default WEAPONS;
