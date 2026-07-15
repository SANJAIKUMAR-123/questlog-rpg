'use client';

import React, { useState } from 'react';
import { useCharacter } from '@/context/CharacterContext';
import styles from './page.module.css';

interface MockPlayer {
  rank: number;
  name: string;
  class: 'Mage' | 'Warrior' | 'Rogue' | 'Paladin' | 'Hunter';
  level: number;
  gold: number;
  gearScore: number;
  status: 'Online' | 'Questing' | 'Resting';
  isCurrentUser?: boolean;
}

export default function LeaderboardPage() {
  const { character, triggerSound } = useCharacter();
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'rank' | 'level' | 'gold' | 'gearScore'>('rank');

  // Seed mock player ranks, inject current user dynamically
  const currentUserLevel = character?.level || 1;
  const currentUserGold = character?.gold || 15;
  const currentUserGearScore = character 
    ? (character.equipped.weapon ? 15 : 0) + (character.equipped.armor ? 20 : 0) + (character.equipped.accessory ? 25 : 0) + 10
    : 10;

  const mockPlayers: MockPlayer[] = [
    { rank: 1, name: 'Arthas_42', class: 'Paladin', level: 48, gold: 1240, gearScore: 320, status: 'Questing' },
    { rank: 2, name: 'ShadowProwler', class: 'Rogue', level: 42, gold: 980, gearScore: 280, status: 'Online' },
    { rank: 3, name: 'GandalfTheGrey', class: 'Mage', level: 39, gold: 1450, gearScore: 260, status: 'Resting' },
    { rank: 4, name: 'Sylvanas_Wind', class: 'Hunter', level: 35, gold: 640, gearScore: 230, status: 'Questing' },
    { rank: 5, name: 'Uther_Light', class: 'Paladin', level: 31, gold: 430, gearScore: 195, status: 'Resting' },
    { rank: 6, name: 'Realm Defender', class: 'Mage', level: currentUserLevel, gold: currentUserGold, gearScore: currentUserGearScore, status: 'Online', isCurrentUser: true },
    { rank: 7, name: 'Leeroy_Jenkins', class: 'Warrior', level: 12, gold: 40, gearScore: 55, status: 'Questing' },
    { rank: 8, name: 'NoobSlayer', class: 'Warrior', level: 8, gold: 25, gearScore: 30, status: 'Online' },
    { rank: 9, name: 'LootGoblin', class: 'Rogue', level: 5, gold: 500, gearScore: 20, status: 'Questing' },
  ];

  // Adjust rankings based on active sort, except rank itself
  const sortedPlayers = [...mockPlayers].sort((a, b) => {
    if (sortBy === 'level') return b.level - a.level;
    if (sortBy === 'gold') return b.gold - a.gold;
    if (sortBy === 'gearScore') return b.gearScore - a.gearScore;
    return a.rank - b.rank; // default rank
  });

  const filteredPlayers = sortedPlayers.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'all' || player.class === classFilter;
    return matchesSearch && matchesClass;
  });

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    triggerSound('click');
    setClassFilter(e.target.value);
  };

  const handleSortChange = (newSort: typeof sortBy) => {
    triggerSound('click');
    setSortBy(newSort);
  };

  const getClassIcon = (cls: string) => {
    switch (cls) {
      case 'Mage': return '🧙‍♂️';
      case 'Warrior': return '⚔️';
      case 'Rogue': return '🗡️';
      case 'Paladin': return '🛡️';
      case 'Hunter': return '🏹';
      default: return '👤';
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  return (
    <div className={styles.leaderboardContainer}>
      <div className={styles.titleArea}>
        <h2>Realm Leaderboard</h2>
        <p>Compare your progress against other heroes in the guild.</p>
      </div>

      {/* Control bar */}
      <div className={`${styles.controlBar} glass-panel`}>
        <input
          type="text"
          placeholder="Search hero name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />

        <div className={styles.filters}>
          <select value={classFilter} onChange={handleFilterChange} className={styles.selectFilter}>
            <option value="all">All Classes</option>
            <option value="Mage">Mage</option>
            <option value="Warrior">Warrior</option>
            <option value="Rogue">Rogue</option>
            <option value="Paladin">Paladin</option>
            <option value="Hunter">Hunter</option>
          </select>

          <div className={styles.sortToggle}>
            <button
              onClick={() => handleSortChange('rank')}
              className={`${styles.sortBtn} ${sortBy === 'rank' ? styles.activeSort : ''}`}
            >
              Rank
            </button>
            <button
              onClick={() => handleSortChange('level')}
              className={`${styles.sortBtn} ${sortBy === 'level' ? styles.activeSort : ''}`}
            >
              Level
            </button>
            <button
              onClick={() => handleSortChange('gold')}
              className={`${styles.sortBtn} ${sortBy === 'gold' ? styles.activeSort : ''}`}
            >
              Gold
            </button>
            <button
              onClick={() => handleSortChange('gearScore')}
              className={`${styles.sortBtn} ${sortBy === 'gearScore' ? styles.activeSort : ''}`}
            >
              Gear Score
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className={`${styles.tableWrapper} glass-panel`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Hero</th>
              <th>Class</th>
              <th>Level</th>
              <th>Gold</th>
              <th>Gear Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.emptyRow}>
                  No heroes found in this search criteria.
                </td>
              </tr>
            ) : (
              filteredPlayers.map((player) => (
                <tr
                  key={player.name}
                  className={`${styles.playerRow} ${player.isCurrentUser ? styles.currentUserRow : ''}`}
                >
                  <td className={styles.rankCell}>
                    <span className={styles.rankBadge}>{getRankBadge(player.rank)}</span>
                  </td>
                  <td className={styles.nameCell}>
                    <strong>{player.name}</strong>
                    {player.isCurrentUser && <span className={styles.youBadge}>YOU</span>}
                  </td>
                  <td className={styles.classCell}>
                    <span>{getClassIcon(player.class)} {player.class}</span>
                  </td>
                  <td className={styles.levelCell}>{player.level}</td>
                  <td className={styles.goldCell}>🪙 {player.gold}g</td>
                  <td className={styles.gearCell}>⚡ {player.gearScore}</td>
                  <td>
                    <span className={`${styles.statusDot} ${styles[`status-${player.status.toLowerCase()}`]}`}>
                      {player.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
