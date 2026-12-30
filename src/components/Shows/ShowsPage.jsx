import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Award, Calendar, ListChecks, Loader2, MapPin, PawPrint, Plus, Trophy } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDate } from '../../utils/dateFormatter';
import InfoButton from '../shared/InfoButton';
import { allEntered, daysUntil, formatShowDates, isPastShow } from './showUtils';

const Detail = ({ icon: Icon, children }) => (
    <span className="flex items-center gap-1.5 min-w-0"><Icon size={14} className="flex-shrink-0 text-gray-400" /><span className="break-words min-w-0">{children}</span></span>
);

const ShowCard = ({ show, past, onOpen }) => {
    const { t } = useTranslation();
    const deadlineDays = !past && show.entryDeadline && !allEntered(show) ? daysUntil(show.entryDeadline) : null;
    const done = show.checklist.filter((item) => item.done).length;
    const titles = show.entries.filter((e) => e.titleEarned);
    return (
        <button
            type="button"
            onClick={onOpen}
            className="w-full text-left p-4 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-surface hover:border-primary hover:shadow-md transition"
        >
            <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gray-800 dark:text-dark-text break-words min-w-0">{show.name}</span>
                {deadlineDays !== null && deadlineDays >= 0 && (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${deadlineDays <= 7 ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300'}`}>
                        {t('shows.enterBefore', { date: formatDate(show.entryDeadline) })}
                    </span>
                )}
            </span>
            <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600 dark:text-dark-text-secondary">
                <Detail icon={Calendar}>{formatShowDates(show)}</Detail>
                {show.location && <Detail icon={MapPin}>{show.location}</Detail>}
                <Detail icon={PawPrint}>{t('shows.animalCount', { count: show.entries.length })}</Detail>
                {!past && show.checklist.length > 0 && <Detail icon={ListChecks}>{t('shows.checklistProgress', { done, total: show.checklist.length })}</Detail>}
            </span>
            {titles.length > 0 && (
                <span className="mt-2 block text-sm text-amber-800 dark:text-amber-300">
                    {titles.map((e) => (
                        <span key={e.animalId_public} className="flex items-center gap-1.5"><Award size={14} className="flex-shrink-0" />{e.animalName || e.animalId_public}: {e.titleEarned}</span>
                    ))}
                </span>
            )}
        </button>
    );
};

const ShowsPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [shows, setShows] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'

    const load = useCallback(async () => {
        setStatus('loading');
        try {
            const { data } = await apiClient.get('/shows');
            setShows((Array.isArray(data) ? data : []).map((s) => ({ ...s, entries: s.entries || [], checklist: s.checklist || [] })));
            setStatus('ready');
        } catch (error) {
            console.error('[Shows] Failed to load:', error);
            setStatus('failed');
        }
    }, []);
    useEffect(() => { load(); }, [load]);

    // The server sorts by start date, oldest first.
    const upcoming = shows.filter((s) => !isPastShow(s));
    const past = shows.filter(isPastShow).reverse();
    const list = (title, items, isPast) => items.length > 0 && (
        <section className="mt-6">
            <h2 className="text-lg font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">{title}</h2>
            <div className="space-y-3">
                {items.map((show) => <ShowCard key={show._id} show={show} past={isPast} onOpen={() => navigate(`/shows/${show._id}`)} />)}
            </div>
        </section>
    );

    return (
        <div className="w-full max-w-4xl mx-auto bg-white dark:bg-dark-card-bg p-3 sm:p-6 rounded-xl shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Trophy size={24} className="text-amber-500" />
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('nav.shows')}</h1>
                    <InfoButton title={t('nav.shows')} lessonId="show-planner"><p>{t('shows.info')}</p></InfoButton>
                </div>
                <button type="button" onClick={() => navigate('/shows/new')} className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg">
                    <Plus size={18} /> {t('shows.newShow')}
                </button>
            </div>
            {status === 'loading' && <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gray-400" /></div>}
            {status === 'failed' && (
                <div className="py-12 text-center text-gray-600 dark:text-dark-text-secondary">
                    <p>{t('shows.loadFailed')}</p>
                    <button type="button" onClick={load} className="mt-3 px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg">{t('shows.tryAgain')}</button>
                </div>
            )}
            {status === 'ready' && shows.length === 0 && <p className="py-12 text-center text-gray-500 dark:text-dark-text-muted">{t('shows.empty')}</p>}
            {status === 'ready' && <>{list(t('shows.upcoming'), upcoming, false)}{list(t('shows.past'), past, true)}</>}
        </div>
    );
};

export default ShowsPage;
