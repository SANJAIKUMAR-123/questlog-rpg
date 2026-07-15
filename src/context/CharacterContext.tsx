'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CharacterStats } from '@/lib/db';
import { playSound } from '@/lib/audio';

interface ActiveStats {
  str: number;
  int: number;
  agi: number;
}

interface CharacterContextType {
  character: (CharacterStats & { activeStats?: ActiveStats }) | null;
  loading: boolean;
  fetchCharacter: () => Promise<void>;
  buyItem: (itemId: string) => Promise<boolean>;
  equipItem: (itemId: string) => Promise<boolean>;
  unequipItem: (slot: 'weapon' | 'armor' | 'accessory') => Promise<boolean>;
  usePotion: () => Promise<boolean>;
  soundEnabled: boolean;
  toggleSound: () => void;
  triggerSound: (type: 'complete' | 'levelUp' | 'damage' | 'coin' | 'equip' | 'click') => void;
  flashEffect: 'damage' | 'levelUp' | null;
  setFlashEffect: (effect: 'damage' | 'levelUp' | null) => void;
}

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [character, setCharacter] = useState<(CharacterStats & { activeStats?: ActiveStats }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [flashEffect, setFlashEffect] = useState<'damage' | 'levelUp' | null>(null);

  const fetchCharacter = async () => {
    try {
      const res = await fetch('/api/character');
      if (res.ok) {
        const data = await res.json();
        setCharacter(data);
      }
    } catch (err) {
      console.error('Failed to fetch character stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCharacter();
  }, []);

  const triggerSound = (type: 'complete' | 'levelUp' | 'damage' | 'coin' | 'equip' | 'click') => {
    if (soundEnabled) {
      playSound(type);
    }
  };

  const buyItem = async (itemId: string): Promise<boolean> => {
    try {
      triggerSound('click');
      const res = await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'buy', itemId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCharacter(data.character);
        triggerSound('coin');
        return true;
      } else {
        alert(data.error || 'Failed to purchase item');
        return false;
      }
    } catch (err) {
      console.error('Error buying item:', err);
      return false;
    }
  };

  const equipItem = async (itemId: string): Promise<boolean> => {
    try {
      triggerSound('click');
      const res = await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'equip', itemId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCharacter(data.character);
        triggerSound('equip');
        return true;
      } else {
        alert(data.error || 'Failed to equip item');
        return false;
      }
    } catch (err) {
      console.error('Error equipping item:', err);
      return false;
    }
  };

  const unequipItem = async (slot: 'weapon' | 'armor' | 'accessory'): Promise<boolean> => {
    try {
      triggerSound('click');
      const res = await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unequip', slot }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCharacter(data.character);
        triggerSound('equip');
        return true;
      } else {
        alert(data.error || 'Failed to unequip item');
        return false;
      }
    } catch (err) {
      console.error('Error unequipping item:', err);
      return false;
    }
  };

  const usePotion = async (): Promise<boolean> => {
    try {
      triggerSound('click');
      const res = await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'use_potion' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCharacter(data.character);
        triggerSound('complete'); // Drink sound
        return true;
      } else {
        alert(data.error || 'Failed to drink potion');
        return false;
      }
    } catch (err) {
      console.error('Error drinking potion:', err);
      return false;
    }
  };

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    if (!soundEnabled) {
      // play a mechanical click immediately if they enable sound
      playSound('click');
    }
  };

  return (
    <CharacterContext.Provider
      value={{
        character,
        loading,
        fetchCharacter,
        buyItem,
        equipItem,
        unequipItem,
        usePotion,
        soundEnabled,
        toggleSound,
        triggerSound,
        flashEffect,
        setFlashEffect,
      }}
    >
      {children}
    </CharacterContext.Provider>
  );
}

export function useCharacter() {
  const context = useContext(CharacterContext);
  if (context === undefined) {
    throw new Error('useCharacter must be used within a CharacterProvider');
  }
  return context;
}
