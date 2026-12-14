import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarLitters = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Litters
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Planned and past litters from our breeding program
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    Our litters are planned with careful consideration of genetics, health, and temperament. Each litter is socialised from birth and we ensure proper homes are found for all youngsters.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Upcoming Litters
                </h2>
                <ul className="list-disc list-inside space-y-2">
                    <li>Expected December 2024 - Agouti variety</li>
                    <li>Expected January 2025 - Black variety</li>
                    <li>Expected February 2025 - Blue variety</li>
                </ul>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Past Litters
                </h2>
                <p>
                    All our past litters have gone to loving homes with approved adopters. We maintain contact with previous customers and provide ongoing support.
                </p>
            </div>
        </div>
    );
};

export default MorningstarLitters;