import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'What you see is not everything',
    paragraphs: [
      "A mouse's visible colour, coat or marking is its phenotype. Its genotype is the genetic information it carries, including genes that may not be visible. Two mice can look alike but have different genetic backgrounds, and a mouse can carry a gene without showing it.",
      'This matters particularly with recessive traits. A mouse carrying one copy of a recessive variant may look completely unaffected. If both parents carry the same recessive variant, some of their offspring may inherit a copy from each parent and show the trait, even though neither parent did.',
      'Do not assume a mouse cannot carry something just because you cannot see it. Keep track of what is known, what is suspected and what is still uncertain.'
    ]
  },
  {
    title: 'Learn the traits you work with',
    paragraphs: [
      'Before working with a colour, marking or coat type, look into how it is inherited and whether there are known health or welfare concerns. Some combinations can cause developmental problems, reduced viability or non-viable offspring.',
      'Do not assume that every unusual-looking trait works in the same way. The risks are specific to the genes and combinations involved. If you cannot find reliable information about a trait or you are unsure about a pairing, wait and ask someone with relevant experience rather than guessing.'
    ]
  },
  {
    title: 'Inbreeding, linebreeding and outcrossing',
    paragraphs: [
      'Inbreeding means pairing closely related animals. It increases homozygosity, which makes it more likely that offspring receive two copies of the same genetic variant. This can help reveal recessive traits or hidden health, behavioural and structural problems that are already present in a line. Inbreeding does not create harmful variants simply because two mice are related; it makes existing variants more likely to meet in two copies.',
      'A litter without obvious problems does not prove that a line is free of every hidden issue. You need to look at results over time and keep records of what appears in different generations.',
      'Linebreeding uses more distant relationships to maintain or consolidate traits within a family line. It can help make characteristics more consistent, but it still needs careful selection and monitoring.',
      'Outcrossing brings in a less-related animal to add genetic diversity or introduce useful traits. It is not automatically an improvement. The incoming mouse needs to be assessed just as carefully for health, temperament, structure and background.'
    ]
  },
  {
    title: 'Keep records and look at the whole line',
    paragraphs: [
      'Record parentage, known ancestry, visible traits, suspected carriers and litter outcomes. Include health or developmental concerns, even when they are not what you expected to find. Good records help you make decisions across generations instead of relying on memory.',
      'Look at more than the individual mouse. Information about parents, siblings and previous litters can help you recognise patterns that may not be obvious in one animal.'
    ]
  },
  {
    title: 'Pedigrees are useful, but they are not a guarantee',
   paragraphs: [
  'A pedigree helps you understand ancestry and relationships.',
  "It cannot tell you everything about an animal's health or every gene it carries, and it does not guarantee that the mouse is suitable for breeding.",
  'You do not need to understand every pedigree convention before you start learning about genetics.',
  'Build your knowledge as you go, and ask for help when you reach something you cannot confidently interpret.'
]
  },
  {
    title: 'Use the different approaches thoughtfully',
    paragraphs: [
      'In my view, inbreeding, linebreeding and outcrossing are all tools a breeder should understand. None is automatically good or bad on its own. What matters is why you are using it, what you know about the animals involved and whether you are prepared to change direction when the results call for it.',
      'Genetics can be very specific to the trait. Check reliable references and speak to an experienced breeder before making pairings where inheritance or welfare risks are unclear.'
    ]
  }
];

export default function GeneticsAndInheritance() {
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
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-2">
              Genetics &amp; Inheritance
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              The basics to understand before choosing a pairing
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              You do not need to know everything about genetics before your first pairing. You do need to understand the basics, know what traits you are working with and be prepared to research anything you are unsure about. Guessing based on appearance is not a good way to plan a pairing.
            </p>
          </header>

          <div className="space-y-7">
            {guideSections.map((section, index) => (
              <section
                key={section.title}
                className={index === 0 ? '' : 'border-t border-gray-200 dark:border-gray-700 pt-7'}
              >
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-dark-text mb-3">
                  {section.title}
                </h2>

                <div className="space-y-4 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="border-t border-gray-200 dark:border-gray-700 mt-8 pt-5 text-sm italic text-gray-500 dark:text-dark-text-secondary leading-relaxed">
            These guides reflect my own approach and experience. Where I describe a personal recommendation, it should not be read as a universal standard. This is educational material and does not replace veterinary advice or checking applicable local requirements.
          </p>
        </main>
      </div>
    </div>
  );
}
