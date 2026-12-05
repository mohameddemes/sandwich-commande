async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Erreur serveur');
  }
  return data;
}

export const api = {
  getMenu: () => request('/menu'),
  getOrders: (status) =>
    request(status ? `/orders?status=${encodeURIComponent(status)}` : '/orders'),
  createOrder: (body) =>
    request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  confirmOrder: (id) => request(`/orders/${id}/confirm`, { method: 'POST' }),
  cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: 'POST' }),
};
