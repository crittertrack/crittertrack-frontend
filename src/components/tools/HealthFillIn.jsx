import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { formatDate } from '../../utils/dateFormatter';
import HealthCategorySelect from '../shared/HealthCategorySelect';

const PAGE = 25;
const BLOCKS = ['Deceased', 'Culled', 'condition'];
const blockOf = (item) => (item.kind === 'condition' ? 'condition' : item.status);
const BUTTON = 'px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-sm font-medium disabled:opacity-50';

/** Items with the same text together, the largest group first. */
export const groupByText = (items) => {
    const groups = new Map();
    for (const item of items) {
        const key = item.text.trim().toLowerCase();
        if (!key) continue;
        if (!groups.has(key)) groups.set(key, { key, text: item.text.trim(), suggestion: item.suggestion, items: [] });
        groups.get(key).items.push(item);
    }
    return [...groups.values()].sort((a, b) => b.items.length - a.items.length);
};

/** Fills in missing reasons of death and kinds of condition, for several animals at once. */
const HealthFillIn = ({ line, species, onSaved }) => {
    const { t } = useTranslation();
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let current = true;
        apiClient.get('/pedigree/line-report/health-todo', { params: { line, species } })
            .then((res) => { if (current) setData(res.data); })
            .catch((err) => { if (current) setError(err.response?.data?.message || t('lineReport.failed')); });
        return () => { current = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [line, species]);

    const save = async (items, category) => {
        setSaving(true);
        setError('');
        try {
            await apiClient.post('/pedigree/line-report/health-reasons', {
                kind: items[0].kind, category, ids: [...new Set(items.map((i) => i.id_public))],
                ...(items[0].kind === 'condition' && { texts: [...new Set(items.map((i) => i.text))] }),
            });
            setData((prev) => ({ ...prev, items: prev.items.filter((i) => !items.includes(i)) }));
            onSaved?.();
        } catch (err) {
            setError(err.response?.data?.message || t('lineReport.health.fill.failed'));
        } finally {
            setSaving(false);
        }
    };

    if (!data) return error ? <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p> : <Loader2 size={24} className="mt-3 animate-spin text-gray-400" />;
    return (
        <div className="mt-3 p-3 sm:p-4 border border-gray-200 dark:border-dark-border rounded-lg space-y-6">
            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {data.items.length === 0 && <p className="text-sm text-gray-800 dark:text-dark-text">{t('lineReport.health.fill.done')}</p>}
            {BLOCKS.map((block) => {
                const items = data.items.filter((i) => blockOf(i) === block);
                return items.length > 0 && <Block key={block} block={block} items={items} animals={data.animals} saving={saving} onSave={save} />;
            })}
        </div>
    );
};

const Block = ({ block, items, animals, saving, onSave }) => {
    const { t } = useTranslation();
    const groups = useMemo(() => groupByText(items), [items]);
    const empty = useMemo(() => items.filter((i) => !i.text.trim()), [items]);
    const [chosen, setChosen] = useState({}); // by text
    const [ticked, setTicked] = useState(() => new Set());
    const [reason, setReason] = useState('');
    const [groupLimit, setGroupLimit] = useState(PAGE);
    const [limit, setLimit] = useState(PAGE);
    const kind = block === 'condition' ? 'condition' : 'death';
    const name = (id) => (animals[id] ? formatAnimalDisplayName(animals[id]) : id);
    const selected = empty.filter((i) => ticked.has(i.id_public));
    const toggle = (id) => setTicked((prev) => { const next = new Set(prev); if (!next.delete(id)) next.add(id); return next; });
    const more = (show) => <button type="button" onClick={show} className="mt-2 text-sm font-medium underline text-gray-700 dark:text-dark-text">{t('lineReport.health.fill.more')}</button>;

    return (
        <div>
            <h3 className="font-semibold text-gray-800 dark:text-dark-text">{t(`lineReport.health.fill.${block}`)}</h3>
            {groups.length > 0 && (
                <>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('lineReport.health.fill.withText')}</p>
                    <ul className="mt-2 divide-y divide-gray-100 dark:divide-dark-border">
                        {groups.slice(0, groupLimit).map((g) => {
                            const value = chosen[g.key] ?? g.suggestion ?? '';
                            return (
                                <li key={g.key} className="py-2 flex flex-wrap items-center gap-2 text-sm text-gray-800 dark:text-dark-text">
                                    <span className="flex-1 min-w-[10rem] break-words">
                                        “{g.text}” <span className="text-gray-600 dark:text-dark-text-secondary">· {g.items.length === 1 ? name(g.items[0].id_public) : t('lineReport.health.fill.animals', { count: g.items.length })}</span>
                                    </span>
                                    <HealthCategorySelect kind={kind} status={block} value={value} onChange={(v) => setChosen((prev) => ({ ...prev, [g.key]: v }))} aria-label={g.text} className="flex-1 sm:flex-none min-w-[9rem]" />
                                    <button type="button" disabled={!value || saving} onClick={() => onSave(g.items, value)} className={BUTTON}>{t('lineReport.health.fill.save')}</button>
                                </li>
                            );
                        })}
                    </ul>
                    {groups.length > groupLimit && more(() => setGroupLimit((n) => n + PAGE))}
                </>
            )}
            {empty.length > 0 && (
                <div className={groups.length > 0 ? 'mt-4' : ''}>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('lineReport.health.fill.withoutText')}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <HealthCategorySelect kind={kind} status={block} value={reason} onChange={setReason} aria-label={t('healthCategories.choose')} className="flex-1 sm:flex-none min-w-[9rem]" />
                        <button type="button" disabled={!reason || !selected.length || saving} onClick={() => onSave(selected, reason)} className={BUTTON}>{t('lineReport.health.fill.saveMany', { count: selected.length })}</button>
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-dark-text">
                        <input type="checkbox" checked={selected.length === empty.length} onChange={() => setTicked(new Set(selected.length === empty.length ? [] : empty.map((i) => i.id_public)))} />
                        {t('lineReport.health.fill.all', { number: empty.length })}
                    </label>
                    <ul className="mt-1 sm:columns-2 text-sm text-gray-800 dark:text-dark-text">
                        {empty.slice(0, limit).map((i) => (
                            <li key={i.id_public} className="break-inside-avoid">
                                <label className="flex items-start gap-2 py-1">
                                    <input type="checkbox" className="mt-1" checked={ticked.has(i.id_public)} onChange={() => toggle(i.id_public)} />
                                    <span className="min-w-0 break-words">{name(i.id_public)}{i.deceasedDate && <span className="whitespace-nowrap text-gray-600 dark:text-dark-text-secondary"> · {formatDate(i.deceasedDate)}</span>}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                    {empty.length > limit && more(() => setLimit((n) => n + PAGE * 4))}
                </div>
            )}
        </div>
    );
};

export default HealthFillIn;
