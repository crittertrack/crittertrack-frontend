import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarAvailableAdoption = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Available for Adoption
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Mice ready for their forever homes
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    We currently have fancy mice available for adoption. Each mouse has been health-checked, socialised, and is ready for a new home.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Available Mice
                </h2>
                <ul className="list-disc list-inside space-y-2">
                    <li>Male Agouti - Friendly, active, approx. 8 weeks old</li>
                    <li>Female Black - Calm, handled regularly, approx. 8 weeks old</li>
                    <li>Male Blue - Rare colour, confident personality</li>
                </ul>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Adoption Process
                </h2>
                <ol className="list-decimal list-inside space-y-2">
                    <li>Submit adoption application</li>
                    <li>Phone/ video interview</li>
                    <li>Home check assessment</li>
                    <li>Adoption fee and contract</li>
                    <li>Take home your new mouse!</li>
                </ol>
            </div>
        </div>
    );
};

export default MorningstarAvailableAdoption;