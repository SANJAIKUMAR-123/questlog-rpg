'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCharacter } from '@/context/CharacterContext';
import styles from './AppLayoutShell.module.css';

export default function AppLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    character,
    soundEnabled,
    toggleSound,
    flashEffect,
    setFlashEffect,
    triggerSound,
  } = useCharacter();

  // Reset screen flash effects after animation duration
  useEffect(() => {
    if (flashEffect) {
      const timer = setTimeout(() => {
        setFlashEffect(null);
      }, 600); // matching keyframe duration
      return () => clearTimeout(timer);
    }
  }, [flashEffect, setFlashEffect]);

  // Compute stats for XP bar
  const xpNeeded = character ? character.level * 100 : 100;
  const xpPercent = character ? Math.min(100, (character.xp / xpNeeded) * 100) : 0;
  const hpPercent = character ? Math.min(100, (character.hp / character.maxHp) * 100) : 0;

  const handleNavClick = () => {
    triggerSound('click');
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/faq', label: 'FAQ/Rules' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <div className={`${styles.appShell} ${flashEffect === 'damage' ? 'flash-damage' : ''} ${flashEffect === 'levelUp' ? 'flash-level' : ''}`}>
      {/* Background Grids & Orbs for Premium Visuals */}
      <div className={styles.gridOverlay}></div>
      <div className={styles.ambientOrb1}></div>
      <div className={styles.ambientOrb2}></div>

      {/* Global Navigation Header */}
      <header className={styles.header}>
        <div className={`${styles.headerContainer} container`}>
          <div className={styles.logoArea}>
            <Link href="/" className={styles.logo} onClick={handleNavClick}>
              ⚔️ <span className={styles.logoText}>QuestLog</span>
            </Link>
          </div>

          <nav className={styles.nav}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.navLink} ${pathname === link.href ? styles.activeNavLink : ''}`}
                onClick={handleNavClick}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Quick HUD showing Character Level, HP, Gold */}
          {character && (
            <div className={styles.hud}>
              <div className={styles.hudSection}>
                <span className={styles.hudLabel}>LV {character.level}</span>
              </div>
              
              {/* HP Bar */}
              <div className={styles.barContainer} title={`HP: ${character.hp}/${character.maxHp}`}>
                <span className={styles.barLabel}>HP</span>
                <div className={styles.barBg}>
                  <div
                    className={styles.barFillHp}
                    style={{ width: `${hpPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* XP Bar */}
              <div className={styles.barContainer} title={`XP: ${character.xp}/${xpNeeded}`}>
                <span className={styles.barLabel}>XP</span>
                <div className={styles.barBg}>
                  <div
                    className={styles.barFillXp}
                    style={{ width: `${xpPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Gold Counter */}
              <div className={styles.goldCounter} title="Gold">
                <span className={styles.goldCoin}>🪙</span>
                <span className={styles.goldText}>{character.gold}g</span>
              </div>

              {/* Audio Toggle */}
              <button
                onClick={toggleSound}
                className={styles.soundBtn}
                title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Page Area */}
      <main className={styles.mainContent}>
        <div className="container animate-fade-in">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <p>© 2026 QuestLog. Fuel your hero with your habits. Built with HTML, CSS, Next.js, and Web Audio API.</p>
        </div>
      </footer>
    </div>
  );
}
