import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const sections = [
  {
    number: '01',
    title: 'Experience',
    intro: 'Breeding should be an extension of good mouse keeping, not a way to learn the basics while animals depend on you.',
    paragraphs: [
      'I recommend having at least one year of hands-on experience keeping mice before starting a breeding programme. That time helps you learn their normal behaviour, recognise when something is wrong, and understand the day-to-day care they need.',
      'Having an experienced breeder as a mentor is strongly recommended. You do not necessarily need to start with an established breeding line, but you should have someone knowledgeable you can turn to when you need advice or encounter something unexpected.'
    ]
  },
  {
    number: '02',
    title: 'Space & Equipment',
    intro: 'Plan for the animals you produce, not just the mice you intend to keep as breeders.',
    paragraphs: [
      'A breeding setup needs space for breeding females, individually housed breeding males, mothers with litters, growing youngsters, quarantine and animals that cannot immediately be placed. You may need several enclosures available at the same time, even when they are not all occupied.',
      'As a starting point for planning capacity, consider 2–3 enclosures for breeding females, around 4 individual enclosures for breeding males, and roughly 3 enclosures per litter: one maternity enclosure, one female grow-out enclosure and one male grow-out enclosure. On top of that, allow for approximately 5–10 spare enclosures for quarantine, isolation and surplus animals. These are planning figures, not a target number of animals.',
      'For reference, I use around 80 × 40 cm for a group of 10–12 breeding females, and around 60 × 40 cm for an individually housed breeding male (55 × 39 cm can also work). A mother with her litter, and youngsters in grow-out, need an enclosure in the region of 45 × 30 to 55 × 39 cm. These are breeding-setup recommendations, not general pet-housing minimums.',
      'Maternity housing needs particular care: use a solid-sided enclosure with good ventilation, without side bars, elevated platforms or an exercise wheel. Keep the layout simple so pups are less likely to become separated from the nest. Avoid tunnels and tight objects; a low, open-sided hide may be suitable if it cannot create a fall risk. Use a water bottle rather than a bowl while pups are present, as pups can drown or become trapped beneath a bowl.',
      'You will also need suitable bedding and nesting material, food, water bottles, secure transport containers and a way to keep equipment used for quarantine separate. For grow-out enclosures, safe bar spacing may be workable, but I personally prefer solid-sided enclosures.'
    ]
  },
  {
    number: '03',
    title: 'Knowledge & Genetics',
    intro: 'You do not need to be a genetics expert before your first pairing, but you do need to understand the basics and research the traits you work with.',
    paragraphs: [
      'Learn the difference between dominant and recessive inheritance, and understand that mice can carry genes they do not visibly express. A mouse’s appearance does not tell you everything it can pass on. Two parents can carry a hidden gene and produce offspring that show a trait neither parent displays.',
      'Research the genetics of the varieties you intend to work with, including combinations that can cause non-viable offspring, developmental problems or other welfare concerns. Understanding lethal genes and the risks associated with particular combinations is essential.',
      'Breeding decisions are about more than colour or pattern. Learn to recognise animals that should not be bred, even when they have an attractive appearance. Aggression, excessive territorial behaviour, persistent flightiness, recurring or early-onset health problems, and structural faults such as kinked tails or spinal or cranial deformities are all reasons to reconsider an animal’s suitability. Polydactyly is the exception I personally make to that structural-fault rule.',
      'Assess suitability over time. Some health, temperament and structural traits only become clear as a mouse matures. When choosing a pair, also consider age, condition and reproductive history, not just appearance. Temperament should be considered alongside the selection principles discussed throughout this guide.',
      'Breeders use different relatedness strategies for different reasons. Inbreeding can help reveal suspected recessive traits by increasing the chance that a hidden variant is inherited in two copies; it does not create a harmful variant simply because two mice are related. Linebreeding is used to consolidate traits, while outcrossing can introduce diversity and desired traits. Each approach has risks and purposes, and none replaces careful selection and record keeping.',
      'For my own programme, I advise breeding females at around 5–9 months of age, with a maximum of two litters. This is my recommendation based on my own experience, not a universal rule for every line. Individual condition and line history still matter.'
    ]
  },
  {
    number: '04',
    title: 'Health & Welfare',
    intro: 'A breeder must be prepared to recognise problems early and make difficult decisions in the interests of the animals.',
    paragraphs: [
      'Mice often hide signs of illness, so by the time symptoms are obvious a condition may already be advanced. You need to know what is normal for your animals, check them consistently and have access to veterinary help when needed.',
      'Before breeding, think through what you will do if an animal becomes seriously ill, suffers or develops a condition that cannot be treated adequately. Mice have limitations when it comes to veterinary treatment and procedures. You must have access to prompt, humane euthanasia through a veterinarian or another legally permitted and appropriately competent route. Do not leave this decision until an emergency.',
      'Set money aside for veterinary care and unexpected situations. A breeding programme should never depend on being able to sell or rehome animals to pay for their care.'
    ]
  },
  {
    number: '05',
    title: 'Finances',
    intro: 'The most important financial question is not what you expect to spend, but what you could afford if things do not go to plan.',
    paragraphs: [
      'You should be able to provide for every mouse you produce as though it were a pet, for its entire life. That includes suitable housing, food, bedding, enrichment, routine care, veterinary treatment and emergencies.',
      'Do not build your budget around the assumption that offspring will be sold or adopted. You may produce more animals than expected, some may not be suitable for breeding or placement, and some may need to stay with you for a long time. If caring for the entire litter would put you under financial pressure, you are not ready to produce that litter.'
    ]
  },
  {
    number: '06',
    title: 'A Plan for Your Offspring',
    intro: 'You need a realistic destination for every mouse before you make your first pairing.',
    paragraphs: [
      'Do not assume that all offspring will find pet homes. In my experience, you should plan on placing no more than around half of the males as pets. You need a reliable arrangement for surplus males before breeding starts: for example, an established contact who keeps snakes, suitable local enquiries or a store that accepts feeder mice. You do not need to own snakes yourself, but you do need a dependable plan.',
      'A rescue is not a surplus-male solution. I do not condone deliberately breeding mice with the intention of handing unwanted offspring to a rescue. Rescues exist to help animals in need, not to provide breeders with an outlet for animals they have chosen to produce.',
      'Male groups can become unstable, sometimes without obvious warning. Serious fighting can happen suddenly and can be fatal. Do not treat keeping young males together as a guaranteed long-term solution, and make sure you have spare enclosures available if animals need to be separated.',
      'Think about homes for females as well as males, and be honest with prospective homes about the animals, their needs and any limitations. Rehoming should be a considered part of your plan, not something you start thinking about once the litter has arrived.'
    ]
  },
  {
    number: '07',
    title: 'Time & Commitment',
    intro: 'Breeding adds ongoing work and responsibility to the care you already provide.',
    paragraphs: [
      'Daily work includes feeding, refreshing water, checking health and maintaining enclosures. When you have litters, there is additional monitoring, litter checking, sexing, weaning, separating and managing growing groups.',
      'You will also need to keep accurate records: pairings, parentage, dates, litter details, health observations and decisions about which offspring may be suitable for future breeding. Research and planning take additional time, especially when working with particular genetic traits or developing a line.',
      'Consider whether this work will fit reliably into your everyday life, including holidays, busy periods and unexpected situations. The animals still need care when your schedule changes.'
    ]
  }
];

function GuideSection({ section, children }) {
  return (
    <section id={`section-${section.number}`} className="scroll-mt-8 border-t border-gray-200 dark:border-gray-700 pt-7 mt-7">
      <div className="flex items-start gap-4">
        <span className="text-sm font-semibold tracking-widest text-primary pt-1">{section.number}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">{section.title}</h2>
          <p className="text-gray-600 dark:text-dark-text-secondary font-medium leading-relaxed mb-4">{section.intro}</p>
          <div className="space-y-4 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {children}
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
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-3">Mousery Morningstar</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-4">I Want to Breed</h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
              Thinking about breeding mice? Before choosing your first pair, take a moment to consider what responsible breeding actually involves. It takes experience, space, knowledge, time and the ability to care for every animal you produce — including the ones that do not go to a pet home.
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              This page is an introduction to the things you should have in place before you start. It is not a complete breeding manual; the supporting guides will cover individual subjects in more detail.
            </p>
          </header>

          <div className="rounded-lg bg-page-bg dark:bg-dark-bg p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-3">What do you need to get started?</h2>
            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sections.map((section) => (
                <li key={section.number}>
                  <a href={`#section-${section.number}`} className="text-primary hover:underline">
                    <span className="text-xs font-semibold mr-2">{section.number}</span>{section.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          {sections.map((section) => <GuideSection key={section.number} section={section} />)}

          <section className="border-t border-gray-200 dark:border-gray-700 pt-7 mt-7">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-3">Before you begin</h2>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              If you cannot yet provide the space, time, knowledge and long-term care that a breeding programme may require, that is not a failure. It simply means there is more preparation to do. Take your time, learn from experienced breeders and make sure you have a plan for the animals — not just for the litter you hope to produce, but for every possible outcome.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

// Photo placement note for the next pass: add 3–5 of the breeder's own photos
// selectively (for example: a suitable enclosure, a mother with litter, and
// healthy adult mice). No stock or generated photos are included here.
