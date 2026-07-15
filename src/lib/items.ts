export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: 'weapon' | 'armor' | 'accessory' | 'consumable';
  stats?: {
    str?: number;
    int?: number;
    agi?: number;
  };
  effect?: string;
}

export const ITEMS: Record<string, ShopItem> = {
  // Weapons
  iron_sword: {
    id: 'iron_sword',
    name: 'Iron Sword',
    description: 'A trusty blade for a starting warrior. Grants +2 Strength.',
    cost: 15,
    type: 'weapon',
    stats: { str: 2 },
  },
  focus_wand: {
    id: 'focus_wand',
    name: 'Focus Wand',
    description: 'A simple wooden wand that focuses magical energy. Grants +2 Intellect.',
    cost: 15,
    type: 'weapon',
    stats: { int: 2 },
  },
  swift_dagger: {
    id: 'swift_dagger',
    name: 'Swift Dagger',
    description: 'Light and quick, ideal for fast strikes. Grants +2 Agility.',
    cost: 15,
    type: 'weapon',
    stats: { agi: 2 },
  },
  excalibur: {
    id: 'excalibur',
    name: 'Excalibur (Replica)',
    description: 'A legendary sword replica. It glows faintly and feels heavy. Grants +8 Strength.',
    cost: 80,
    type: 'weapon',
    stats: { str: 8 },
  },

  // Armor
  leather_tunic: {
    id: 'leather_tunic',
    name: 'Leather Tunic',
    description: 'Flexible leather protection. Grants +3 Agility.',
    cost: 20,
    type: 'armor',
    stats: { agi: 3 },
  },
  wizard_robes: {
    id: 'wizard_robes',
    name: 'Wizard Robes',
    description: 'Silk robes embroidered with arcane runes. Grants +3 Intellect.',
    cost: 20,
    type: 'armor',
    stats: { int: 3 },
  },
  steel_chestplate: {
    id: 'steel_chestplate',
    name: 'Steel Chestplate',
    description: 'Heavy steel breastplate offering great protection. Grants +4 Strength.',
    cost: 30,
    type: 'armor',
    stats: { str: 4 },
  },

  // Accessories
  speed_boots: {
    id: 'speed_boots',
    name: 'Boots of Swiftness',
    description: 'Lightweight boots that make you feel lighter on your feet. Grants +3 Agility.',
    cost: 25,
    type: 'accessory',
    stats: { agi: 3 },
  },
  scholar_amulet: {
    id: 'scholar_amulet',
    name: 'Scholar Amulet',
    description: 'A glowing amulet containing historical inscriptions. Grants +3 Intellect.',
    cost: 25,
    type: 'accessory',
    stats: { int: 3 },
  },
  giants_ring: {
    id: 'giants_ring',
    name: "Giant's Ring",
    description: 'A heavy brass ring engraved with giant runes. Grants +4 Strength.',
    cost: 35,
    type: 'accessory',
    stats: { str: 4 },
  },

  // Consumables
  health_potion: {
    id: 'health_potion',
    name: 'Health Potion',
    description: 'A red bubbling potion that heals 25 HP. Tastes like strawberry.',
    cost: 10,
    type: 'consumable',
    effect: 'Heals 25 HP',
  },
};
