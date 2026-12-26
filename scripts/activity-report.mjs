// Run locally with a read-only Upstash token. Nothing is exposed on the website.
import { projects } from '../lib/projects.ts';

const days = Number(process.argv[2] ?? 7);
if (!Number.isInteger(days) || days < 1 || days > 90) throw Error('Choose a range of 1 to 90 days.');
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url?.startsWith('https://') || !token) throw Error('Set the Upstash REST URL and token in .env.local.');

const now = Date.now();
const dates = Array.from({ length: days }, (_, i) =>
  new Date(now - i * 86400000).toISOString().slice(0, 10));
const response = await fetch(new URL('/pipeline', url), {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(dates.map(date => ['HGETALL', 'portfolio:activity:' + date])),
  redirect: 'error',
  signal: AbortSignal.timeout(10000),
});
if (!response.ok) throw Error(`Could not read the counters (HTTP ${response.status}).`);
const results = await response.json();
if (!Array.isArray(results) || results.length !== days) throw Error('Incomplete response from Redis.');
const totals = new Map();
for (const { result } of results) {
  if (!Array.isArray(result) || result.length % 2 !== 0) throw Error('Could not read all daily counters.');
  for (let i = 0; i < result.length; i += 2) {
    const key = result[i];
    const value = Number(result[i + 1]);
    if (!Number.isSafeInteger(value) || value < 0) throw Error('Invalid activity count.');
    totals.set(key, (totals.get(key) ?? 0) + value);
  }
}

console.log(`${dates.at(-1)} through ${dates[0]} UTC`);
if (totals.size === 0) {
  console.log('No recorded activity in this period. Check that the deployment is writing to Redis.');
} else {
  console.table(projects.map(({ slug, title }) => ({
    project: title, opens: totals.get('project:' + slug) ?? 0,
  })).sort((a, b) => b.opens - a.opens));
  console.table(['cv', 'email', 'linkedin', 'github'].map(link => ({ link, clicks: totals.get(link) ?? 0 })));
}
