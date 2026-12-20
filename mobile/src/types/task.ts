export type Priority = 'basse' | 'moyenne' | 'haute';
export type StatusFilter = 'all' | 'todo' | 'done';

export interface Task {
  id: string;
  title: string;
  category: string;
  dueDate: string; // Format YYYY-MM-DD
  priority: Priority;
  completed: boolean;
}

export type TaskPayload = Omit<Task, 'id'>;

export interface TaskStats {
  total: number;
  completed: number;
  remaining: number;
  overdue: number;
  progressRate: number;
}