import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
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
  Menu,
  X,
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
import Enquire from './Enquire';
import MorningstarNotFound from './MorningstarNotFound';
import SummaryGuide from './SummaryGuide';
import ExperienceAndMentorship from '../ExperienceAndMentorship';
import SpaceHousingAndEquipment from '../SpaceHousingAndEquipment';
import GeneticsAndInheritance from '../GeneticsAndInheritance';
import SelectingBreedingMice from '../SelectingBreedingMice';
import HealthVeterinaryCareAndWelfare from '../HealthVeterinaryCareAndWelfare';
import QuarantineBiosecurity from '../QuarantineBiosecurity';
import PregnancyBirthAndLitterCare from '../PregnancyBirthAndLitterCare';
import FinancesAndBudgeting from '../FinancesAndBudgeting';
import OffspringSurplusMalesAndPlacement from '../OffspringSurplusMalesAndPlacement';
import RecordsTimeAndLongTermCommitment from '../RecordsTimeAndLongTermCommitment';
import ThemeToggle from '../../ThemeToggle';
import LanguageSwitcher from '../../LanguageSwitcher';
import apiClient from '../../../utils/apiClient';

// Navigation menu

const menuItems = [
  {
    id: 'home',
    label: 'homePages.nav.home',
    href: '/',
    icon: <Home size={16} />,
    children: null,
  },
  {
    id: 'about',
    label: 'homePages.nav.about',
    href: '#',
    icon: <User size={16} />,
    children: [
      { label: 'homePages.nav.aboutMe', href: '/about-me' },
      { label: 'homePages.nav.adoptionProcess', href: '/adoption-process' },
    ],
  },
  {
    id: 'breeding',
    label: 'homePages.nav.ourBreeding',
    href: '#',
    icon: <PawPrint size={16} />,
    children: [
      { label: 'homePages.nav.breedingObjectives', href: '/breeding-objectives' },
      { label: 'homePages.nav.breedingLines', href: '/breeding-lines' },
    ],
  },
  {
    id: 'mice',
    label: 'homePages.nav.ourMice',
    href: '#',
    icon: <Mouse size={16} />,
    children: [
      { label: 'homePages.nav.breedingMales', href: '/breeding-males' },
      { label: 'homePages.nav.breedingFemales', href: '/breeding-females' },
    ],
  },
  {
    id: 'pairings',
    label: 'homePages.nav.pairings',
    href: '#',
    icon: <Layers size={16} />,
    children: [
      { label: 'homePages.nav.plannedPairings', href: '/planned-litters' },
      { label: 'homePages.nav.matedPairings', href: '/mated-litters' },
      { label: 'homePages.nav.bornPairings', href: '/born-litters' },
      { label: 'homePages.nav.pastPairings', href: '/past-litters' },
    ],
  },
  {
    id: 'available',
    label: 'homePages.nav.availableMice',
    href: '#',
    icon: <Egg size={16} />,
    children: [
      { label: 'homePages.nav.availableForReservation', href: '/available-for-reservation' },
      { label: 'homePages.nav.readyForAdoption', href: '/ready-for-adoption' },
    ],
  },
  {
    id: 'information',
    label: 'homePages.nav.information',
    href: '#',
    icon: <Shield size={16} />,
    children: [
      { label: 'homePages.nav.careGuidelines', href: '/care-guidelines' },
      { label: 'homePages.nav.adoptionPolicies', href: '/adoption-policies' },
      { label: 'homePages.nav.faqMenu', href: '/faq' },
      { label: 'homePages.nav.introducingMice', href: '/introducing-mice' },
    ],
  },
  {
    id: 'Breeding',
    label: 'homePages.nav.guideToBreeding',
    href: '#',
    icon: <Shield size={16} />,
    children: [
      { label: 'homePages.nav.summaryGuide', href: '/summary-guide' },
      { label: 'homePages.nav.experienceMentorship', href: '/experience-and-mentorship' },
      { label: 'homePages.nav.spaceHousingEquipment', href: '/space-housing-and-equipment' },
      { label: 'homePages.nav.geneticsInheritance', href: '/genetics-and-inheritance' },
      { label: 'homePages.nav.selectingBreedingMice', href: '/selecting-breeding-mice' },
      { label: 'homePages.nav.healthWelfare', href: '/health-and-welfare' },
      { label: 'homePages.nav.quarantineBiosecurity', href: '/quarantine-and-biosecurity' },
      { label: 'homePages.nav.pregnancyBirthLitterCare', href: '/pregnancy-birth-and-litter-care' },
      { label: 'homePages.nav.finances', href: '/finances' },
      { label: 'homePages.nav.offspringPlacement', href: '/offspring-and-placement' },
      { label: 'homePages.nav.timeRecordsCommitment', href: '/time-records-and-commitment' },
    ],
  },
  {
    id: 'contact',
    label: 'homePages.nav.contact',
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
  '/enquire': Enquire,
  '/summary-guide': SummaryGuide,
  '/experience-and-mentorship': ExperienceAndMentorship,
  '/space-housing-and-equipment': SpaceHousingAndEquipment,
  '/genetics-and-inheritance': GeneticsAndInheritance,
  '/selecting-breeding-mice': SelectingBreedingMice,
  '/health-and-welfare': HealthVeterinaryCareAndWelfare,
  '/quarantine-and-biosecurity': QuarantineBiosecurity,
  '/pregnancy-birth-and-litter-care': PregnancyBirthAndLitterCare,
  '/finances': FinancesAndBudgeting,
  '/offspring-and-placement': OffspringSurplusMalesAndPlacement,
  '/time-records-and-commitment': RecordsTimeAndLongTermCommitment,
};

// Homepage introduction

function HomeContent() {
  const { t } = useTranslation();
  return (
    <section className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          {t('homePages.welcomeMessage')}
        </p>

        {/* Showcase image */}

        <div className="flex justify-center mb-6">
          <img
            src="/images/showcase-image.jpg"
            alt={t('homePages.showcaseAlt')}
            className="w-full max-w-2xl h-auto object-contain rounded-lg"
          />
        </div>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          {t('homePages.introduction')}
        </p>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          {t('homePages.infoAboutMice')}
        </p>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
          {t('homePages.fellowEnthusiast')}
        </p>

        <div className="flex items-center mb-4">
          <a href="/faq" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition font-medium text-sm">
            {t('homePages.faqLink')}
          </a>
          <span className="text-gray-500 dark:text-dark-text-secondary ml-2 text-sm">→</span>
        </div>

        <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
          {t('homePages.thankYouMessage')}
        </p>

      </div>
    </section>
  );
}

export default function HomePage({ setAuthToken, fetchUserProfile, showModalMessage }) {
  const { t } = useTranslation();
  const [openDropdowns, setOpenDropdowns] = useState(new Set());
  const [menuOpen, setMenuOpen] = useState(false); // phones only: the menu is always visible on wider screens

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
  const navigationType = useNavigationType();

  // A new page starts at the top; the browser's back button keeps its own position.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [location.pathname, navigationType]);

  // The open menu lies over the page, so the page behind it must not scroll along.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);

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
    setMenuOpen(false);
  };

  // On phones the menu opens with the group of the current page unfolded.
  const toggleMenu = () => {
    if (!menuOpen) {
      const current = menuItems.find((item) => item.children?.some((child) => child.href === activePage));
      setOpenDropdowns(new Set(current ? [current.id] : []));
    }
    setMenuOpen(!menuOpen);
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
    routeParams = { id_public: id, setAuthToken, fetchUserProfile, showModalMessage };
  } else if (activePage.startsWith('/animal/female/')) {
    PageComponent = BreedingFemaleDetail;
    const id = activePage.replace('/animal/female/', '');
    routeParams = { id_public: id, setAuthToken, fetchUserProfile, showModalMessage };
  } else if (activePage.startsWith('/animal/general/')) {
    PageComponent = GeneralAnimalDetail;
    const id = activePage.replace('/animal/general/', '');
    routeParams = { id_public: id };
  } else {
    PageComponent = SubpageMap[activePage] || MorningstarNotFound;
  }

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg font-sans">

      {/* Phones: small bar with the logo and a menu button */}

      <div className="md:hidden sticky top-0 z-30 h-14 flex items-center justify-between gap-2 px-3 bg-white dark:bg-dark-card-bg shadow-md">
        <a
          href={getMorningstarUrl('/')}
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="flex items-center gap-2 min-w-0 h-full"
        >
          <img src="/images/mouserymorningstar-logo.jpg" alt="" className="w-11 h-11 object-contain shrink-0" />
          <span className="font-semibold text-gray-800 dark:text-dark-text truncate">Mousery Morningstar</span>
        </a>

        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-controls="morningstar-menu"
          aria-label={t('homePages.navigation')}
          className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Main layout */}

      <div className="flex flex-col md:flex-row min-h-screen">

        {/* Sidebar */}

        <aside
          id="morningstar-menu"
          className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto overscroll-contain bg-page-bg dark:bg-dark-bg md:flex md:static md:z-10 md:overflow-visible md:bg-transparent md:dark:bg-transparent w-full md:w-72 md:shrink-0 flex-col p-3 gap-3`}
        >

          {/* Sidebar logo */}

          <div className="hidden md:flex bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 flex-col items-center">

            <img
              src="/images/mouserymorningstar-logo.jpg"
              alt={t('homePages.logoAlt')}
              className="w-24 h-24 object-contain"
            />

          </div>

          {/* Navigation links */}

          <nav className="md:flex-1 md:overflow-y-auto bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-2">

            {/* Navigation title */}

            <div className="flex items-center gap-4 mb-3">
              <ThemeToggle />
              <LanguageSwitcher compact align="left" />
            </div>

            <h2 className="text-sm font-semibold text-gray-800 dark:text-dark-text uppercase tracking-wider px-4 pt-3 pb-3">
              {t('homePages.navigation')}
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
                    {t(item.label)}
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

                    {t(item.label)}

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
                            className={`flex items-center gap-2 px-4 py-3 md:py-2 rounded-lg text-sm transition
                              ${
                                childActive
                                  ? 'bg-gray-100 dark:bg-dark-surface text-primary-dark dark:text-dark-primary font-medium'
                                  : 'text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                              }`}
                          >
                            <ArrowRight size={12} className="shrink-0" />
                            {t(child.label)}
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
                  src="/images/mouserymorningstar-logo.jpg"
                  alt={t('homePages.logoAlt')}
                  className="w-32 h-32 sm:w-48 sm:h-48 object-contain shrink-0"
                />

                <h1 className="text-xl sm:text-2xl text-gray-800 dark:text-dark-text italic leading-relaxed text-center sm:text-left">
  {t('homePages.for')}{' '}
  <span style={{ color: '#72ddf1' }}>{t('homePages.passion')}</span>
  ,{' '}
  <span style={{ color: '#f8c5d8' }}>{t('homePages.love')}</span>
  {' & '}
  <span style={{ color: '#fed964' }}>{t('homePages.stellarQuality')}</span>
  , {t('homePages.everyLittleSnout')}
</h1>

              </div>

            </header>
          )}

          {/* Page content */}

          <main className="flex-1 min-w-0 p-3 md:p-8 bg-page-bg dark:bg-dark-bg">
            <PageComponent {...routeParams} />
          </main>

        </div>

      </div>
    </div>
  );
}