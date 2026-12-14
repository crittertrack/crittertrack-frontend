import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarInformation = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Information
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Keeping & Care Guidelines, Adoption Policies, FAQ
                </p>
            </div>

            <div className="w-full max-w-2xl grid md:grid-cols-2 gap-6 text-gray-700 dark:text-dark-text-secondary">
                <div>
                    <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mb-4">
                        Keeping & Care Guidelines
                    </h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>Proper housing requirements for fancy mice</li>
                        <li>Balanced diet and nutrition guidelines</li>
                        <li>Regular health monitoring and veterinary care</li>
                        <li>Exercise and enrichment recommendations</li>
                    </ul>
                </div>
                <div>
                    <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mb-4">
                        Adoption Policies
                    </h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>Application process for adoption</li>
                        <li>Home environment requirements</li>
                        <li>Adoption fees and policies</li>
                        <li>Follow-up support and guidance</li>
                    </ul>
                </div>
                <div>
                    <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mb-4">
                        FAQ
                    </h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>Common questions about fancy mouse care</li>
                        <li>Breeding practices and policies</li>
                        <li>Adoption process questions</li>
                        <li>Contact information and visiting</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default MorningstarInformation;