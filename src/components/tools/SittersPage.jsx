import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy, Eye, Loader2, MessageSquare, Pencil, Plus, Share2, StopCircle, Trash2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import InfoButton from '../shared/InfoButton';
import { formatDateShort } from '../../utils/dateFormatter';
import { getDateLocale } from '../../utils/dateLocale';
import { itemTitle, shiftDay, sitterUrl } from '../../utils/sitter';
import { toDateString } from '../../utils/taskDue';

const INPUT = 'w-full rounded-lg border border-gray-300 dark:border-dark-text bg-white dark:bg-dark-surface p-2 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary';
const LABEL = 'mb-1 block text-sm font-medium text-gray-800 dark:text-dark-text';
const HINT = 'mt-1 block text-xs text-gray-600 dark:text-dark-text-secondary';
const PLAIN = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gray-200 dark:bg-dark-surface px-3 py-1.5 text-sm font-medium text-gray-800 dark:text-dark-text disabled:opacity-50';
const MAIN = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary dark:bg-dark-primary px-3 py-1.5 text-sm font-medium text-black disabled:opacity-50';
const STATE = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    planned: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    ended: 'bg-gray-200 text-gray-700 dark:bg-dark-surface dark:text-dark-text',
    revoked: 'bg-gray-200 text-gray-700 dark:bg-dark-surface dark:text-dark-text',
};
const MAX_DAYS = 90;

const Problem = ({ children }) => (children ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{children}</p> : null);

const SitterForm = ({ link, enclosures, onSaved, onCancel }) => {
    const { t } = useTranslation();
    const today = toDateString(new Date());
    const [form, setForm] = useState({
        sitterName: link?.sitterName || '', from: link?.from || today, to: link?.to || '', instructions: link?.instructions || '', phone: link?.phone || '',
        showMedication: link ? link.showMedication : true, all: !link?.enclosureIds.length, chosen: link?.enclosureIds || [],
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const set = (values) => setForm((old) => ({ ...old, ...values }));
    const field = (name) => ({ value: form[name], onChange: ({ target }) => set({ [name]: target.value }) });
    const ready = form.sitterName.trim() && form.from && form.to && form.to >= form.from && (form.all || form.chosen.length);

    const save = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        const { all, chosen, ...values } = form;
        try {
            const { data } = await apiClient.post(`/sitters${link ? `/${link._id}` : ''}`, { ...values, enclosureIds: all ? null : chosen, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
            onSaved(data);
        } catch (e) {
            setError(e.response?.data?.message || t('sitter.failed'));
            setBusy(false);
        }
    };

    return (
        <form onSubmit={save} className="space-y-4 rounded-xl border border-gray-200 dark:border-dark-border p-3 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block"><span className={LABEL}>{t('sitter.name')}</span><input {...field('sitterName')} maxLength={60} required className={INPUT} /></label>
                <label className="block"><span className={LABEL}>{t('sitter.firstDay')}</span><input type="date" {...field('from')} required className={INPUT} /></label>
                <label className="block"><span className={LABEL}>{t('sitter.lastDay')}</span><input type="date" {...field('to')} min={form.from > today ? form.from : today} max={form.from ? shiftDay(form.from, MAX_DAYS - 1) : undefined} required className={INPUT} /></label>
            </div>
            <fieldset>
                <legend className={LABEL}>{t('sitter.which')}</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-900 dark:text-dark-text">
                    {[true, false].map((all) => (
                        <label key={String(all)} className="flex min-h-[36px] items-center gap-2"><input type="radio" checked={form.all === all} onChange={() => set({ all })} className="h-4 w-4" />{t(all ? 'sitter.allEnclosures' : 'sitter.someEnclosures')}</label>
                    ))}
                </div>
                {!form.all && (
                    <ul className="mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 dark:border-dark-border p-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        {enclosures.map((e) => (
                            <li key={e._id}>
                                <label className="flex min-h-[40px] items-center gap-2 text-sm text-gray-900 dark:text-dark-text">
                                    <input type="checkbox" checked={form.chosen.includes(e._id)} onChange={({ target }) => set({ chosen: target.checked ? [...form.chosen, e._id] : form.chosen.filter((id) => id !== e._id) })} className="h-5 w-5 shrink-0" />
                                    <span className="min-w-0 break-words">{e.name}</span>
                                </label>
                            </li>
                        ))}
                        {!enclosures.length && <li className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('sitter.noEnclosures')}</li>}
                    </ul>
                )}
                <span className={HINT}>{t('sitter.whatIsShown')}</span>
            </fieldset>
            <label className="block"><span className={LABEL}>{t('sitter.instructionsLabel')}</span><textarea {...field('instructions')} rows={4} maxLength={5000} placeholder={t('sitter.instructionsExample')} className={INPUT} /><span className={HINT}>{t('sitter.instructionsHint')}</span></label>
            <label className="block sm:max-w-xs"><span className={LABEL}>{t('sitter.phone')}</span><input type="tel" {...field('phone')} maxLength={40} className={INPUT} /></label>
            <label className="flex min-h-[40px] items-center gap-2 text-sm text-gray-900 dark:text-dark-text"><input type="checkbox" checked={form.showMedication} onChange={({ target }) => set({ showMedication: target.checked })} className="h-5 w-5 shrink-0" />{t('sitter.showMedication')}</label>
            <Problem>{error}</Problem>
            <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={busy || !ready} className={MAIN}>{busy && <Loader2 size={14} className="animate-spin" />}{t(link ? 'sitter.save' : 'sitter.make')}</button>
                <button type="button" onClick={onCancel} className={PLAIN}>{t('sitter.cancel')}</button>
            </div>
        </form>
    );
};

/** What the sitter did and wrote, for each day. */
const SitterLog = ({ events }) => {
    const { t } = useTranslation();
    const time = (value) => new Intl.DateTimeFormat(getDateLocale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(value));
    const days = [...new Set(events.map((e) => e.day))];
    if (!events.length) return <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('sitter.logEmpty')}</p>;
    return days.map((day, index) => {
        const rows = events.filter((e) => e.day === day);
        const messages = rows.filter((e) => e.kind === 'message');
        const ticks = rows.filter((e) => e.kind === 'done');
        return (
            <div key={day} className="border-t border-gray-200 dark:border-dark-border pt-2">
                <p className="text-sm font-semibold text-gray-900 dark:text-dark-text">{formatDateShort(day)}</p>
                {messages.map((m) => (
                    <p key={m._id} className="mt-1 flex gap-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-2 text-sm text-gray-900 dark:text-dark-text"><MessageSquare size={16} aria-hidden="true" className="mt-0.5 shrink-0" /><span className="min-w-0 whitespace-pre-line break-words">{time(m.at)} {m.text}</span></p>
                ))}
                {ticks.length > 0 && (
                    <details open={index === 0}>
                        <summary className="cursor-pointer py-1 text-sm text-gray-700 dark:text-dark-text">{t('sitter.ticked', { count: ticks.filter((e) => !e.undone).length })}</summary>
                        <ul className="space-y-0.5 pb-2 text-sm text-gray-800 dark:text-dark-text">
                            {ticks.map(({ _id, at, item, undone }) => (
                                <li key={_id} className={undone ? 'text-gray-500 dark:text-dark-text-secondary' : ''}>
                                    {time(at)} {[item.place, item.animal, itemTitle(item, t)].filter(Boolean).join(' · ')}{undone && ` (${t('sitter.undone')})`}
                                </li>
                            ))}
                        </ul>
                    </details>
                )}
            </div>
        );
    });
};

const SittersPage = () => {
    const { t } = useTranslation();
    const [links, setLinks] = useState(null); // 'failed' when that did not work
    const [enclosures, setEnclosures] = useState([]);
    const [editing, setEditing] = useState(null); // a link, or 'new'
    const [copied, setCopied] = useState('');
    const [problem, setProblem] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        setLinks(null);
        try {
            const [mine, places] = await Promise.all([apiClient.get('/sitters'), apiClient.get('/enclosures')]);
            setLinks(Array.isArray(mine.data) ? mine.data : []);
            setEnclosures((Array.isArray(places.data) ? places.data : []).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })));
        } catch (error) {
            console.error('[SittersPage] Failed to load:', error);
            setLinks('failed');
        }
    }, []);
    useEffect(() => { load(); }, [load]);

    const change = async (link, action, question) => {
        if (!window.confirm(question)) return;
        setBusy(true);
        setProblem('');
        try {
            const { data } = await apiClient.post(`/sitters/${link._id}/${action}`, {});
            setLinks(data.links);
        } catch (e) {
            setProblem(e.response?.data?.message || t('sitter.failed'));
        }
        setBusy(false);
    };
    const copy = async (link) => {
        setProblem('');
        try {
            await navigator.clipboard.writeText(sitterUrl(link.token));
            setCopied(link._id);
        } catch {
            setProblem(t('sitter.copyFailed', { url: sitterUrl(link.token) }));
        }
    };
    const share = (link) => navigator.share({ title: t('sitter.shareTitle'), text: t('sitter.shareText', { name: link.sitterName }), url: sitterUrl(link.token) }).catch(() => {}); // closed again

    const card = (link) => {
        const works = ['active', 'planned'].includes(link.state);
        const names = link.enclosureIds.map((id) => enclosures.find((e) => e._id === id)?.name).filter(Boolean);
        return (
            <li key={link._id} className="space-y-3 rounded-xl border border-gray-200 dark:border-dark-border p-3 sm:p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 text-sm">
                        <h2 className="break-words text-lg font-semibold text-gray-900 dark:text-dark-text">{link.sitterName}</h2>
                        <p className="text-gray-700 dark:text-dark-text">{t('sitter.period', { from: formatDateShort(link.from), to: formatDateShort(link.to) })}</p>
                        <p className="break-words text-gray-600 dark:text-dark-text-secondary">{names.length ? names.join(', ') : t('sitter.allEnclosures')}{!link.showMedication && ` · ${t('sitter.withoutMedication')}`}</p>
                        {works && <p className="text-gray-600 dark:text-dark-text-secondary">{link.lastOpenedAt ? t('sitter.lastOpened', { date: new Intl.DateTimeFormat(getDateLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(link.lastOpenedAt)) }) : t('sitter.neverOpened')}</p>}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATE[link.state]}`}>{t(`sitter.state_${link.state}`)}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {works && (
                        <>
                            <button type="button" onClick={() => copy(link)} className={MAIN}>{copied === link._id ? <Check size={14} /> : <Copy size={14} />}{t(copied === link._id ? 'sitter.copied' : 'sitter.copy')}</button>
                            {typeof navigator.share === 'function' && <button type="button" onClick={() => share(link)} className={PLAIN}><Share2 size={14} />{t('sitter.share')}</button>}
                            <a href={`${sitterUrl(link.token)}?preview=1`} target="_blank" rel="noopener noreferrer" className={PLAIN}><Eye size={14} />{t('sitter.look')}</a>
                            <button type="button" onClick={() => setEditing(link)} className={PLAIN}><Pencil size={14} />{t('sitter.edit')}</button>
                            <button type="button" disabled={busy} onClick={() => change(link, 'stop', t('sitter.confirmStop', { name: link.sitterName }))} className={PLAIN}><StopCircle size={14} />{t('sitter.stop')}</button>
                        </>
                    )}
                    {!works && <button type="button" disabled={busy} onClick={() => change(link, 'remove', t('sitter.confirmRemove', { name: link.sitterName }))} className={PLAIN}><Trash2 size={14} />{t('sitter.remove')}</button>}
                </div>
                <SitterLog events={link.events} />
            </li>
        );
    };

    return (
        <div className="mx-auto w-full max-w-4xl space-y-5 rounded-xl bg-white dark:bg-dark-card-bg p-4 sm:p-6 shadow-lg">
            <div>
                <h1 className="mb-2 flex items-center gap-2 text-2xl font-bold text-gray-800 dark:text-dark-text">
                    {t('nav.sitters')}
                    <InfoButton title={t('nav.sitters')} lessonId="sitters"><p>{t('sitter.info')}</p></InfoButton>
                </h1>
                <p className="text-gray-600 dark:text-dark-text-secondary">{t('sitter.intro')}</p>
            </div>
            {links === null && <Loader2 size={24} className="my-6 animate-spin text-gray-400" aria-label={t('enclosures.care.loading')} />}
            {links === 'failed' && <div><Problem>{t('sitter.failed')}</Problem><button type="button" onClick={load} className={`mt-2 ${PLAIN}`}>{t('enclosures.care.tryAgain')}</button></div>}
            {Array.isArray(links) && (
                <>
                    {editing
                        ? <SitterForm key={editing._id || 'new'} link={editing === 'new' ? null : editing} enclosures={enclosures} onSaved={({ links: list }) => { setLinks(list); setEditing(null); }} onCancel={() => setEditing(null)} />
                        : <button type="button" onClick={() => { setProblem(''); setEditing('new'); }} className={MAIN}><Plus size={14} />{t('sitter.new')}</button>}
                    <Problem>{problem}</Problem>
                    {links.length > 0 && <ul className="space-y-4">{links.filter((link) => link !== editing).map(card)}</ul>}
                </>
            )}
        </div>
    );
};

export default SittersPage;
