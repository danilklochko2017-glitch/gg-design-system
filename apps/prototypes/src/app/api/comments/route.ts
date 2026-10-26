import { NextResponse } from 'next/server';
import { coreFlows } from '@/core/slugs';
import { commentStore } from '@/core/comments/store';
import { LIMITS, type CommentSpot, type ProtoComment } from '@/core/comments/types';

// API коментарів до прототипів: GET ?flow=<slug> — список; POST — новий коментар; PATCH — відповідь або «вирішено».
// Без облікових записів (так задумано): ім'я пише сам автор. Захист від сміття — лише ліміти довжини й відомі флоу.

export const dynamic = 'force-dynamic';

const isFlow = (flow: unknown): flow is string => typeof flow === 'string' && (coreFlows as readonly string[]).includes(flow);
const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? Math.round(value * 100) / 100 : null);
const bad = (message: string) => NextResponse.json({ error: message }, { status: 400 });

function spotOf(raw: unknown): CommentSpot | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const x = num(r.x);
  const y = num(r.y);
  if (x === null || y === null) return null;
  const w = num(r.w);
  const h = num(r.h);
  return w !== null && h !== null && w > 0 && h > 0 ? { x, y, w, h } : { x, y };
}

export async function GET(request: Request) {
  const flow = new URL(request.url).searchParams.get('flow');
  if (!isFlow(flow)) return bad('Невідомий флоу');
  const comments = await commentStore().list(flow);
  comments.sort((a, b) => a.at.localeCompare(b.at));
  return NextResponse.json(comments);
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isFlow(body.flow)) return bad('Невідомий флоу');
  const step = clean(body.step, 80);
  const author = clean(body.author, LIMITS.author);
  const text = clean(body.text, LIMITS.text);
  const spot = spotOf(body.spot);
  if (!step || !author || !text || !spot) return bad('Потрібні крок, ім’я, текст і місце');
  const comment: ProtoComment = {
    id: crypto.randomUUID(),
    flow: body.flow,
    step,
    viewport: body.viewport === 'mobile' ? 'mobile' : 'desktop',
    spot,
    author,
    text,
    at: new Date().toISOString(),
    resolved: false,
    replies: [],
  };
  await commentStore().put(comment);
  return NextResponse.json(comment, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isFlow(body.flow) || typeof body.id !== 'string') return bad('Невідомий коментар');
  const store = commentStore();
  const comment = await store.get(body.flow, body.id);
  if (!comment) return NextResponse.json({ error: 'Коментар не знайдено' }, { status: 404 });
  if (typeof body.resolved === 'boolean') comment.resolved = body.resolved;
  if (body.reply) {
    const reply = body.reply as Record<string, unknown>;
    const author = clean(reply.author, LIMITS.author);
    const text = clean(reply.text, LIMITS.text);
    if (!author || !text) return bad('Потрібні ім’я й текст відповіді');
    if (comment.replies.length >= LIMITS.replies) return bad('Забагато відповідей');
    comment.replies.push({ id: crypto.randomUUID(), author, text, at: new Date().toISOString() });
  }
  await store.put(comment);
  return NextResponse.json(comment);
}
