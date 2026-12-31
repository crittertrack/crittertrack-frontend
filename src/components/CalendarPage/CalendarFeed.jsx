import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy, Loader2, RefreshCw, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDateShort } from '../../utils/dateFormatter';
import { absoluteUrl } from '../../utils/publicUrl';

// Same names as PARTS in utils/calendarFeed.js of the server.
const PARTS = ['litters', 'shows', 'quarantine', 'milestones', 'supplies', 'medication', 'tasks', 'birthdays'];
const DEFAULT_PARTS = PARTS.slice(0, 4);
const APPS = ['google', 'apple', 'outlook'];
const BUTTON = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50';
const MAIN = `${BUTTON} bg-primary text-black hover:bg-primary-dark`;
const PLAIN = `${BUTTON} border border-gray-300 dark:border-dark-text text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-light`;

export const feedUrl = (token) => absoluteUrl(`/api/calendar/${token}.ics`);
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** The panel to show the calendar in Google Calendar, Apple Calendar or Outlook. */
const CalendarFeed = ({ onClose }) => {
    const { t } = useTranslation();
    const [feed, setFeed] = useState(); // undefined = not known yet, null = off
    const [parts, setParts] = useState(DEFAULT_PARTS);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let isCurrent = true;
        apiClient.get('/calendar-feed').then(({ data }) => {
            if (!isCurrent) return;
            setFeed(data || null);
            if (data) setParts(data.parts);
        }).catch(() => { if (isCurrent) setProblem(t('calendarFeed.failed')); });
        return () => { isCurrent = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const send = async (path, body) => {
        setBusy(true);
        setProblem('');
        try {
            const { data } = await apiClient.post(`/calendar-feed${path}`, body);
            setFeed(data || null);
            setParts(data ? data.parts : DEFAULT_PARTS);
            setCopied(false);
        } catch (error) {
            setProblem(error.response?.data?.message || t('calendarFeed.failed'));
        } finally {
            setBusy(false);
        }
    };
    const toggle = (part) => {
        const next = PARTS.filter((p) => (p === part ? !parts.includes(p) : parts.includes(p)));
        if (!feed) setParts(next);
        else if (!next.length) setProblem(t('calendarFeed.chooseOne'));
        else send('', { parts: next });
    };
    const copy = async () => {
        setProblem('');
        try {
            await navigator.clipboard.writeText(feedUrl(feed.token));
            setCopied(true);
        } catch {
            setProblem(t('calendarFeed.copyFailed'));
        }
    };

    return (
        <section aria-label={t('calendarFeed.title')} className="mb-4 p-3 sm:p-4 rounded-xl border-2 border-gray-200 dark:border-dark-text space-y-3 text-sm text-gray-700 dark:text-dark-text">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <h3 className="text-base font-bold text-gray-800 dark:text-dark-text">{t('calendarFeed.title')}</h3>
                    <p className="text-gray-600 dark:text-dark-text-muted">{t('calendarFeed.intro')}</p>
                </div>
                <button type="button" onClick={onClose} aria-label={t('calendarFeed.close')} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-dark-surface-light"><X size={18} /></button>
            </div>
            {problem && <p role="alert" className="text-red-700 dark:text-red-300">{problem}</p>}
            {feed === undefined && !problem && <Loader2 className="animate-spin" size={20} />}
            {feed !== undefined && (
                <>
                    <fieldset disabled={busy}>
                        <legend className="font-semibold mb-1">{t('calendarFeed.what')}</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                            {PARTS.map((part) => (
                                <label key={part} className="flex items-start gap-2 py-0.5">
                                    <input type="checkbox" className="mt-0.5" checked={parts.includes(part)} onChange={() => toggle(part)} />
                                    <span>{t(`calendarFeed.parts.${part}`)}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    {!feed && <button type="button" onClick={() => send('', { parts })} disabled={busy || !parts.length} className={MAIN}>{t('calendarFeed.create')}</button>}
                </>
            )}
            {feed && (
                <>
                    <div>
                        <label htmlFor="calendar-feed-link" className="font-semibold">{t('calendarFeed.link')}</label>
                        <div className="flex flex-col sm:flex-row gap-2 mt-1">
                            <input id="calendar-feed-link" readOnly value={feedUrl(feed.token)} onFocus={(e) => e.target.select()} className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-gray-300 dark:border-dark-text bg-gray-50 dark:bg-dark-surface text-xs" />
                            <button type="button" onClick={copy} className={MAIN}>{copied ? <Check size={14} /> : <Copy size={14} />}{t(copied ? 'calendarFeed.copied' : 'calendarFeed.copy')}</button>
                            {isApple() && <a href={feedUrl(feed.token).replace(/^https?:/, 'webcal:')} className={PLAIN}>{t('calendarFeed.openApple')}</a>}
                        </div>
                        <p className="mt-1 text-xs text-gray-600 dark:text-dark-text-muted">{t('calendarFeed.secret')}</p>
                    </div>
                    <div className="space-y-1">
                        {APPS.map((app) => (
                            <details key={app} className="rounded-lg border border-gray-200 dark:border-dark-text px-3 py-2">
                                <summary className="cursor-pointer font-semibold">{t(`calendarFeed.apps.${app}`)}</summary>
                                <ol className="list-decimal pl-5 mt-1 space-y-0.5">{[1, 2, 3].map((step) => <li key={step}>{t(`calendarFeed.steps.${app}${step}`)}</li>)}</ol>
                            </details>
                        ))}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-dark-text-muted">
                        {t('calendarFeed.slow')}{' '}
                        {feed.lastReadAt ? t('calendarFeed.lastRead', { date: formatDateShort(feed.lastReadAt) }) : t('calendarFeed.neverRead')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={busy} onClick={() => window.confirm(t('calendarFeed.confirmRenew')) && send('/renew')} className={PLAIN}><RefreshCw size={14} />{t('calendarFeed.renew')}</button>
                        <button type="button" disabled={busy} onClick={() => window.confirm(t('calendarFeed.confirmOff')) && send('/remove')} className={PLAIN}>{t('calendarFeed.off')}</button>
                    </div>
                </>
            )}
        </section>
    );
};

export default CalendarFeed;
