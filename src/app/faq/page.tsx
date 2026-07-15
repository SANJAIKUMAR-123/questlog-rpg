'use client';

import React, { useState } from 'react';
import { useCharacter } from '@/context/CharacterContext';
import styles from './page.module.css';

interface AccordionItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export default function FaqPage() {
  const { triggerSound } = useCharacter();
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const toggleAccordion = (id: string) => {
    triggerSound('click');
    setOpenId(openId === id ? null : id);
  };

  const faqs: AccordionItem[] = [
    {
      id: 'faq-1',
      question: 'What is QuestLog?',
      answer: (
        <p>
          QuestLog is a gamified productivity application designed to make task management fun. By completing real-life chores, studying, or exercising, you earn experience points (XP) and Gold to level up your virtual hero. Doing negative habits or neglecting daily tasks inflicts damage to your character.
        </p>
      ),
    },
    {
      id: 'faq-2',
      question: 'How do Dailies, To-Dos, and Habits differ?',
      answer: (
        <ul className={styles.faqList}>
          <li>
            <strong>Dailies:</strong> Tasks you must do once a day. If you complete them, you get XP/Gold and build a streak. If you ignore them and hit the 💀 Fail button, you take damage!
          </li>
          <li>
            <strong>To-Dos:</strong> One-off tasks that disappear once completed. These are great for project targets, chores, or singular assignments.
          </li>
          <li>
            <strong>Habits:</strong> Flexible recurring actions. Click ➕ when you perform a positive habit (e.g. drinking water, studying) to gain rewards. Click ➖ when you slip up (e.g. eating junk food, procrastinating) to deduct health.
          </li>
        </ul>
      ),
    },
    {
      id: 'faq-3',
      question: 'How do the Level Up and Stats systems work?',
      answer: (
        <div>
          <p>
            Your character levels up when your current XP reaches the level cap. The formula is:
          </p>
          <code className={styles.codeBlock}>XP Required = Current Level × 100</code>
          <p>
            When you level up, your Max HP is increased by 5 and your health is fully restored. You have three base attributes: Strength (STR), Intellect (INT), and Agility (AGI). Currently, stats can be boosted by buying and equipping items from the shop.
          </p>
        </div>
      ),
    },
    {
      id: 'faq-4',
      question: 'What happens if my character dies (0 HP)?',
      answer: (
        <p>
          If your Health drops to 0 or below (by clicking negative habits or failing Dailies), your hero dies.
          <strong className={styles.warningText}> Death Penalties:</strong>
          <br />
          1. Your health is restored to full.
          <br />
          2. You lose 20% of your accumulated gold.
          <br />
          3. Your current level XP is reset back to 0. Neglect is dangerous!
        </p>
      ),
    },
    {
      id: 'faq-5',
      question: 'How do I use items from the Merchant?',
      answer: (
        <p>
          You can buy items from the Guild Merchant on the Dashboard using Gold. Weapons, Armor, and Accessories grant stat boosts once equipped from your Inventory. Consumables (like Health Potions) do not grant permanent stats, but can be consumed to instantly restore 25 HP when you are injured.
        </p>
      ),
    },
  ];

  return (
    <div className={styles.faqContainer}>
      <div className={styles.titleArea}>
        <h2>Guild Rulebook & FAQ</h2>
        <p>Learn how to play the game of life and conquer your personal quest log.</p>
      </div>

      <div className={styles.accordions}>
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div 
              key={faq.id} 
              className={`${styles.accordionCard} ${isOpen ? styles.cardOpen : ''} glass-panel`}
            >
              <button 
                onClick={() => toggleAccordion(faq.id)} 
                className={styles.questionBtn}
                aria-expanded={isOpen}
              >
                <span className={styles.questionText}>{faq.question}</span>
                <span className={styles.arrow}>{isOpen ? '▼' : '▶'}</span>
              </button>
              
              <div className={`${styles.answerWrapper} ${isOpen ? styles.answerOpen : ''}`}>
                <div className={styles.answerContent}>
                  {faq.answer}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
