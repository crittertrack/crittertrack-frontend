import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarOurBreeding = () => {
    const { t } = useTranslation();

    const breedingLines = [
        {
            name: 'Sample Line 1',
            origins: 'Originated from European fancy mouse lines, contributed by various breeders',
            background: 'Wide variety of coat colours including Agouti, Black, and Blue',
            breedingFocus: 'Establishing healthy temperament and diverse colour patterns',
            development: 'Developed over 3 generations with selective breeding for type and colour'
        },
        {
            name: 'Sample Line 2',
            origins: 'Imported lines from Netherlands and Germany',
            background: 'Focus on specific colour varieties and genetic traits',
            breedingFocus: 'Preserving rare colour patterns while maintaining health',
            development: 'Established 2023, line stabilized after 5 generations'
        },
    ];

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Our Breeding
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Breeding Lines
                </p>
            </div>

            <div className="w-full max-w-2xl grid md:grid-cols-2 gap-6 text-gray-700 dark:text-dark-text-secondary">
                {breedingLines.map((line, index) => (
                    <div key={index} className="bg-white dark:bg-dark-card-bg rounded-lg p-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-3">
                            {line.name}
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-gray-600 dark:text-gray-300 text-sm">
                            <div>
                                <strong>Origins:</strong> {line.origins}
                            </div>
                            <div>
                                <strong>Background:</strong> {line.background}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-gray-600 dark:text-gray-300 text-sm">
                            <div>
                                <strong>Breeding focus:</strong> {line.breedingFocus}
                            </div>
                            <div>
                                <strong>Development:</strong> {line.development}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MorningstarOurBreeding;