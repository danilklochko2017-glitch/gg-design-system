'use client';

import { createContext, useContext, type ComponentType } from 'react';

// Каркас флоу: крок — один стан екрана з адресою ?step=<id>. Кнопки на екрані ведуть далі через useFlow().go,
// а дані, що переходять між кроками (введені ліміти, пошта з реєстрації), — через useFlowData.

export interface FlowStep {
  id: string;
  /** Назва кроку в навігаторі — українською, як уся навігація прототипів (екрани продукту — англійською). */
  label: string;
  /** Що відбувається на кроці й тестові дані (умови, коди, промокоди) — показується в навігаторі. */
  note?: string;
  /** Екран продукту, до якого належить крок, — у флоу задачі кроки групуються за ним у навігаторі й індексі. */
  section?: string;
  /** Платформа кроку: web (за замовчуванням) — студія показує Desktop і iPhone 16 (393 × 852); app — екран застосунку iOS / Android, лише iPhone 16. */
  platform?: 'web' | 'app';
  /** Ширина кадру Desktop у студії (наприклад 1920 для широкого декору); вужче полотно — кадр зменшується. Без неї — на всю ширину полотна. */
  width?: number;
  Component: ComponentType;
}

/** Кроки, згруповані за section підряд; start — номер першого кроку групи (наскрізна нумерація). */
export function stepSections(steps: FlowStep[]): { section?: string; start: number; steps: FlowStep[] }[] {
  const groups: { section?: string; start: number; steps: FlowStep[] }[] = [];
  steps.forEach((s, i) => {
    const last = groups[groups.length - 1];
    if (last && last.section === s.section) last.steps.push(s);
    else groups.push({ section: s.section, start: i + 1, steps: [s] });
  });
  return groups;
}

export interface FlowApi {
  /** id поточного кроку. */
  step: string;
  /** Перейти на крок цього флоу (запис в історії браузера — «Назад» повертає крок). */
  go: (step: string) => void;
  /** Перейти в інший флоу: /core/<flow>?step=<step>. У флоу задачі нічого не робить — задача не веде в інші флоу. */
  goFlow: (flow: string, step?: string) => void;
  /** Почати флоу спочатку: перший крок, дані скинуто. */
  restart: () => void;
  data: Record<string, unknown>;
  setData: (key: string, value: unknown) => void;
}

export const FlowContext = createContext<FlowApi | null>(null);

export function useFlow(): FlowApi {
  const flow = useContext(FlowContext);
  if (!flow) throw new Error('useFlow — лише всередині флоу прототипу');
  return flow;
}

/**
 * Дані, спільні для кроків флоу. fallback — значення, коли крок відкрили напряму з навігатора
 * (наприклад, підтвердження лімітів без заповненої форми показує приклад).
 */
export function useFlowData<T>(key: string, fallback: T): [T, (value: T) => void] {
  const { data, setData } = useFlow();
  return [(key in data ? data[key] : fallback) as T, (value) => setData(key, value)];
}
