import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search } from 'lucide-react';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

const MAX_CHOICES = 50;

/** Searchable list of animals. Stays open after a choice, so several animals can be picked in a row. */
const AnimalPicker = ({ animals, onPick, onClose }) => {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const words = query.trim().toLowerCase();
    const matches = animals.filter((a) => `${formatAnimalDisplayName(a)} ${a.id_public} ${a.species || ''}`.toLowerCase().includes(words));
    return (
        <div className="mb-3 p-3 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-lg">
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('shows.searchAnimal')} aria-label={t('shows.searchAnimal')} className="w-full p-2 pl-8 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                </div>
                <button type="button" onClick={onClose} className="px-3 py-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg dark:text-dark-text">{t('shows.done')}</button>
            </div>
            <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-gray-200 dark:divide-dark-border">
                {matches.slice(0, MAX_CHOICES).map((a) => (
                    <button key={a.id_public} type="button" onClick={() => onPick(a)} className="w-full flex items-center gap-2 text-left px-2 py-2 text-sm hover:bg-gray-100 dark:hover:bg-dark-surface-hover dark:text-dark-text">
                        <Plus size={14} className="flex-shrink-0 text-gray-400" />
                        <span className="min-w-0 break-words">{formatAnimalDisplayName(a)} <span className="text-gray-500 dark:text-dark-text-muted">{[a.id_public, getLocalizedSpeciesName(a.species)].filter(Boolean).join(' · ')}</span></span>
                    </button>
                ))}
                {matches.length === 0 && <p className="py-3 text-sm text-gray-500 dark:text-dark-text-muted">{t('shows.noAnimalsFound')}</p>}
                {matches.length > MAX_CHOICES && <p className="py-2 text-xs text-gray-500 dark:text-dark-text-muted">{t('shows.moreAnimals', { count: MAX_CHOICES })}</p>}
            </div>
        </div>
    );
};

export default AnimalPicker;
