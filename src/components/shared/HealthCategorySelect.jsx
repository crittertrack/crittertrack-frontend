import React from 'react';
import { useTranslation } from 'react-i18next';
import { categoriesFor } from '../../utils/healthCategories';

/** Choice list for the kind of condition or the reason of death. `kind` is 'condition' or 'death'. */
const HealthCategorySelect = ({ kind, status, value, onChange, placeholder, className = '', ...rest }) => {
    const { t } = useTranslation();
    const options = categoriesFor(kind, status);
    return (
        <select
            value={options.includes(value) ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            className={`py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text ${className}`}
            {...rest}
        >
            <option value="">{placeholder || t('healthCategories.choose')}</option>
            {options.map((c) => <option key={c} value={c}>{t(`healthCategories.${c}`)}</option>)}
        </select>
    );
};

export default HealthCategorySelect;
