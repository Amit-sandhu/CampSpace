import { api } from '../../lib/api.js';

const API_URL = '/api/workspace-tasks';

// Keep the REST calls outside the React component so the UI only handles state.
export function getApiTasks({
  page = 1,
  limit = 5,
  search = '',
  category = 'all',
  status = 'all',
  sort = 'createdAt',
  order = 'desc',
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search: search.trim(),
    category,
    status,
    sort,
    order,
  });

  return api(`${API_URL}?${params.toString()}`);
}

export function createApiTask(task) {
  return api(API_URL, { method: 'POST', body: task });
}

export function updateApiTask(id, task) {
  return api(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: task,
  });
}

export function deleteApiTask(id) {
  return api(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
