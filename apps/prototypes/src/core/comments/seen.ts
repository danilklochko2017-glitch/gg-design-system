import type { ProtoComment } from './types';

// Нові коментарі для того, хто дивиться: браузер пам'ятає, коли він востаннє відкривав коментарі флоу (режим коментарів у студії).
// Новий — відкритий коментар, у якого є активність (сам коментар чи відповідь) після цього моменту; якщо флоу ще не відкривали — усі відкриті.
// Це зручність одного глядача (localStorage), а не спільний стан: інші люди бачать свої «нові».

const KEY = 'gg-comments-seen';

function readAll(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

/** Коли глядач востаннє переглядав коментарі флоу (ISO) або undefined. */
export const seenAt = (flow: string): string | undefined => readAll()[flow];

/** Позначити коментарі флоу переглянутими зараз. */
export function markSeen(flow: string) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [flow]: new Date().toISOString() }));
  } catch {
    // Приватне вікно чи заблоковане сховище — «нові» просто не запам'ятаються.
  }
}

/** Остання активність у коментарі: сам коментар чи найпізніша відповідь. */
export const lastActivity = (c: ProtoComment) => c.replies.reduce((latest, r) => (r.at > latest ? r.at : latest), c.at);

/** Відкритий коментар з активністю після перегляду. */
export const isNew = (c: ProtoComment, seen: string | undefined) => !c.resolved && (!seen || lastActivity(c) > seen);

/** Лічильники флоу: відкриті й нові — загалом і за кроками. */
export function countComments(list: ProtoComment[], seen: string | undefined) {
  const open: Record<string, number> = {};
  const fresh: Record<string, number> = {};
  let openTotal = 0;
  let freshTotal = 0;
  for (const c of list) {
    if (c.resolved) continue;
    open[c.step] = (open[c.step] ?? 0) + 1;
    openTotal += 1;
    if (isNew(c, seen)) {
      fresh[c.step] = (fresh[c.step] ?? 0) + 1;
      freshTotal += 1;
    }
  }
  return { open, fresh, openTotal, freshTotal };
}
