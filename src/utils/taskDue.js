import { parseLocalDate } from './dateFormatter';

// When a care or cleaning task is due. A task has lastDoneDate, a frequency (frequencyDays, or frequency +
// frequencyUnit) and, when the user postponed it, snoozedUntil. The server uses the same rules for reminders.

const UNIT_DAYS = { days: 1, weeks: 7, months: 30, years: 365 };

export const taskFrequencyDays = (task) => {
    if (task?.frequencyDays) return Number(task.frequencyDays);
    return task?.frequency ? Number(task.frequency) * (UNIT_DAYS[task.frequencyUnit] || 1) : null;
};

const startOfToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};
const daysFromToday = (value) => {
    if (!value) return null;
    const date = new Date(parseLocalDate(value));
    if (Number.isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return Math.round((date - startOfToday()) / 86400000);
};

export const isTaskSnoozed = (task) => daysFromToday(task?.snoozedUntil) > 0;

/** Days until the task is due: 0 = today, below 0 = overdue, null = no schedule. Never done counts as today. */
export const daysUntilTaskDue = (task) => {
    const frequency = taskFrequencyDays(task);
    if (!frequency) return null;
    const last = daysFromToday(task.lastDoneDate);
    const due = last === null ? 0 : last + frequency;
    return Math.max(due, daysFromToday(task.snoozedUntil) ?? due);
};

export const isTaskDue = (task) => {
    const days = daysUntilTaskDue(task);
    return days !== null && days <= 0;
};

const dateInDays = (days) => {
    const date = startOfToday();
    date.setDate(date.getDate() + days);
    return date;
};

/** The day the task is due next, as a Date, or null without a schedule. */
export const taskNextDueDate = (task) => {
    const days = daysUntilTaskDue(task);
    return days === null ? null : dateInDays(days);
};

export const toDateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const snoozeDate = (days) => toDateString(dateInDays(days));
