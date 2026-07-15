import fs from 'fs';
import path from 'path';

export interface CharacterStats {
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  gold: number;
  attributes: {
    str: number;
    int: number;
    agi: number;
  };
  inventory: string[];
  equipped: {
    weapon: string | null;
    armor: string | null;
    accessory: string | null;
  };
}

export interface Quest {
  id: string;
  text: string;
  type: 'daily' | 'todo' | 'habit';
  difficulty: 'trivial' | 'easy' | 'medium' | 'hard' | 'epic';
  completed: boolean;
  streak: number;
  lastCompleted: string | null;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  timestamp: string;
}

export interface DatabaseSchema {
  character: CharacterStats;
  quests: Quest[];
  contacts: ContactSubmission[];
}

const DB_PATH = path.join(process.cwd(), 'db.json');

const DEFAULT_DB: DatabaseSchema = {
  character: {
    level: 1,
    xp: 0,
    hp: 50,
    maxHp: 50,
    gold: 15,
    attributes: {
      str: 5,
      int: 5,
      agi: 5,
    },
    inventory: [],
    equipped: {
      weapon: null,
      armor: null,
      accessory: null,
    },
  },
  quests: [
    {
      id: 'default-1',
      text: 'Read a book for 30 minutes',
      type: 'daily',
      difficulty: 'medium',
      completed: false,
      streak: 0,
      lastCompleted: null,
    },
    {
      id: 'default-2',
      text: 'Complete high-priority project tasks',
      type: 'todo',
      difficulty: 'hard',
      completed: false,
      streak: 0,
      lastCompleted: null,
    },
    {
      id: 'default-3',
      text: 'Drink water (8 glasses)',
      type: 'habit',
      difficulty: 'trivial',
      completed: false,
      streak: 0,
      lastCompleted: null,
    },
  ],
  contacts: [],
};

// Synchronous JSON file helpers with atomic-like behavior
export function getDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      saveDb(DEFAULT_DB);
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading db.json, returning default database schema:', err);
    return DEFAULT_DB;
  }
}

export function saveDb(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing db.json:', err);
  }
}
