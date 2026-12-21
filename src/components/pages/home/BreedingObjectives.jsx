import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function BreedingObjectives() {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sections = [
    {
      id: 'health',
      number: '01',
      title: 'Health & longevity',
      summary:
        'Natural resistance, resilience and longevity form the foundation of my breeding program. I prioritise animals that are naturally robust and capable of recovering from health challenges.',
      content: (
        <>
          <p>
            Health is the highest priority within my breeding program.
            This includes longevity, general resistance, resilience and
            the ability to recover from illness and environmental stressors.
            I value animals that are naturally robust, rather than relying
            on constant intervention to maintain their apparent health.
          </p>

          <p>
            My current lines generally have a lifespan of approximately
            1.5 to 1.8 years. This is the general baseline I strive to
            maintain, with the longer-term ambition of gradually improving
            that towards 1.8 to 2 years. I recognise that establishing
            this consistently is a considerable challenge with the
            breeding material currently available to me.
          </p>

          <p>
            Family history plays an important role in my decisions.
            Animals from families with known health concerns are not
            automatically excluded, but they require considerably more
            scrutiny. In such cases, I may deliberately postpone breeding
            until a later age, allowing more time to evaluate their
            stability, health and potential medical issues.
          </p>

          <p>
            I place particular value on observing natural resistance and
            recovery. My approach generally favours observing how an
            animal responds to health challenges, while providing
            supportive care when needed. Animal welfare always takes
            precedence, and pain relief or euthanasia is provided when
            appropriate.
          </p>
        </>
      ),
    },
    {
      id: 'temperament',
      number: '02',
      title: 'Temperament & behaviour',
      summary:
        'I select for stable temperaments, both towards humans and other mice. Confidence, handling tolerance and healthy social communication are important, with clear boundaries for unacceptable behaviour.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Behaviour towards humans
          </h3>

          <p>
            My ideal mouse can be handled by unfamiliar people,
            regardless of their age or experience. I value animals
            that remain manageable and composed during different
            forms of handling. They should be able to communicate
            discomfort without immediately resorting to excessive
            jumping or biting.
          </p>

          <p>
            Vocalisation and other expressions of displeasure are
            acceptable forms of communication. I do not expect an
            animal to enjoy every interaction, but I do expect it
            to have a stable enough temperament that handling does
            not routinely result in extreme defensive reactions.
          </p>

          <p>
            Some skittishness, lower confidence or increased stress
            sensitivity can be accepted in breeding animals,
            depending on their overall value and what they can
            contribute to the program. In exceptional cases,
            these characteristics may be weighed against otherwise
            valuable qualities that would be difficult to obtain
            elsewhere.
          </p>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2 mt-5">
            Behaviour towards other mice
          </h3>

          <p>
            Social behaviour is equally important. I expect mice
            to communicate effectively, establish a hierarchy and
            reach a stable social balance without requiring human
            intervention. Initial disagreements, chasing, mounting
            and dominance displays are natural parts of establishing
            a pecking order and are not automatically considered
            problematic.
          </p>

          <p>
            However, persistent chasing, recurring disagreements,
            heavy resource guarding and genuine aggression are
            unacceptable. I pay particular attention to animals
            that continue to dominate despite clear submissive
            behaviour from their companions.
          </p>

          <p>
            Aggressive and territorial behaviours, including
            nipping, biting and lunging, are absolute disqualifiers.
            Animals exhibiting these behaviours are always culled,
            regardless of their potential breeding value. This is
            a non-negotiable part of my selection policy.
          </p>
        </>
      ),
    },
    {
      id: 'conformation',
      number: '03',
      title: 'Conformation & structure',
      summary:
        'Sound general conformation always comes before personal preferences. I prioritise functional structure, balanced proportions and physical development before individual details.',
      content: (
        <>
          <p>
            General conformation comes before personal preferences.
            An animal must first meet my expectations for sound
            overall structure, body proportions, physical development
            and functional anatomy. Personal preferences should never
            come at the expense of a well-constructed animal.
          </p>

          <p>
            Within those general requirements, I have particular
            preferences regarding head shape and facial structure.
            I favour broad, symmetrical heads, large round eyes
            positioned centrally, well-aligned muzzles without
            constriction and ears of moderate size that are evenly
            positioned and proportionate to the head.
          </p>

          <p>
            These preferences help guide my selection, but they
            remain secondary to the animal's overall conformation
            and functional structure.
          </p>
        </>
      ),
    },
    {
      id: 'varieties',
      number: '04',
      title: 'Colours & varieties',
      summary:
        'I have a particular appreciation for merle and rosette varieties, but I do not restrict my program to specific colours or coat types. Breeding value always comes before appearance.',
      content: (
        <>
          <p>
            Although I do not restrict my breeding program to
            specific colours or varieties, I naturally have personal
            interests and preferences. I have a particular appreciation
            for merle in black, chocolate and pied, as well as rosette
            in black, chocolate, red, pied and tricolour.
          </p>

          <p>
            These preferences do not determine breeding suitability.
            I work with a range of other colours and varieties whenever
            an animal meets my other selection criteria or has something
            valuable to contribute. Appearance alone is never a reason
            to overlook health, temperament or conformation.
          </p>
        </>
      ),
    },
    {
      id: 'genetics',
      number: '05',
      title: 'Genetics & breeding strategies',
      summary:
        'Pairings are selected with both individual qualities and their potential combination in mind. I use outcrossing, linebreeding and inbreeding as deliberate tools for selection and evaluation.',
      content: (
        <>
          <p>
            My breeding decisions are based not only on the qualities
            of individual animals, but also on what their combination
            can contribute to future generations. I consider
            complementary strengths and weaknesses when selecting
            breeding pairs, with the intention of improving and
            consolidating desirable characteristics over time.
          </p>

          <p>
            I work with outcrossing, linebreeding and inbreeding as
            deliberate breeding strategies. Depending on the objective,
            these approaches can be used to introduce genetic diversity,
            consolidate particular traits, evaluate their inheritance
            or select against undesirable characteristics. The choice
            of strategy depends on the individual animals, their
            backgrounds and the specific goals of a pairing.
          </p>
        </>
      ),
    },
    {
      id: 'improvement',
      number: '06',
      title: 'Continuous improvement',
      summary:
        'A breeding program is never finished. Every generation provides new information that helps shape future decisions and gradually improve the quality of my lines.',
      content: (
        <>
          <p>
            A breeding program is never truly finished. My objectives
            continue to evolve as I gain experience, evaluate offspring,
            gather information about established lines and gain access
            to new genetic material.
          </p>

          <p>
            Every generation provides another opportunity to learn,
            reassess and make more informed decisions. My aim is not
            to work towards a fixed ideal, but to make consistent,
            considered improvements to the health, temperament and
            overall quality of my lines.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">

          <nav className="mb-3">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <span>←</span> Back to Home
            </NavLink>
          </nav>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
            Breeding objectives
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
            At Mousery Morningstar, my breeding program is focused on the
            gradual improvement of the fancy mouse as a whole. Health,
            temperament and sound conformation are the foundation of my
            selection. I have deliberately chosen not to restrict my breeding
            program to one particular colour or variety. Although I have
            personal preferences, an animal's contribution to the program
            matters far more than its appearance.
          </p>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-8">
            My priorities are not a rigid checklist in which every individual
            must excel equally. Selection involves evaluating the animal
            itself, its background, its potential contribution and the results
            of previous generations.
          </p>

          <div className="space-y-4">
            {sections.map((section) => {
              const isExpanded = !!expandedSections[section.id];

              return (
                <section
                  key={section.id}
                  className="bg-page-bg dark:bg-dark-bg rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-5 flex items-start gap-4 hover:bg-primary/5 transition-colors"
                  >
                    <span className="flex-shrink-0 text-sm font-bold text-primary mt-1">
                      {section.number}
                    </span>

                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-2">
                        {section.title}
                      </h2>

                      <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                        {section.summary}
                      </p>

                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-black mt-3">
                        {isExpanded ? 'Read less' : 'Read more'}
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-300 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pt-1 border-t border-gray-200/70 dark:border-gray-700/70">
                        <div className="text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-4 text-sm">
                          {section.content}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}