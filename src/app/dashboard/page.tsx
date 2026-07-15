'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '@/context/CharacterContext';
import { Quest } from '@/lib/db';
import { ITEMS, ShopItem } from '@/lib/items';
import styles from './page.module.css';

interface CombatText {
  id: string;
  text: string;
  type: 'xp' | 'gold' | 'damage';
  x: number;
  y: number;
}

export default function DashboardPage() {
  const {
    character,
    fetchCharacter,
    buyItem,
    equipItem,
    unequipItem,
    usePotion,
    triggerSound,
    setFlashEffect,
  } = useCharacter();

  const [quests, setQuests] = useState<Quest[]>([]);
  const [loadingQuests, setLoadingQuests] = useState(true);

  // Form State
  const [newQuestText, setNewQuestText] = useState('');
  const [newQuestType, setNewQuestType] = useState<'daily' | 'todo' | 'habit'>('todo');
  const [newQuestDifficulty, setNewQuestDifficulty] = useState<'trivial' | 'easy' | 'medium' | 'hard' | 'epic'>('medium');

  // Floating Combat Texts State
  const [combatTexts, setCombatTexts] = useState<CombatText[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<'all' | 'daily' | 'todo' | 'habit'>('all');

  const fetchQuests = async () => {
    try {
      const res = await fetch('/api/quests');
      if (res.ok) {
        const data = await res.json();
        setQuests(data);
      }
    } catch (err) {
      console.error('Failed to fetch quests:', err);
    } finally {
      setLoadingQuests(false);
    }
  };

  useEffect(() => {
    fetchQuests();
  }, []);

  // Trigger floating combat text at click coordinates
  const triggerCombatText = (text: string, type: 'xp' | 'gold' | 'damage', e: React.MouseEvent) => {
    let x = e.clientX;
    let y = e.clientY;

    if (boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    const newText: CombatText = {
      id: Math.random().toString(),
      text,
      type,
      x,
      y,
    };

    setCombatTexts((prev) => [...prev, newText]);

    setTimeout(() => {
      setCombatTexts((prev) => prev.filter((t) => t.id !== newText.id));
    }, 1200);
  };

  const handleCreateQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestText.trim()) return;

    triggerSound('click');

    try {
      const res = await fetch('/api/quests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: newQuestText,
          type: newQuestType,
          difficulty: newQuestDifficulty,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setQuests((prev) => [...prev, created]);
        setNewQuestText('');
      }
    } catch (err) {
      console.error('Failed to create quest:', err);
    }
  };

  const handleQuestToggle = async (quest: Quest, e: React.MouseEvent) => {
    try {
      const res = await fetch('/api/quests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: quest.id, action: 'toggle' }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        // Play sounds and animations
        if (data.quest.completed) {
          triggerSound('complete');
          if (data.levelUp) {
            triggerSound('levelUp');
            setFlashEffect('levelUp');
          }
        } else {
          triggerSound('click');
        }

        // Show combat text
        triggerCombatText(data.floatingText, data.quest.completed ? 'xp' : 'damage', e);

        // Update local lists
        setQuests((prev) => prev.map((q) => (q.id === quest.id ? data.quest : q)));
        fetchCharacter(); // refresh character
      }
    } catch (err) {
      console.error('Error toggling quest:', err);
    }
  };

  const handleHabitClick = async (quest: Quest, direction: 'plus' | 'direction', e: React.MouseEvent) => {
    try {
      const res = await fetch('/api/quests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: quest.id, action: 'habit_click', direction }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (direction === 'plus') {
          triggerSound('complete');
          if (data.levelUp) {
            triggerSound('levelUp');
            setFlashEffect('levelUp');
          }
          triggerCombatText(data.floatingText, 'xp', e);
        } else {
          triggerSound('damage');
          if (data.died) {
            triggerSound('levelUp'); // Treat death as an event
          }
          setFlashEffect('damage');
          triggerCombatText(data.floatingText, 'damage', e);
        }

        // Update lists
        setQuests((prev) => prev.map((q) => (q.id === quest.id ? data.quest : q)));
        fetchCharacter(); // refresh character
      }
    } catch (err) {
      console.error('Error clicking habit:', err);
    }
  };

  const handleDeleteQuest = async (id: string) => {
    triggerSound('click');
    if (!confirm('Are you sure you want to discard this quest?')) return;

    try {
      const res = await fetch(`/api/quests?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setQuests((prev) => prev.filter((q) => q.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete quest:', err);
    }
  };

  const handleNeglectDaily = async (quest: Quest, e: React.MouseEvent) => {
    try {
      const res = await fetch('/api/quests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: quest.id, action: 'trigger_daily_damage' }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        triggerSound('damage');
        setFlashEffect('damage');
        triggerCombatText(data.floatingText, 'damage', e);
        setQuests((prev) => prev.map((q) => (q.id === quest.id ? data.quest : q)));
        fetchCharacter();
      }
    } catch (err) {
      console.error('Failed to neglect daily:', err);
    }
  };

  // Filter Quests
  const filteredQuests = quests.filter((q) => {
    if (activeTab === 'all') return true;
    return q.type === activeTab;
  });

  return (
    <div className={styles.dashboardContainer}>
      
      {/* 1. CHARACTER PANEL (Left) */}
      <section className={styles.leftColumn}>
        
        {/* Character Card */}
        {character && (
          <div className={`${styles.statsCard} glass-panel-cyan`}>
            <div className={styles.avatarContainer}>
              <div className={styles.avatar}>🧙‍♂️</div>
              <h2 className={styles.characterName}>Realm Defender</h2>
              <span className={styles.classLabel}>Level {character.level} Mage</span>
            </div>

            <div className={styles.attributesList}>
              <div className={styles.statRow}>
                <span>💪 Strength:</span>
                <span className={styles.statVal}>
                  {character.activeStats?.str} 
                  {character.activeStats && character.activeStats.str > character.attributes.str && (
                    <span className={styles.gearBonus}> (+{character.activeStats.str - character.attributes.str})</span>
                  )}
                </span>
              </div>
              <div className={styles.statRow}>
                <span>🧠 Intellect:</span>
                <span className={styles.statVal}>
                  {character.activeStats?.int}
                  {character.activeStats && character.activeStats.int > character.attributes.int && (
                    <span className={styles.gearBonus}> (+{character.activeStats.int - character.attributes.int})</span>
                  )}
                </span>
              </div>
              <div className={styles.statRow}>
                <span>⚡ Agility:</span>
                <span className={styles.statVal}>
                  {character.activeStats?.agi}
                  {character.activeStats && character.activeStats.agi > character.attributes.agi && (
                    <span className={styles.gearBonus}> (+{character.activeStats.agi - character.attributes.agi})</span>
                  )}
                </span>
              </div>
            </div>

            {/* HP & Gold Quick controls */}
            <div className={styles.potionControl}>
              <button 
                onClick={usePotion} 
                className="btn-secondary" 
                disabled={!character.inventory.includes('health_potion')}
                style={{ width: '100%', fontSize: '13px', padding: '8px 12px' }}
              >
                🎒 Drink Potion (Qty: {character.inventory.filter(id => id === 'health_potion').length})
              </button>
            </div>
          </div>
        )}

        {/* Equipment & Slots */}
        {character && (
          <div className={`${styles.gearCard} glass-panel`}>
            <h3>Equipped Gear</h3>
            
            <div className={styles.equippedSlots}>
              {/* Weapon Slot */}
              <div className={styles.gearSlot}>
                <span className={styles.slotLabel}>Weapon:</span>
                {character.equipped.weapon ? (
                  <div className={styles.equippedItem}>
                    <span>⚔️ {ITEMS[character.equipped.weapon]?.name}</span>
                    <button 
                      onClick={() => unequipItem('weapon')} 
                      className={styles.unequipBtn}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <span className={styles.emptySlot}>Empty Weapon Slot</span>
                )}
              </div>

              {/* Armor Slot */}
              <div className={styles.gearSlot}>
                <span className={styles.slotLabel}>Armor:</span>
                {character.equipped.armor ? (
                  <div className={styles.equippedItem}>
                    <span>🛡️ {ITEMS[character.equipped.armor]?.name}</span>
                    <button 
                      onClick={() => unequipItem('armor')} 
                      className={styles.unequipBtn}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <span className={styles.emptySlot}>Empty Armor Slot</span>
                )}
              </div>

              {/* Accessory Slot */}
              <div className={styles.gearSlot}>
                <span className={styles.slotLabel}>Accessory:</span>
                {character.equipped.accessory ? (
                  <div className={styles.equippedItem}>
                    <span>💍 {ITEMS[character.equipped.accessory]?.name}</span>
                    <button 
                      onClick={() => unequipItem('accessory')} 
                      className={styles.unequipBtn}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <span className={styles.emptySlot}>Empty Accessory Slot</span>
                )}
              </div>
            </div>

            {/* Inventory List */}
            <div className={styles.inventorySection}>
              <h4>Inventory ({character.inventory.filter(id => id !== 'health_potion').length} items)</h4>
              
              {character.inventory.filter(id => id !== 'health_potion').length === 0 ? (
                <p className={styles.emptyInventory}>No gear in inventory. Visit the Shop!</p>
              ) : (
                <div className={styles.inventoryList}>
                  {character.inventory.filter(id => id !== 'health_potion').map((itemId, idx) => {
                    const item = ITEMS[itemId];
                    if (!item) return null;
                    return (
                      <div key={`${itemId}-${idx}`} className={styles.inventoryItem}>
                        <span className={styles.inventoryItemName} title={item.description}>
                          {item.name}
                        </span>
                        <button 
                          onClick={() => equipItem(itemId)} 
                          className={styles.equipBtn}
                        >
                          Equip
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shop Panel */}
        {character && (
          <div className={`${styles.shopCard} glass-panel-gold`}>
            <h3>Guild Merchant</h3>
            <div className={styles.shopGrid}>
              {Object.values(ITEMS).map((item) => {
                const canBuy = character.gold >= item.cost;
                const isConsumable = item.type === 'consumable';
                // Count owned
                const ownQty = character.inventory.filter(id => id === item.id).length + 
                  (character.equipped.weapon === item.id ? 1 : 0) +
                  (character.equipped.armor === item.id ? 1 : 0) +
                  (character.equipped.accessory === item.id ? 1 : 0);
                  
                const isLimitReached = !isConsumable && ownQty > 0;

                return (
                  <div key={item.id} className={styles.shopItem}>
                    <div className={styles.shopItemDetails}>
                      <strong>{item.name}</strong>
                      <span className={styles.shopItemDesc}>{item.description}</span>
                    </div>
                    <button
                      onClick={() => buyItem(item.id)}
                      disabled={!canBuy || isLimitReached}
                      className={styles.buyBtn}
                    >
                      {isLimitReached ? 'Owned' : `🪙 ${item.cost}g`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </section>

      {/* 2. QUEST BOARD (Right) */}
      <section className={styles.rightColumn} ref={boardRef}>
        
        {/* Add Quest Form */}
        <div className={`${styles.addQuestCard} glass-panel`}>
          <h3>Post a New Quest</h3>
          <form onSubmit={handleCreateQuest} className={styles.questForm}>
            <input
              type="text"
              placeholder="E.g., Finish math homework, Go running..."
              value={newQuestText}
              onChange={(e) => setNewQuestText(e.target.value)}
              className={styles.questInput}
              maxLength={80}
            />
            <div className={styles.questFormOptions}>
              <select
                value={newQuestType}
                onChange={(e) => setNewQuestType(e.target.value as any)}
                className={styles.selectInput}
              >
                <option value="todo">To-Do (One-off)</option>
                <option value="daily">Daily (Recurring)</option>
                <option value="habit">Habit (Flex Clicks)</option>
              </select>

              <select
                value={newQuestDifficulty}
                onChange={(e) => setNewQuestDifficulty(e.target.value as any)}
                className={styles.selectInput}
              >
                <option value="trivial">Trivial (Easy win)</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard (Boss Fight)</option>
                <option value="epic">Epic (Raid Dungeon)</option>
              </select>

              <button type="submit" className="btn-primary" style={{ padding: '8px 16px' }}>
                📜 Post
              </button>
            </div>
          </form>
        </div>

        {/* Tab Filters */}
        <div className={styles.tabFilters}>
          {(['all', 'daily', 'todo', 'habit'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { triggerSound('click'); setActiveTab(tab); }}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.activeTab : ''}`}
            >
              {tab.toUpperCase()}S
            </button>
          ))}
        </div>

        {/* Quest Lists */}
        <div className={styles.questsList}>
          {loadingQuests ? (
            <p className={styles.loadingText}>Fetching quests from the guild board...</p>
          ) : filteredQuests.length === 0 ? (
            <p className={styles.emptyText}>No active quests on this board. Post one above!</p>
          ) : (
            filteredQuests.map((quest) => {
              const isDaily = quest.type === 'daily';
              const isHabit = quest.type === 'habit';
              const isTodo = quest.type === 'todo';

              return (
                <div 
                  key={quest.id} 
                  className={`${styles.questCard} ${quest.completed ? styles.completedQuest : ''} glass-panel`}
                >
                  <div className={styles.questContent}>
                    {/* Action Button: Checkbox for Todos/Dailies, +/- for Habits */}
                    {isHabit ? (
                      <div className={styles.habitActions}>
                        <button
                          onClick={(e) => handleHabitClick(quest, 'plus', e)}
                          className={styles.habitPlus}
                          title="Register Positive Action"
                        >
                          ➕
                        </button>
                        <button
                          onClick={(e) => handleHabitClick(quest, 'minus', e)}
                          className={styles.habitMinus}
                          title="Register Negative Action"
                        >
                          ➖
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => handleQuestToggle(quest, e)}
                        className={`${styles.checkbox} ${quest.completed ? styles.checkedBox : ''}`}
                        title={quest.completed ? 'Reset Quest' : 'Complete Quest'}
                      >
                        {quest.completed ? '✅' : '⬜'}
                      </button>
                    )}

                    <div className={styles.questDetails}>
                      <span className={styles.questText}>{quest.text}</span>
                      <div className={styles.tags}>
                        <span className={`${styles.tag} ${styles[`tag-${quest.type}`]}`}>
                          {quest.type.toUpperCase()}
                        </span>
                        <span className={`${styles.tag} ${styles[`tag-${quest.difficulty}`]}`}>
                          {quest.difficulty.toUpperCase()}
                        </span>
                        {isDaily && quest.streak > 0 && (
                          <span className={styles.streakTag}>🔥 {quest.streak} Day Streak</span>
                        )}
                        {isHabit && quest.streak !== 0 && (
                          <span className={styles.streakTag}>⚡ Count: {quest.streak}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={styles.questActions}>
                    {/* Missed Daily Penalty Button */}
                    {isDaily && !quest.completed && (
                      <button
                        onClick={(e) => handleNeglectDaily(quest, e)}
                        className={styles.neglectBtn}
                        title="Neglect Penalty (Missed Daily)"
                      >
                        💀 Fail
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteQuest(quest.id)}
                      className={styles.deleteBtn}
                      title="Discard Quest"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Combat Floating Texts */}
        {combatTexts.map((ct) => (
          <span
            key={ct.id}
            className={`combat-text ${
              ct.type === 'xp'
                ? 'combat-text-xp'
                : ct.type === 'gold'
                ? 'combat-text-gold'
                : 'combat-text-damage'
            }`}
            style={{
              left: `${ct.x}px`,
              top: `${ct.y}px`,
            }}
          >
            {ct.text}
          </span>
        ))}

      </section>

    </div>
  );
}
