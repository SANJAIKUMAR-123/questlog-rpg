import type { Metadata } from 'next';
import { Outfit, Press_Start_2P } from 'next/font/google';
import './globals.css';
import { CharacterProvider } from '@/context/CharacterContext';
import AppLayoutShell from '@/components/AppLayoutShell';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
});

const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-rpg',
});

export const metadata: Metadata = {
  title: 'QuestLog - Gamified Personal RPG',
  description: 'Fuel your virtual RPG hero with real-life productivity. Complete tasks, earn gold, and buy gear.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${pressStart2P.variable}`}>
      <body>
        <CharacterProvider>
          <AppLayoutShell>
            {children}
          </AppLayoutShell>
        </CharacterProvider>
      </body>
    </html>
  );
}
