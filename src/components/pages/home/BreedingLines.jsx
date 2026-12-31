import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

function MouseHistory({ sections }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-7">
      {sections.map((section, index) => (
        <div key={section.label}>
          <div className="flex items-start gap-3 mb-4">
            <div className="w-7 h-7 shrink-0 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold">
              {index + 1}
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-dark-text">
                {section.label}
              </h4>
              <p className="text-sm text-gray-500 dark:text-dark-text-secondary mt-1">
                {section.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pl-10">
            {section.mice.map((mouse) => (
              <div key={mouse.name} className="min-w-0">
                {mouse.image ? (
                  <img
                    src={`/images/${mouse.image}`}
                    alt={mouse.name}
                    className="w-full aspect-square object-cover rounded-lg"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full aspect-square rounded-lg bg-gray-100 dark:bg-dark-surface flex items-center justify-center text-xs text-gray-400">
                    {t('homePages.breedingLines.noPhoto')}
                  </div>
                )}
                <p className="text-sm font-semibold text-gray-800 dark:text-dark-text mt-2">
                  {mouse.name}
                </p>
                {mouse.note && (
                  <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                    {mouse.note}
                  </p>
                )}
              </div>
            ))}
          </div>

          {index !== sections.length - 1 && (
            <div className="border-b border-gray-200 dark:border-dark-border mt-7" />
          )}
        </div>
      ))}
    </div>
  );
}

function ProjectSection({
  number,
  title,
  subtitle,
  image,
  imageAlt,
  direction,
  history,
  reverse = false,
}) {
  const { t } = useTranslation();
  return (
    <section className="mb-12 last:mb-0">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-sm font-bold text-primary tracking-widest">
          {number}
        </span>
        <div className="h-px flex-1 bg-gray-200 dark:bg-dark-border" />
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center mb-8 ${
          reverse ? 'md:[&>div:first-child]:order-2' : ''
        }`}
      >
        <div>
          <h2 className="text-xl sm:text-2xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-2">
            {title}
          </h2>
          <p className="text-sm font-medium text-primary mb-4">
            {subtitle}
          </p>
          <img
            src={`/images/${image}`}
            alt={imageAlt}
            className="w-full aspect-[4/3] object-cover rounded-xl shadow-sm"
            loading="lazy"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">
            {t('homePages.breedingLines.direction')}
          </h3>
          <div className="text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-3">
            {direction}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-dark-surface rounded-xl p-4 sm:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">
            {t('homePages.breedingLines.backgroundHeading')}
          </h3>
          <p className="text-sm text-gray-500 dark:text-dark-text-secondary mt-1">
            {t('homePages.breedingLines.backgroundSubtitle')}
          </p>
        </div>
        <MouseHistory sections={history} />
      </div>
    </section>
  );
}

export default function BreedingLines() {
  const { t } = useTranslation();

  const merleHistory = [
    {
      label: t('homePages.breedingLines.history.merle.founders.label'),
      description: t('homePages.breedingLines.history.merle.founders.description'),
      mice: [
        { name: 'RVE Baco', image: 'merle-founder-baco.jpg' },
        { name: 'RVE Mimi', image: 'merle-founder-mimi.jpg' },
      ],
    },
    {
      label: t('homePages.breedingLines.history.merle.introductions.label'),
      description: t('homePages.breedingLines.history.merle.introductions.description'),
      mice: [
        { name: 'TnS Emiko', image: 'merle-introduction-emiko.jpg' },
        { name: 'MM Ambrosia', image: 'merle-introduction-ambrosia.jpg' },
        { name: 'TnS Black Belle', image: 'merle-introduction-black-belle.jpg' },
        { name: 'CWR Melano', image: 'merle-introduction-melano.jpg' },
      ],
    },
  ];

  const redHistory = [
    {
      label: t('homePages.breedingLines.history.redRosette.founders.label'),
      description: t('homePages.breedingLines.history.redRosette.founders.description'),
      mice: [
        { name: 'RVE Scar', image: 'red-rosette-founder-scar.jpg' },
        { name: 'PvK Emma', image: 'red-rosette-founder-emma.jpg' },
      ],
    },
    {
      label: t('homePages.breedingLines.history.redRosette.additions.label'),
      description: t('homePages.breedingLines.history.redRosette.additions.description'),
      mice: [
        { name: 'PvK Loki', image: 'red-rosette-addition-loki.jpg' },
        { name: 'FF Amelie', image: 'red-rosette-addition-amelie.jpg' },
        { name: 'MM Sundae', image: 'red-rosette-sundae.jpg' },
      ],
    },
    {
      label: t('homePages.breedingLines.history.redRosette.revival.label'),
      description: t('homePages.breedingLines.history.redRosette.revival.description'),
      mice: [
        { name: 'CWR Favilla', image: 'red-rosette-revival-favilla.jpg', note: t('homePages.breedingLines.history.notes.legacy') },
        { name: 'DM Kristoff', image: 'red-rosette-revival-kristoff.jpg', note: t('homePages.breedingLines.history.notes.newRedLine') },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">
          <nav className="mb-5">
            <NavLink to="/" className="text-sm text-gray-500 hover:text-primary py-2.5 -my-2.5 flex items-center gap-1 transition-colors">
              <ArrowLeft size={16} />
              {t('homePages.breedingLines.backToHome')}
            </NavLink>
          </nav>

          <header className="mb-10">
            <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-4">
              {t('homePages.breedingLines.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
              {t('homePages.breedingLines.intro')}
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.breedingLines.intro2')}
            </p>
          </header>

          <ProjectSection
            number="01"
            title={t('homePages.breedingLines.merle.title')}
            subtitle={t('homePages.breedingLines.merle.subtitle')}
            image="merle-showcase.jpg"
            imageAlt={t('homePages.breedingLines.merle.imageAlt')}
            direction={
              <>
                <p>{t('homePages.breedingLines.merle.direction.1')}</p>
                <p>{t('homePages.breedingLines.merle.direction.2')}</p>
                <p>{t('homePages.breedingLines.merle.direction.3')}</p>
              </>
            }
            history={merleHistory}
          />

          <div className="border-t border-gray-200 dark:border-dark-border my-10" />

          <ProjectSection
            number="02"
            title={t('homePages.breedingLines.redRosette.title')}
            subtitle={t('homePages.breedingLines.redRosette.subtitle')}
            image="red-rosette-showcase.jpg"
            imageAlt={t('homePages.breedingLines.redRosette.imageAlt')}
            reverse
            direction={
              <>
                <p>{t('homePages.breedingLines.redRosette.direction.1')}</p>
                <p>{t('homePages.breedingLines.redRosette.direction.2')}</p>
                <p>{t('homePages.breedingLines.redRosette.direction.3')}</p>
                <p>{t('homePages.breedingLines.redRosette.direction.4')}</p>
              </>
            }
            history={redHistory}
          />

          <div className="border-t border-gray-200 dark:border-dark-border pt-8 mt-10">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.breedingLines.ongoing')}
            </h3>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.breedingLines.ongoingText')}
            </p>
          </div>

          <div className="mt-8">
            <NavLink to="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-75 transition-opacity">
              <ArrowLeft size={16} />
              {t('homePages.breedingLines.backToHome')}
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}
