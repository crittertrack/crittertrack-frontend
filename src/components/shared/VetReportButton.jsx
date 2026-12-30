import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Loader2, X } from 'lucide-react';
import { buildVetReport, vetReportSections } from '../../utils/vetReportContent';
import { generateVetReportPdf } from '../../utils/vetReportPdf';
import { downloadBlob } from '../../utils/nativeDownload';

const VetReportDialog = ({ animal, onClose }) => {
    const { t } = useTranslation();
    const sections = useMemo(() => vetReportSections(animal), [animal]);
    // Allergies and medication are on even when empty: "none recorded" is useful to a vet.
    const [chosen, setChosen] = useState(() => sections.filter(({ key, count }) => count > 0 || ['allergies', 'medications'].includes(key)).map(({ key }) => key));
    const [question, setQuestion] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const toggle = (key) => setChosen((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    const save = async () => {
        setBusy(true);
        setError('');
        try {
            const { blob, filename } = await generateVetReportPdf(buildVetReport({ animal, chosen, question }));
            await downloadBlob(blob, filename);
            onClose();
        } catch (err) {
            console.error('Making the overview for the vet failed:', err);
            setError(t('vetReport.failed'));
            setBusy(false);
        }
    };

    return createPortal(
        <div className="fixed inset-0 bg-black/60 z-[700] flex items-center justify-center p-3" onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
            <div role="dialog" aria-modal="true" aria-labelledby="vet-report-title" className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 id="vet-report-title" className="text-lg font-bold text-gray-800 dark:text-dark-text">{t('vetReport.button')}</h3>
                    <button type="button" onClick={onClose} disabled={busy} aria-label={t('common.close')} className="p-1 text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text"><X size={20} /></button>
                </div>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('vetReport.intro')}</p>
                <fieldset className="space-y-1">
                    <legend className="text-sm font-semibold text-gray-800 dark:text-dark-text mb-1">{t('vetReport.choose')}</legend>
                    {sections.map(({ key, title, count }) => (
                        <label key={key} className="flex items-center gap-2 py-1 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer">
                            <input type="checkbox" checked={chosen.includes(key)} onChange={() => toggle(key)} className="rounded" />
                            <span className="flex-1">{title}</span>
                            <span className="text-xs text-gray-500 dark:text-dark-text-muted">{count || t('vetReport.none')}</span>
                        </label>
                    ))}
                </fieldset>
                <label className="block text-sm font-semibold text-gray-800 dark:text-dark-text">
                    {t('vetReport.question')}
                    <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} maxLength={2000} placeholder={t('vetReport.questionPlaceholder')}
                        className="mt-1 w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm font-normal bg-white dark:bg-dark-surface text-gray-800 dark:text-dark-text" />
                </label>
                <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('vetReport.privacy')}</p>
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                <button type="button" onClick={save} disabled={busy} className="w-full px-4 py-2 bg-primary dark:bg-dark-primary hover:bg-primary/80 text-black font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                    {busy ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
                    {t('vetReport.save')}
                </button>
            </div>
        </div>,
        document.body,
    );
};

const VetReportButton = ({ animal }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg text-sm font-semibold transition flex items-center gap-2">
                <FileText size={18} />
                {t('vetReport.button')}
            </button>
            {open && <VetReportDialog animal={animal} onClose={() => setOpen(false)} />}
        </>
    );
};

export default VetReportButton;
