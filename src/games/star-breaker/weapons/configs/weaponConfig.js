const WEAPONS = {
  laser: {
    name: "Laser",
    damage: 20,
    attackRange: 441,
    cooldown: 0.4375,
    projectileSpeed: 520,
    projectileCount: 1,
    radius: 5,
    color: "#67e8ff",
    lifetime: 2,
    piercing: 0,
    homing: false,
  },
};

export function getWeaponConfig(id) {
  return WEAPONS[id] ?? null;
}

export default WEAPONS;
