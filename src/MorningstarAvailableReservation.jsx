import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarAvailableReservation = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Available for Reservation
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Reserve a mouse before it's available for adoption
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    Want to secure a mouse from an upcoming litter? You can now reserve a place. Reservations are taken on a first-come, first-served basis.
                </p>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    How It Works
                </h2>
                <ol className="list-decimal list-inside space-y-2">
                    <li>Contact us to express interest in a future litter</li>
                    <li>Pay reservation deposit to secure your place</li>
                    <li>We'll notify you when litter is born</li>
                    <li>Select your preferred mouse from the litter</li>
                    <li>Complete adoption process when ready</li>
                </ol>
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mt-6 mb-4">
                    Reservation Terms
                </h2>
                <ul className="list-disc list-inside space-y-2">
                    <li>Deposits are refundable if litter doesn't materialize</li>
                    <li>Reservations must be confirmed within 48 hours of notification</li>
                    <li>Remaining balance due when mouse is ready for adoption</li>
                    <li>We prioritise responsible, approved homes</li>
                </ul>
            </div>
        </div>
    );
};

export default MorningstarAvailableReservation;