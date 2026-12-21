import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function IntroducingMice() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <nav className="mb-3">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <span>←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
            {t('homePages.introducingMice.title')}
          </h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            {t('homePages.introducingMice.subtitle')}
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2">
            <li>{t('homePages.introducingMice.quarantine')}</li>
            <li>{t('homePages.introducingMice.slowIntro')}</li>
            <li>{t('homePages.introducingMice.monitor')}</li>
            <li>{t('homePages.introducingMice.hidingSpots')}</li>
            <li>{t('homePages.introducingMice.neutering')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}