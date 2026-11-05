'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Flow, TaskStatus } from '@/core/flows';

// Стани задач для індексу й студії: типовий — з коду флоу, поверх нього — змінений в індексі (/api/task-status).
// Перенесення оптимістичне: рядок переїжджає одразу, якщо збереження не вдалося — повертається назад.
// ready — стани вже прочитані з сервера: до цього картки й стани не показуємо, інакше задача спершу стоїть у колонці з коду
// й за мить «перескакує» туди, куди її перенесли.

export function useTaskStatuses() {
  const [overrides, setOverrides] = useState<Record<string, TaskStatus>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/task-status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, TaskStatus>) => {
        if (!alive) return;
        setOverrides(data);
        setReady(true);
      })
      // Сервер недоступний — показуємо стани з коду, щоб сторінка не лишалась порожньою.
      .catch(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const statusOf = useCallback((flow: Flow): TaskStatus | undefined => (flow.task ? (overrides[flow.slug] ?? flow.task.status) : undefined), [overrides]);

  const move = useCallback(
    async (flow: Flow, status: TaskStatus) => {
      const previous = overrides;
      setOverrides((o) => ({ ...o, [flow.slug]: status }));
      const ok = await fetch('/api/task-status', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ flow: flow.slug, status }) })
        .then((r) => r.ok)
        .catch(() => false);
      if (!ok) setOverrides(previous);
      return ok;
    },
    [overrides],
  );

  return { statusOf, move, ready };
}
