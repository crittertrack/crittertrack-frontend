import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Loader2, Plus, Trash2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import InfoButton from '../shared/InfoButton';
import { formatDate } from '../../utils/dateFormatter';

const INPUT = 'w-full rounded-lg border border-gray-300 dark:border-dark-text bg-white dark:bg-dark-surface p-2 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary';
const LABEL = 'mb-1 block text-sm font-medium text-gray-800 dark:text-dark-text';
const PLAIN = 'inline-flex items-center gap-1.5 rounded-lg bg-gray-200 dark:bg-dark-surface px-3 py-1.5 text-sm font-medium text-gray-800 dark:text-dark-text disabled:opacity-50';
const MAIN = 'inline-flex items-center gap-1.5 rounded-lg bg-primary dark:bg-dark-primary px-3 py-1.5 text-sm font-medium text-black disabled:opacity-50';
const SHOWN = 5;
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const money = (amount) => Number(amount).toFixed(2);

const EntryForm = ({ animal, onSave, onCancel, busy }) => {
    const { t } = useTranslation();
    const [form, setForm] = useState({ kind: 'cost', amount: '', date: today(), description: '' });
    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
    const amount = Number(form.amount);
    return (
        <form className="mt-3 rounded-lg border border-gray-200 dark:border-dark-border p-3" onSubmit={(e) => { e.preventDefault(); onSave({ ...form, amount }); }}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block"><span className={LABEL}>{t('shared.kind')}</span>
                    <select value={form.kind} onChange={set('kind')} className={INPUT}><option value="cost">{t('shared.iPaid')}</option><option value="income">{t('shared.iReceived')}</option></select>
                </label>
                <label className="block"><span className={LABEL}>{t('shared.amount')}</span><input type="number" inputMode="decimal" min="0.01" step="0.01" required value={form.amount} onChange={set('amount')} className={INPUT} /></label>
                <label className="block"><span className={LABEL}>{t('shared.date')}</span><input type="date" required value={form.date} onChange={set('date')} className={INPUT} /></label>
            </div>
            <label className="mt-3 block"><span className={LABEL}>{t('shared.description')}</span><input value={form.description} onChange={set('description')} maxLength={500} className={INPUT} /></label>
            {amount > 0 && <p className="mt-2 text-sm text-gray-700 dark:text-dark-text-secondary">{t('shared.split')} {animal.owners.map((o) => `${o.isMe ? t('shared.you') : o.name || t('ownership.gone')} ${money(amount * o.percent / 100)}`).join(' · ')}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className={MAIN}>{t('shared.save')}</button>
                <button type="button" onClick={onCancel} className={PLAIN}>{t('ownership.cancel')}</button>
            </div>
        </form>
    );
};

const SharedAnimalsPage = ({ onViewAnimal }) => {
    const { t } = useTranslation();
    const [animals, setAnimals] = useState(null);
    const [error, setError] = useState('');
    const [problem, setProblem] = useState(null); // { id, text }: what went wrong with one animal
    const [adding, setAdding] = useState(null);
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const { data } = await apiClient.get('/shared-animals');
            setAnimals(Array.isArray(data) ? data : []);
            setError('');
        } catch (e) {
            setError(e.response?.data?.message || t('shared.loadFailed'));
        }
    }, [t]);
    useEffect(() => { load(); }, [load]);

    const send = async (id, path, body) => {
        setBusy(true);
        setProblem(null);
        try {
            await apiClient.post(`/shared-animals/${path}`, body || {});
            setAdding(null);
            await load();
        } catch (e) {
            setProblem({ id, text: e.response?.data?.message || t('ownership.failed') });
        } finally {
            setBusy(false);
        }
    };
    const nameOf = (person) => (person ? (person.isMe ? t('shared.you') : person.name) : t('ownership.gone'));
    const entryTitle = (e) => {
        if (e.kind === 'payment') return t('shared.paymentLine', { from: nameOf(e.by), to: nameOf(e.to) });
        return t(e.kind === 'cost' ? 'shared.costLine' : e.isSale ? 'shared.saleLine' : 'shared.incomeLine', { name: nameOf(e.by) });
    };

    const card = (animal) => {
        const shown = open === animal.id_public ? animal.entries : animal.entries.slice(0, SHOWN);
        return (
            <li key={animal.id_public} className="rounded-xl border border-gray-200 dark:border-dark-border p-3 sm:p-4">
                <div className="flex flex-wrap items-center gap-3">
                    {animal.imageUrl && <img src={animal.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />}
                    <div className="min-w-0 flex-1 basis-40">
                        {animal.active
                            ? <button type="button" onClick={() => onViewAnimal({ id_public: animal.id_public })} className="text-left font-semibold text-gray-900 dark:text-dark-text underline break-words">{animal.name || animal.id_public}</button>
                            : <span className="font-semibold text-gray-900 dark:text-dark-text break-words">{animal.name || animal.id_public}</span>}
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{animal.active
                            ? animal.owners.map((o) => `${nameOf(o)} ${o.percent}%${o.isManager ? ` (${t('shared.manager')})` : ''}`).join(' · ')
                            : t('shared.ended')}</p>
                    </div>
                    {animal.active && adding !== animal.id_public && <button type="button" onClick={() => { setAdding(animal.id_public); setProblem(null); }} className={PLAIN}><Plus size={14} /> {t('shared.addEntry')}</button>}
                </div>

                <div className="mt-3 space-y-2">
                    {animal.balances.map((b) => (
                        <div key={b.with?.id_public || 'gone'} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-gray-100 dark:bg-dark-surface px-3 py-2 text-sm text-gray-900 dark:text-dark-text">
                            <span className="min-w-0 flex-1 basis-48 font-medium">{t(b.owedToMe ? 'shared.owesYou' : 'shared.youOwe', { name: nameOf(b.with), amount: money(b.amount) })}</span>
                            {b.owedToMe && b.with && <button type="button" disabled={busy} className={MAIN}
                                onClick={() => window.confirm(t('shared.confirmSettle', { name: b.with.name, amount: money(b.amount) })) && send(animal.id_public, `${animal.id_public}/settle`, { with: b.with.id_public })}><Check size={14} /> {t('shared.settle')}</button>}
                        </div>
                    ))}
                    {animal.balances.length === 0 && animal.entries.length > 0 && <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('shared.even')}</p>}
                </div>

                {adding === animal.id_public && <EntryForm animal={animal} busy={busy} onCancel={() => setAdding(null)} onSave={(body) => send(animal.id_public, `${animal.id_public}/entries`, body)} />}
                {problem?.id === animal.id_public && <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{problem.text}</p>}

                {shown.length > 0 && (
                    <ul className="mt-3 divide-y divide-gray-100 dark:divide-dark-border text-sm">
                        {shown.map((e) => (
                            <li key={e._id} className="flex items-start gap-3 py-2">
                                <span className="w-20 flex-shrink-0 text-gray-600 dark:text-dark-text-secondary">{formatDate(e.date)}</span>
                                <span className="min-w-0 flex-1 text-gray-900 dark:text-dark-text">{entryTitle(e)}
                                    {e.description && <span className="block break-words text-gray-600 dark:text-dark-text-secondary">{e.description}</span>}
                                    {e.kind !== 'payment' && <span className="block text-gray-600 dark:text-dark-text-secondary">{t('shared.yourPart', { percent: e.myPercent, amount: money(e.amount * e.myPercent / 100) })}</span>}
                                </span>
                                <span className="tabular-nums font-medium text-gray-900 dark:text-dark-text">{money(e.amount)}</span>
                                {e.canRemove ? <button type="button" disabled={busy} aria-label={t('shared.remove')} title={t('shared.remove')} onClick={() => window.confirm(t('shared.confirmRemove')) && send(animal.id_public, `entries/${e._id}/remove`)} className="p-1 text-gray-500 dark:text-dark-text-secondary hover:text-red-600"><Trash2 size={14} /></button> : <span className="w-[22px]" />}
                            </li>
                        ))}
                    </ul>
                )}
                {animal.entries.length > SHOWN && open !== animal.id_public && <button type="button" onClick={() => setOpen(animal.id_public)} className="mt-1 text-sm font-medium underline text-gray-800 dark:text-dark-text">{t('shared.showAll', { total: animal.entries.length })}</button>}
            </li>
        );
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-dark-card-bg rounded-xl shadow-lg">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2 flex items-center gap-2">
                {t('nav.sharedAnimals')}
                <InfoButton title={t('nav.sharedAnimals')} lessonId="shared-animals"><p>{t('shared.info')}</p></InfoButton>
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary mb-4">{t('shared.intro')}</p>
            {error && (
                <div className="py-8 text-center">
                    <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>
                    <button type="button" onClick={load} className={`mt-3 ${PLAIN}`}>{t('shared.tryAgain')}</button>
                </div>
            )}
            {!animals && !error && <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gray-400" /></div>}
            {animals?.length === 0 && !error && <p className="py-8 text-center text-gray-600 dark:text-dark-text-secondary">{t('shared.empty')}</p>}
            {animals?.length > 0 && <ul className="space-y-4">{[...animals].sort((a, b) => b.active - a.active).map(card)}</ul>}
        </div>
    );
};

export default SharedAnimalsPage;
