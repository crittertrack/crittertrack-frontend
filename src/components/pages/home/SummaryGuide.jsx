
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const sections = [
  {
    number: '01',
    title: 'Experience & Mentorship',
    link: '/breeding/experience-and-mentorship',
    intro: 'Breeding should build on experience, not be the way you learn the basics of mouse keeping.',
    paragraphs: [
      'I recommend at least one year of hands-on experience keeping mice before starting a breeding program. Having an experienced breeder you can turn to for advice and support is strongly recommended.'
    ]
  },
  {
    number: '02',
    title: 'Space, Housing & Equipment',
    link: '/breeding/space-housing-and-equipment',
    intro: 'Plan for the animals you produce, not just the mice you intend to keep as breeders.',
    paragraphs: [
      'A breeding setup needs suitable housing for breeding females, individually housed breeding males, mothers with litters, growing youngsters, quarantine and animals that cannot immediately be placed. You need enough space and equipment for several groups to be housed separately when necessary.'
    ]
  },
  {
    number: '03',
    title: 'Genetics & Inheritance',
    link: '/breeding/genetics-and-inheritance',
    intro: 'You do not need to be a genetics expert before your first pairing, but you do need to understand the basics and research the traits you work with.',
    paragraphs: [
      'Learn about dominant and recessive inheritance, hidden genes, carriers and lethal combinations. A mouse can carry genes it does not visibly express, and two parents can produce offspring showing a trait neither parent displays. Understand the purpose and risks of inbreeding, linebreeding and outcrossing.'
    ]
  },
  {
    number: '04',
    title: 'Selecting Breeding Mice',
    link: '/breeding/selecting-breeding-mice',
    intro: 'Good breeding decisions go beyond colour and appearance.',
    paragraphs: [
      'Learn to assess health, temperament, structure, condition, age and reproductive history. Recognise animals that should not be bred, even when they have an attractive appearance, and remember that suitability may change as a mouse matures.'
    ]
  },
  {
    number: '05',
    title: 'Health & Welfare',
    link: '/breeding/health-and-welfare',
    intro: 'A breeder must be prepared to recognise problems early and make difficult decisions in the interests of the animals.',
    paragraphs: [
      'Mice often hide signs of illness, so conditions may already be advanced when symptoms become obvious. Know when veterinary help is needed, prepare financially for emergencies and have access to prompt, humane euthanasia through a veterinarian or another legally permitted and appropriately competent route.'
    ]
  },
  {
    number: '06',
    title: 'Quarantine & Biosecurity',
    link: '/breeding/quarantine-and-biosecurity',
    intro: 'New arrivals can introduce illnesses and parasites into your mousery.',
    paragraphs: [
      'Understand how to quarantine new animals, maintain physical separation, follow sensible hygiene routines and handle established animals before quarantine animals. Preventative health measures should be discussed with a veterinarian and adapted to local risks.'
    ]
  },
  {
    number: '07',
    title: 'Pregnancy, Birth & Litter Care',
    link: '/breeding/pregnancy-birth-and-litter-care',
    intro: 'Breeding involves more than producing a litter.',
    paragraphs: [
      'Learn how to prepare a safe maternity enclosure, monitor the mother and pups, recognise potential problems and manage litter development. You should also understand the stages of weaning, sex separation and growing young mice into stable groups.'
    ]
  },
  {
    number: '08',
    title: 'Finances',
    link: '/breeding/finances',
    intro: 'The most important financial question is what you could afford if things do not go to plan.',
    paragraphs: [
      'You should be able to provide for every mouse you produce as though it were a pet, for its entire life. This includes suitable housing, food, bedding, enrichment, routine care, veterinary treatment and emergencies. Do not build your budget around expected sales or adoptions.'
    ]
  },
  {
    number: '09',
    title: 'Planning for Offspring & Placement',
    link: '/breeding/offspring-and-placement',
    intro: 'You need a realistic destination for every mouse before you make your first pairing.',
    paragraphs: [
      'Not every mouse will find a pet home, and surplus males need particular consideration. Have a reliable plan for them before breeding starts, along with enough space to keep animals when placements fall through. A rescue should not be treated as an outlet for deliberately produced surplus animals.'
    ]
  },
  {
    number: '10',
    title: 'Time, Records & Long-term Commitment',
    link: '/breeding/time-records-and-commitment',
    intro: 'Breeding adds ongoing work and responsibility to the care you already provide.',
    paragraphs: [
      'Daily care is only the beginning. You will also need to manage litters, maintain accurate records of pairings and offspring, keep track of health and development, plan future pairings and continue learning. Consider whether you can provide consistent care during busy periods, holidays and unexpected situations.'
    ]
  }
];

function GuideSection({ section }) {
  return (
    <section
      id={`section-${section.number}`}
      className="scroll-mt-8 border-t border-gray-200 dark:border-gray-700 pt-7 mt-7"
    >
      <div className="flex items-start gap-4">
        <span className="text-sm font-semibold tracking-widest text-primary pt-1">
          {section.number}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">
            {section.title}
          </h2>

          <p className="text-gray-600 dark:text-dark-text-secondary font-medium leading-relaxed mb-4">
            {section.intro}
          </p>

          <div className="space-y-4 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            {section.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-5">
            <NavLink
              to={section.link}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Read more
              <span aria-hidden="true">→</span>
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function IwantToBreed() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <nav className="mb-6">
          <NavLink
            to="/"
            className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
          >
            <span aria-hidden="true">←</span> {t('publicPages.goBack')}
          </NavLink>
        </nav>

        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">
          <header className="mb-8">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-black mb-3">
              Mousery Morningstar
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-4">
              I Want to Breed
            </h1>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
              Thinking about breeding mice? Before choosing your first pair, take a moment to consider what responsible breeding actually involves. It takes experience, space, knowledge, time and the ability to care for every animal you produce - including the ones that do not go to a pet home.
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              This page introduces ten important parts of preparing for a breeding program. Each subject has its own supporting guide with more detailed information and practical recommendations.
            </p>
          </header>

          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-3">
              What do you need to get started?
            </h2>

            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sections.map((section) => (
                <li key={section.number}>
                  <a
                    href={`#section-${section.number}`}
                    className="text-black dark:text-white hover:text-green-700 dark:hover:text-green-400 hover:underline transition-colors"
                  >
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mr-2">
                      {section.number}
                    </span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          {sections.map((section) => (
            <GuideSection key={section.number} section={section} />
          ))}

          <section className="border-t border-gray-200 dark:border-gray-700 pt-7 mt-7">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-3">
              Before you begin
            </h2>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              If you cannot yet provide the space, time, knowledge and long-term care that a breeding program may require, that is not a failure. It simply means there is more preparation to do. Take your time, learn from experienced breeders and make sure you have a plan for the animals — not just for the litter you hope to produce, but for every possible outcome.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

// Photo placement note: add 3–5 of the breeder's own photos selectively.
// No stock or generated photos are included.
