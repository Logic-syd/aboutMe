import { rejectMeasurement } from '@/lib/measurement-request';
import { contactEvents, type Activity } from '@/lib/activity';
import { projects } from '@/lib/projects';

const slugs = new Set(projects.map(project => project.slug));

function parseActivity(value: unknown): Activity | undefined {
  if (!value || typeof value !== 'object' || !('event' in value)) return;
  const fields = Object.keys(value).length;
  if (value.event === 'project') {
    if (fields === 2 && 'slug' in value && typeof value.slug === 'string' && slugs.has(value.slug)) {
      return { event: 'project', slug: value.slug };
    }
    return;
  }
  const event = contactEvents.find(name => name === value.event);
  if (event && fields === 1) return { event };
}

async function increment(day: string, activity: Activity) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url && !token) return 'log';
  if (!url?.startsWith('https://') || !token) return 'unavailable';

  const field = activity.event === 'project' ? `project:${activity.slug}` : activity.event;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['HINCRBY', `portfolio:activity:${day}`, field, 1]),
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(2000),
    });
    if (response.ok && Number.isInteger((await response.json()).result)) return 'redis';
  } catch {
    // Keep the log, but never retry an increment that may already have succeeded.
  }
  return 'unavailable';
}

export async function POST(request: Request) {
  const rejection = rejectMeasurement(request);
  if (rejection) return rejection;
  const activity = parseActivity(await request.json().catch(() => null));
  if (!activity) return new Response(null, { status: 400 });

  const day = new Date().toISOString().slice(0, 10);
  const storage = await increment(day, activity);
  console.info(JSON.stringify({ kind: 'portfolio_activity', day, ...activity, storage }));
  return new Response(null, { status: 204 });
}
