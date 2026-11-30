const WEAPONS = {
  laser: {
    name: "Laser",
    damage: 20,
    attackRange: 630,
    cooldown: 0.7,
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
