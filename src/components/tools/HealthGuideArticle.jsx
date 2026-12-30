import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Eye, FileText, HandHeart, PawPrint, Stethoscope } from 'lucide-react';
import { HEALTH_GUIDE_SOURCES } from '../../data/lessons/health_guide_lessons';

const List = ({ items }) => (
  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-gray-700 dark:text-dark-text-secondary">
    {items.map(item => <li key={item}>{item}</li>)}
  </ul>
);

const Section = ({ id, Icon, title, children }) => (
  <section id={id} className="mt-6 scroll-mt-5">
    <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-dark-text">
      <Icon size={18} className="flex-shrink-0 text-primary-dark dark:text-dark-primary" />{title}
    </h3>
    {children}
  </section>
);

/** Links for "In this article", in the order of the page. */
export const healthGuideSections = (t, { urgent, species }) => [
  ...(urgent.length ? [{ id: 'health-urgent', label: t('symptomGuide.urgent') }] : []),
  { id: 'health-signs', label: t('symptomGuide.signs') },
  { id: 'health-actions', label: t('symptomGuide.actions') },
  { id: 'health-vet', label: t('symptomGuide.vet') },
  ...(Object.keys(species).length ? [{ id: 'health-species', label: t('symptomGuide.perSpecies') }] : []),
];

const HealthGuideArticle = ({ guide }) => {
  const { t } = useTranslation();
  const { urgent, signs, actions, vet, species, sources } = guide;
  const speciesNames = { mouse: t('symptomGuide.mouse'), rat: t('symptomGuide.rat'), hamster: t('symptomGuide.hamster'), guineaPig: t('symptomGuide.guineaPig') };

  return (
    <>
      {urgent.length > 0 && (
        <section id="health-urgent" className="scroll-mt-5 rounded-xl border-2 border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/30">
          <h3 className="flex items-center gap-2 text-base font-bold text-red-800 dark:text-red-200">
            <AlertTriangle size={19} className="flex-shrink-0" />{t('symptomGuide.urgent')}
          </h3>
          <p className="mt-1 text-sm font-semibold text-red-800 dark:text-red-200">{t('symptomGuide.urgentHelp')}</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-red-900 dark:text-red-100">
            {urgent.map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      <Section id="health-signs" Icon={Eye} title={t('symptomGuide.signs')}><List items={signs} /></Section>
      <Section id="health-actions" Icon={HandHeart} title={t('symptomGuide.actions')}><List items={actions} /></Section>
      <Section id="health-vet" Icon={Stethoscope} title={t('symptomGuide.vet')}>
        <List items={vet} />
        <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm text-gray-700 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-dark-text-secondary">
          <p className="flex items-start gap-2"><FileText size={17} className="mt-0.5 flex-shrink-0 text-emerald-700 dark:text-emerald-300" />{t('symptomGuide.overview')}</p>
          <Link to="/list" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline dark:text-emerald-200">
            {t('symptomGuide.toAnimals')} <ArrowRight size={14} />
          </Link>
        </div>
      </Section>

      {Object.keys(species).length > 0 && (
        <Section id="health-species" Icon={PawPrint} title={t('symptomGuide.perSpecies')}>
          <dl className="mt-2 grid gap-3 sm:grid-cols-2">
            {Object.entries(species).map(([key, text]) => (
              <div key={key} className="rounded-lg border border-gray-200 p-3 dark:border-dark-border">
                <dt className="text-sm font-bold text-gray-900 dark:text-dark-text">{speciesNames[key]}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-dark-text-secondary">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <section className="mt-6 rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-600 dark:bg-dark-surface dark:text-dark-text-secondary">
        <p className="font-semibold">{t('symptomGuide.disclaimer')}</p>
        <p className="mt-2">{t('symptomGuide.sources')}</p>
        <ul className="mt-1 list-disc pl-5">
          {sources.map(key => (
            <li key={key}>
              <a href={HEALTH_GUIDE_SOURCES[key].url} target="_blank" rel="noopener noreferrer" className="break-words text-primary-dark hover:underline dark:text-dark-primary">
                {HEALTH_GUIDE_SOURCES[key].label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default HealthGuideArticle;
