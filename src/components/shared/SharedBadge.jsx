import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users } from 'lucide-react';

/** "Shared", on an animal that belongs to more than one person. */
const SharedBadge = ({ animal, className = '' }) => {
    const { t } = useTranslation();
    if (!animal?.coOwners?.length) return null;
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold font-sans whitespace-nowrap bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200 ${className}`}>
            <Users size={12} className="flex-shrink-0" /> {t('shared.badge')}
        </span>
    );
};

export default SharedBadge;
