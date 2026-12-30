import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeftRight, Bell, Check, ChevronDown, ChevronUp, FileText, Receipt, RotateCcw, Users, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDate } from '../../utils/dateFormatter';
import ContractModal from '../contracts/ContractModal';
import useOwnership from '../../hooks/useOwnership';
import { amount, ownershipEvents } from '../../utils/ownershipEvents';

const BUTTON = 'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-50';
const PLAIN = `${BUTTON} bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text hover:bg-gray-300 dark:hover:bg-dark-surface-hover`;
const MAIN = `${BUTTON} bg-primary dark:bg-dark-primary text-black hover:bg-primary/90`;

/** Above the tabs of an animal: who has it, who made the profile, and the open request. Empty for an animal that never moved. */
const OwnershipCard = ({ animal, authToken, onMovedAway, onChangeShares, onOpenShared, sentTo }) => {
    const { t, i18n } = useTranslation();
    const ownership = useOwnership(animal, authToken);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null); // { text, error }
    const [open, setOpen] = useState(false);
    const [asking, setAsking] = useState(false);
    const [reason, setReason] = useState('');
    const [contractId, setContractId] = useState(null);

    if (!ownership) return null;
    const { maker, owner, pending, canRecall, owners = [] } = ownership;
    const events = ownershipEvents(ownership).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    if (!events.length && !pending && !canRecall && !owners.length) return null;
    const isOwner = owner?.isMe || owners.some((o) => o.isMe);
    const name = animal.name || animal.id_public;
    const personName = (person) => person?.name || t('ownership.gone');
    const meOrName = (person) => (person?.isMe ? t('shared.you') : personName(person));
    const list = new Intl.ListFormat(i18n.language, { type: 'conjunction' });

    const send = async (path, body, done, leaves) => {
        setBusy(true);
        setMessage(null);
        try {
            const { data } = await apiClient.post(`/transfers/${path}`, body || {});
            setMessage({ text: data?.waiting ? t('shared.agreedWaiting') : done });
            setAsking(false);
            setReason('');
            window.dispatchEvent(new Event('animals-changed'));
            window.dispatchEvent(new Event('notifications-changed'));
            if (leaves && !data?.waiting) onMovedAway?.();
        } catch (error) {
            setMessage({ error: true, text: error.response?.data?.message || t('ownership.failed') });
        } finally {
            setBusy(false);
        }
    };
    // A recall and a transfer take the animal away from every owner; a share only changes who owns how much.
    const agree = () => {
        const recall = pending.type === 'recall';
        const question = recall ? t('ownership.confirmGiveBack', { name, to: personName(pending.to) }) : t('shared.confirmMove', { name, to: personName(pending.to) });
        if (pending.type !== 'share' && !window.confirm(question)) return;
        send(`${pending._id}/accept`, null, t(recall ? 'ownership.givenBack' : 'shared.changed'), pending.type !== 'share');
    };
    const myShare = owners.find((o) => o.isMe);
    const giveBackShare = () => {
        if (window.confirm(t('shared.confirmGiveBack', { name, percent: myShare.percent, to: personName(ownership.shareBackTo) }))) send('share/return', { animalId_public: animal.id_public }, null, true);
    };
    const pendingText = () => {
        const object = (person) => (person?.isMe ? t('shared.youObject') : personName(person));
        const people = { name, from: object(pending.from), to: object(pending.to), asker: personName(pending.asker), percent: pending.percent };
        if (pending.type === 'share') return t('shared.pendingShare', people);
        if (pending.type === 'recall') return pending.requestedByMe ? t('ownership.askedBack', { name, person: personName(owner) }) : t('ownership.wantsBack', { name, person: people.asker });
        return pending.requestedByMe ? null : t('shared.pendingMove', people);
    };
    const waitsFor = pending && !pending.mustAnswer && (pending.waitingFor || []).filter((p) => !p?.isMe);

    return (
        <section aria-label={t('ownership.title')} className="m-3 sm:mx-6 rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-card-bg p-3 text-sm text-gray-700 dark:text-dark-text-secondary">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <ArrowLeftRight size={16} className="flex-shrink-0 text-gray-500 dark:text-dark-text-muted" />
                <p className="min-w-0 flex-1 basis-56">
                    {owners.length && isOwner ? t('shared.together')
                        : owner?.isMe
                        ? (maker?.isMe ? (events.some((e) => e.id.startsWith('transfer-')) ? t('ownership.back') : t('shared.onlyYou')) : t('ownership.received', { from: personName(ownership.returnTo), maker: personName(maker) }))
                        : t('ownership.livesWith', { name, owner: owners.length ? list.format(owners.map(personName)) : personName(owner) })}
                </p>
                {canRecall && !asking && (
                    <button type="button" onClick={() => { setAsking(true); setMessage(null); }} className={PLAIN}><RotateCcw size={14} /> {t('ownership.recall')}</button>
                )}
                {events.length > 0 && (
                    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex items-center gap-1 py-1.5 font-medium underline">
                        {t('ownership.history')} {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                )}
            </div>

            {owners.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-200 dark:border-dark-border pt-3">
                    <Users size={16} className="flex-shrink-0 text-gray-500 dark:text-dark-text-secondary" />
                    <p className="min-w-0 flex-1 basis-56 font-medium text-gray-900 dark:text-dark-text">{owners.map((o) => `${meOrName(o)} ${o.percent}%${o.isManager ? ` (${t('shared.manager')})` : ''}`).join(' · ')}</p>
                    {ownership.shareBackTo && !pending && <button type="button" disabled={busy} onClick={giveBackShare} className={PLAIN}><RotateCcw size={14} /> {t('shared.giveBack')}</button>}
                    {isOwner && onChangeShares && !pending && <button type="button" onClick={onChangeShares} className={PLAIN}>{t('shared.changeShares')}</button>}
                    {isOwner && onOpenShared && <button type="button" onClick={onOpenShared} className={PLAIN}><Receipt size={14} /> {t('shared.costs')}</button>}
                    {maker && !maker.isMe && isOwner && <p className="basis-full">{t('shared.makerSees', { maker: personName(maker) })}</p>}
                </div>
            )}

            {pending && (
                <div className="mt-3 border-t border-gray-200 dark:border-dark-border pt-3">
                    <p className="font-medium text-gray-900 dark:text-dark-text">{pendingText()} {waitsFor && waitsFor.length > 0 && (pending.type !== 'recall' || !pending.requestedByMe || waitsFor.length > 1 || owners.length > 0) && t('ownership.waiting', { person: list.format(waitsFor.map(personName)) })}</p>
                    {pending.price > 0 && <p className="mt-1">{t('ownership.price', { price: amount(pending.price) })}</p>}
                    {pending.notes && <p className="mt-1 whitespace-pre-wrap break-words">“{pending.notes}”</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                        {pending.requestedByMe ? (
                            <>
                                {pending.contractId && <button type="button" onClick={() => setContractId(pending.contractId)} className={PLAIN}><FileText size={14} /> {t('contracts.view')}</button>}
                                <button type="button" disabled={busy} onClick={() => send(`${pending._id}/withdraw`, null, t('ownership.withdrawn'))} className={PLAIN}><X size={14} /> {t('ownership.withdraw')}</button>
                                {pending.canRemind && <button type="button" disabled={busy} onClick={() => send(`${pending._id}/remind`, null, t('ownership.reminded'))} className={PLAIN}><Bell size={14} /> {t('ownership.remind')}</button>}
                            </>
                        ) : pending.mustAnswer && (
                            <>
                                {pending.contractId
                                    ? <button type="button" onClick={() => setContractId(pending.contractId)} className={MAIN}><FileText size={14} /> {t('contracts.read')}</button>
                                    : <button type="button" disabled={busy} onClick={agree} className={MAIN}><Check size={14} /> {t(pending.type === 'recall' ? 'ownership.agree' : 'shared.agree')}</button>}
                                <button type="button" disabled={busy} onClick={() => send(`${pending._id}/decline`, null, t(pending.type === 'share' ? 'shared.declined' : 'ownership.declined'))} className={PLAIN}><X size={14} /> {t('ownership.decline')}</button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {contractId && <ContractModal id={contractId} onClose={() => setContractId(null)} onAnswered={(text) => setMessage({ text })} />}

            {asking && canRecall && (
                <form className="mt-3 border-t border-gray-200 dark:border-dark-border pt-3" onSubmit={(e) => { e.preventDefault(); send('recall', { animalId_public: animal.id_public, notes: reason }, t('ownership.recallSent', { owner: personName(owner) })); }}>
                    <p>{t('ownership.recallInfo', { name, owner: personName(owner) })}</p>
                    <label className="mt-2 block">
                        <span className="mb-1 block font-medium text-gray-800 dark:text-dark-text">{t('ownership.reason')}</span>
                        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={2000} className="w-full rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card-bg p-2 text-gray-900 dark:text-dark-text" />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <button type="submit" disabled={busy} className={MAIN}>{t('ownership.sendRequest')}</button>
                        <button type="button" onClick={() => setAsking(false)} className={PLAIN}>{t('ownership.cancel')}</button>
                    </div>
                </form>
            )}

            {!message && sentTo && <p role="status" className="mt-2 font-medium text-green-700 dark:text-green-300">{t('ownership.recallSent', { owner: sentTo })}</p>}
            {message && <p role="status" className={`mt-2 font-medium ${message.error ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}>{message.text}</p>}

            {open && (
                <ol className="mt-3 space-y-2 border-t border-gray-200 dark:border-dark-border pt-3">
                    {events.map((event) => (
                        <li key={event.id} className="flex flex-wrap gap-x-3">
                            <span className="w-24 flex-shrink-0 text-gray-500 dark:text-dark-text-secondary">{event.date ? formatDate(event.date) : '–'}</span>
                            <span className="min-w-0 flex-1 basis-48">
                                <span className="font-medium text-gray-900 dark:text-dark-text">{event.title}</span>
                                {event.description && <span className="block break-words">{event.description}</span>}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
};

export default OwnershipCard;
