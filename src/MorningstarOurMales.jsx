import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarOurMales = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Breeding Males
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Our breeding program carefully selects males to maintain genetic diversity
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    We select breeding males based on health, temperament, and genetic diversity to ensure the continued improvement of our mouse lines. Each male is evaluated for conformation, coat quality, and temperament before being included in our breeding program.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Current Breeding Males
                </h2>
                <ul className="list-disc list-inside space-y-2">
                    <li>Male Agouti - Born 2023, proven temperament</li>
                    <li>Male Black - Lineage champion genetics</li>
                    <li>Male Blue - Rare colour line</li>
                </ul>
            </div>
        </div>
    );
};

export default MorningstarOurMales;