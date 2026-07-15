import { NextResponse } from 'next/server';
import { getDb, saveDb, CharacterStats } from '@/lib/db';
import { ITEMS } from '@/lib/items';

// Helper to compute total stats including gear modifications
export function getStatsWithEquipment(character: CharacterStats) {
  const stats = {
    str: character.attributes.str,
    int: character.attributes.int,
    agi: character.attributes.agi,
  };

  const slots = ['weapon', 'armor', 'accessory'] as const;
  slots.forEach((slot) => {
    const itemId = character.equipped[slot];
    if (itemId && ITEMS[itemId]) {
      const item = ITEMS[itemId];
      if (item.stats) {
        if (item.stats.str) stats.str += item.stats.str;
        if (item.stats.int) stats.int += item.stats.int;
        if (item.stats.agi) stats.agi += item.stats.agi;
      }
    }
  });

  return stats;
}

export async function GET() {
  const db = getDb();
  const activeStats = getStatsWithEquipment(db.character);
  return NextResponse.json({
    ...db.character,
    activeStats,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, itemId, slot } = body;

    const db = getDb();
    const char = db.character;

    if (action === 'buy') {
      const item = ITEMS[itemId];
      if (!item) {
        return NextResponse.json({ error: 'Item not found in catalog' }, { status: 400 });
      }

      if (char.gold < item.cost) {
        return NextResponse.json({ error: 'Not enough gold' }, { status: 400 });
      }

      // Deduct gold and add to inventory
      char.gold -= item.cost;
      char.inventory.push(itemId);
      saveDb(db);

      return NextResponse.json({
        success: true,
        message: `Purchased ${item.name}!`,
        character: { ...char, activeStats: getStatsWithEquipment(char) },
      });
    }

    if (action === 'equip') {
      const item = ITEMS[itemId];
      if (!item || item.type === 'consumable') {
        return NextResponse.json({ error: 'Cannot equip this item' }, { status: 400 });
      }

      // Check if item is in inventory
      const index = char.inventory.indexOf(itemId);
      if (index === -1) {
        return NextResponse.json({ error: 'Item not in inventory' }, { status: 400 });
      }

      const itemType = item.type; // 'weapon' | 'armor' | 'accessory'
      
      // If there is already an item equipped in this slot, return it to the inventory
      const currentlyEquipped = char.equipped[itemType];
      if (currentlyEquipped) {
        char.inventory.push(currentlyEquipped);
      }

      // Remove the newly equipped item from inventory, and set it in slot
      char.inventory.splice(index, 1);
      char.equipped[itemType] = itemId;
      saveDb(db);

      return NextResponse.json({
        success: true,
        message: `Equipped ${item.name}!`,
        character: { ...char, activeStats: getStatsWithEquipment(char) },
      });
    }

    if (action === 'unequip') {
      if (!slot || !['weapon', 'armor', 'accessory'].includes(slot)) {
        return NextResponse.json({ error: 'Invalid slot' }, { status: 400 });
      }

      const activeSlot = slot as 'weapon' | 'armor' | 'accessory';
      const currentlyEquipped = char.equipped[activeSlot];

      if (!currentlyEquipped) {
        return NextResponse.json({ error: 'No item equipped in this slot' }, { status: 400 });
      }

      // Put item back in inventory and clear slot
      char.inventory.push(currentlyEquipped);
      char.equipped[activeSlot] = null;
      saveDb(db);

      return NextResponse.json({
        success: true,
        message: `Unequipped item!`,
        character: { ...char, activeStats: getStatsWithEquipment(char) },
      });
    }

    if (action === 'use_potion') {
      const potionId = 'health_potion';
      const index = char.inventory.indexOf(potionId);
      if (index === -1) {
        return NextResponse.json({ error: 'No Health Potions in inventory' }, { status: 400 });
      }

      if (char.hp >= char.maxHp) {
        return NextResponse.json({ error: 'Health is already full' }, { status: 400 });
      }

      // Consume potion: heal 25 HP up to maxHp, remove from inventory
      char.inventory.splice(index, 1);
      char.hp = Math.min(char.maxHp, char.hp + 25);
      saveDb(db);

      return NextResponse.json({
        success: true,
        message: 'Consumed Health Potion. Healed 25 HP!',
        character: { ...char, activeStats: getStatsWithEquipment(char) },
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.error('API Error in character route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
