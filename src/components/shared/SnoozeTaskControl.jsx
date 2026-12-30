import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateShort } from '../../utils/dateFormatter';
import { isTaskDue, isTaskSnoozed, snoozeDate } from '../../utils/taskDue';

const CHOICES = [1, 3, 7];

/** Postpones a care task. onSnooze gets the date ("2027-01-05"), or null to undo. Hidden while there is nothing to postpone. */
const SnoozeTaskControl = ({ task, onSnooze, disabled = false }) => {
    const { t } = useTranslation();
    const snoozed = isTaskSnoozed(task);
    if (!snoozed && !isTaskDue(task)) return null;
    return (
        <select
            value=""
            disabled={disabled}
            aria-label={t('snoozeTask.label', { task: task.taskName || '' }).trim()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
                e.stopPropagation();
                onSnooze(e.target.value === 'undo' ? null : snoozeDate(Number(e.target.value)));
            }}
            className="max-w-full text-xs px-1.5 py-1 rounded border cursor-pointer bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 disabled:opacity-50"
        >
            <option value="" disabled hidden>{snoozed ? t('snoozeTask.until', { date: formatDateShort(task.snoozedUntil) }) : t('snoozeTask.button')}</option>
            {CHOICES.map((days) => <option key={days} value={days}>{t(`snoozeTask.days${days}`)}</option>)}
            {snoozed && <option value="undo">{t('snoozeTask.undo')}</option>}
        </select>
    );
};

export default SnoozeTaskControl;
