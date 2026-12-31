import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, BellOff, BookmarkPlus, Trash2 } from 'lucide-react';
import apiClient from '../utils/apiClient';
import { getCountryName, getStateName } from '../utils/locationUtils';
import { getLocalizedSpeciesName } from '../utils/speciesUtils';

/** The same for the same filters, in whatever order they are. */
export const filterKey = (filters) => JSON.stringify(Object.entries(filters).filter(([name, value]) => value && !(name === 'type' && value === 'all')).sort());

/** The filters in words: "Fancy mouse · Female · Netherlands". */
export const filterLabel = (filters, t) => [
    filters.type === 'sale' && t('marketplace.forSale'),
    filters.type === 'stud' && t('marketplace.forStud'),
    filters.species && getLocalizedSpeciesName(filters.species),
    filters.variety,
    filters.gender && t(`marketplace.${filters.gender.toLowerCase()}`),
    filters.salePlacementType && t(`marketplace.${filters.salePlacementType}`),
    filters.country && [getCountryName(filters.country), filters.state && getStateName(filters.state)].filter(Boolean).join(', '),
    filters.search,
].filter(Boolean).join(' · ');

const ICON = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover disabled:opacity-50';

/** Searches the user saved, and the button to save the filters that are on now. */
const SavedSearches = ({ searches, onChange, filters, onOpen }) => {
    const { t } = useTranslation();
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState('');
    const current = filterKey(filters);
    const canSave = current !== '[]' && !searches.some((s) => filterKey(s.filters) === current);

    const send = async (path, body) => {
        setBusy(true);
        setProblem('');
        try {
            const { data } = await apiClient.post(`/saved-searches${path}`, body);
            onChange(data);
        } catch (error) {
            setProblem(error.response?.data?.message || t('savedSearches.failed'));
        }
        setBusy(false);
    };
    const save = () => send('', { filters, label: filterLabel(filters, t) });

    if (!canSave && !searches.length && !problem) return null;
    return (
        <section aria-label={t('savedSearches.title')} className="mb-4 space-y-2">
            {canSave && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <button type="button" onClick={save} disabled={busy} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-primary dark:bg-dark-primary px-4 font-medium text-black disabled:opacity-50"><BookmarkPlus size={18} />{t('savedSearches.save')}</button>
                    <span className="text-sm text-gray-600 dark:text-dark-text">{t('savedSearches.hint')}</span>
                </div>
            )}
            {problem && <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{problem}</p>}
            {searches.length > 0 && (
                <div className="rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-surface p-2">
                    <h2 className="px-2 text-sm font-semibold text-gray-800 dark:text-dark-text">{t('savedSearches.title')}</h2>
                    <ul className="sm:columns-2 sm:gap-4">
                        {searches.map((search) => {
                            const label = filterLabel(search.filters, t) || search.label;
                            const isOpen = filterKey(search.filters) === current;
                            return (
                                <li key={search._id} className="flex break-inside-avoid items-center">
                                    <button type="button" onClick={() => onOpen(search)} aria-current={isOpen || undefined} className={`min-h-[44px] min-w-0 flex-1 break-words rounded-lg px-2 text-left text-sm text-gray-900 dark:text-dark-text underline ${isOpen ? 'font-semibold' : ''}`}>{label}</button>
                                    <button type="button" disabled={busy} aria-pressed={search.notify} onClick={() => send(`/${search._id}`, { notify: !search.notify })} aria-label={t('savedSearches.notify', { search: label })} title={t(search.notify ? 'savedSearches.on' : 'savedSearches.off')} className={ICON}>{search.notify ? <Bell size={18} /> : <BellOff size={18} />}</button>
                                    <button type="button" disabled={busy} onClick={() => { if (window.confirm(t('savedSearches.confirmRemove', { search: label }))) send(`/${search._id}/remove`, {}); }} aria-label={t('savedSearches.remove', { search: label })} title={t('savedSearches.remove', { search: label })} className={ICON}><Trash2 size={18} /></button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </section>
    );
};

export default SavedSearches;
