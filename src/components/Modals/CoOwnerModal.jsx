import React, { useEffect, useState } from 'react';
import { DonationBadge } from '../../utils/donationUtils';
import { MemberIcon } from '../shared/MemberBadge';
import { useTranslation } from 'react-i18next';
import { Loader2, Search, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';

const INPUT = 'w-full rounded-lg border border-gray-300 dark:border-dark-text bg-white dark:bg-dark-surface p-2 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary';
const LABEL = 'mb-1 block text-sm font-medium text-gray-800 dark:text-dark-text';
const SOMEONE = 'someone';
const nameOf = (user) => (user.showBreederName !== false && user.breederName) || (user.showPersonalName !== false && user.personalName) || user.id_public;

/** Offers someone a share in an animal, or asks another owner for one. `owners` is empty while the animal is not shared yet. */
const CoOwnerModal = ({ animal, owners = [], onClose, onSent }) => {
    const { t } = useTranslation();
    const me = owners.find((o) => o.isMe);
    const others = owners.filter((o) => !o.isMe);
    const [direction, setDirection] = useState('give');
    const [otherId, setOtherId] = useState(others[0]?.id_public || SOMEONE);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState(null);
    const [searching, setSearching] = useState(false);
    const [person, setPerson] = useState(null);
    const [percent, setPercent] = useState('');
    const [notes, setNotes] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const name = animal.name || animal.id_public;

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const asks = direction === 'ask';
    const chosen = asks || otherId !== SOMEONE ? others.find((o) => o.id_public === otherId) || others[0] : person;
    // Everything of a person can move, except the whole animal: that is a transfer.
    const max = asks ? chosen?.percent : me ? me.percent : 99;
    const value = Number(percent);
    const valid = chosen && Number.isInteger(value) && value >= 1 && value <= max;
    const chosenName = chosen && (chosen.name || nameOf(chosen));

    const search = async () => {
        if (!query.trim()) return;
        setSearching(true);
        setError('');
        try {
            const { data } = await apiClient.get('/public/profiles/search', { params: { query: query.trim() } });
            const known = new Set(owners.map((o) => o.id_public));
            setResults((Array.isArray(data) ? data : []).filter((user) => user.id_public && !known.has(user.id_public)));
        } catch (e) {
            setError(e.response?.data?.message || t('ownership.failed'));
        } finally {
            setSearching(false);
        }
    };
    const submit = async (event) => {
        event.preventDefault();
        if (!valid) return;
        setBusy(true);
        setError('');
        try {
            await apiClient.post('/transfers/share', { animalId_public: animal.id_public, percent: value, notes, [asks ? 'fromUserId' : 'toUserId']: chosen.id_public });
            window.dispatchEvent(new Event('animals-changed'));
            onSent(chosenName);
        } catch (e) {
            setError(e.response?.data?.message || t('ownership.failed'));
            setBusy(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <form role="dialog" aria-modal="true" aria-label={t(me ? 'shared.changeShares' : 'shared.add')} onSubmit={submit} onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white dark:bg-dark-card-bg p-4 sm:p-6 shadow-2xl text-sm text-gray-700 dark:text-dark-text-secondary">
                <div className="mb-3 flex items-start justify-between gap-3">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-dark-text">{t(me ? 'shared.changeShares' : 'shared.add')}</h2>
                    <button type="button" onClick={onClose} aria-label={t('ownership.cancel')} className="p-1 text-gray-500 dark:text-dark-text-muted"><X size={20} /></button>
                </div>
                <p>{t(me ? 'shared.changeInfo' : 'shared.addInfo', { name })}</p>

                {me && (
                    <label className="mt-4 block">
                        <span className={LABEL}>{t('shared.what')}</span>
                        <select value={direction} onChange={(e) => { setDirection(e.target.value); if (others[0]) setOtherId(others[0].id_public); }} className={INPUT}>
                            <option value="give">{t('shared.give')}</option>
                            <option value="ask">{t('shared.ask')}</option>
                        </select>
                    </label>
                )}
                {me && (
                    <label className="mt-3 block">
                        <span className={LABEL}>{t(asks ? 'shared.from' : 'shared.to')}</span>
                        <select value={otherId} onChange={(e) => setOtherId(e.target.value)} className={INPUT}>
                            {others.map((o) => <option key={o.id_public} value={o.id_public}>{o.name} ({o.percent}%)</option>)}
                            {!asks && <option value={SOMEONE}>{t('shared.someone')}</option>}
                        </select>
                    </label>
                )}
                {!asks && otherId === SOMEONE && (person ? (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-gray-300 dark:border-dark-text p-2">
                        <span className="font-medium text-gray-900 dark:text-dark-text"><MemberIcon user={person} />{nameOf(person)} <DonationBadge user={person} size="xs" /> <span className="font-normal text-gray-500 dark:text-dark-text-secondary">{person.id_public}</span></span>
                        <button type="button" onClick={() => setPerson(null)} aria-label={t('shared.other')} className="p-1"><X size={16} /></button>
                    </div>
                ) : (
                    <div className="mt-3">
                        <label htmlFor="co-owner-search" className={LABEL}>{t('shared.who')}</label>
                        <div className="flex gap-2">
                            <input id="co-owner-search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } }} placeholder={t('modals.searchByNameOrId')} className={INPUT} />
                            <button type="button" onClick={search} disabled={searching || !query.trim()} aria-label={t('shared.search')} className="rounded-lg bg-gray-200 dark:bg-dark-surface px-3 text-gray-800 dark:text-dark-text disabled:opacity-50">
                                {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                            </button>
                        </div>
                        {results && (results.length ? (
                            <ul className="mt-2 max-h-40 divide-y divide-gray-100 dark:divide-dark-border overflow-y-auto rounded-lg border border-gray-200 dark:border-dark-border">
                                {results.map((user) => (
                                    <li key={user.id_public}><button type="button" onClick={() => setPerson(user)} className="w-full px-3 py-2 text-left text-gray-900 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover"><MemberIcon user={user} />{nameOf(user)} <DonationBadge user={user} size="xs" /> <span className="text-gray-500 dark:text-dark-text-secondary">{user.id_public}</span></button></li>
                                ))}
                            </ul>
                        ) : <p className="mt-2">{t('shared.nobody')}</p>)}
                    </div>
                ))}
                <label className="mt-3 block">
                    <span className={LABEL}>{t('shared.percent', { max: max || 99 })}</span>
                    <input type="number" inputMode="numeric" min="1" max={max || 99} step="1" value={percent} onChange={(e) => setPercent(e.target.value)} className={INPUT} />
                </label>
                {valid && <p className="mt-2 font-medium text-gray-900 dark:text-dark-text">{t('shared.after', asks
                    ? { me: me.percent + value, other: chosen.percent - value, name: chosenName }
                    : { me: (me ? me.percent : 100) - value, other: (chosen.percent || 0) + value, name: chosenName })}</p>}
                {valid && !asks && me && value === me.percent && <p className="mt-1 text-amber-800 dark:text-amber-200">{t('shared.allGone', { name })}</p>}
                <label className="mt-3 block">
                    <span className={LABEL}>{t('shared.notes')}</span>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000} className={INPUT} />
                </label>
                {error && <p role="alert" className="mt-3 font-medium text-red-700 dark:text-red-300">{error}</p>}
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={onClose} className="rounded-lg bg-gray-200 dark:bg-dark-surface px-4 py-2 font-medium text-gray-800 dark:text-dark-text">{t('ownership.cancel')}</button>
                    <button type="submit" disabled={busy || !valid} className="rounded-lg bg-primary dark:bg-dark-primary px-4 py-2 font-medium text-black disabled:opacity-50">{t('ownership.sendRequest')}</button>
                </div>
            </form>
        </div>
    );
};

export default CoOwnerModal;
