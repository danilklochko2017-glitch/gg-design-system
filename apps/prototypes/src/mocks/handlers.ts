import { http, HttpResponse } from 'msw';

export interface Prototype {
  slug: string;
  title: string;
  screens: number;
  updatedAt: string;
}

// Пример мока. Экраны фич добавляют свои обработчики рядом: mocks/<фича>.ts.
export const handlers = [
  http.get('/api/prototypes', () =>
    HttpResponse.json<Prototype[]>([
      { slug: 'example', title: 'Пример экрана', screens: 1, updatedAt: '2026-10-21' },
    ]),
  ),
];
