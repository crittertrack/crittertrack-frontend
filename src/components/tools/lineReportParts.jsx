import React from 'react';
import { getDateLocale } from '../../utils/dateLocale';

// Building blocks shared by the parts of the breeding line report.
export const percent = (value) => (value === null || value === undefined ? '–' : `${value.toLocaleString(getDateLocale(), { maximumFractionDigits: 1 })}%`);

export const Section = ({ title, hint, children }) => (
    <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{title}</h2>
        <p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-3">{hint}</p>
        {children}
    </section>
);

export const Tile = ({ label, value, note }) => (
    <div className="p-3 border border-gray-200 dark:border-dark-border rounded-lg">
        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{label}</p>
        <p className="text-2xl font-semibold text-gray-900 dark:text-dark-text">{value}</p>
        {note && <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{note}</p>}
    </div>
);

// Bars start at zero; the longest value in the list fills the row. The number is always written next to it.
export const Bar = ({ value, max, title }) => (
    <div title={title} className="h-3 min-w-[2rem] border-l border-gray-300 dark:border-dark-text-muted">
        <div className="h-full rounded-r bg-blue-600 dark:bg-blue-400" style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
    </div>
);

export const Table = ({ head, children }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-800 dark:text-dark-text">
            <thead className="text-xs text-gray-600 dark:text-dark-text-secondary border-b border-gray-200 dark:border-dark-border">
                <tr>{head.map((label, i) => <th key={i} scope="col" className="py-2 pr-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">{children}</tbody>
        </table>
    </div>
);
