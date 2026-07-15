'use client';

import React, { useState } from 'react';
import { useCharacter } from '@/context/CharacterContext';
import styles from './page.module.css';

export default function ContactPage() {
  const { triggerSound } = useCharacter();

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('feedback');
  const [message, setMessage] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    triggerSound('click');

    // Client-side validation
    if (!name.trim()) return setErrorMsg('Please enter your name.');
    if (!email.trim()) return setErrorMsg('Please enter your email.');
    if (!validateEmail(email)) return setErrorMsg('Please enter a valid email address.');
    if (!message.trim()) return setErrorMsg('Please enter your message.');

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, message }),
      });

      const data = await res.json();

      // Artificial small delay for dramatic RPG spinner effect
      setTimeout(() => {
        setIsSubmitting(false);
        if (res.ok && data.success) {
          setSubmitSuccess(true);
          triggerSound('levelUp'); // Play a nice completion jingle
          // Clear inputs
          setName('');
          setEmail('');
          setMessage('');
        } else {
          setErrorMsg(data.error || 'Failed to submit form.');
        }
      }, 800);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      setErrorMsg('A network error occurred. Please try again.');
    }
  };

  const handleResetForm = () => {
    triggerSound('click');
    setSubmitSuccess(false);
  };

  return (
    <div className={styles.contactContainer}>
      <div className={styles.titleArea}>
        <h2>Contact the Guild Master</h2>
        <p>Report bugs, suggest expansions, or share feedback on your adventure.</p>
      </div>

      <div className={styles.formWrapper}>
        {submitSuccess ? (
          <div className={`${styles.successCard} glass-panel-cyan`}>
            <div className={styles.successIcon}>🕊️</div>
            <h3>Message Dispatched!</h3>
            <p>
              Your scroll has been sealed and sent to the Guild Master. We will reply via raven or email soon.
            </p>
            <button onClick={handleResetForm} className="btn-primary">
              Send Another Scroll
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={`${styles.form} glass-panel`}>
            {errorMsg && <div className={styles.errorBanner}>⚠️ {errorMsg}</div>}

            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                Hero Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g., Arthas"
                className={styles.input}
                disabled={isSubmitting}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.label}>
                Raven Address (Email)
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@realm.com"
                className={styles.input}
                disabled={isSubmitting}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="category" className={styles.label}>
                Scroll Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={styles.select}
                disabled={isSubmitting}
              >
                <option value="feedback">General Feedback</option>
                <option value="bug">Bug Report (Neglect Damage)</option>
                <option value="feature">Feature Request (Expansion Pack)</option>
                <option value="other">Other Inquiry</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message" className={styles.label}>
                Your Message
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Compose your message here..."
                rows={5}
                className={styles.textarea}
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              className={`${styles.submitBtn} btn-primary`}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Casting Message Spell...' : '✉️ Dispatch Scroll'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
