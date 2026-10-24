'use client';

import { createContext, useContext, type ComponentType } from 'react';

// Каркас флоу: крок — один стан екрана з адресою ?step=<id>. Кнопки на екрані ведуть далі через useFlow().go,
// а дані, що переходять між кроками (введені ліміти, пошта з реєстрації), — через useFlowData.

export interface FlowStep {
  id: string;
  /** Назва кроку в навігаторі (англійською, як інтерфейс). */
  label: string;
  /** Що відбувається на кроці й тестові дані (умови, коди, промокоди) — показується в навігаторі. */
  note?: string;
  Component: ComponentType;
}

export interface FlowApi {
  /** id поточного кроку. */
  step: string;
  /** Перейти на крок цього флоу (запис в історії браузера — «Назад» повертає крок). */
  go: (step: string) => void;
  /** Перейти в інший флоу: /core/<flow>?step=<step>. */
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
