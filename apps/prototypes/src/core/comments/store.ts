import { getStore } from '@netlify/blobs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ProtoComment } from './types';

// Сховище коментарів. На Netlify — Netlify Blobs (сховище сайту, без окремої бази): ключ «<флоу>/<id>», один коментар — один запис,
// тож двоє людей, що пишуть одночасно, не затирають одне одного. Локально (next dev, поза Netlify) — JSON-файли в .comments/.

interface CommentStore {
  list(flow: string): Promise<ProtoComment[]>;
  get(flow: string, id: string): Promise<ProtoComment | null>;
  put(comment: ProtoComment): Promise<void>;
}

function blobs(): CommentStore | null {
  try {
    const store = getStore({ name: 'proto-comments', consistency: 'strong' });
    return {
      async list(flow) {
        const { blobs: keys } = await store.list({ prefix: `${flow}/` });
        const items = await Promise.all(keys.map((b) => store.get(b.key, { type: 'json' }) as Promise<ProtoComment | null>));
        return items.filter((c): c is ProtoComment => Boolean(c));
      },
      get: (flow, id) => store.get(`${flow}/${id}`, { type: 'json' }) as Promise<ProtoComment | null>,
      async put(comment) {
        await store.setJSON(`${comment.flow}/${comment.id}`, comment);
      },
    };
  } catch {
    // Поза Netlify немає контексту Blobs — локальні файли.
    return null;
  }
}

const DIR = path.join(process.cwd(), '.comments');
const file = (flow: string) => path.join(DIR, `${flow.replace(/[^a-z0-9-]/gi, '_')}.json`);

const local: CommentStore = {
  async list(flow) {
    try {
      return JSON.parse(await readFile(file(flow), 'utf8')) as ProtoComment[];
    } catch {
      return [];
    }
  },
  async get(flow, id) {
    return (await this.list(flow)).find((c) => c.id === id) ?? null;
  },
  async put(comment) {
    await mkdir(DIR, { recursive: true });
    const all = (await this.list(comment.flow)).filter((c) => c.id !== comment.id);
    await writeFile(file(comment.flow), JSON.stringify([...all, comment], null, 2));
  },
};

export const commentStore = (): CommentStore => blobs() ?? local;

