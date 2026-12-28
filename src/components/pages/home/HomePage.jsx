import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ChevronDown,
  Home,
  User,
  PawPrint,
  Mouse,
  Layers,
  Egg,
  Shield,
  Mail,
} from 'lucide-react';

import AboutMe from './AboutMe';
import AdoptionProcess from './AdoptionProcess';
import IntroducingMice from './IntroducingMice';
import GeneralAnimalDetail from './GeneralAnimalDetail';
import BreedingMaleDetail from './BreedingMaleDetail';
import BreedingFemaleDetail from './BreedingFemaleDetail';
import BreedingObjectives from './BreedingObjectives';
import BreedingLines from './BreedingLines';
import BreedingMales from './BreedingMales';
import BreedingFemales from './BreedingFemales';
import PlannedLitters from './PlannedLitters';
import MatedLitters from './MatedLitters';
import BornLitters from './BornLitters';
import PastLitters from './PastLitters';
import ReadyForAdoption from './ReadyForAdoption';
import AvailableForReservation from './AvailableForReservation';
import CareGuidelines from './CareGuidelines';
import AdoptionPolicies from './AdoptionPolicies';
import FAQ from './FAQ';
import Contact from './Contact';
import ThemeToggle from '../../ThemeToggle';
import LanguageSwitcher from '../../LanguageSwitcher';
import apiClient from '../../../utils/apiClient';

// Navigation menu

const menuItems = [
  {
    id: 'home',
    label: 'Home',
    href: '/',
    icon: <Home size={16} />,
    children: null,
  },
  {
    id: 'about',
    label: 'About',
    href: '#',
    icon: <User size={16} />,
    children: [
      { label: 'About me', href: '/about-me' },
      { label: 'Adoption process', href: '/adoption-process' },
    ],
  },
  {
    id: 'breeding',
    label: 'Our breeding',
    href: '#',
    icon: <PawPrint size={16} />,
    children: [
      { label: 'Breeding objectives', href: '/breeding-objectives' },
      { label: 'Breeding lines', href: '/breeding-lines' },
    ],
  },
  {
    id: 'mice',
    label: 'Our mice',
    href: '#',
    icon: <Mouse size={16} />,
    children: [
      { label: 'Breeding males', href: '/breeding-males' },
      { label: 'Breeding females', href: '/breeding-females' },
    ],
  },
  {
    id: 'pairings',
    label: 'Pairings',
    href: '#',
    icon: <Layers size={16} />,
    children: [
      { label: 'Planned pairings', href: '/planned-litters' },
      { label: 'Mated pairings', href: '/mated-litters' },
      { label: 'Born pairings', href: '/born-litters' },
      { label: 'Past pairings', href: '/past-litters' },
    ],
  },
  {
    id: 'available',
    label: 'Available mice',
    href: '#',
    icon: <Egg size={16} />,
    children: [
      { label: 'Available for reservation', href: '/available-for-reservation' },
      { label: 'Ready for adoption', href: '/ready-for-adoption' },
    ],
  },
  {
    id: 'information',
    label: 'Information',
    href: '#',
    icon: <Shield size={16} />,
    children: [
      { label: 'Keeping & care guidelines', href: '/care-guidelines' },
      { label: 'Adoption policies', href: '/adoption-policies' },
      { label: 'Frequently asked questions', href: '/faq' },
      { label: 'Introducing mice', href: '/introducing-mice' },
    ],
  },
  {
    id: 'Breeding',
    label: 'Guide to Breeding',
    href: '#',
    icon: <Shield size={16} />,
    children: [
      { label: 'Summary Guide', href: '/summary-guide' },
      { label: 'Experience & Mentorship', href: '/experience-and-mentorship' },
      { label: 'Space, Housing & Equipment', href: '/space-housing-and-equipment' },
      { label: 'Genetics & Inheritance', href: '/genetics-and-inheritance' },
      { label: 'Selecting Breeding Mice', href: '/selecting-breeding-mice' },
      { label: 'Health & Welfare', href: '/health-and-welfare' },
      { label: 'Quarantine & Biosecurity', href: '/quarantine-and-biosecurity' },
      { label: 'Pregnancy, Birth & Litter Care', href: '/pregnancy-birth-and-litter-care' },
      { label: 'Finances', href: '/finances' },
      { label: 'Planning for Offspring & Placement', href: '/offspring-and-placement' },
      { label: 'Time, Records & Long-term Commitment', href: '/time-records-and-commitment' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    href: '/contact',
    icon: <Mail size={16} />,
    children: null,
  },
];

// Subpage components

const SubpageMap = {
  '/about-me': AboutMe,
  '/adoption-process': AdoptionProcess,
  '/breeding-objectives': BreedingObjectives,
  '/breeding-lines': BreedingLines,
  '/breeding-males': BreedingMales,
  '/breeding-females': BreedingFemales,
  '/planned-litters': PlannedLitters,
  '/mated-litters': MatedLitters,
  '/born-litters': BornLitters,
  '/past-litters': PastLitters,
  '/ready-for-adoption': ReadyForAdoption,
  '/available-for-reservation': AvailableForReservation,
  '/care-guidelines': CareGuidelines,
  '/adoption-policies': AdoptionPolicies,
  '/faq': FAQ,
  '/introducing-mice': IntroducingMice,
  '/contact': Contact,
  // REMOVED: '/morningstar/animal': GeneralAnimalDetail - now handled by AppRoutes properly
};

// Homepage introduction

function HomeContent() {
  const { t } = useTranslation();
  return (
    <section className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding
          and keeping of fancy mice.
        </p>

        {/* Showcase image */}

        <div className="flex justify-center mb-6">
          <img
            src="/showcase-image.png"
            alt={t('homePages.showcaseAlt')}
            className="w-full max-w-2xl h-auto object-contain rounded-lg"
          />
        </div>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while
          prioritising health, temperament and responsible breeding. Every mouse is raised with care and
          attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.
        </p>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          Here, you'll find information about my mice, breeding lines, planned litters and available
          youngsters, as well as a little insight into the work and passion behind the mousery.
        </p>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful
          little animals, you're very welcome here!
        </p>

        <div className="flex items-center mb-4">
          <a href="/faq" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition font-medium text-sm">
            Frequently Asked Questions
          </a>
          <span className="text-gray-500 dark:text-dark-text-secondary ml-2 text-sm">→</span>
        </div>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
          Thank you for visiting Mousery Morningstar!
        </p>

      </div>
    </section>
  );
}

export default function HomePage({ setAuthToken, fetchUserProfile }) {
  const { t } = useTranslation();
  const [openDropdowns, setOpenDropdowns] = useState(new Set());

  // Preload public Mousery Morningstar animals and litters.
  useEffect(() => {
    const preload = async () => {
      try {
        await Promise.all([
          apiClient.get('/public/animals/CTU2'),
          apiClient.get('/public/litters/user/CTU2'),
        ]);
      } catch (err) {
        console.warn('[HomePage] Public data preload failed:', err);
      }
    };

     preload();
  }, []);

  const location = useLocation();
  const navigate = useNavigate();

  // Determine the active Morningstar page from the current URL.

 
  const currentPath = location.pathname.replace(/\/+$/, '') || '/';

  const activePage = currentPath;

  // Generate URLs within the Morningstar section.
  const getMorningstarUrl = (path) => path;

  // Toggle only the selected dropdown.

   const toggleDropdown = (id) => {
    setOpenDropdowns((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

 // Navigate to a page and close all dropdowns.

  const navigateTo = (href) => {
    navigate(getMorningstarUrl(href));
    setOpenDropdowns(new Set());
  };

  // Select the correct page component.
  // Handle dynamic animal detail routes with URL parameters

  let PageComponent;
  let routeParams = {};
  
   if (activePage === '/') {
    PageComponent = HomeContent;
  } else if (activePage.startsWith('/animal/male/')) {
    PageComponent = BreedingMaleDetail;
    const id = activePage.replace('/animal/male/', '');
    routeParams = { id_public: id, setAuthToken, fetchUserProfile };
  } else if (activePage.startsWith('/animal/female/')) {
    PageComponent = BreedingFemaleDetail;
    const id = activePage.replace('/animal/female/', '');
    routeParams = { id_public: id, setAuthToken, fetchUserProfile };
  } else if (activePage.startsWith('/animal/')) {
    PageComponent = GeneralAnimalDetail;
    const id = activePage.replace('/animal/', '');
    routeParams = { id_public: id };
  } else {
    PageComponent = SubpageMap[activePage] || HomeContent;
  }

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg font-sans">

      {/* Main layout */}

      <div className="flex flex-col md:flex-row min-h-screen">

        {/* Sidebar */}

        <aside className="w-full md:w-72 md:shrink-0 bg-transparent flex flex-col z-10 p-3 gap-3">

          {/* Sidebar logo */}

          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 flex flex-col items-center">

            <img
              src="/mouserymorningstar-logo.jpg"
              alt={t('homePages.logoAlt')}
              className="w-24 h-24 object-contain"
            />

          </div>

          {/* Navigation links */}

          <nav className="flex-1 overflow-y-auto bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-2">

            {/* Navigation title */}

            <div className="flex items-center gap-4 mb-3">
              <ThemeToggle />
              <LanguageSwitcher compact align="left" />
            </div>

            <h2 className="text-sm font-semibold text-gray-800 dark:text-dark-text uppercase tracking-wider px-4 pt-3 pb-3">
              Navigation
            </h2>

            {menuItems.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = openDropdowns.has(item.id);

              const isActive = item.href !== '#' && activePage === item.href;

              // Items without dropdowns

              if (!hasChildren) {
                return (
                  <a
                    key={item.id}
                    href={getMorningstarUrl(item.href)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(item.href);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition
                      ${
                        isActive
                          ? 'bg-primary dark:bg-dark-primary text-black shadow-sm'
                          : 'text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover'
                      }`}
                  >
                    {item.icon}
                    {item.label}
                  </a>
                );
              }

              // Dropdown items

              const childIsActive = item.children.some(
                (child) => activePage === child.href
              );

              return (
                <div key={item.id} className="group">

                  <button
                    type="button"
                    onClick={() => toggleDropdown(item.id)}
                    aria-expanded={isOpen}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition
                      ${
                        childIsActive
                          ? 'bg-primary dark:bg-dark-primary text-black shadow-sm'
                          : 'text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover'
                      }`}
                  >
                    {item.icon}

                    {item.label}

                    <ChevronDown
                      size={14}
                      className={`ml-auto shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="ml-4 space-y-1 mt-1">

                      {item.children.map((child) => {
                        const childActive = activePage === child.href;

                        return (
                          <a
                            key={child.href}
                            href={getMorningstarUrl(child.href)}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(child.href);
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition
                              ${
                                childActive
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

        {/* Right side: Header and page content */}

        <div className="flex-1 min-w-0 flex flex-col">

          {/* Homepage header - only visible on Home */}

          {activePage === '/' && (
            <header className="mx-3 mt-3 bg-white dark:bg-dark-card-bg rounded-xl shadow-lg border border-gray-200 dark:border-dark-border py-4">

              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">

                <img
                  src="/mouserymorningstar-logo.jpg"
                  alt={t('homePages.logoAlt')}
                  className="w-40 h-40 sm:w-48 sm:h-48 object-contain shrink-0"
                />

                <h1 className="text-xl sm:text-2xl text-gray-800 dark:text-dark-text italic leading-relaxed text-center sm:text-left">
  For{' '}
  <span style={{ color: '#72ddf1' }}>{t('homePages.passion')}</span>
  ,{' '}
  <span style={{ color: '#f8c5d8' }}>{t('homePages.love')}</span>
  {' & '}
  <span style={{ color: '#fed964' }}>{t('homePages.stellarQuality')}</span>
  , in every little snout!
</h1>

              </div>

            </header>
          )}

          {/* Page content */}

          <main className="flex-1 min-w-0 p-6 md:p-8 bg-page-bg dark:bg-dark-bg">
            <PageComponent {...routeParams} />
          </main>

        </div>

      </div>
    </div>
  );
}