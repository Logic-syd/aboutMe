export function privacyRequested() {
  if (typeof window === 'undefined') return true;
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
  return doNotTrack === '1' || doNotTrack === 'yes' || !!globalPrivacyControl;
}

// Keep navigation independent of delivery. Never retry a blocked request.
export function sendMeasurement(endpoint: '/api/activity' | '/api/vitals', data: object) {
  if (privacyRequested()) return;
  void fetch(endpoint, {
    method: 'POST',
    mode: 'same-origin',
    credentials: 'omit',
    referrer: '',
    redirect: 'error',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).catch(() => {});
}
