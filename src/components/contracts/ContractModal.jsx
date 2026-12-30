import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Check, FileText, Loader2, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDate } from '../../utils/dateFormatter';
import { downloadBlob } from '../../utils/nativeDownload';
import { contractFacts, generateContractPdf } from '../../utils/contractPdf';
import { MAIN, PLAIN } from './ContractTerms';

const STATUS = {
    open: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200',
    agreed: 'bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-200',
    ended: 'bg-gray-200 text-gray-800 dark:bg-dark-surface dark:text-dark-text',
    void: 'bg-gray-200 text-gray-800 dark:bg-dark-surface dark:text-dark-text',
};
export const ContractStatus = ({ contract }) => {
    const { t } = useTranslation();
    return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS[contract.status]}`}>{t(contract.status === 'open' && contract.to.isMe ? 'contracts.status.answer' : `contracts.status.${contract.status}`)}</span>;
};

/** Reads one contract. The new owner answers here: agreeing also accepts the animal. */
const ContractModal = ({ id, onClose, onAnswered }) => {
    const { t, i18n } = useTranslation();
    const [contract, setContract] = useState(null);
    const [error, setError] = useState('');
    const [read, setRead] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let active = true;
        apiClient.get(`/contracts/${id}`).then(({ data }) => { if (active) setContract(data); })
            .catch((e) => { if (active) setError(e.response?.data?.message || t('contracts.loadFailed')); });
        return () => { active = false; };
    }, [id, t]);
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, [onClose]);

    const answer = async (path, body, done) => {
        setBusy(true);
        setError('');
        try {
            await apiClient.post(`/transfers/${contract.transferId}/${path}`, body);
            window.dispatchEvent(new Event('animals-changed'));
            window.dispatchEvent(new Event('notifications-changed'));
            onAnswered?.(done, path === 'accept');
            onClose();
        } catch (e) {
            setError(e.response?.data?.message || t('ownership.failed'));
            setBusy(false);
        }
    };
    const refuse = () => window.confirm(t('contracts.confirmRefuse', { name: contract.animal.name })) && answer('decline', {}, t('contracts.refused'));
    const savePdf = async () => {
        setBusy(true);
        setError('');
        try {
            const { blob, filename } = await generateContractPdf(contract);
            await downloadBlob(blob, filename);
        } catch (e) {
            console.error('Making the contract PDF failed:', e);
            setError(t('contracts.pdfFailed'));
        } finally {
            setBusy(false);
        }
    };
    const answers = contract?.status === 'open' && contract.to.isMe;
    const row = (label, value) => (
        <div key={label} className="flex flex-wrap gap-x-3"><dt className="w-32 flex-shrink-0 text-gray-600 dark:text-dark-text-secondary">{label}</dt><dd className="min-w-0 flex-1 basis-40 break-words font-medium">{value}</dd></div>
    );

    return createPortal(
        <div className="fixed inset-0 z-[700] flex items-center justify-center bg-black/60 p-3" onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
            <div role="dialog" aria-modal="true" aria-label={t('contracts.contract')} className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-xl bg-white dark:bg-dark-card-bg text-sm text-gray-900 dark:text-dark-text shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-gray-200 dark:border-dark-border p-4">
                    <h2 className="flex flex-wrap items-center gap-2 text-xl font-bold"><FileText size={20} /> {t('contracts.contract')} {contract && <ContractStatus contract={contract} />}</h2>
                    <button type="button" onClick={onClose} disabled={busy} aria-label={t('common.close')} className="p-1 text-gray-600 dark:text-dark-text-secondary"><X size={22} /></button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto p-4">
                    {!contract && !error && <div className="flex justify-center py-10"><Loader2 size={28} className="animate-spin text-gray-400" /></div>}
                    {contract && (
                        <>
                            <dl className="space-y-1">
                                {row(t('contracts.previousOwner'), contract.from.name)}
                                {row(t('contracts.newOwner'), contract.to.name)}
                                {contractFacts(contract, t, i18n.language).map(([label, value]) => row(label, value))}
                                {row(t('contracts.madeOn'), formatDate(contract.createdAt))}
                                {contract.agreedAt && row(t('contracts.agreedOn'), new Date(contract.agreedAt).toLocaleString(i18n.language, { dateStyle: 'long', timeStyle: 'short' }))}
                                {contract.status === 'ended' && row(t('contracts.endedOn'), formatDate(contract.endedAt))}
                            </dl>
                            <div lang={contract.language}>
                                <h3 className="mb-2 font-semibold">{t('contracts.agreements')}</h3>
                                {contract.clauses.length > 0 && <ol className="list-decimal space-y-1.5 pl-5">{contract.clauses.map((clause) => <li key={clause.key}>{clause.text}</li>)}</ol>}
                                {contract.extra && <p className="mt-3 whitespace-pre-wrap break-words">{contract.extra}</p>}
                            </div>
                        </>
                    )}
                    {error && <p role="alert" className="font-medium text-red-700 dark:text-red-300">{error}</p>}
                </div>
                {contract && (
                    <div className="space-y-3 border-t border-gray-200 dark:border-dark-border p-4">
                        {answers && (
                            <>
                                <label className="flex cursor-pointer items-start gap-3">
                                    <input type="checkbox" checked={read} onChange={(e) => setRead(e.target.checked)} className="mt-0.5 h-5 w-5 flex-shrink-0 rounded" />
                                    <span className="font-medium">{t('contracts.iRead')}</span>
                                </label>
                                <p className="text-gray-600 dark:text-dark-text-secondary">{t('contracts.answerInfo')}</p>
                            </>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {answers && <button type="button" disabled={busy || !read} onClick={() => answer('accept', { contractId: contract._id }, t('contracts.accepted', { name: contract.animal.name }))} className={MAIN}><Check size={14} /> {t('contracts.agreeAndAccept')}</button>}
                            {answers && <button type="button" disabled={busy} onClick={refuse} className={PLAIN}><X size={14} /> {t('contracts.refuse')}</button>}
                            <button type="button" disabled={busy} onClick={savePdf} className={`${PLAIN} ml-auto`}><FileText size={14} /> {t('contracts.savePdf')}</button>
                        </div>
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
};

export default ContractModal;
