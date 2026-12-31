import { NextRequest, NextResponse } from 'next/server';
import { authenticateWorkerRequest, getWorkerStore } from '@/lib/worker-store';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const authResult = authenticateWorkerRequest(req, url.pathname, '');
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const statusFilter = (url.searchParams.get('status') || 'QUEUED').toUpperCase();
  const limitParam = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') || 5)));

  const store = getWorkerStore();
  const jobs = Array.from(store.jobs.values())
    .filter((j) => (statusFilter === 'ALL' ? true : j.status === statusFilter))
    .slice(0, limitParam)
    .map((j) => ({
      id: j.id,
      title: j.title,
      instructions: j.instructions,
      targetType: j.targetType,
      targetKey: j.targetKey,
      priority: j.priority,
      status: j.status,
      createdAt: j.createdAt,
    }));

  return NextResponse.json({ jobs });
}
