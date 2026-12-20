import { Task, TaskPayload, Priority, StatusFilter } from '../types/task';

export const API_BASE_URL = 'http://192.168.1.149:3000/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Erreur HTTP ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function fetchTasks(params?: {
  search?: string;
  status?: StatusFilter;
  priority?: Priority | 'all';
}): Promise<Task[]> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) query.append('search', params.search.trim());
  if (params?.status && params.status !== 'all') query.append('status', params.status);
  if (params?.priority && params.priority !== 'all') query.append('priority', params.priority);
  const qs = query.toString();
  const res = await fetch(`${API_BASE_URL}/tasks${qs ? `?${qs}` : ''}`);
  return handleResponse<Task[]>(res);
}

export async function fetchTaskById(id: string): Promise<Task> {
  const res = await fetch(`${API_BASE_URL}/tasks/${id}`);
  return handleResponse<Task>(res);
}

export async function createTask(payload: TaskPayload): Promise<Task> {
  const res = await fetch(`${API_BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Task>(res);
}

export async function updateTask(id: string, payload: Partial<TaskPayload>): Promise<Task> {
  const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Task>(res);
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/tasks/${id}`, { method: 'DELETE' });
  return handleResponse<void>(res);
}