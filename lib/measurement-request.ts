// Both first-party endpoints accept only small same-origin JSON payloads.
export function rejectMeasurement(request: Request) {
  const { headers } = request;
  const url = new URL(request.url);
  const protocol = headers.get('x-forwarded-proto') ?? url.protocol.slice(0, -1);
  const origin = `${protocol}://${headers.get('host') ?? url.host}`;
  const site = headers.get('sec-fetch-site');
  if (headers.get('origin') !== origin || (site && site !== 'same-origin')) {
    return new Response(null, { status: 403 });
  }
  if (headers.get('dnt') === '1' || headers.get('sec-gpc') === '1') {
    return new Response(null, { status: 204 });
  }
  if (headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return new Response(null, { status: 415 });
  }
  if (Number(headers.get('content-length')) > 256) return new Response(null, { status: 413 });
}
