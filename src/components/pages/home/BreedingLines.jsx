
import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';

const merleHistory = [
  {
    label: 'Original legacy founders',
    description: 'The original foundation of the Merle project.',
    mice: [
      { name: 'RVE Baco', image: 'merle-founder-baco.jpg' },
      { name: 'RVE Mimi', image: 'merle-founder-mimi.jpg' },
    ],
  },
  {
    label: 'Later genetic introductions',
    description: 'Additional backgrounds that helped expand and develop the project.',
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
    label: 'Original legacy founders',
    description: 'The original foundation of the Red & Rosette project.',
    mice: [
      { name: 'RVE Scar', image: 'red-rosette-founder-scar.jpg' },
      { name: 'PvK Emma', image: 'red-rosette-founder-emma.jpg' },
    ],
  },
  {
    label: 'Later additions',
    description: 'Further contributions to the development of the project.',
    mice: [
      { name: 'PvK Loki', image: 'red-rosette-addition-loki.jpg' },
      { name: 'FF Amelie', image: 'red-rosette-addition-amelie.jpg' },
      { name: 'MM Sundae', image: 'red-rosette-sundae.jpg' },
    ],
  },
  {
    label: 'Recent revival',
    description: 'A renewed direction, combining returning legacy genetics with new blood.',
    mice: [
      {
        name: 'CWR Favilla',
        image: 'red-rosette-revival-favilla.jpg',
        note: 'Legacy genetics',
      },
      {
        name: 'DM Kristoff',
        image: 'red-rosette-revival-kristoff.jpg',
        note: 'New Red-line genetics',
      },
    ],
  },
];

function MouseHistory({ sections }) {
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
                    src={`/${mouse.image}`}
                    alt={mouse.name}
                    className="w-full aspect-square object-cover rounded-lg"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full aspect-square rounded-lg bg-gray-100 dark:bg-dark-surface flex items-center justify-center text-xs text-gray-400">
                    No photograph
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
          <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">
            {title}
          </h2>
          <p className="text-sm font-medium text-primary mb-4">
            {subtitle}
          </p>
          <img
            src={`/${image}`}
            alt={imageAlt}
            className="w-full aspect-[4/3] object-cover rounded-xl shadow-sm"
            loading="lazy"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">
            Breeding direction
          </h3>
          <div className="text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-3">
            {direction}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-dark-surface rounded-xl p-5 sm:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">
            Background & development
          </h3>
          <p className="text-sm text-gray-500 dark:text-dark-text-secondary mt-1">
            The animals and genetic backgrounds that have shaped this project.
          </p>
        </div>
        <MouseHistory sections={history} />
      </div>
    </section>
  );
}

export default function BreedingLines() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-full md:max-w-[1440px] mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink
              to="/morningstar"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Home
            </NavLink>
          </nav>

          <header className="mb-10">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
              Breeding lines
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
              At Mousery Morningstar, my breeding program is centred around
              two main projects: Merle and Red & Rosette. Each has its own
              history, genetic background and direction for development.
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              These projects are not restricted to particular coat types or
              varieties. I am open to incorporating different genetic
              backgrounds, coat lengths and textures, including Texel, whenever
              they can contribute something valuable to the breeding program.
              The focus remains on the individual animal and the qualities it
              can bring to future generations.
            </p>
          </header>

          <ProjectSection
            number="01"
            title="Merle"
            subtitle="Stability, development & pied varieties"
            image="merle-showcase.jpg"
            imageAlt="Current generation Merle breeding mouse"
            direction={
              <>
                <p>
                  The Merle project is currently focused on improving stability
                  throughout the line. In the existing population, stress
                  sensitivity, health resilience and maternal qualities are
                  areas that need particular attention.
                </p>
                <p>
                  My aim is to develop a more confident, resilient and
                  dependable line, with improvements in both health and
                  behaviour becoming more consistent across generations.
                </p>
                <p>
                  Alongside this, I want to introduce and develop more pied
                  Merles, expanding the variety within the project while
                  maintaining its overall quality.
                </p>
              </>
            }
            history={merleHistory}
          />

          <div className="border-t border-gray-200 dark:border-dark-border my-10" />

          <ProjectSection
            number="02"
            title="Red & Rosette"
            subtitle="Preservation, variety & continued development"
            image="red-rosette-showcase.jpg"
            imageAlt="Current generation Red and Rosette breeding mouse"
            reverse
            direction={
              <>
                <p>
                  The Red & Rosette project focuses on preserving the qualities
                  already established within the line, particularly temperament,
                  body type, health, longevity and stress stability.
                </p>
                <p>
                  Alongside maintaining these characteristics, I want to work
                  towards a more substantial presence of pied varieties and
                  continue exploring new combinations.
                </p>
                <p>
                  The main varieties include Dominant Red and Rosette, with
                  additional work involving black, chocolate, tricolour and
                  agouti-based colours such as cinnamon.
                </p>
                <p>
                  Red tricolour is another direction I would like to explore,
                  alongside the possibility of introducing flame-point.
                </p>
              </>
            }
            history={redHistory}
          />

          <div className="border-t border-gray-200 dark:border-dark-border pt-8 mt-10">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">
              Ongoing development
            </h3>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Both projects continue to evolve through carefully considered
              pairings, the introduction of new genetic backgrounds and the
              evaluation of each generation. Historical origins remain an
              important part of the breeding program, but they do not
              determine an animal's contribution on their own. Individual
              qualities, family background and breeding results all play a
              role in deciding how each animal can contribute to the future
              of the lines.
            </p>
          </div>

          <div className="mt-8">
            <NavLink
              to="/morningstar"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-75 transition-opacity"
            >
              <ArrowLeft size={16} />
              Back to Home
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}
