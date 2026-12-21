import { Task, TaskStats } from '../types/task';

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const date = new Date(dateStr + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().split('T')[0] === dateStr;
}

export function isTaskOverdue(task: Task): boolean {
  if (task.completed) return false;
  return task.dueDate < getTodayISO();
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
  const progressRate = total === 0 ? 0 : (completed / total) * 100;
  return { total, completed, remaining, overdue, progressRate };
}

export function sortTasksByDeadline(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}