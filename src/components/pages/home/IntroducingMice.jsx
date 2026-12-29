import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

const strong = { strong: <strong /> };

export default function IntroducingMice() {
  const { t } = useTranslation();
  const [openStages, setOpenStages] = useState({});
  const toggleStage = (number) => setOpenStages((current) => ({ ...current, [number]: !current[number] }));

  const stages = [
    {
      number: '01', title: t('homePages.introducingMice.stages.01.title'), image: '/images/introducing-mice-preparation.jpg', imageAlt: t('homePages.introducingMice.stages.01.imageAlt'),
      summary: t('homePages.introducingMice.stages.01.summary'),
      content: <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.01.neutralTitle')}</h3>
        <p className="mb-4"><Trans i18nKey="homePages.introducingMice.stages.01.neutralText" t={t} components={strong} /></p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.01.suppliesTitle')}</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><Trans i18nKey="homePages.introducingMice.stages.01.bedding" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.01.food" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.01.water" t={t} components={strong} /></li>
        </ul>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.01.furnishingsTitle')}</h3>
        <p className="mb-3">{t('homePages.introducingMice.stages.01.furnishingsText')}</p>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><Trans i18nKey="homePages.introducingMice.stages.01.openItem" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.01.multipleItem" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.01.singleItem" t={t} components={strong} /></li>
        </ul>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.01.timeTitle')}</h3>
        <p>{t('homePages.introducingMice.stages.01.timeText')}</p>
      </>,
    },
    {
      number: '02', title: t('homePages.introducingMice.stages.02.title'), image: '/images/introducing-mice-step-1.jpg', imageAlt: t('homePages.introducingMice.stages.02.imageAlt'),
      summary: t('homePages.introducingMice.stages.02.summary'),
      content: <>
        <p className="mb-4">{t('homePages.introducingMice.stages.02.start')}</p>
        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.02.noFurnishingsTitle')}</h3>
          <p><Trans i18nKey="homePages.introducingMice.stages.02.noFurnishingsText" t={t} components={strong} /></p>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.behaviourTitle')}</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><Trans i18nKey="homePages.introducingMice.stages.02.chasing" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.02.foodStealing" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.02.mounting" t={t} components={strong} /></li>
          <li><Trans i18nKey="homePages.introducingMice.stages.02.squeaking" t={t} components={strong} /></li>
        </ul>
        <p className="mb-5"><Trans i18nKey="homePages.introducingMice.stages.02.limits" t={t} components={strong} /></p>
        <div className="rounded-xl border border-red-300/70 dark:border-red-900/70 bg-red-50/60 dark:bg-red-950/20 p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.02.interveneTitle')}</h3>
          <ul className="list-disc pl-5 space-y-2">
            <li><Trans i18nKey="homePages.introducingMice.stages.02.blood" t={t} components={strong} /></li>
            <li><Trans i18nKey="homePages.introducingMice.stages.02.attacks" t={t} components={strong} /></li>
            <li><Trans i18nKey="homePages.introducingMice.stages.02.targeting" t={t} components={strong} /></li>
            <li><Trans i18nKey="homePages.introducingMice.stages.02.ballFighting" t={t} components={strong} /></li>
            <li><Trans i18nKey="homePages.introducingMice.stages.02.accessBlocked" t={t} components={strong} /></li>
          </ul>
          <p className="mt-3">{t('homePages.introducingMice.stages.02.guideline')}</p>
        </div>
        <p><Trans i18nKey="homePages.introducingMice.stages.02.stable" t={t} components={strong} /></p>
      </>,
    },
    {
      number: '03', title: t('homePages.introducingMice.stages.03.title'), image: '/images/introducing-mice-step-2.jpg', imageAlt: t('homePages.introducingMice.stages.03.imageAlt'),
      summary: t('homePages.introducingMice.stages.03.summary'),
      content: <>
        <p className="mb-4"><Trans i18nKey="homePages.introducingMice.stages.03.add" t={t} components={strong} /></p>
        <p className="mb-4">{t('homePages.introducingMice.stages.03.restart')}</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.behaviourTitle')}</h3>
        <p className="mb-3"><Trans i18nKey="homePages.introducingMice.stages.03.watch" t={t} components={strong} /></p>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>{t('homePages.introducingMice.stages.03.claims')}</li><li>{t('homePages.introducingMice.stages.03.chases')}</li><li>{t('homePages.introducingMice.stages.03.blocks')}</li>
        </ul>
        <p><Trans i18nKey="homePages.introducingMice.stages.03.next" t={t} components={strong} /></p>
      </>,
    },
    {
      number: '04', title: t('homePages.introducingMice.stages.04.title'), image: '/images/introducing-mice-step-3.jpg', imageAlt: t('homePages.introducingMice.stages.04.imageAlt'),
      summary: t('homePages.introducingMice.stages.04.summary'),
      content: <>
        <p className="mb-4"><Trans i18nKey="homePages.introducingMice.stages.04.add" t={t} components={strong} /></p>
        <p className="mb-4">{t('homePages.introducingMice.stabilityRestart')}</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.behaviourTitle')}</h3>
        <p className="mb-3">{t('homePages.introducingMice.stages.04.watch')}</p>
        <ul className="list-disc pl-5 space-y-2 mb-5"><li>{t('homePages.introducingMice.stages.04.claims')}</li><li>{t('homePages.introducingMice.stages.04.chases')}</li><li>{t('homePages.introducingMice.stages.04.blocks')}</li></ul>
        <p><Trans i18nKey="homePages.introducingMice.stages.04.next" t={t} components={strong} /></p>
      </>,
    },
    {
      number: '05', title: t('homePages.introducingMice.stages.05.title'), image: '/images/introducing-mice-step-4.jpg', imageAlt: t('homePages.introducingMice.stages.05.imageAlt'),
      summary: t('homePages.introducingMice.stages.05.summary'),
      content: <>
        <p className="mb-4"><Trans i18nKey="homePages.introducingMice.stages.05.add" t={t} components={strong} /></p>
        <p className="mb-4">{t('homePages.introducingMice.stabilityRestart')}</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.behaviourTitle')}</h3>
        <p className="mb-3">{t('homePages.introducingMice.stages.05.watch')}</p>
        <ul className="list-disc pl-5 space-y-2 mb-5"><li>{t('homePages.introducingMice.stages.05.claims')}</li><li>{t('homePages.introducingMice.stages.05.chases')}</li><li>{t('homePages.introducingMice.stages.05.blocks')}</li></ul>
        <p className="mb-4"><Trans i18nKey="homePages.introducingMice.stages.05.next" t={t} components={strong} /></p>
        <div className="rounded-xl bg-page-bg dark:bg-dark-bg p-4">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.05.adjustTitle')}</h3>
          <p className="mb-2">{t('homePages.introducingMice.stages.05.adjustItem')}</p>
          <p>{t('homePages.introducingMice.stages.05.adjustTime')}</p>
        </div>
      </>,
    },
    {
      number: '06', title: t('homePages.introducingMice.stages.06.title'), image: '/images/introducing-mice-step-5.jpg', imageAlt: t('homePages.introducingMice.stages.06.imageAlt'),
      summary: t('homePages.introducingMice.stages.06.summary'),
      content: <>
        <p className="mb-4">{t('homePages.introducingMice.stages.06.move')}</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.06.restartTitle')}</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>{t('homePages.introducingMice.stages.06.begin')}</li><li>{t('homePages.introducingMice.stages.06.follow')}</li><li>{t('homePages.introducingMice.stages.06.requirement')}</li><li>{t('homePages.introducingMice.stages.06.monitor')}</li>
        </ul>
        <p>{t('homePages.introducingMice.stages.06.newPhase')}</p>
      </>,
    },
    {
      number: '07', title: t('homePages.introducingMice.stages.07.title'), image: '/images/introducing-mice-aftercare.jpg', imageAlt: t('homePages.introducingMice.stages.07.imageAlt'),
      summary: t('homePages.introducingMice.stages.07.summary'),
      content: <>
        <p className="mb-4">{t('homePages.introducingMice.stages.07.complete')}</p>
        <p className="mb-5">{t('homePages.introducingMice.stages.07.observe')}</p>
        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.07.cleaningTitle')}</h3>
          <p>{t('homePages.introducingMice.stages.07.cleaningText')}</p>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.stages.07.firstCleansTitle')}</h3>
        <p>{t('homePages.introducingMice.stages.07.firstCleansText')}</p>
      </>,
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink to="/" className="text-sm text-gray-500 dark:text-dark-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1">
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-3">{t('homePages.introducingMice.title')}</h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">{t('homePages.introducingMice.intro')}</p>
          </header>
          <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-6">
            <h2 className="font-semibold text-gray-800 dark:text-dark-text mb-2">{t('homePages.introducingMice.noInterferenceTitle')}</h2>
            <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed">{t('homePages.introducingMice.noInterferenceText')}</p>
          </div>
          <div className="space-y-5">
            {stages.map((stage, index) => {
              const isOpen = Boolean(openStages[stage.number]);
              const imageFirst = index % 2 === 0;
              return (
                <section key={stage.number} className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm">
                  <div className={`grid grid-cols-1 md:grid-cols-2 ${imageFirst ? '' : 'md:[&>*:first-child]:order-2'}`}>
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img src={stage.image} alt={stage.imageAlt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">{stage.number}</span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">{stage.title}</h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">{stage.summary}</p>
                      </div>
                      <button type="button" onClick={() => toggleStage(stage.number)} className="mt-4 inline-flex items-center justify-between text-sm font-semibold text-primary hover:underline">
                        <span>{isOpen ? t('homePages.adoptionProcess.showLess') : t('homePages.adoptionProcess.readMore')}</span><span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                    </div>
                  </div>
                  {isOpen && <div className="border-t border-pink-50 dark:border-gray-700 p-5 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">{stage.content}</div>}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
