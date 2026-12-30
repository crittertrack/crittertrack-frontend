import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, X } from 'lucide-react';
import i18n from '../../i18n';
import { discardQueuedWrite, getLists } from '../../utils/offlineQueue';
import { refreshPages, resolveConflict, retryWrite, sendWaiting } from '../../utils/offlineSync';
import { formatDate } from '../../utils/dateFormatter';
import { serverMessage } from '../../utils/serverMessage';
import { shownId } from './NotSentBadge';

const fieldLabel = (field, t) => [`changeLog.fields.${field}`, `offline.fields.${field}`].filter((key) => i18n.exists(key)).map((key) => t(key))[0] || t('offline.otherField');

const valueText = (value, names, t) => {
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)) return t('offline.empty');
    if (typeof value === 'boolean') return t(value ? 'animalDetail.tabs.yes' : 'animalDetail.tabs.no');
    if (Array.isArray(value)) return value.some((entry) => entry && typeof entry === 'object') ? t('offline.items', { count: value.length }) : value.map((entry) => valueText(entry, names, t)).join(', ');
    if (typeof value === 'object') return Object.values(value).filter((entry) => entry && typeof entry !== 'object').join(' ') || t('offline.items', { count: Object.keys(value).length });
    if (names[value]) return names[value];
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return formatDate(value) || String(value);
    return t(`animalList.${String(value).toLowerCase()}`, { defaultValue: String(value) });
};

const button = 'px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-50';
const PRIMARY = `${button} bg-primary dark:bg-dark-primary text-black dark:text-dark-text`;
const SECONDARY = `${button} border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary`;

const Title = ({ item, t }) => (
    <p className="text-sm font-semibold text-gray-800 dark:text-dark-text break-words">
        {t(`offline.what.${item.kind}_${item.type}`)}{shownId(item.name) ? `: ${item.name}` : ''}
        <span className="block text-xs font-normal text-gray-500 dark:text-dark-text-muted">
            {formatDate(item.timestamp)} {new Date(item.timestamp).toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })}
        </span>
    </p>
);

const Conflict = ({ item, names, busy, act, t }) => {
    const [choices, setChoices] = useState({});
    if (item.kind === 'delete') {
        return (
            <div className="space-y-3">
                <Title item={item} t={t} />
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('offline.deleteQuestion')}</p>
                <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} className={SECONDARY} onClick={() => act(() => resolveConflict(item, { remove: true }))}>{t('offline.deleteAnyway')}</button>
                    <button type="button" disabled={busy} className={PRIMARY} onClick={() => act(() => resolveConflict(item, { remove: false }))}>{t('offline.keepIt')}</button>
                </div>
            </div>
        );
    }
    const fields = item.conflicts.filter(({ field }) => field !== 'photoUrl' || !item.conflicts.some((other) => other.field === 'imageUrl'));
    const save = () => act(() => resolveConflict(item, { ...choices, photoUrl: choices.imageUrl || choices.photoUrl }));
    return (
        <div className="space-y-3">
            <Title item={item} t={t} />
            {fields.map((conflict) => (
                <fieldset key={conflict.field}>
                    <legend className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{fieldLabel(conflict.field, t)}</legend>
                    <div className="grid grid-cols-2 gap-2">
                        {['mine', 'theirs'].map((side) => (
                            <label key={side} className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer min-w-0 text-sm text-gray-800 dark:text-dark-text ${choices[conflict.field] === side ? 'border-primary dark:border-dark-primary bg-primary/20 dark:bg-dark-primary/20' : 'border-gray-200 dark:border-dark-border'}`}>
                                <input type="radio" name={`${item.id}-${conflict.field}`} checked={choices[conflict.field] === side} disabled={busy} onChange={() => setChoices((prev) => ({ ...prev, [conflict.field]: side }))} className="mt-1 flex-shrink-0" />
                                <span className="min-w-0 break-words">
                                    <span className="block text-xs text-gray-500 dark:text-dark-text-muted">{t(`offline.${side}`)}</span>
                                    {['imageUrl', 'photoUrl'].includes(conflict.field) && conflict[side]
                                        ? <img src={conflict[side]} alt="" className="w-16 h-16 object-cover rounded" /> : valueText(conflict[side], names, t)}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            ))}
            <button type="button" disabled={busy || fields.some(({ field }) => !choices[field])} className={PRIMARY} onClick={save}>{t('offline.keep')}</button>
        </div>
    );
};

const Section = ({ title, intro, children }) => (
    <section className="space-y-2">
        <h3 className="text-sm font-bold text-gray-800 dark:text-dark-text">{title}</h3>
        {intro && <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{intro}</p>}
        <ul className="space-y-2">{children}</ul>
    </section>
);
const Row = ({ children }) => <li className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">{children}</li>;

/** Everything that was not sent yet: what needs a choice, what was refused, and what is just waiting. */
const SyncCentre = ({ queue, onClose }) => {
    const { t } = useTranslation();
    const [busy, setBusy] = useState(false);
    const [names, setNames] = useState({});
    const conflicts = queue.filter(({ status }) => status === 'conflict');
    const failed = queue.filter(({ status }) => status === 'failed');
    const waiting = queue.filter(({ status }) => !status);

    useEffect(() => {
        let current = true;
        getLists().then(({ animals = [], enclosures = [] }) => {
            if (current) setNames(Object.fromEntries([...animals.map((animal) => [animal.id_public, animal.name]), ...enclosures.map((enclosure) => [enclosure._id, enclosure.name])]));
        });
        return () => { current = false; };
    }, []);
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const act = async (action) => {
        setBusy(true);
        try { await action(); } finally { setBusy(false); }
    };
    const discard = (item) => {
        if (window.confirm(t(item.kind === 'create' && Object.keys(item.temp || {}).length ? 'offline.discardConfirmNew' : 'offline.discardConfirm'))) act(() => discardQueuedWrite(item.id).then(refreshPages).then(sendWaiting));
    };

    return (
        <div className="fixed inset-0 z-[10000] bg-black/50 flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label={t('offline.title')} onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-dark-card-bg w-full sm:max-w-lg max-h-[90vh] rounded-t-2xl sm:rounded-2xl flex flex-col">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-dark-border">
                    <h2 className="flex-1 text-base font-bold text-gray-800 dark:text-dark-text">{t('offline.title')}</h2>
                    {busy && <Loader2 size={18} className="animate-spin text-gray-500 dark:text-dark-text-muted" />}
                    <button type="button" onClick={onClose} aria-label={t('common.close')} className="p-1 text-gray-500 dark:text-dark-text-muted"><X size={20} /></button>
                </div>
                <div className="overflow-y-auto p-4 space-y-5" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
                    {!queue.length && <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('offline.nothing')}</p>}
                    {conflicts.length > 0 && (
                        <Section title={t('offline.choose')} intro={t('offline.chooseIntro')}>
                            {conflicts.map((item) => <Row key={item.id}><Conflict item={item} names={names} busy={busy} act={act} t={t} /></Row>)}
                        </Section>
                    )}
                    {failed.length > 0 && (
                        <Section title={t('offline.refused')} intro={t('offline.refusedIntro')}>
                            {failed.map((item) => (
                                <Row key={item.id}>
                                    <Title item={item} t={t} />
                                    {item.message && <p className="mt-1 text-sm text-red-700 dark:text-red-300 break-words">{serverMessage(item.message, item.code)}</p>}
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <button type="button" disabled={busy} className={PRIMARY} onClick={() => act(() => retryWrite(item, { addAnyway: item.duplicate }))}>{t(item.duplicate ? 'offline.addAnyway' : 'offline.retry')}</button>
                                        <button type="button" disabled={busy} className={SECONDARY} onClick={() => discard(item)}>{t('offline.discard')}</button>
                                    </div>
                                </Row>
                            ))}
                        </Section>
                    )}
                    {waiting.length > 0 && (
                        <Section title={t('offline.waiting')} intro={t('offline.intro')}>
                            {waiting.map((item) => (
                                <Row key={item.id}>
                                    <div className="flex items-start justify-between gap-2">
                                        <Title item={item} t={t} />
                                        <button type="button" disabled={busy} className="text-sm underline text-gray-600 dark:text-dark-text-secondary whitespace-nowrap" onClick={() => discard(item)}>{t('offline.discard')}</button>
                                    </div>
                                </Row>
                            ))}
                        </Section>
                    )}
                    {waiting.length > 0 && <button type="button" disabled={busy} className={PRIMARY} onClick={() => act(sendWaiting)}>{t('offline.sendNow')}</button>}
                </div>
            </div>
        </div>
    );
};

export default SyncCentre;
