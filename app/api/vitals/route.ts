import { rejectMeasurement } from '@/lib/measurement-request';

export async function POST(request: Request) {
  const rejection = rejectMeasurement(request);
  if (rejection) return rejection;
  const data = await request.json().catch(() => null);
  const { name, value, page } = data ?? {};
  if ((name !== 'LCP' && name !== 'INP' && name !== 'CLS')
    || (page !== 'home' && page !== 'collection' && page !== 'project')
    || !Number.isFinite(value) || value < 0 || Object.keys(data).length !== 3) {
    return new Response(null, { status: 400 });
  }
  console.info(JSON.stringify({ kind: 'portfolio_vital', name, value, page }));
  return new Response(null, { status: 204 });
}
