import { http, HttpResponse } from 'msw';

export interface Prototype {
  slug: string;
  title: string;
  screens: number;
  updatedAt: string;
}

// Приклад мока. Екрани фіч додають свої обробники поруч: mocks/<фіча>.ts.
export const handlers = [
  http.get('/api/prototypes', () =>
    HttpResponse.json<Prototype[]>([
      { slug: 'core', title: 'Core — реєстрація, вхід, кабінет, каса', screens: 6, updatedAt: '2026-10-24' },
    ]),
  ),
];
