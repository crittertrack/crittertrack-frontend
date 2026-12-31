import React from 'react';
import { NavLink } from 'react-router-dom';
import { Calculator, Dna, Target, TreeDeciduous, ScanSearch, TrendingUp, Trophy, Users, FileText, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const toolLinks = [
  {
    href: '/calculator',
    labelKey: 'nav.offspringCalculator',
    icon: <Calculator size={16} className="mr-2" />,
  },
  {
    href: '/coi',
    labelKey: 'nav.coiCalculator',
    icon: <Dna size={16} className="mr-2" />,
  },
  {
    href: '/target',
    labelKey: 'nav.targetOutcome',
    icon: <Target size={16} className="mr-2" />,
  },
  {
    href: '/pedigree',
    labelKey: 'nav.familyTree',
    icon: <TreeDeciduous size={16} className="mr-2" />,
  },
  {
    href: '/lineage',
    labelKey: 'nav.lineageFinder',
    icon: <ScanSearch size={16} className="mr-2" />,
  },
  {
    href: '/line-report',
    labelKey: 'nav.lineReport',
    icon: <TrendingUp size={16} className="mr-2" />,
  },
  {
    href: '/shared-animals',
    labelKey: 'nav.sharedAnimals',
    icon: <Users size={16} className="mr-2" />,
    divider: true,
  },
  {
    href: '/contracts',
    labelKey: 'nav.contracts',
    icon: <FileText size={16} className="mr-2" />,
  },
  {
    href: '/sitters',
    labelKey: 'nav.sitters',
    icon: <UserCheck size={16} className="mr-2" />,
  },
  {
    href: '/shows',
    labelKey: 'nav.shows',
    icon: <Trophy size={16} className="mr-2" />,
  },
];

const ToolsDropdown = ({ onLinkClick }) => {
  const { t } = useTranslation();

  return (
    <div className="absolute top-full right-0 mt-2 w-56 rounded-md shadow-lg bg-white dark:bg-dark-card-bg ring-1 ring-black dark:ring-dark-text ring-opacity-5 focus:outline-none py-1 z-10">
      {toolLinks.map((link) => (
        <NavLink
          key={link.href}
          to={link.href}
          onClick={onLinkClick}
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover ${
              isActive ? 'bg-gray-100 dark:bg-dark-surface font-semibold' : ''
            } ${link.divider ? 'mt-1 pt-3 border-t border-gray-200 dark:border-dark-border' : ''}`
          }
        >
          {link.icon}
          {t(link.labelKey)}
        </NavLink>
      ))}
    </div>
  );
};

export default ToolsDropdown;
