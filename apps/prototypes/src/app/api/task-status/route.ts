import { NextResponse } from 'next/server';
import { coreFlows } from '@/core/slugs';
import { TASK_STATUSES, taskStatusStore, type StoredTaskStatus } from '@/core/taskStatus/store';

// API станів задач: GET — змінені стани всіх задач ({ slug: стан }); PUT { flow, status } — перемістити задачу.
// Без облікових записів, як і коментарі: перемістити може будь-хто з посиланням.

export const dynamic = 'force-dynamic';

const isFlow = (flow: unknown): flow is string => typeof flow === 'string' && (coreFlows as readonly string[]).includes(flow);
const isStatus = (status: unknown): status is StoredTaskStatus => typeof status === 'string' && (TASK_STATUSES as readonly string[]).includes(status);

export async function GET() {
  return NextResponse.json(await taskStatusStore().all());
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isFlow(body.flow) || !isStatus(body.status)) return NextResponse.json({ error: 'Невідома задача чи стан' }, { status: 400 });
  await taskStatusStore().set(body.flow, body.status);
  return NextResponse.json({ flow: body.flow, status: body.status });
}
