async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch('/api/drawings' + path, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
    });
  } catch {
    throw new Error('Could not connect to the server. Check your connection and try again.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Server error. Please try again.');
    error.fields = data?.fields || {};
    throw error;
  }
  if (!data) throw new Error('Unexpected server response.');
  return data;
}
export const api = {
  list: () => request(),
  create: drawing => request('', { method:'POST', body:JSON.stringify(drawing) }),
  update: (id, drawing) => request('/'+id, { method:'PATCH', body:JSON.stringify(drawing) }),
  delete: id => request('/'+id, { method:'DELETE' })
};
