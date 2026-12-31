import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, CheckCheck, ChevronDown, Loader2, Undo2 } from 'lucide-react';
import apiClient from '../utils/apiClient';
import NotSentBadge from './shared/NotSentBadge';
import { formatAnimalDisplayName } from '../utils/animalDisplayName';
import { formatDateShort } from '../utils/dateFormatter';
import { getDateLocale } from '../utils/dateLocale';
import { byDue, foodOf, needsFeeding, occupantsOf } from '../utils/enclosureCare';
import { fromGrams, readingsOf, readWeight, unitOf, WEIGHT_UNITS, withWeight } from '../utils/litterWeights';
import { sitterEnclosurePath } from '../utils/sitter';
import { daysUntilTaskDue, isTaskDue, toDateString } from '../utils/taskDue';

const STOCK_KEY = 'enclosureCareUseStock';
const PRIMARY = 'shrink-0 min-h-[44px] px-4 rounded-lg bg-primary dark:bg-dark-primary text-black font-semibold flex items-center justify-center gap-2 disabled:opacity-50';
const PLAIN = 'shrink-0 whitespace-nowrap min-h-[44px] px-3 bg-white dark:bg-dark-card-bg rounded-lg border border-gray-300 dark:border-dark-border text-sm font-medium text-gray-700 dark:text-dark-text flex items-center justify-center gap-1.5 disabled:opacity-50';
const FIELD = 'border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text';

const readChoice = () => { try { return localStorage.getItem(STOCK_KEY) === 'true'; } catch { return false; } };

const Block = ({ title, children }) => (
    <section className="bg-white dark:bg-dark-card-bg rounded-xl shadow-sm p-4 space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text">{title}</h2>
        {children}
    </section>
);

/** Opens after scanning the QR code of an enclosure: feed, tick off tasks and weigh, with one hand. */
const EnclosureCarePage = ({ enclosureId }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [enclosure, setEnclosure] = useState(null);
    const [animals, setAnimals] = useState([]);
    const [supplies, setSupplies] = useState([]);
    const [problem, setProblem] = useState(''); // the page could not be opened
    const [error, setError] = useState(''); // something could not be saved
    const [busy, setBusy] = useState('');
    const [undo, setUndo] = useState({}); // { feed | task id: how to take it back }
    const [left, setLeft] = useState({}); // animals that are not fed together with the others
    const [choosing, setChoosing] = useState(false);
    const [useStock, setUseStock] = useState(readChoice);
    const [typed, setTyped] = useState({});
    const [unit, setUnit] = useState('g');
    const [weighed, setWeighed] = useState(0);
    const [note, setNote] = useState('');
    const [noted, setNoted] = useState(false);
    const inputs = useRef([]);
    const top = useRef(null);

    const loadAnimals = useCallback(async () => {
        const { data } = await apiClient.get('/animals', { params: { enclosureId } });
        return occupantsOf(Array.isArray(data) ? data : [], enclosureId).sort((a, b) => formatAnimalDisplayName(a).localeCompare(formatAnimalDisplayName(b), undefined, { numeric: true }));
    }, [enclosureId]);

    const load = useCallback(async () => {
        setProblem('');
        try {
            const [found, occupants, stock] = await Promise.all([
                apiClient.get(`/enclosures/${encodeURIComponent(enclosureId)}`),
                loadAnimals(),
                apiClient.get('/supplies').catch(() => ({ data: [] })), // only needed for the stock
            ]);
            setEnclosure(found.data);
            setAnimals(occupants);
            setSupplies(Array.isArray(stock.data) ? stock.data : []);
            setUnit(unitOf(occupants.find((a) => readingsOf(a).length)));
        } catch (err) {
            // Somebody with an account of their own, who looks after these animals.
            const sitterPath = err.response?.status === 404 && sitterEnclosurePath(enclosureId);
            if (sitterPath) { navigate(sitterPath, { replace: true }); return; }
            console.error('[EnclosureCarePage] Failed to load:', err);
            setProblem(t(err.response?.status === 404 ? 'enclosures.care.notFound' : 'enclosures.care.loadFailed'));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enclosureId, loadAnimals, t]);

    useEffect(() => { setEnclosure(null); setUndo({}); setLeft({}); setTyped({}); setWeighed(0); load(); }, [load]);

    // On a phone the menu fills the screen; after scanning, the enclosure should be in view.
    const ready = !!enclosure;
    useEffect(() => { if (ready && window.innerWidth < 640) top.current?.scrollIntoView?.({ block: 'start' }); }, [ready]);

    if (problem) {
        return (
            <div className="max-w-xl mx-auto p-6 text-center space-y-4">
                <p role="alert" className="text-gray-700 dark:text-dark-text">{problem}</p>
                <div className="flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={load} className={PLAIN}>{t('enclosures.care.tryAgain')}</button>
                    <button type="button" onClick={() => navigate('/enclosures')} className={PRIMARY}>{t('enclosures.care.toEnclosures')}</button>
                </div>
            </div>
        );
    }
    if (!enclosure) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-gray-500" aria-label={t('enclosures.care.loading')} /></div>;

    const tasks = byDue(enclosure.cleaningTasks);
    const chosen = animals.filter((a) => !left[a.id_public]);
    const hungry = chosen.filter((a) => needsFeeding(a));
    const dueTasks = tasks.filter(isTaskDue);
    const hasStock = animals.some((a) => foodOf(a, supplies)?.quantity);
    const change = (ids, dateOf) => {
        setAnimals((old) => old.map((a) => (ids.includes(a.id_public) ? { ...a, lastFedDate: dateOf(a.id_public) } : a)));
        ids.forEach((id) => window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: id, lastFedDate: dateOf(id) } })));
    };
    const showSupplies = (used) => used.forEach((supply) => {
        setSupplies((old) => old.map((s) => (s._id === supply._id ? supply : s)));
        window.dispatchEvent(new CustomEvent('supply-updated', { detail: supply }));
    });
    // Taking back a use also puts the amount back in stock.
    const giveBack = (usageIds) => Promise.allSettled(usageIds.map((id) => apiClient.delete(`/supplies/usage/${id}`)));

    // The steps throw nothing: they give back what went wrong, so that "all done" carries on with the rest.
    const feed = async (group) => {
        const before = Object.fromEntries(group.map((a) => [a.id_public, a.lastFedDate || null]));
        const now = new Date().toISOString();
        const fed = [];
        const usageIds = [];
        const failed = [];
        // One after the other: they can eat from the same bag, and its stock may not be lowered twice at the same time.
        for (const animal of group) {
            const food = foodOf(animal, supplies);
            const body = food ? { supplyId: food.supplyId, ...(useStock && food.quantity && { quantity: food.quantity, quantityUnit: food.quantityUnit }) } : {};
            try {
                const { data } = await apiClient.post(`/animals/${encodeURIComponent(animal.id_public)}/feeding`, body);
                fed.push(animal.id_public);
                if (data?.usageId) usageIds.push(data.usageId);
                if (data?.supply) showSupplies([data.supply]);
            } catch (err) {
                console.error('[EnclosureCarePage] Feeding failed:', err);
                failed.push(formatAnimalDisplayName(animal));
            }
        }
        if (fed.length) {
            change(fed, () => now);
            // Fed in two goes (some failed at first): both are taken back.
            setUndo((old) => ({ ...old, feed: async () => {
                await Promise.all(fed.map((id) => apiClient.put(`/animals/${encodeURIComponent(id)}`, { lastFedDate: before[id] })));
                await giveBack(usageIds);
                change(fed, (id) => before[id]);
                await old.feed?.();
            } }));
        }
        return failed;
    };

    const finish = async (task) => {
        try {
            const { data } = await apiClient.post(`/enclosures/${enclosure._id}/tasks/${task._id}/complete`, {});
            showSupplies(data?.supplies || []);
            const setTask = (values) => setEnclosure((old) => ({ ...old, cleaningTasks: old.cleaningTasks.map((item) => (item._id === task._id ? { ...item, ...values } : item)) }));
            setTask({ lastDoneDate: new Date().toISOString(), snoozedUntil: null });
            const before = { lastDoneDate: task.lastDoneDate || null, snoozedUntil: task.snoozedUntil || null };
            setUndo((old) => ({ ...old, [task._id]: async () => {
                // The newest list, because all tasks are saved together.
                const { data: latest } = await apiClient.get(`/enclosures/${enclosure._id}`);
                await apiClient.patch(`/enclosures/${enclosure._id}`, { cleaningTasks: latest.cleaningTasks.map((item) => (item._id === task._id ? { ...item, ...before } : item)) });
                await giveBack(data?.usageIds || []);
                setTask(before);
            } }));
            return [];
        } catch (err) {
            console.error('[EnclosureCarePage] Task failed:', err);
            return [err.response?.data?.message ? `${task.taskName} (${err.response.data.message})` : task.taskName];
        }
    };

    const run = async (key, steps) => {
        if (busy) return;
        setBusy(key);
        setError('');
        const failed = [];
        for (const step of steps) failed.push(...await step());
        if (failed.length) setError(t('enclosures.care.notSaved', { names: failed.join(', ') }));
        setBusy('');
    };
    const takeBack = async (key) => {
        if (busy) return;
        setBusy(key);
        setError('');
        try {
            await undo[key]();
            setUndo(({ [key]: gone, ...rest }) => rest);
        } catch (err) {
            console.error('[EnclosureCarePage] Undo failed:', err);
            setError(t('enclosures.care.undoFailed'));
        }
        setBusy('');
    };

    const dayText = (value) => {
        if (!value) return t('enclosures.care.never');
        const days = Math.round((new Date(toDateString(new Date())) - new Date(toDateString(new Date(value)))) / 86400000);
        if (days <= 0) return t('enclosures.care.today');
        return days === 1 ? t('enclosures.care.yesterday') : formatDateShort(value);
    };
    const fedText = () => {
        const texts = [...new Set(animals.map((a) => dayText(a.lastFedDate)))];
        return t('enclosures.care.lastFed', { when: texts.length === 1 ? texts[0] : t('enclosures.care.differs') });
    };
    const dueText = (task) => {
        const days = daysUntilTaskDue(task);
        if (days === null) return t('enclosures.care.lastDone', { when: dayText(task.lastDoneDate) });
        if (days < 0) return t('enclosures.detail.daysOverdue', { count: -days });
        return days === 0 ? t('enclosures.detail.dueNow') : t('enclosures.detail.daysRemaining', { count: days });
    };
    const undoButton = (key) => (
        <button type="button" onClick={() => takeBack(key)} disabled={!!busy} className={PLAIN}>
            {busy === key ? <Loader2 size={16} className="animate-spin" /> : <Undo2 size={16} />}{t('enclosures.care.undo')}
        </button>
    );

    // Weighing. Without the earlier weights (only possible without internet) nothing may be saved: it would replace them.
    const canWeigh = animals.filter((a) => a.growthRecords !== undefined);
    const today = toDateString(new Date());
    const number = (value) => value.toLocaleString(getDateLocale(), { maximumFractionDigits: 2, useGrouping: false });
    const filled = canWeigh.filter((a) => String(typed[a.id_public] ?? '').trim() !== '');
    const wrong = filled.filter((a) => readWeight(typed[a.id_public]) === null);
    const lastWeight = (animal) => {
        const last = readingsOf(animal).pop();
        return last ? `${number(fromGrams(last.grams, unit))} ${unit} · ${dayText(`${last.date}T12:00:00`)}` : t('enclosures.care.notWeighed');
    };
    const saveWeights = async (event) => {
        event.preventDefault();
        if (!filled.length || wrong.length || busy) return;
        setBusy('weigh');
        setError('');
        setWeighed(0);
        // Another device may have added a weight since this page was opened.
        const current = await loadAnimals().catch(() => animals);
        const failed = {};
        for (const animal of filled) {
            const id = animal.id_public;
            try {
                const latest = current.find((a) => a.id_public === id && a.growthRecords !== undefined) || animal;
                const values = withWeight(latest, { date: today, weight: readWeight(typed[id]), unit });
                await apiClient.put(`/animals/${encodeURIComponent(id)}`, values);
                setAnimals((old) => old.map((a) => (a.id_public === id ? { ...a, ...values } : a)));
            } catch (err) {
                console.error('[EnclosureCarePage] Weight failed:', err);
                failed[id] = typed[id];
            }
        }
        const names = filled.filter((a) => failed[a.id_public] !== undefined).map(formatAnimalDisplayName);
        setTyped(failed);
        setWeighed(filled.length - names.length);
        if (names.length) setError(t('enclosures.care.notSaved', { names: names.join(', ') }));
        else window.dispatchEvent(new Event('animals-changed'));
        setBusy('');
    };
    const nextField = (event, index) => {
        const following = event.key === 'Enter' && inputs.current.slice(index + 1).find(Boolean);
        if (!following) return; // the last one: Enter saves
        event.preventDefault();
        following.focus();
    };

    const saveNote = async (event) => {
        event.preventDefault();
        if (!note.trim() || busy) return;
        setBusy('note');
        setError('');
        try {
            const entry = { id: `note-${Date.now()}`, text: note.trim(), category: 'General', timestamp: new Date().toISOString() };
            await apiClient.patch(`/enclosures/${enclosure._id}`, { $push: { notesHistory: entry } });
            setNote('');
            setNoted(true);
        } catch (err) {
            console.error('[EnclosureCarePage] Note failed:', err);
            setError(err.response?.data?.message || t('enclosures.care.noteFailed'));
        }
        setBusy('');
    };

    const open = hungry.length + dueTasks.length;
    return (
        <div className="max-w-xl mx-auto w-full p-3 sm:p-4 space-y-4">
            <header ref={top} className="scroll-mt-2 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-text break-words">{enclosure.name}</h1>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{[enclosure.enclosureType, t('enclosures.detail.animalsCount', { count: animals.length })].filter(Boolean).join(' · ')}</p>
                    <NotSentBadge record={enclosure} />
                </div>
                <button type="button" onClick={() => navigate(`/enclosures?details=${encodeURIComponent(enclosure._id)}`)} className={PLAIN}>{t('enclosures.care.allDetails')}</button>
            </header>

            {error && <p role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-sm text-red-700 dark:text-red-300">{error}</p>}

            {open > 0
                ? (
                    <button type="button" disabled={!!busy} className={`${PRIMARY} w-full min-h-[56px] text-lg`}
                        onClick={() => run('all', [...(hungry.length ? [() => feed(hungry)] : []), ...dueTasks.map((task) => () => finish(task))])}>
                        {busy === 'all' ? <Loader2 size={20} className="animate-spin" /> : <CheckCheck size={22} />}{t('enclosures.care.allDone')}
                    </button>
                )
                : (animals.length > 0 || tasks.length > 0) && <p role="status" className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 font-medium"><Check size={20} />{t('enclosures.care.nothingLeft')}</p>}

            {animals.length > 0 && (
                <Block title={t('enclosures.care.feeding')}>
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 text-sm">
                            <p className="font-medium text-gray-900 dark:text-dark-text">{chosen.length === animals.length ? t('enclosures.care.everyone', { count: animals.length }) : t('enclosures.care.some', { count: chosen.length, total: animals.length })}</p>
                            <p className="text-gray-600 dark:text-dark-text-secondary">{fedText()}</p>
                        </div>
                        {undo.feed ? undoButton('feed') : (
                            <button type="button" onClick={() => run('feed', [() => feed(chosen)])} disabled={!!busy || !chosen.length} className={PRIMARY}>
                                {busy === 'feed' ? <Loader2 size={16} className="animate-spin" /> : <Check size={18} />}{t('enclosures.care.fed')}
                            </button>
                        )}
                    </div>
                    {hasStock && (
                        <label className="flex items-center gap-2 min-h-[36px] text-sm text-gray-700 dark:text-dark-text">
                            <input type="checkbox" checked={useStock} className="w-5 h-5"
                                onChange={({ target }) => { setUseStock(target.checked); try { localStorage.setItem(STOCK_KEY, String(target.checked)); } catch { /* only not remembered */ } }} />
                            {t('enclosures.care.useStock')}
                        </label>
                    )}
                    {animals.length > 1 && (
                        <>
                            <button type="button" onClick={() => setChoosing(!choosing)} aria-expanded={choosing} className="flex items-center gap-1 min-h-[36px] text-sm font-medium text-gray-700 dark:text-dark-text underline">
                                {t('enclosures.care.choose')}<ChevronDown size={16} className={choosing ? 'rotate-180' : ''} />
                            </button>
                            {choosing && (
                                <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                                    {animals.map((a) => (
                                        <li key={a.id_public}>
                                            <label className="flex items-center gap-3 min-h-[44px] text-sm text-gray-900 dark:text-dark-text">
                                                <input type="checkbox" checked={!left[a.id_public]} onChange={({ target }) => setLeft((old) => ({ ...old, [a.id_public]: !target.checked }))} className="w-5 h-5 shrink-0" />
                                                <span className="min-w-0 flex-1 break-words">{formatAnimalDisplayName(a)}</span>
                                                <span className="shrink-0 text-xs text-gray-600 dark:text-dark-text-secondary">{dayText(a.lastFedDate)}</span>
                                            </label>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </Block>
            )}

            <Block title={t('enclosures.care.tasks')}>
                {tasks.length === 0 && <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('enclosures.care.noTasks')}</p>}
                <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                    {tasks.map((task) => (
                        <li key={task._id} className="flex items-center justify-between gap-3 py-2">
                            <div className="min-w-0 text-sm">
                                <p className="font-medium text-gray-900 dark:text-dark-text break-words">{task.taskName}</p>
                                <p className={isTaskDue(task) ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-dark-text-secondary'}>{dueText(task)}</p>
                            </div>
                            {undo[task._id] ? undoButton(task._id) : (
                                <button type="button" onClick={() => run(task._id, [() => finish(task)])} disabled={!!busy} aria-label={t('enclosures.care.taskDone', { task: task.taskName })} className={isTaskDue(task) ? PRIMARY : PLAIN}>
                                    {busy === task._id ? <Loader2 size={16} className="animate-spin" /> : <Check size={18} />}{t('enclosures.care.done')}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            </Block>

            {animals.length > 0 && (
                <Block title={t('enclosures.care.weighing')}>
                    {canWeigh.length === 0 ? <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('enclosures.care.weighOnline')}</p> : (
                        <form onSubmit={saveWeights} noValidate className="space-y-3">
                            <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                                {canWeigh.map((a, index) => {
                                    const name = formatAnimalDisplayName(a);
                                    const bad = wrong.includes(a);
                                    return (
                                        <li key={a.id_public} className="flex items-center gap-3 py-2">
                                            <div className="min-w-0 flex-1 text-sm">
                                                <p className="font-medium text-gray-900 dark:text-dark-text break-words">{name}</p>
                                                <p className="text-gray-600 dark:text-dark-text-secondary">{lastWeight(a)}</p>
                                            </div>
                                            <input
                                                ref={(element) => { inputs.current[index] = element; }}
                                                type="text" inputMode="decimal" autoComplete="off" enterKeyHint={index < canWeigh.length - 1 ? 'next' : 'done'}
                                                aria-label={t('enclosures.care.weightOf', { name })} aria-invalid={bad}
                                                value={typed[a.id_public] ?? ''} disabled={busy === 'weigh'}
                                                onChange={({ target }) => { setTyped((old) => ({ ...old, [a.id_public]: target.value })); setWeighed(0); }}
                                                onKeyDown={(event) => nextField(event, index)}
                                                className={`${FIELD} w-24 shrink-0 px-2 py-2.5 text-right text-base ${bad ? '!border-red-500' : ''}`}
                                            />
                                            <span className="w-5 shrink-0 text-sm text-gray-600 dark:text-dark-text-secondary">{unit}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="flex flex-wrap items-center gap-3">
                                <button type="submit" disabled={!filled.length || wrong.length > 0 || !!busy} className={PRIMARY}>
                                    {busy === 'weigh' && <Loader2 size={16} className="animate-spin" />}{t('enclosures.care.saveWeights')}
                                </button>
                                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text">
                                    {t('enclosures.care.unit')}
                                    <select value={unit} onChange={({ target }) => setUnit(target.value)} className={`${FIELD} px-2 py-2`}>{WEIGHT_UNITS.map((value) => <option key={value} value={value}>{value}</option>)}</select>
                                </label>
                                {wrong.length > 0 && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{t('enclosures.care.notNumber')}</p>}
                                {weighed > 0 && <p role="status" className="flex items-center gap-1 text-sm text-green-700 dark:text-green-400"><Check size={16} />{t('enclosures.care.weightsSaved', { count: weighed })}</p>}
                            </div>
                        </form>
                    )}
                </Block>
            )}

            <Block title={t('enclosures.care.note')}>
                <form onSubmit={saveNote} className="space-y-3">
                    <textarea value={note} rows={2} maxLength={1000} aria-label={t('enclosures.care.note')} onChange={({ target }) => { setNote(target.value); setNoted(false); }} className={`${FIELD} w-full p-2 text-base`} />
                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={!note.trim() || !!busy} className={PLAIN}>{busy === 'note' && <Loader2 size={16} className="animate-spin" />}{t('enclosures.care.saveNote')}</button>
                        {noted && <p role="status" className="flex items-center gap-1 text-sm text-green-700 dark:text-green-400"><Check size={16} />{t('enclosures.care.noteSaved')}</p>}
                    </div>
                </form>
            </Block>
        </div>
    );
};

export default EnclosureCarePage;
