import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Morningstar-specific not-found page.
// Rendered only on the mouserymorningstar.crittertrack.net hostname
// when a route does not match any Morningstar page.
// Never falls through to CritterTrack login or shell.
export default function MorningstarNotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6">
      <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 max-w-md text-center">
        <div className="text-red-500 mx-auto mb-4" aria-hidden="true">
          ↩️
        </div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">
          Page not found
        </h1>
        <p className="text-gray-600 dark:text-dark-text-secondary mb-6">
          The page you are looking for does not exist on Mousery Morningstar.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition"
        >
          Go to homepage
        </button>
      </div>
    </div>
  );
}