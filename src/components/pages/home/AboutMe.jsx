
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AboutMe() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">

          {/* Main content and image */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">

            {/* Left column: Introduction and Genetics */}

            <div>
              <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary transition-colors flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
              </nav>

              <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-5">
                {t('homePages.aboutMe.title')}
              </h1>

              <div className="space-y-5 text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base">

                <p>
                  {t('homePages.aboutMe.intro')}
                </p>

                <p>
                  {t('homePages.aboutMe.centralPrinciple')}{' '}
                  <strong className="text-gray-800 dark:text-dark-text">
                    {t('homePages.aboutMe.healthFirst')}
                  </strong>{' '}
                  {t('homePages.aboutMe.belief')}
                </p>

                {/* Genetics and research */}

                <section className="pt-2 space-y-4">

                  <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">
                    {t('homePages.aboutMe.geneticsTitle')}
                  </h2>

                  <p>
                    {t('homePages.aboutMe.geneticsParagraphIntro')}{' '}
                    <a
                      href="https://www.boekscout.nl/shop2/boek/9789465285009"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#D27096] font-bold hover:underline transition-colors"
                    >
                      {t('homePages.aboutMe.geneticsBookLink')}
                    </a>
                    {t('homePages.aboutMe.geneticsParagraphOutro')}
                  </p>

                </section>

              </div>
            </div>

            {/* Right column: Image */}

            <div className="flex justify-center md:pt-12">
              <img
                src="/images/aboutme-image.png"
                alt={t('homePages.aboutMeAlt')}
                className="w-full max-w-xs h-auto object-contain rounded-xl"
              />
            </div>

          </div>

          {/* Sharing Knowledge - Full width */}

          <section className="mt-8 space-y-4 text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base">

            <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">
              {t('homePages.aboutMe.sharingTitle')}
            </h2>

            <p>
              {t('homePages.aboutMe.sharingParagraph1')}
            </p>

            <p>
              {t('homePages.aboutMe.sharingParagraph2')}
            </p>

          </section>

          {/* About the mousery */}

          <section className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">

            <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text mb-4">
              {t('homePages.aboutMe.mouseryTitle')}
            </h2>

            <p className="text-sm sm:text-base text-gray-700 dark:text-dark-text-secondary leading-7 mb-5">
              {t('homePages.aboutMe.location')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="bg-page-bg dark:bg-dark-bg rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-dark-text-secondary mb-2">
                  {t('homePages.aboutMe.qualification')}
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-dark-text">
                  {t('homePages.aboutMe.mbo')}
                </p>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  {t('homePages.aboutMe.belsluithouders')}
                </p>
              </div>

              <div className="bg-page-bg dark:bg-dark-bg rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-dark-text-secondary mb-2">
                  {t('homePages.aboutMe.breederRegistration')}
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-dark-text">
                  {t('homePages.aboutMe.ubn')}
                </p>
              </div>

            </div>

          </section>

          {/* Closing */}

          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base italic">
              {t('homePages.aboutMe.closing')}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
