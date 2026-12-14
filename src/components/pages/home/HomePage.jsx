import React, { useState } from 'react';
import {
  ArrowRight, ChevronDown, Home, User, UserPlus, PawPrint, Mouse,
  Layers, Egg, Shield, Mail,
} from 'lucide-react';

import AboutMe from './AboutMe';
import AdoptionProcess from './AdoptionProcess';
import BreedingObjectives from './BreedingObjectives';
import BreedingLines from './BreedingLines';
import BreedingMales from './BreedingMales';
import BreedingFemales from './BreedingFemales';
import PlannedLitters from './PlannedLitters';
import CurrentLitters from './CurrentLitters';
import PastLitters from './PastLitters';
import ReadyForAdoption from './ReadyForAdoption';
import AvailableForReservation from './AvailableForReservation';
import CareGuidelines from './CareGuidelines';
import AdoptionPolicies from './AdoptionPolicies';
import FAQ from './FAQ';
import Contact from './Contact';

const menuItems = [
  { label: 'Home', href: '/', icon: <Home size={16} />, children: null },
  {
    label: 'About', href: '#', icon: <User size={16} />,
    children: [
      { label: 'About me', href: '/about-me' },
      { label: 'Adoption process', href: '/adoption-process' },
    ],
  },
  { label: 'Our breeding', href: '#', icon: <PawPrint size={16} />,
    children: [
      { label: 'Breeding objectives', href: '/breeding-objectives' },
      { label: 'Breeding lines', href: '/breeding-lines' },
    ],
  },
  {
    label: 'Our mice', href: '#', icon: <Mouse size={16} />,
    children: [
      { label: 'Breeding males', href: '/breeding-males' },
      { label: 'Breeding females', href: '/breeding-females' },
    ],
  },
  {
    label: 'Litters', href: '#', icon: <Layers size={16} />,
    children: [
      { label: 'Planned litters', href: '/planned-litters' },
      { label: 'Current litters', href: '/current-litters' },
      { label: 'Past litters', href: '/past-litters' },
    ],
  },
  {
    label: 'Available mice', href: '#', icon: <Egg size={16} />,
    children: [
      { label: 'Ready for adoption', href: '/ready-for-adoption' },
      { label: 'Available for reservation', href: '/available-for-reservation' },
    ],
  },
  {
    label: 'Information', href: '#', icon: <Shield size={16} />,
    children: [
      { label: 'Keeping & care guidelines', href: '/care-guidelines' },
      { label: 'Adoption policies', href: '/adoption-policies' },
      { label: 'Frequently asked questions', href: '/faq' },
    ],
  },
  { label: 'Contact', href: '/contact', icon: <Mail size={16} />, children: null },
];

const SubpageMap = {
  '/about-me': AboutMe,
  '/adoption-process': AdoptionProcess,
  '/breeding-objectives': BreedingObjectives,
  '/breeding-lines': BreedingLines,
  '/breeding-males': BreedingMales,
  '/breeding-females': BreedingFemales,
  '/planned-litters': PlannedLitters,
  '/current-litters': CurrentLitters,
  '/past-litters': PastLitters,
  '/ready-for-adoption': ReadyForAdoption,
  '/available-for-reservation': AvailableForReservation,
  '/care-guidelines': CareGuidelines,
  '/adoption-policies': AdoptionPolicies,
  '/faq': FAQ,
  '/contact': Contact,
};

export default function HomePage() {
  const [openDropdowns, setOpenDropdowns] = useState(new Set());
  const [activePage, setActivePage] = useState('/');

  const toggleDropdown = (href) => {
    setOpenDropdowns((prev) => {
      const next = new Set(prev);
      if (next.has(href)) next.delete(href);
      else next.add(href);
      return next;
    });
  };

  const isDropdownOpen = (href) => openDropdowns.has(href);

  const PageComponent = SubpageMap[activePage] || AboutMe;

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg font-sans">
      <header className="w-full py-8 bg-white dark:bg-dark-card-bg shadow-sm border-b border-gray-200 dark:border-dark-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          <img
            src="/mouserymorningstar-logo.jpg"
            alt="Mousery Morningstar Logo"
            className="w-48 h-48 object-contain mb-4"
          />
          <h1 className="font-parisian text-4xl md:text-6xl text-gray-800 dark:text-dark-text italic mb-2 leading-tight">
            For passion, love &amp; stellar quality, in every little snout!
          </h1>
          <img
            src="/showcase-image.png"
            alt="Showcase"
            className="w-full max-w-md h-auto object-contain mt-6"
          />
          <section className="mt-8 text-center max-w-2xl px-4">
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed text-lg">
              Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding
              and keeping of fancy mice.
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed text-lg mt-4">
              My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while
              prioritising health, temperament and responsible breeding. Every mouse is raised with care and
              attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed text-lg mt-4">
              Here, you'll find information about my mice, breeding lines, planned litters and available
              youngsters, as well as a little insight into the work and passion behind the mousery.
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed text-lg mt-4">
              Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful
              little animals, you're very welcome here!
            </p>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed text-lg mt-4">
              Thank you for visiting Mousery Morningstar!
            </p>
          </section>
        </div>
      </header>

      <div className="flex flex-col md:flex-row h-[calc(100vh-140px)]">
        <aside className="w-full md:w-72 bg-white dark:bg-dark-card-bg border-r border-gray-200 dark:border-dark-border flex flex-col z-10">
          <div className="p-4 border-b border-gray-200 dark:border-dark-border">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-dark-text uppercase tracking-wider">
              Navigation
            </h2>
          </div>
          <nav className="flex-1 overflow-y-auto p-2">
            {menuItems.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = isDropdownOpen(item.href);
              const isActive = activePage === item.href;

              if (!hasChildren) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setActivePage(item.href);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition
                      ${isActive
                        ? 'bg-primary dark:bg-dark-primary text-black shadow-sm'
                        : 'text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover'
                      }`}
                  >
                    {item.icon}
                    {item.label}
                  </a>
                );
              }

              return (
                <div key={item.href} className="group">
                  <button
                    onClick={() => toggleDropdown(item.href)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition
                      ${isActive
                        ? 'bg-primary dark:bg-dark-primary text-black shadow-sm'
                        : 'text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover'
                      }`}
                  >
                    {item.icon}
                    {item.label}
                    <ChevronDown
                      size={14}
                      className={`ml-auto transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="ml-4 space-y-1">
                      {item.children.map((child) => {
                        const childActive = activePage === child.href;
                        return (
                          <a
                            key={child.href}
                            href={child.href}
                            onClick={(e) => {
                              e.preventDefault();
                              setActivePage(child.href);
                              setOpenDropdowns(new Set());
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition
                              ${childActive
                                ? 'bg-gray-100 dark:bg-dark-surface text-primary-dark dark:text-dark-primary font-medium'
                                : 'text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                              }`}
                          >
                            <ArrowRight size={12} className="shrink-0" />
                            {child.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-page-bg dark:bg-dark-bg">
          <PageComponent />
        </main>
      </div>
    </div>
  );
}