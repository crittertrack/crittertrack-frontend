import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '../i18n';
import SnoozeTaskControl from '../components/shared/SnoozeTaskControl';
import { daysUntilTaskDue, isTaskDue, isTaskSnoozed, snoozeDate, taskNextDueDate, toDateString } from './taskDue';

const daysAgo = (n) => snoozeDate(-n);

test('a task is due after its number of days, weeks, months or years', () => {
    expect(isTaskDue({ frequencyDays: 7, lastDoneDate: daysAgo(6) })).toBe(false);
    expect(isTaskDue({ frequencyDays: 7, lastDoneDate: daysAgo(7) })).toBe(true);
    expect(daysUntilTaskDue({ frequency: 1, frequencyUnit: 'years', lastDoneDate: daysAgo(5) })).toBe(360);
    expect(daysUntilTaskDue({ frequency: 2, frequencyUnit: 'weeks', lastDoneDate: daysAgo(20) })).toBe(-6);
    expect(isTaskDue({ frequencyDays: 7, lastDoneDate: null })).toBe(true);
    expect(isTaskDue({ taskName: 'no schedule' })).toBe(false);
    expect(isTaskDue(undefined)).toBe(false);
});

test('a postponed task comes back on the chosen day', () => {
    const task = { frequencyDays: 7, lastDoneDate: daysAgo(10), snoozedUntil: `${snoozeDate(3)}T00:00:00.000Z` };
    expect(isTaskSnoozed(task)).toBe(true);
    expect(isTaskDue(task)).toBe(false);
    expect(toDateString(taskNextDueDate(task))).toBe(snoozeDate(3));
    expect(isTaskDue({ ...task, snoozedUntil: daysAgo(0) })).toBe(true);
    // Postponing never brings a task forward.
    expect(daysUntilTaskDue({ frequencyDays: 30, lastDoneDate: daysAgo(0), snoozedUntil: snoozeDate(3) })).toBe(30);
});

test('the choice only shows when there is something to postpone, and can be undone', () => {
    const onSnooze = jest.fn();
    const task = { taskName: 'Weigh', frequencyDays: 7, lastDoneDate: daysAgo(10) };
    const { rerender, container } = render(<SnoozeTaskControl task={task} onSnooze={onSnooze} />);
    fireEvent.change(screen.getByLabelText('Postpone Weigh'), { target: { value: '1' } });
    expect(onSnooze).toHaveBeenLastCalledWith(snoozeDate(1));
    rerender(<SnoozeTaskControl task={{ ...task, snoozedUntil: snoozeDate(1) }} onSnooze={onSnooze} />);
    fireEvent.change(screen.getByLabelText('Postpone Weigh'), { target: { value: 'undo' } });
    expect(onSnooze).toHaveBeenLastCalledWith(null);
    rerender(<SnoozeTaskControl task={{ ...task, lastDoneDate: daysAgo(0) }} onSnooze={onSnooze} />);
    expect(container).toBeEmptyDOMElement();
});
