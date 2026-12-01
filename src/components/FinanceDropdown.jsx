import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DollarSign, Package, ClipboardList } from 'lucide-react';

const FinanceDropdown = ({ onLinkClick }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleNavigate = (path) => {
        navigate(path);
        if (onLinkClick) {
            onLinkClick();
        }
    };

    return (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-dark-card-bg rounded-xl shadow-xl border border-gray-200 dark:border-dark-text-muted py-1 z-50">
            <button onClick={() => handleNavigate('/budget')} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                <DollarSign size={15} /> {t('nav.budget')}
            </button>
            <button onClick={() => handleNavigate('/supplies')} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                <Package size={15} /> {t('nav.supplies')}
            </button>
            <button onClick={() => handleNavigate('/reservations')} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                <ClipboardList size={15} /> {t('nav.reservations')}
            </button>
        </div>
    );
};

export default FinanceDropdown;