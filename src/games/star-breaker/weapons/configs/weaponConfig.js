
export const WEAPON_CONFIG = {
  laser: {
    id: "laser",
    type: "laser",
    name: "LASER",
    description: "직선으로 발사되는 고속 에너지 공격",
    damage: 18,
    cooldown: 0.65,
    attackRange: 600,
    projectileSpeed: 750,
    projectileCount: 1,
    piercing: 0,
    homing: false,
    radius: 5,
    color: "#67e8ff",
  },

  plasma: {
    id: "plasma",
    type: "plasma",
    name: "PLASMA",
    description: "플레이어 주변을 회전하는 에너지 구체",
    damage: 12,
    cooldown: 0.8,
    attackRange: 150,
    projectileSpeed: 280,
    projectileCount: 2,
    piercing: 0,
    homing: false,
    radius: 8,
    color: "#b58cff",
  },

  missile: {
    id: "missile",
    type: "missile",
    name: "MISSILE",
    description: "가장 가까운 적을 추적하는 유도 미사일",
    damage: 28,
    cooldown: 1.5,
    attackRange: 550,
    projectileSpeed: 300,
    projectileCount: 1,
    piercing: 0,
    homing: true,
    radius: 6,
    color: "#ffb45e",
  },

  lightning: {
    id: "lightning",
    type: "lightning",
    name: "LIGHTNING",
    description: "적에게 전류를 전달하는 연쇄 공격",
    damage: 15,
    cooldown: 1.2,
    attackRange: 300,
    projectileSpeed: 650,
    projectileCount: 1,
    piercing: 2,
    homing: false,
    radius: 4,
    color: "#ffe66d",
  },
};

export function getWeaponConfig(type) {
  return WEAPON_CONFIG[type] || null;
}

export function getAllWeaponConfigs() {
  return Object.values(WEAPON_CONFIG);
}
