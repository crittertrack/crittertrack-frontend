import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

// Texts live in the locale files under homePages.careGuidelines.sections.<key>.
// Blocks ending in "Title" are headings, "table" is the group size table, the rest are paragraphs.
const SECTIONS = [
  {
    number: '01',
    key: 'housing',
    image: '/images/care-housing.jpg',
    blocks: ['groupSizesTitle', 'groupSizesText', 'table', 'biggerTitle', 'biggerText', 'balanceText'],
  },
  {
    number: '02',
    key: 'bedding',
    image: '/images/care-bedding-enrichment.jpg',
    blocks: ['suitableTitle', 'suitableText', 'hayText', 'avoidTitle', 'avoidText', 'furnishingsTitle', 'furnishingsText'],
  },
  {
    number: '03',
    key: 'food',
    image: '/images/care-food.jpg',
    blocks: ['approachTitle', 'varietyText', 'pelletsText', 'scatterText', 'choiceText'],
  },
  {
    number: '04',
    key: 'water',
    image: '/images/care-water.jpg',
    blocks: ['bottlesText', 'bowlsText'],
  },
  {
    number: '05',
    key: 'temperature',
    image: '/images/care-temperature.jpg',
    blocks: ['stabilityText', 'placementText'],
  },
  {
    number: '06',
    key: 'social',
    image: '/images/care-social.jpg',
    blocks: ['groupsText', 'introductionsText'],
  },
  {
    number: '07',
    key: 'cleaning',
    image: '/images/care-cleaning.jpg',
    blocks: ['checksText', 'scentText', 'routineText'],
  },
  {
    number: '08',
    key: 'health',
    image: '/images/care-health.jpg',
    blocks: ['skinTitle', 'skinText', 'tumoursTitle', 'tumoursText', 'tumourCausesText', 'lumpsText', 'respiratoryTitle', 'respiratoryText', 'disclaimerText'],
  },
  {
    number: '09',
    key: 'handling',
    image: '/images/care-handling.jpg',
    blocks: ['approachText', 'rewardsText', 'pickingUpText'],
  },
  {
    number: '10',
    key: 'breeding',
    image: '/images/care-breeding-expectations.jpg',
    blocks: ['malesTitle', 'separationText', 'planText', 'responsibilityText'],
  },
];

const GROUP_SIZES = [
  { size: '60 × 40 cm', average: 4.8, range: '3–7' },
  { size: '80 × 50 cm', average: 8, range: '6–10' },
  { size: '100 × 50 cm', average: 10, range: '8–12' },
  { size: '120 × 50 cm', average: 12, range: '10–14' },
];

const RICH_TEXT = {
  strong: <strong />,
  introLink: (
    <NavLink
      to="/introducing-mice"
      className="text-primary underline hover:text-primary/90 transition"
    />
  ),
};

function GroupSizeTable() {
  const { t, i18n } = useTranslation();

  return (
    <div className="overflow-x-auto mb-4">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            <th className="py-2 pr-4 font-semibold">{t('homePages.careGuidelines.table.size')}</th>
            <th className="py-2 pr-4 font-semibold">{t('homePages.careGuidelines.table.average')}</th>
            <th className="py-2 font-semibold">{t('homePages.careGuidelines.table.group')}</th>
          </tr>
        </thead>
        <tbody>
          {GROUP_SIZES.map(({ size, average, range }) => (
            <tr
              key={size}
              className="border-b border-gray-100 dark:border-gray-700 last:border-b-0"
            >
              <td className="py-2 pr-4">{size}</td>
              <td className="py-2 pr-4">{average.toLocaleString(i18n.language)}</td>
              <td className="py-2">{t('homePages.careGuidelines.table.mice', { range })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionBlock({ sectionKey, block }) {
  const { t } = useTranslation();

  if (block === 'table') return <GroupSizeTable />;

  const textKey = `homePages.careGuidelines.sections.${sectionKey}.${block}`;

  if (block.endsWith('Title')) {
    return (
      <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
        {t(textKey)}
      </h3>
    );
  }

  return (
    <p className="mb-3 last:mb-0">
      <Trans i18nKey={textKey} t={t} components={RICH_TEXT} />
    </p>
  );
}

export default function CareGuidelines() {
  const { t } = useTranslation();
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (number) => {
    setOpenSections((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 dark:text-dark-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>

          <header className="mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold hyphens-auto break-words text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.careGuidelines.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.careGuidelines.subtitle')}
            </p>
          </header>

          <div className="space-y-5">
            {SECTIONS.map((section, index) => {
              const sectionKey = `homePages.careGuidelines.sections.${section.key}`;
              const isOpen = Boolean(openSections[section.number]);
              const imageFirst = index % 2 === 0;

              return (
                <section
                  key={section.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 ${
                      imageFirst ? '' : 'md:[&>*:first-child]:order-2'
                    }`}
                  >
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img
                        src={section.image}
                        alt={t(`${sectionKey}.imageAlt`)}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-4 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">
                            {section.number}
                          </span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                            {t(`${sectionKey}.title`)}
                          </h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                          <Trans i18nKey={`${sectionKey}.summary`} t={t} components={RICH_TEXT} />
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSection(section.number)}
                        aria-expanded={isOpen}
                        className="mt-1.5 -mb-2.5 py-2.5 self-start inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        <span>{isOpen ? t('homePages.breedingObjectives.readLess') : t('homePages.breedingObjectives.readMore')}</span>
                        <span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-pink-50 dark:border-gray-700 p-4 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">
                      {section.blocks.map((block) => (
                        <SectionBlock key={block} sectionKey={section.key} block={block} />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
