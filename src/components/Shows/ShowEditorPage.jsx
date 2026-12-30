import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Loader2, Plus, Save, Search, Trash2, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { isDeadStatus } from '../../utils/constants';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { openExternalLink } from '../../utils/externalLink';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import DatePicker from '../DatePicker';
import InfoButton from '../shared/InfoButton';
import { isPastShow, newChecklistItem, startChecklist, toForm, todayString } from './showUtils';

const INPUT = 'w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted';
const MAX_CHOICES = 50;
// The stored name follows the animal by itself, so it is not a change made by the user.
const fingerprint = (value) => JSON.stringify(value, (key, v) => (key === 'animalName' ? undefined : v));
const STANDARD_ITEMS = ['entries', 'cage', 'bedding', 'food', 'papers', 'firstAid'];

// Dates get a separate label: a click in the calendar would otherwise also count as a click on the label.
const DateField = ({ id, label, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{label}</label>
        <DatePicker id={id} className={INPUT} {...props} />
    </div>
);

const Field = ({ label, children, className = '' }) => (
    <label className={`block ${className}`}>
        <span className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{label}</span>
        {children}
    </label>
);

const Section = ({ title, hint, children }) => (
    <section className="mt-6 p-3 sm:p-4 border border-gray-200 dark:border-dark-border rounded-lg">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{title}</h2>
        {hint && <p className="text-sm text-gray-500 dark:text-dark-text-muted">{hint}</p>}
        <div className="mt-3">{children}</div>
    </section>
);

const AnimalPicker = ({ animals, onPick, onClose }) => {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const words = query.trim().toLowerCase();
    const matches = animals.filter((a) => `${formatAnimalDisplayName(a)} ${a.id_public} ${a.species || ''}`.toLowerCase().includes(words));
    return (
        <div className="mb-3 p-3 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-lg">
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('shows.searchAnimal')} aria-label={t('shows.searchAnimal')} className={`${INPUT} pl-8`} />
                </div>
                <button type="button" onClick={onClose} className="px-3 py-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg dark:text-dark-text">{t('shows.done')}</button>
            </div>
            <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-gray-200 dark:divide-dark-border">
                {matches.slice(0, MAX_CHOICES).map((a) => (
                    <button key={a.id_public} type="button" onClick={() => onPick(a)} className="w-full flex items-center gap-2 text-left px-2 py-2 text-sm hover:bg-gray-100 dark:hover:bg-dark-surface-hover dark:text-dark-text">
                        <Plus size={14} className="flex-shrink-0 text-gray-400" />
                        <span className="min-w-0 break-words">{formatAnimalDisplayName(a)} <span className="text-gray-500 dark:text-dark-text-muted">{[a.id_public, getLocalizedSpeciesName(a.species)].filter(Boolean).join(' · ')}</span></span>
                    </button>
                ))}
                {matches.length === 0 && <p className="py-3 text-sm text-gray-500 dark:text-dark-text-muted">{t('shows.noAnimalsFound')}</p>}
                {matches.length > MAX_CHOICES && <p className="py-2 text-xs text-gray-500 dark:text-dark-text-muted">{t('shows.moreAnimals', { count: MAX_CHOICES })}</p>}
            </div>
        </div>
    );
};

const ShowEditorPage = ({ showModalMessage, onViewAnimal }) => {
    const { id } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const isNew = !id;
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'
    const [form, setForm] = useState(() => toForm());
    const [saved, setSaved] = useState(null); // what is on the server (or the untouched new form)
    const [animals, setAnimals] = useState([]);
    const [picking, setPicking] = useState(false);
    const [newItem, setNewItem] = useState('');
    const [busy, setBusy] = useState(false);
    const [justSaved, setJustSaved] = useState(false);
    const savedRef = useRef(null);
    const queue = useRef(Promise.resolve());

    const remember = (value) => { savedRef.current = value; setSaved(value); };

    const load = useCallback(async () => {
        setStatus('loading');
        // Without the animals the show itself can still be read and edited.
        apiClient.get('/animals').then(({ data }) => setAnimals((Array.isArray(data) ? data : []).filter((a) => !a.isViewOnly)))
            .catch((error) => console.error('[Shows] Failed to load animals:', error));
        try {
            let start;
            if (id) {
                start = toForm((await apiClient.get(`/shows/${id}`)).data);
            } else {
                const { data } = await apiClient.get('/shows');
                start = toForm({ checklist: startChecklist(Array.isArray(data) ? data : [], STANDARD_ITEMS.map((key) => t(`shows.standard.${key}`))) });
            }
            remember(start);
            setForm(start);
            setStatus('ready');
        } catch (error) {
            console.error('[Shows] Failed to load:', error);
            setStatus('failed');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);
    useEffect(() => { load(); }, [load]);

    const dirty = useMemo(() => !!saved && (fingerprint(form) !== fingerprint(saved) || !!newItem.trim()), [form, saved, newItem]);
    useEffect(() => {
        if (!dirty) return undefined;
        const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);

    const animalsById = useMemo(() => new Map(animals.map((a) => [a.id_public, a])), [animals]);
    const choices = useMemo(() => {
        const chosen = new Set(form.entries.map((e) => e.animalId_public));
        const past = !!form.startDate && isPastShow(form);
        // Animals that have died or left can only have been at a show in the past.
        return animals.filter((a) => !chosen.has(a.id_public) && (past || (!a.archived && a.isOwned !== false && !isDeadStatus(a.status))));
    }, [animals, form]);

    const change = (patch) => { setJustSaved(false); setForm((prev) => ({ ...prev, ...patch })); };
    const set = (field) => (e) => change({ [field]: e.target.value });
    const withRow = (value, list, key, rowId, patch) => ({ ...value, [list]: value[list].map((row) => (row[key] === rowId ? { ...row, ...patch } : row)) });
    const changeEntry = (animalId, patch) => { setJustSaved(false); setForm((prev) => withRow(prev, 'entries', 'animalId_public', animalId, patch)); };
    const report = (error) => showModalMessage(t('shows.saveFailed'), error.response?.data?.message || error.message);

    // One request at a time, so a slow earlier save can never overwrite a later one.
    const enqueue = (task) => {
        const result = queue.current.then(task);
        queue.current = result.catch(() => {});
        return result;
    };

    // Ticking something off is saved right away, without the other changes that are still being typed.
    const tick = (list, key, rowId, patch) => {
        setJustSaved(false);
        setForm((prev) => withRow(prev, list, key, rowId, patch));
        if (isNew || !savedRef.current[list].some((row) => row[key] === rowId)) return;
        enqueue(async () => {
            const { data } = await apiClient.put(`/shows/${id}`, withRow(savedRef.current, list, key, rowId, patch));
            remember(toForm(data));
        }).catch(report);
    };

    const save = async (e) => {
        e.preventDefault();
        setBusy(true);
        // Text still waiting in the "add" field counts as well.
        const typed = newItem.trim();
        const body = typed ? { ...form, checklist: [...form.checklist, newChecklistItem(typed)] } : form;
        try {
            const { data } = await enqueue(() => (isNew ? apiClient.post('/shows', body) : apiClient.put(`/shows/${id}`, body)));
            const next = toForm(data);
            remember(next);
            setForm(next);
            setNewItem('');
            setPicking(false);
            setJustSaved(true);
            if (isNew) navigate(`/shows/${data._id}`, { replace: true });
        } catch (error) {
            report(error);
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(t('shows.confirmDelete', { show: saved.name }))) return;
        setBusy(true);
        try {
            await enqueue(() => apiClient.delete(`/shows/${id}`));
            navigate('/shows');
        } catch (error) {
            showModalMessage(t('shows.deleteFailed'), error.response?.data?.message || error.message);
            setBusy(false);
        }
    };

    const back = () => { if (!dirty || window.confirm(t('shows.confirmLeave'))) navigate('/shows'); };
    const addItem = () => {
        const text = newItem.trim();
        if (!text) return;
        change({ checklist: [...form.checklist, newChecklistItem(text)] });
        setNewItem('');
    };

    const animalName = (entry) => (animalsById.has(entry.animalId_public) ? formatAnimalDisplayName(animalsById.get(entry.animalId_public)) : entry.animalName || entry.animalId_public);
    const started = !!form.startDate && form.startDate <= todayString();

    return (
        <div className="w-full max-w-4xl mx-auto bg-white dark:bg-dark-card-bg p-3 sm:p-6 rounded-xl shadow-lg">
            <button type="button" onClick={back} className="flex items-center gap-1 text-sm text-gray-600 dark:text-dark-text-secondary hover:underline"><ArrowLeft size={16} /> {t('shows.back')}</button>
            <div className="mt-2 flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text break-words min-w-0">{isNew ? t('shows.newShow') : saved?.name}</h1>
                <InfoButton title={t('nav.shows')} lessonId="show-planner"><p>{t('shows.info')}</p></InfoButton>
            </div>

            {status === 'loading' && <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gray-400" /></div>}
            {status === 'failed' && (
                <div className="py-12 text-center text-gray-600 dark:text-dark-text-secondary">
                    <p>{t('shows.loadFailed')}</p>
                    <button type="button" onClick={load} className="mt-3 px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg">{t('shows.tryAgain')}</button>
                </div>
            )}

            {status === 'ready' && (
                <form onSubmit={save}>
                    <fieldset disabled={busy} className="min-w-0">
                        <Section title={t('shows.details')}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Field label={`${t('shows.name')} *`} className="sm:col-span-2"><input type="text" required maxLength={150} value={form.name} onChange={set('name')} className={INPUT} /></Field>
                                <DateField id="show-start" label={`${t('shows.startDate')} *`} value={form.startDate} onChange={set('startDate')} required />
                                <DateField id="show-end" label={t('shows.endDate')} value={form.endDate} onChange={set('endDate')} />
                                <DateField id="show-deadline" label={t('shows.entryDeadline')} value={form.entryDeadline} onChange={set('entryDeadline')} />
                                <Field label={t('shows.location')}><input type="text" maxLength={200} value={form.location} onChange={set('location')} className={INPUT} /></Field>
                                <Field label={t('shows.website')} className="sm:col-span-2"><input type="text" inputMode="url" maxLength={300} value={form.website} onChange={set('website')} placeholder="https://" className={INPUT} /></Field>
                                {saved.website && (
                                    <button type="button" onClick={() => openExternalLink(saved.website)} className="flex items-center gap-1 text-sm text-accent hover:underline sm:col-span-2"><ExternalLink size={14} /> {t('shows.openWebsite')}</button>
                                )}
                                <Field label={t('shows.notes')} className="sm:col-span-2"><textarea rows={3} maxLength={5000} value={form.notes} onChange={set('notes')} className={INPUT} /></Field>
                            </div>
                        </Section>

                        <Section title={t('shows.animals')} hint={t('shows.animalsHint')}>
                            {form.entries.length > 0 && (
                                <ul className="mb-3 divide-y divide-gray-200 dark:divide-dark-border">
                                    {form.entries.map((entry) => (
                                        <li key={entry.animalId_public} className="py-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                                            <span className="flex-1 min-w-[10rem] text-sm">
                                                {animalsById.has(entry.animalId_public) && onViewAnimal ? (
                                                    <button type="button" onClick={() => onViewAnimal(animalsById.get(entry.animalId_public))} className="text-left font-medium text-gray-800 dark:text-dark-text hover:underline">{animalName(entry)}</button>
                                                ) : <span className="font-medium text-gray-800 dark:text-dark-text">{animalName(entry)}</span>}
                                                <span className="block text-xs text-gray-500 dark:text-dark-text-muted">{entry.animalId_public}</span>
                                            </span>
                                            <input type="text" maxLength={100} value={entry.showClass} onChange={(e) => changeEntry(entry.animalId_public, { showClass: e.target.value })} placeholder={t('shows.showClass')} aria-label={`${t('shows.showClass')}: ${animalName(entry)}`} className={`${INPUT} sm:!w-48`} />
                                            <label className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer">
                                                <input type="checkbox" checked={entry.entered} onChange={(e) => tick('entries', 'animalId_public', entry.animalId_public, { entered: e.target.checked })} />
                                                {t('shows.entered')}
                                            </label>
                                            <button type="button" onClick={() => change({ entries: form.entries.filter((e) => e !== entry) })} aria-label={t('shows.removeAnimal', { name: animalName(entry) })} className="p-1 text-red-500 hover:text-red-700"><X size={16} /></button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {picking ? (
                                <AnimalPicker
                                    animals={choices}
                                    onPick={(a) => change({ entries: [...form.entries, ...toForm({ entries: [{ animalId_public: a.id_public, animalName: formatAnimalDisplayName(a) }] }).entries] })}
                                    onClose={() => setPicking(false)}
                                />
                            ) : (
                                <button type="button" onClick={() => setPicking(true)} className="flex items-center gap-1 text-sm font-medium px-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface-hover"><Plus size={16} /> {t('shows.addAnimals')}</button>
                            )}
                        </Section>

                        <Section title={t('shows.checklist')} hint={t('shows.checklistHint')}>
                            <ul className="space-y-1">
                                {form.checklist.map((item) => (
                                    <li key={item.id} className="flex items-center gap-2">
                                        <label className="flex-1 min-w-0 flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer py-1">
                                            <input type="checkbox" checked={item.done} onChange={(e) => tick('checklist', 'id', item.id, { done: e.target.checked })} />
                                            <span className={`break-words min-w-0 ${item.done ? 'line-through text-gray-400 dark:text-dark-text-muted' : ''}`}>{item.text}</span>
                                        </label>
                                        <button type="button" onClick={() => change({ checklist: form.checklist.filter((i) => i.id !== item.id) })} aria-label={t('shows.removeItem', { item: item.text })} className="p-1 text-gray-400 hover:text-red-600"><X size={16} /></button>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-2 flex gap-2">
                                <input type="text" maxLength={200} value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addItem(); } }} placeholder={t('shows.newItem')} aria-label={t('shows.newItem')} className={INPUT} />
                                <button type="button" onClick={addItem} disabled={!newItem.trim()} className="px-3 py-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg dark:text-dark-text disabled:opacity-50">{t('shows.add')}</button>
                            </div>
                        </Section>

                        <Section title={t('shows.results')} hint={started ? t('shows.resultsHint') : t('shows.resultsLater')}>
                            {started && form.entries.length === 0 && <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('shows.resultsNoAnimals')}</p>}
                            {started && form.entries.map((entry) => {
                                const field = (name, max) => ({ maxLength: max, value: entry[name], onChange: (e) => changeEntry(entry.animalId_public, { [name]: e.target.value }), className: INPUT });
                                return (
                                    <div key={entry.animalId_public} role="group" aria-label={animalName(entry)} className="mb-3 p-3 bg-gray-50 dark:bg-dark-surface rounded-lg">
                                        <p className="font-medium text-sm text-gray-800 dark:text-dark-text mb-2">{animalName(entry)}{entry.showClass && <span className="font-normal text-gray-500 dark:text-dark-text-muted"> · {entry.showClass}</span>}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <Field label={t('shows.titleEarned')}><input type="text" {...field('titleEarned', 200)} /></Field>
                                            <Field label={t('shows.score')}><input type="text" {...field('score', 100)} /></Field>
                                            <Field label={t('shows.judgeName')}><input type="text" {...field('judgeName', 150)} /></Field>
                                            <Field label={t('shows.judgeComments')} className="sm:col-span-3"><textarea rows={2} {...field('judgeComments', 2000)} /></Field>
                                        </div>
                                    </div>
                                );
                            })}
                        </Section>

                        <div className="sticky bottom-0 mt-6 py-3 flex flex-wrap items-center gap-3 bg-white dark:bg-dark-card-bg border-t border-gray-200 dark:border-dark-border">
                            <button type="submit" disabled={!isNew && !dirty} className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg disabled:opacity-50">
                                {busy ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} {t('shows.save')}
                            </button>
                            <span role="status" className="text-sm text-gray-500 dark:text-dark-text-muted">{dirty ? t('shows.unsaved') : justSaved ? t('shows.saved') : ''}</span>
                            {!isNew && <button type="button" onClick={remove} className="ml-auto flex items-center gap-1 text-sm text-red-600 dark:text-red-400 hover:underline"><Trash2 size={16} /> {t('shows.delete')}</button>}
                        </div>
                    </fieldset>
                </form>
            )}
        </div>
    );
};

export default ShowEditorPage;
