import { getStore } from '@netlify/blobs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Стани задач, змінені в індексі прототипів (перемістити «В роботі» → «На рев'ю» → «На паузі» → «Готово»).
// Стан у коді флоу (`task.status`) — типовий; запис тут його перекриває. На Netlify — Netlify Blobs (ключ — slug флоу),
// локально (next dev, поза Netlify) — один JSON-файл у .comments/, поруч із коментарями.

export const TASK_STATUSES = ['in-progress', 'review', 'paused', 'done'] as const;
export type StoredTaskStatus = (typeof TASK_STATUSES)[number];

interface TaskStatusStore {
  all(): Promise<Record<string, StoredTaskStatus>>;
  set(flow: string, status: StoredTaskStatus): Promise<void>;
}

function blobs(): TaskStatusStore | null {
  try {
    const store = getStore({ name: 'proto-task-status', consistency: 'strong' });
    return {
      async all() {
        const { blobs: keys } = await store.list();
        const entries = await Promise.all(keys.map(async (b) => [b.key, (await store.get(b.key, { type: 'text' })) as StoredTaskStatus | null] as const));
        return Object.fromEntries(entries.filter((e): e is readonly [string, StoredTaskStatus] => Boolean(e[1] && (TASK_STATUSES as readonly string[]).includes(e[1]))));
      },
      async set(flow, status) {
        await store.set(flow, status);
      },
    };
  } catch {
    // Поза Netlify немає контексту Blobs — локальний файл.
    return null;
  }
}

const FILE = path.join(process.cwd(), '.comments', '_task-status.json');

const local: TaskStatusStore = {
  async all() {
    try {
      return JSON.parse(await readFile(FILE, 'utf8')) as Record<string, StoredTaskStatus>;
    } catch {
      return {};
    }
  },
  async set(flow, status) {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify({ ...(await this.all()), [flow]: status }, null, 2));
  },
};

export const taskStatusStore = (): TaskStatusStore => blobs() ?? local;
