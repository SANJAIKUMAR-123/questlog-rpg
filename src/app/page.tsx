'use client';

import React from 'react';
import Link from 'next/link';
import { useCharacter } from '@/context/CharacterContext';
import styles from './page.module.css';

export default function HomePage() {
  const { triggerSound } = useCharacter();

  const handleCtaClick = () => {
    triggerSound('levelUp');
  };

  const handleFeatureHover = () => {
    triggerSound('click');
  };

  return (
    <div className={styles.heroSection}>
      {/* Title Header */}
      <div className={styles.titleContainer}>
        <h1 className={styles.glowTitle}>QUESTLOG</h1>
        <p className={styles.subtitle}>Turn Your Life Into A Legendary RPG Adventure</p>
      </div>

      {/* Hero CTA */}
      <div className={styles.ctaArea}>
        <Link href="/dashboard" className="btn-primary" onClick={handleCtaClick}>
          ⚔️ Enter the Realm
        </Link>
        <Link href="/faq" className="btn-secondary" onClick={() => triggerSound('click')}>
          📖 Read the Guild Rules
        </Link>
      </div>

      {/* Interactive Columns (Features) */}
      <div className={styles.featuresGrid}>
        <div 
          className="glass-panel" 
          onMouseEnter={handleFeatureHover}
        >
          <div className={styles.featureIcon}>📝</div>
          <h3>Conquer Quests</h3>
          <p>
            Organize your life into Dailies, To-Dos, and Habits. Complete them to progress your character's journey.
          </p>
        </div>

        <div 
          className="glass-panel-cyan" 
          onMouseEnter={handleFeatureHover}
        >
          <div className={styles.featureIcon}>⚡</div>
          <h3>Level Up Stats</h3>
          <p>
            Earn XP and grow in level. Enhance your base Strength, Intellect, and Agility by completing specific kinds of real-world work.
          </p>
        </div>

        <div 
          className="glass-panel-gold" 
          onMouseEnter={handleFeatureHover}
        >
          <div className={styles.featureIcon}>🪙</div>
          <h3>Equip Epic Gear</h3>
          <p>
            Amass gold from successful tasks. Purchase weapons, armor, and trinkets in the Shop to buff your stats.
          </p>
        </div>
      </div>

      {/* Guide Section */}
      <section className={`${styles.walkthrough} glass-panel`}>
        <h2>How to Play</h2>
        <div className={styles.steps}>
          <div className={styles.step}>
            <span className={styles.stepNum}>1</span>
            <h4>Draft Your Log</h4>
            <p>Add real-life tasks. Set the difficulty based on their real complexity.</p>
          </div>
          <div className={styles.step}>
            <span className={styles.stepNum}>2</span>
            <h4>Gain XP & Gold</h4>
            <p>Complete tasks. Trivial ones give pocket change, Epic ones grant legendary fortunes.</p>
          </div>
          <div className={styles.step}>
            <span className={styles.stepNum}>3</span>
            <h4>Avoid Pitfalls</h4>
            <p>Neglecting Dailies or clicking negative Habits deals raw damage. If HP hits 0, you die and lose gold/XP!</p>
          </div>
        </div>
      </section>
    </div>
  );
}
