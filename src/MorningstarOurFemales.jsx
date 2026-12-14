import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarOurFemales = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Breeding Females
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Our breeding program carefully selects females for health and temperament
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    Our breeding females are the foundation of our program. Selected for excellent health, outstanding temperaments, and desirable coat traits, each female contributes to the genetic diversity and quality of our lines.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Current Breeding Females
                </h2>
                <ul className="list-disc list-inside space-y-2">
                    <li>Female Agouti - Mother of multiple successful litters</li>
                    <li>Female Black - Excellent type and conformation</li>
                    <li>Female Lilac - Rare colour line contributor</li>
                </ul>
            </div>
        </div>
    );
};

export default MorningstarOurFemales;