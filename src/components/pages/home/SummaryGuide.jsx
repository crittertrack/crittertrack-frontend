
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const sections = [
  {
    number: '01',
    title: 'Experience & Mentorship',
    link: '/breeding/experience-and-mentorship',
    intro: 'I would not recommend starting a breeding program before you have some experience keeping mice.',
    paragraphs: [
      'Personally, I recommend at least one year of hands-on experience. Get to know your mice, learn their behaviour and get comfortable with their everyday care first. Having an experienced breeder you can ask for advice is also something I would strongly recommend. You do not have to figure everything out on your own.'
    ]
  },
  {
    number: '02',
    title: 'Space, Housing & Equipment',
    link: '/breeding/space-housing-and-equipment',
    intro: 'You will need more space than you might initially expect.',
    paragraphs: [
      'Think beyond the enclosures for your breeding males and females. You also need somewhere for mothers and their litters, growing youngsters, quarantine and mice that cannot be placed straight away. It is easy to plan for the animals you intend to breed, but you also need room for everything that comes afterwards.'
    ]
  },
  {
    number: '03',
    title: 'Genetics & Inheritance',
    link: '/breeding/genetics-and-inheritance',
    intro: 'You do not need to know everything about mouse genetics before you start, but you should know what you are working with.',
    paragraphs: [
      'Start with the basics of dominant and recessive inheritance, hidden genes and carriers. Not every gene a mouse carries is visible in its appearance, and that can make a big difference to the offspring. Take the time to research the colours and traits you want to work with, including combinations that can cause health problems. It is also worth learning what inbreeding, linebreeding and outcrossing actually mean.'
    ]
  },
  {
    number: '04',
    title: 'Selecting Breeding Mice',
    link: '/breeding/selecting-breeding-mice',
    intro: 'There is a lot more to choosing breeding mice than picking the colours you like.',
    paragraphs: [
      'Look at the whole mouse. Health, temperament, body structure, condition, age and family history all matter. A beautiful mouse is not automatically a good breeding mouse, and there are things I would not want to pass on to another generation. Also keep in mind that a young mouse can change quite a bit as it matures.'
    ]
  },
  {
    number: '05',
    title: 'Health & Welfare',
    link: '/breeding/health-and-welfare',
    intro: 'Not everything will go according to plan, and you need to be prepared for that too.',
    paragraphs: [
      'Mice are very good at hiding when something is wrong. By the time you notice obvious symptoms, a problem may already have progressed quite far. Make sure you know where to go for veterinary help and have money set aside for unexpected costs. You should also think about what you would do when a mouse is suffering and recovery is no longer realistic. Humane euthanasia is sometimes part of responsible animal keeping.'
    ]
  },
  {
    number: '06',
    title: 'Quarantine & Biosecurity',
    link: '/breeding/quarantine-and-biosecurity',
    intro: 'Every new mouse you bring into your mousery comes with a risk of bringing something else along.',
    paragraphs: [
      'I recommend quarantining new arrivals for two weeks in a separate enclosure, preferably not directly next to or within reach of your other enclosures. Think about your daily routine too: take care of your established mice first, wash your hands and leave quarantine animals until last. Good hygiene and a sensible routine can help reduce the risk of spreading illness and parasites.'
    ]
  },
  {
    number: '07',
    title: 'Pregnancy, Birth & Litter Care',
    link: '/breeding/pregnancy-birth-and-litter-care',
    intro: 'Having a litter is only one part of breeding. What happens before and after the birth matters just as much.',
    paragraphs: [
      'You need to know how to prepare a suitable maternity enclosure, what to look for during pregnancy and how to check that both mother and pups are doing well. As the youngsters grow, there is more to manage: litter checks, sexing, weaning and eventually separating males and females. It helps to know what to expect before you have your first litter.'
    ]
  },
  {
    number: '08',
    title: 'Finances',
    link: '/breeding/finances',
    intro: 'Do not base your budget on how many mice you think you will sell or rehome.',
    paragraphs: [
      'I think the most important question to ask yourself is whether you could afford to keep every mouse you produce. Not just for a few weeks, but for the rest of its life if necessary. That means housing, food, bedding, enrichment and veterinary costs, including unexpected ones. If the money only works when every mouse finds a home, your budget is not realistic.'
    ]
  },
  {
    number: '09',
    title: 'Planning for Offspring & Placement',
    link: '/breeding/offspring-and-placement',
    intro: 'Before pairing two mice, think about where their offspring could end up.',
    paragraphs: [
      'Not every youngster will find a pet home, and I would especially plan ahead for surplus males. Do not assume that you will be able to place all of them. Have a reliable alternative in mind before you start breeding, and make sure you have enough space to keep mice when plans fall through. A rescue should not be your backup plan for offspring you deliberately produce.'
    ]
  },
  {
    number: '10',
    title: 'Time, Records & Long-term Commitment',
    link: '/breeding/time-records-and-commitment',
    intro: 'Breeding takes time, and that does not stop once a litter has been born.',
    paragraphs: [
      'Besides the usual daily care, you will be keeping track of pairings, pregnancies, litters, parentage, health and development. You will need to check youngsters, separate groups and plan what happens next. There is also the time spent researching, keeping records and making decisions about future pairings. Think about your normal routine, but also about holidays, busy periods and the occasional situation you did not plan for.'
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
              Thinking about breeding mice? There are quite a few things to consider before you get started. Keeping mice and breeding mice are two different things, and there is more to it than finding a pair and waiting for a litter. I want to give you an idea of what you should have in place before taking that step.
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Below are ten subjects I think are worth looking into before you start. Each has its own guide with more information and practical advice.
            </p>
          </header>

          <div className="rounded-lg bg-accent dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-3">
              What do you need to get started?
            </h2>

            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sections.map((section) => (
                <li key={section.number}>
                  <a
                    href={`#section-${section.number}`}
                    className="text-black dark:text-white hover:text-primary dark:hover:text-primary hover:underline transition-colors"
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
              There is no need to rush into breeding. If you are not quite ready yet, take some more time to learn and get things in order first. Find someone with experience you can turn to, make sure you have the space and finances, and think about what you will do with the mice you produce. It is much easier to make those plans beforehand than to figure everything out once you already have a litter.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
