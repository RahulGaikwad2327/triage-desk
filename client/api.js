const endpoint = '/api/issues';

export async function requestIssues({ method = 'GET', id, body, signal } = {}) {
  const res = await fetch(id ? `${endpoint}/${encodeURIComponent(id)}` : endpoint, {
    method,
    signal,
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  if (res.status === 204) return null;
  const payload = await res.json().catch(() => null);
  if (!res.ok || payload === null) {
    const err = new Error(payload?.error || 'The API is unavailable. Check the server and try again.');
    err.fields = payload?.fields || {};
    throw err;
  }
  return payload;
}

