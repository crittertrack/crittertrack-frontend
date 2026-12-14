import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarAbout = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    For passion, love, &amp; star quality, in every little face!
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Mousery Morningstar is a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while prioritising health, temperament and responsible breeding. Every mouse is raised with care and attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.
                </p>
                <p>
                    Here, you'll find information about my mice, breeding lines, planned litters and available youngsters, as well as a little insight into the work and passion behind the mousery.
                </p>
                <p>
                    Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful little animals, you're very welcome here!
                </p>
                <p>
                    Thank you for visiting Mousery Morningstar!
                </p>
            </div>
        </div>
    );
};

export default MorningstarAbout;