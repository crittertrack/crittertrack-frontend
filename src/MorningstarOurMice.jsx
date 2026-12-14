import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarOurMice = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Our Mice
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Breeding Males, Breeding Females, and Litters
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    Our breeding program focuses on producing healthy, well-socialised fancy mice with excellent temperaments and beautiful coat colours and patterns.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Breeding Males
                </h2>
                <p>
                    We carefully select breeding males to maintain genetic diversity while preserving desirable traits and colours.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-4 mb-4">
                    Breeding Females
                </h2>
                <p>
                    Our breeding females are chosen for their health, temperament, and contribution to our established breeding lines.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-4">
                    Litters
                </h2>
                <p>
                    Planned litters are carefully managed to ensure healthy development and socialisation from birth.
                </p>
            </div>
        </div>
    );
};

export default MorningstarOurMice;