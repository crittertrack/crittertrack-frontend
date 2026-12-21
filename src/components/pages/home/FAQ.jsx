import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function FAQ() {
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
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">{t('homePages.faq.title')}</h1>
          <div className="space-y-4">
            {[
              {
                q: t('homePages.faq.q1', { defaultValue: 'How old does a mouse need to be before it can be adopted?' }),
                a: t('homePages.faq.a1', { defaultValue: 'Mice are ready for adoption from about 6-8 weeks old.' })
              },
              {
                q: t('homePages.faq.q2', { defaultValue: 'Can I adopt just one mouse?' }),
                a: t('homePages.faq.a2', { defaultValue: 'Mice are social animals and are preferably adopted in pairs or small groups.' })
              },
              {
                q: t('homePages.faq.q3', { defaultValue: 'Do I need to sign an adoption agreement?' }),
                a: t('homePages.faq.a3', { defaultValue: 'Yes, every adoption comes with an adoption agreement.' })
              },
            ].map((item, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface">
                <h3 className="font-semibold text-gray-800 dark:text-dark-text">{item.q}</h3>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}