// Reminders hooks (TanStack Query). D-010: own query keys (['reminders', …]),
// so reminder changes never refresh Notes and note changes never touch reminders.
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../data/reminders';
import type { ReminderInput } from '../types/records';

export const reminderKeys = {
  all:  ['reminders'] as const,
  list: (n: number) => ['reminders', 'list', n] as const,
};

/** Open reminders, overdue first, then nearest date. */
export function useReminders(limit: number) {
  return useQuery({ queryKey: reminderKeys.list(limit), queryFn: () => api.fetchReminders({ limit }) });
}

function useInvalidateReminders() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: reminderKeys.all });
}

export function useCreateReminder() {
  const invalidate = useInvalidateReminders();
  return useMutation({ mutationFn: (input: ReminderInput) => api.createReminder(input), onSuccess: () => invalidate() });
}

/** Tick a reminder done (or undo). */
export function useToggleReminder() {
  const invalidate = useInvalidateReminders();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) => api.updateReminder(id, { completed }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteReminder() {
  const invalidate = useInvalidateReminders();
  return useMutation({ mutationFn: (id: string) => api.deleteReminder(id), onSuccess: () => invalidate() });
}
