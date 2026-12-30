import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { SUPPORTED_LANGUAGES } from '../../i18n';

export const INPUT = 'w-full rounded-lg border border-gray-300 dark:border-dark-text bg-white dark:bg-dark-surface p-2 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary';
export const LABEL = 'mb-1 block text-sm font-medium text-gray-800 dark:text-dark-text';
export const PLAIN = 'inline-flex items-center gap-1.5 rounded-lg bg-gray-200 dark:bg-dark-surface px-3 py-1.5 text-sm font-medium text-gray-800 dark:text-dark-text disabled:opacity-50';
export const MAIN = 'inline-flex items-center gap-1.5 rounded-lg bg-primary dark:bg-dark-primary px-3 py-1.5 text-sm font-medium text-black disabled:opacity-50';

/** An empty contract, in the language of the app. */
export const newTerms = (language) => {
    const lang = String(language || 'en').slice(0, 2);
    return { language: SUPPORTED_LANGUAGES.some((l) => l.code === lang) ? lang : 'en', clauses: [], extra: '', currency: localStorage.getItem('budgetCurrency') || 'USD' };
};
export const isFilled = (terms) => terms.clauses.length > 0 || terms.extra.trim() !== '';

/** { templates, clauses, examples, currencies }, or null while loading; `error` when that failed. */
export const useContractOptions = () => {
    const [options, setOptions] = useState(null);
    const [error, setError] = useState(false);
    useEffect(() => {
        let active = true;
        apiClient.get('/contracts/templates').then(({ data }) => { if (active) setOptions(data); }).catch(() => { if (active) setError(true); });
        return () => { active = false; };
    }, []);
    return { options, error, setTemplates: (templates) => setOptions((prev) => ({ ...prev, templates })) };
};

/** Chooses what goes in a contract: start from a template, tick agreements, add own words. */
const ContractTerms = ({ options, error, value, onChange, showCurrency }) => {
    const { t } = useTranslation();
    if (error) return <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{t('contracts.loadFailed')}</p>;
    if (!options) return <Loader2 size={20} className="animate-spin text-gray-400" />;
    const { templates, clauses, examples, currencies } = options;
    const set = (change) => onChange({ ...value, ...change });
    // Of the agreements about breeding only one can be true.
    const toggle = ({ key, group }) => set({ clauses: value.clauses.includes(key)
        ? value.clauses.filter((k) => k !== key)
        : [...value.clauses.filter((k) => !group || clauses.find((c) => c.key === k)?.group !== group), key] });
    const start = (id) => {
        const own = templates.find((template) => template._id === id);
        if (own) set({ language: own.language, clauses: own.clauses, extra: own.extra });
        else if (examples[id]) set({ clauses: examples[id] });
    };
    return (
        <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block"><span className={LABEL}>{t('contracts.startWith')}</span>
                    <select value="" onChange={(e) => start(e.target.value)} className={INPUT}>
                        <option value="">{t('contracts.choose')}</option>
                        {templates.map((template) => <option key={template._id} value={template._id}>{template.name}</option>)}
                        <option value="pet">{t('contracts.examplePet')}</option>
                        <option value="breeder">{t('contracts.exampleBreeder')}</option>
                    </select>
                </label>
                <label className="block"><span className={LABEL}>{t('contracts.language')}</span>
                    <select value={value.language} onChange={(e) => set({ language: e.target.value })} className={INPUT}>
                        {SUPPORTED_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                    </select>
                </label>
                {showCurrency && (
                    <label className="block"><span className={LABEL}>{t('contracts.currency')}</span>
                        <select value={value.currency} onChange={(e) => set({ currency: e.target.value })} className={INPUT}>
                            {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </label>
                )}
            </div>
            <fieldset>
                <legend className={LABEL}>{t('contracts.agreements')}</legend>
                <div className="divide-y divide-gray-200 dark:divide-dark-border rounded-lg border border-gray-200 dark:border-dark-border">
                    {clauses.map((clause) => (
                        <label key={clause.key} className="flex cursor-pointer items-start gap-3 px-3 py-2 text-gray-800 dark:text-dark-text">
                            <input type="checkbox" checked={value.clauses.includes(clause.key)} onChange={() => toggle(clause)} className="mt-1 h-4 w-4 flex-shrink-0 rounded" />
                            <span>{clause.texts[value.language]}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <label className="block"><span className={LABEL}>{t('contracts.extra')}</span>
                <textarea value={value.extra} onChange={(e) => set({ extra: e.target.value })} rows={3} maxLength={5000} placeholder={t('contracts.extraPlaceholder')} className={INPUT} />
            </label>
            <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('contracts.noAdvice')}</p>
        </div>
    );
};

export default ContractTerms;
