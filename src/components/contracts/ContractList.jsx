import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDate } from '../../utils/dateFormatter';
import ContractModal, { ContractStatus } from './ContractModal';

/** My contracts, or those about one animal. null while loading, 'failed' when that did not work. */
export const useContracts = (animalId) => {
    const [contracts, setContracts] = useState(null);
    const load = useCallback(() => {
        apiClient.get('/contracts', animalId ? { params: { animal: animalId } } : undefined).then(({ data }) => setContracts(Array.isArray(data) ? data : [])).catch(() => setContracts('failed'));
    }, [animalId]);
    useEffect(() => {
        load();
        window.addEventListener('animals-changed', load);
        return () => window.removeEventListener('animals-changed', load);
    }, [load]);
    return { contracts, reload: load };
};

/** Rows that open the contract. */
const ContractList = ({ contracts, showAnimal = true }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(null);
    return (
        <>
            <ul className="divide-y divide-gray-200 dark:divide-dark-border">
                {contracts.map((contract) => (
                    <li key={contract._id}>
                        <button type="button" onClick={() => setOpen(contract._id)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-1 py-2.5 text-left text-sm text-gray-900 dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface-hover">
                            <FileText size={16} className="flex-shrink-0 text-gray-500 dark:text-dark-text-secondary" />
                            <span className="min-w-0 flex-1 basis-48">
                                {showAnimal && <span className="block break-words font-medium">{contract.animal.name || contract.animalId_public}</span>}
                                <span className="block text-gray-600 dark:text-dark-text-secondary">{t(contract.from.isMe ? 'contracts.rowTo' : 'contracts.rowFrom', { name: contract.from.isMe ? contract.to.name : contract.from.name, date: formatDate(contract.agreedAt || contract.createdAt) })}</span>
                            </span>
                            <ContractStatus contract={contract} />
                        </button>
                    </li>
                ))}
            </ul>
            {open && <ContractModal id={open} onClose={() => setOpen(null)} />}
        </>
    );
};

/** On the "Records" tab of an animal: only there when I have a contract about it. */
export const AnimalContracts = ({ animal }) => {
    const { t } = useTranslation();
    const { contracts } = useContracts(animal.id_public);
    if (!Array.isArray(contracts) || !contracts.length) return null;
    return (
        <section className="rounded-lg border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg p-3 shadow-sm">
            <h3 className="mb-1 text-sm font-semibold text-gray-800 dark:text-dark-text">{t('nav.contracts')}</h3>
            <ContractList contracts={contracts} showAnimal={false} />
        </section>
    );
};

export default ContractList;
