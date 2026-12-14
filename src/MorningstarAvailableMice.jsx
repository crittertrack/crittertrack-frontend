import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarAvailableMice = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Available Mice
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Available youngsters for adoption
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    Currently available mice from our breeding program. Each mouse is health-checked, socialised, and ready for their new home.
                </p>
                <p>
                    Please contact us for current availability and adoption information.
                </p>
            </div>
        </div>
    );
};

export default MorningstarAvailableMice;