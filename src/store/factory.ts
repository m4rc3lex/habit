import type { Task, TaskType } from './types';
import { uid } from '../utils/id';
import { emptyRepeat, today } from '../utils/date';

export function makeTask(partial: Partial<Task> & { type: TaskType; text: string }): Task {
  return {
    id: uid(),
    text: '',
    notes: '',
    difficulty: 'easy',
    tags: [],
    createdAt: Date.now(),
    archived: false,
    up: 0,
    down: 0,
    repeat: emptyRepeat(),
    everyXDays: 0,
    startDate: today(),
    checklist: [],
    streak: 0,
    completedDates: [],
    dueDate: null,
    completed: false,
    completedAt: null,
    cost: 10,
    purchaseCount: 0,
    history: [],
    ...partial,
  };
}
