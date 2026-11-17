'use client';

import type { FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { NyNavTiles, nyDecor } from '../home/ny';

// GGPROD-14005: NY декор для головної. Figma «Main Page» → секція NY 2027 (18173:87424): desktop 1440 і 1920.
// Головна — з флоу «Головна» (HomePage); додано дві плитки навігації з новорічним декором і смуги по боках (HomeLayout decor).
// Смуги — лише від 1440: 80 впритул до вмісту; від 1920 — 260 з проміжком 16. Вужче 1440 і на mobile — лише нові плитки.

const SECTION = 'Головна';

const Home = () => <HomePage navExtra={<NyNavTiles />} decor={nyDecor} />;

export const steps: FlowStep[] = [
  {
    id: 'desktop',
    section: SECTION,
    label: 'Desktop 1440',
    note: 'Головна з новорічним декором (Figma 18183:97403), кадр 1440: смуги 80 по боках вмісту 1280, повторюються донизу. У навігації в кінці — Christmas jackpot і Advent calendar: обводка бібліотечна, іскри й стрічка-льодяник знизу. Mobile — без смуг, лише нові плитки (ряд гортається).',
    width: 1440,
    Component: Home,
  },
  {
    id: 'desktop-1920',
    section: SECTION,
    label: 'Desktop 1920',
    note: 'Та сама головна на 1920 (Figma 18173:87425): широкі смуги 260 з проміжком 16 від вмісту. Кадри 1440 і 1920 — в одному масштабі: при перемиканні вміст на місці, змінюються лише смуги.',
    width: 1920,
    Component: Home,
  },
];
