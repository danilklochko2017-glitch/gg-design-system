'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Flow, TaskStatus } from '@/core/flows';

// Стани задач для індексу й студії: типовий — з коду флоу, поверх нього — змінений в індексі (/api/task-status).
// Перенесення оптимістичне: рядок переїжджає одразу, якщо збереження не вдалося — повертається назад.

export function useTaskStatuses() {
  const [overrides, setOverrides] = useState<Record<string, TaskStatus>>({});

  useEffect(() => {
    let alive = true;
    fetch('/api/task-status')
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, TaskStatus>) => alive && setOverrides(data))
      .catch(() => {});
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

  return { statusOf, move };
}
