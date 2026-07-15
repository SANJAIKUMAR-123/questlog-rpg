import { NextResponse } from 'next/server';
import { getDb, saveDb, Quest, CharacterStats } from '@/lib/db';
import { getStatsWithEquipment } from '../character/route';

const REWARDS = {
  trivial: { xp: 5, gold: 2, damage: 2 },
  easy: { xp: 10, gold: 5, damage: 4 },
  medium: { xp: 20, gold: 10, damage: 8 },
  hard: { xp: 40, gold: 20, damage: 15 },
  epic: { xp: 80, gold: 40, damage: 25 },
};

function applyRewards(char: CharacterStats, xp: number, gold: number): { levelUp: boolean } {
  let levelUp = false;
  char.xp += xp;
  char.gold += gold;

  // Level up calculation: XP required = current_level * 100
  let xpNeeded = char.level * 100;
  while (char.xp >= xpNeeded) {
    char.xp -= xpNeeded;
    char.level += 1;
    char.maxHp += 5; // Level up increases max HP
    char.hp = char.maxHp; // Heal to full
    levelUp = true;
    xpNeeded = char.level * 100;
  }

  // Ensure gold and xp are non-negative
  if (char.gold < 0) char.gold = 0;
  if (char.xp < 0) char.xp = 0;

  return { levelUp };
}

function applyDamage(char: CharacterStats, damage: number): { died: boolean } {
  let died = false;
  char.hp -= damage;

  if (char.hp <= 0) {
    // Death Penalty: Lose 20% Gold, Reset XP to 0, Reset HP to maxHp
    char.gold = Math.round(char.gold * 0.8);
    char.xp = 0;
    char.hp = char.maxHp;
    died = true;
  }

  return { died };
}

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.quests);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, type, difficulty } = body;

    if (!text || !type || !difficulty) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const db = getDb();
    const newQuest: Quest = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      type,
      difficulty,
      completed: false,
      streak: 0,
      lastCompleted: null,
    };

    db.quests.push(newQuest);
    saveDb(db);

    return NextResponse.json(newQuest);
  } catch (err) {
    console.error('Error creating quest:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, action, direction, text, type, difficulty } = body;

    const db = getDb();
    const questIndex = db.quests.findIndex((q) => q.id === id);

    if (questIndex === -1) {
      return NextResponse.json({ error: 'Quest not found' }, { status: 404 });
    }

    const quest = db.quests[questIndex];
    const char = db.character;
    let message = '';
    let levelUp = false;
    let died = false;
    let floatingText = '';

    const reward = REWARDS[quest.difficulty] || REWARDS.medium;

    if (action === 'toggle') {
      const targetState = !quest.completed;
      quest.completed = targetState;
      quest.lastCompleted = targetState ? new Date().toISOString() : null;

      if (targetState) {
        // Completing To-Do or Daily
        if (quest.type === 'daily') {
          quest.streak += 1;
        }
        const outcome = applyRewards(char, reward.xp, reward.gold);
        levelUp = outcome.levelUp;
        message = levelUp ? 'Level Up!' : 'Quest Completed!';
        floatingText = `+${reward.xp} XP / +${reward.gold} Gold`;
      } else {
        // Undoing Completion: Deduct rewards
        if (quest.type === 'daily' && quest.streak > 0) {
          quest.streak -= 1;
        }
        applyRewards(char, -reward.xp, -reward.gold);
        message = 'Quest Reset';
        floatingText = `-${reward.xp} XP / -${reward.gold} Gold`;
      }
    } else if (action === 'habit_click') {
      if (direction === 'plus') {
        const outcome = applyRewards(char, Math.ceil(reward.xp * 0.5), Math.ceil(reward.gold * 0.5));
        levelUp = outcome.levelUp;
        message = levelUp ? 'Level Up!' : 'Habit Complete!';
        floatingText = `+${Math.ceil(reward.xp * 0.5)} XP / +${Math.ceil(reward.gold * 0.5)} Gold`;
      } else if (direction === 'minus') {
        const outcome = applyDamage(char, reward.damage);
        died = outcome.died;
        message = died ? 'You Died!' : 'Took Damage!';
        floatingText = `-${reward.damage} HP`;
      }
      quest.streak += direction === 'plus' ? 1 : -1;
    } else if (action === 'edit') {
      if (text) quest.text = text;
      if (type) quest.type = type;
      if (difficulty) quest.difficulty = difficulty;
      message = 'Quest updated';
    } else if (action === 'trigger_daily_damage') {
      // Missed daily penalty
      quest.streak = 0;
      const outcome = applyDamage(char, Math.ceil(reward.damage * 0.8));
      died = outcome.died;
      message = died ? 'You Died from neglecting Dailies!' : 'Took damage for missing Daily!';
      floatingText = `-${Math.ceil(reward.damage * 0.8)} HP`;
    }

    saveDb(db);

    return NextResponse.json({
      success: true,
      message,
      levelUp,
      died,
      floatingText,
      quest,
      character: { ...char, activeStats: getStatsWithEquipment(char) },
    });
  } catch (err) {
    console.error('Error updating quest:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing quest ID' }, { status: 400 });
    }

    const db = getDb();
    const initialLen = db.quests.length;
    db.quests = db.quests.filter((q) => q.id !== id);

    if (db.quests.length === initialLen) {
      return NextResponse.json({ error: 'Quest not found' }, { status: 404 });
    }

    saveDb(db);
    return NextResponse.json({ success: true, message: 'Quest deleted' });
  } catch (err) {
    console.error('Error deleting quest:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
