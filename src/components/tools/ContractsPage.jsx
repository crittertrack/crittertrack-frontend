import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Loader2, Pencil, Plus, Printer, Trash2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { downloadBlob } from '../../utils/nativeDownload';
import { varietyOf } from '../Litter/details/helpers';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { generateContractPdf } from '../../utils/contractPdf';
import InfoButton from '../shared/InfoButton';
import AnimalPicker from '../shared/AnimalPicker';
import ContractList, { useContracts } from '../contracts/ContractList';
import ContractTerms, { INPUT, LABEL, MAIN, PLAIN, isFilled, newTerms, useContractOptions } from '../contracts/ContractTerms';

const SHOWN = 20;
const BOX = 'rounded-xl border border-gray-200 dark:border-dark-border p-3 sm:p-4';
const HEADING = 'text-lg font-semibold text-gray-900 dark:text-dark-text';
const TEXT = 'text-sm text-gray-600 dark:text-dark-text-secondary';

const Problem = ({ children }) => (children ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{children}</p> : null);

const TemplateForm = ({ template, options, onSaved, onCancel }) => {
    const { t, i18n } = useTranslation();
    const [name, setName] = useState(template?.name || '');
    const [terms, setTerms] = useState(() => ({ ...newTerms(i18n.language), ...(template ? { language: template.language, clauses: template.clauses, extra: template.extra } : {}) }));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const save = async () => {
        setBusy(true);
        setError('');
        try {
            const { data } = await apiClient.post(`/contracts/templates${template ? `/${template._id}` : ''}`, { ...terms, name });
            onSaved(data);
        } catch (e) {
            setError(e.response?.data?.message || t('ownership.failed'));
            setBusy(false);
        }
    };
    return (
        <div className={`mt-3 space-y-3 ${BOX}`}>
            <label className="block"><span className={LABEL}>{t('contracts.templateName')}</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder={t('contracts.templateNameExample')} className={INPUT} /></label>
            <ContractTerms options={options} value={terms} onChange={setTerms} />
            <Problem>{error}</Problem>
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={save} disabled={busy || !name.trim() || !isFilled(terms)} className={MAIN}>{t('contracts.saveTemplate')}</button>
                <button type="button" onClick={onCancel} className={PLAIN}>{t('ownership.cancel')}</button>
            </div>
        </div>
    );
};

/** For a buyer without CritterTrack: the same contract as a PDF, with room to sign. Nothing is stored. */
const PaperForm = ({ options, error: optionsError, userProfile, onClose }) => {
    const { t, i18n } = useTranslation();
    const [animals, setAnimals] = useState(null);
    const [animal, setAnimal] = useState(null);
    const [picking, setPicking] = useState(true);
    const [from, setFrom] = useState(userProfile?.breederName || userProfile?.personalName || '');
    const [to, setTo] = useState('');
    const [price, setPrice] = useState('');
    const [terms, setTerms] = useState(() => newTerms(i18n.language));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        let active = true;
        apiClient.get('/animals', { params: { slim: true } }).then(({ data }) => { if (active) setAnimals((Array.isArray(data) ? data : []).filter((a) => !a.isViewOnly)); })
            .catch(() => { if (active) { setAnimals([]); setError(t('contracts.loadFailed')); } });
        return () => { active = false; };
    }, [t]);
    const save = async () => {
        setBusy(true);
        setError('');
        try {
            const { blob, filename } = await generateContractPdf({
                paper: true, language: terms.language, from: { name: from.trim() }, to: { name: to.trim() }, animalId_public: animal.id_public,
                animal: { name: formatAnimalDisplayName(animal), species: animal.species, gender: animal.gender, birthDate: animal.birthDate, variety: varietyOf(animal), microchipNumber: animal.microchipNumber },
                price: Number(price) || null, currency: terms.currency, createdAt: new Date(), extra: terms.extra.trim(),
                clauses: options.clauses.filter((c) => terms.clauses.includes(c.key)).map((c) => ({ key: c.key, text: c.texts[terms.language] })),
            });
            await downloadBlob(blob, filename);
        } catch (e) {
            console.error('Making the contract PDF failed:', e);
            setError(t('contracts.pdfFailed'));
        } finally {
            setBusy(false);
        }
    };
    return (
        <div className={`mt-3 space-y-3 ${BOX}`}>
            <p className={TEXT}>{t('contracts.paperInfo')}</p>
            <div>
                <span className={LABEL}>{t('contracts.animal')}</span>
                {animal && !picking && <button type="button" onClick={() => setPicking(true)} className={PLAIN}>{formatAnimalDisplayName(animal)} ({animal.id_public}) <Pencil size={14} /></button>}
                {picking && (animals ? <AnimalPicker animals={animals} onPick={(a) => { setAnimal(a); setPicking(false); }} onClose={() => setPicking(!animal)} /> : <Loader2 size={20} className="animate-spin text-gray-400" />)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block"><span className={LABEL}>{t('contracts.previousOwner')}</span><input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={100} className={INPUT} /></label>
                <label className="block"><span className={LABEL}>{t('contracts.newOwner')}</span><input value={to} onChange={(e) => setTo(e.target.value)} maxLength={100} className={INPUT} /></label>
                <label className="block"><span className={LABEL}>{t('contracts.price')}</span><input type="number" inputMode="decimal" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={INPUT} /></label>
            </div>
            <ContractTerms options={options} error={optionsError} value={terms} onChange={setTerms} showCurrency={Number(price) > 0} />
            <Problem>{error}</Problem>
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={save} disabled={busy || !options || !animal || !from.trim() || !to.trim() || !isFilled(terms)} className={MAIN}><FileText size={14} /> {t('contracts.makePdf')}</button>
                <button type="button" onClick={onClose} className={PLAIN}>{t('ownership.cancel')}</button>
            </div>
        </div>
    );
};

const ContractsPage = ({ userProfile }) => {
    const { t } = useTranslation();
    const { contracts, reload } = useContracts();
    const { options, error, setTemplates } = useContractOptions();
    const [editing, setEditing] = useState(null); // a template, or 'new'
    const [paper, setPaper] = useState(false);
    const [all, setAll] = useState(false);
    const [problem, setProblem] = useState('');

    const remove = async (template) => {
        if (!window.confirm(t('contracts.confirmRemove', { name: template.name }))) return;
        setProblem('');
        try {
            const { data } = await apiClient.post(`/contracts/templates/${template._id}/remove`, {});
            setTemplates(data);
        } catch (e) {
            setProblem(e.response?.data?.message || t('ownership.failed'));
        }
    };
    const saved = (templates) => { setTemplates(templates); setEditing(null); };
    const list = Array.isArray(contracts) ? contracts : [];
    // What waits for my answer comes first.
    const sorted = [...list].sort((a, b) => (b.status === 'open' && b.to.isMe) - (a.status === 'open' && a.to.isMe));

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 rounded-xl bg-white dark:bg-dark-card-bg p-4 sm:p-6 shadow-lg">
            <div>
                <h1 className="mb-2 flex items-center gap-2 text-2xl font-bold text-gray-800 dark:text-dark-text">
                    {t('nav.contracts')}
                    <InfoButton title={t('nav.contracts')} lessonId="contracts"><p>{t('contracts.info')}</p></InfoButton>
                </h1>
                <p className="text-gray-600 dark:text-dark-text-secondary">{t('contracts.intro')}</p>
            </div>

            <section>
                <h2 className={HEADING}>{t('contracts.mine')}</h2>
                {!contracts && <Loader2 size={24} className="my-6 animate-spin text-gray-400" />}
                {contracts === 'failed' && <div className="py-3"><Problem>{t('contracts.loadFailed')}</Problem><button type="button" onClick={reload} className={`mt-2 ${PLAIN}`}>{t('shared.tryAgain')}</button></div>}
                {Array.isArray(contracts) && !list.length && <p className={`mt-1 ${TEXT}`}>{t('contracts.empty')}</p>}
                {list.length > 0 && <ContractList contracts={all ? sorted : sorted.slice(0, SHOWN)} />}
                {list.length > SHOWN && !all && <button type="button" onClick={() => setAll(true)} className="mt-1 text-sm font-medium underline text-gray-800 dark:text-dark-text">{t('shared.showAll', { total: list.length })}</button>}
            </section>

            <section>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className={HEADING}>{t('contracts.templates')}</h2>
                    {options && !editing && <button type="button" onClick={() => setEditing('new')} className={PLAIN}><Plus size={14} /> {t('contracts.newTemplate')}</button>}
                </div>
                <p className={`mt-1 ${TEXT}`}>{t('contracts.templatesInfo')}</p>
                {error && <Problem>{t('contracts.loadFailed')}</Problem>}
                <Problem>{problem}</Problem>
                {editing && options && <TemplateForm key={editing._id || 'new'} template={editing === 'new' ? null : editing} options={options} onSaved={saved} onCancel={() => setEditing(null)} />}
                {options?.templates.length > 0 && (
                    <ul className="mt-2 divide-y divide-gray-200 dark:divide-dark-border">
                        {options.templates.map((template) => (
                            <li key={template._id} className="flex items-center gap-2 py-2 text-sm text-gray-900 dark:text-dark-text">
                                <span className="min-w-0 flex-1 break-words font-medium">{template.name}</span>
                                <button type="button" onClick={() => setEditing(template)} aria-label={t('contracts.editTemplate', { name: template.name })} title={t('contracts.editTemplate', { name: template.name })} className="p-2 text-gray-600 dark:text-dark-text-secondary"><Pencil size={16} /></button>
                                <button type="button" onClick={() => remove(template)} aria-label={t('contracts.removeTemplate', { name: template.name })} title={t('contracts.removeTemplate', { name: template.name })} className="p-2 text-gray-600 dark:text-dark-text-secondary hover:text-red-600"><Trash2 size={16} /></button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className={HEADING}>{t('contracts.paper')}</h2>
                    {!paper && <button type="button" onClick={() => setPaper(true)} className={PLAIN}><Printer size={14} /> {t('contracts.makePaper')}</button>}
                </div>
                {paper ? <PaperForm options={options} error={error} userProfile={userProfile} onClose={() => setPaper(false)} /> : <p className={`mt-1 ${TEXT}`}>{t('contracts.paperIntro')}</p>}
            </section>
        </div>
    );
};

export default ContractsPage;
