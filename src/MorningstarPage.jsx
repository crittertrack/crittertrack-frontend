import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';

const MorningstarPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    // Check if user is authenticated (but page is accessible without auth)
    const authToken = localStorage.getItem('authToken');

    // Menu items for the morningstar page
    const menuItems = [
        { label: 'Home', to: '/morningstar', description: 'Homepage', isGroup: false },
        { label: 'About', to: '/morningstar/about', description: 'About Me, Breeding Objectives', isGroup: false },
        { label: 'Our Breeding', isGroup: true, children: [
            { label: 'Breeding Objectives', to: '/morningstar/about', description: 'Breeding objectives' },
            { label: 'Breeding Lines', to: '/morningstar/our-breeding', description: 'Breeding lines' },
        ]},
        { label: 'Our Mice', isGroup: true, children: [
            { label: 'Breeding Males', to: '/morningstar/our-mice/males', description: 'Breeding Males' },
            { label: 'Breeding Females', to: '/morningstar/our-mice/females', description: 'Breeding Females' },
            { label: 'Litters', to: '/morningstar/our-mice/litters', description: 'Litters' },
        ]},
        { label: 'Available Mice', isGroup: true, children: [
            { label: 'Ready for Adoption', to: '/morningstar/available-mice/adoption', description: 'Ready for Adoption' },
            { label: 'Available for Reservation', to: '/morningstar/available-mice/reservation', description: 'Available for Reservation' },
        ]},
        { label: 'Information', to: '/morningstar/information', description: 'Keeping & Care Guidelines, Adoption Policies, FAQ', isGroup: false },
        { label: 'Contact', to: '/morningstar/contact', description: 'Contact Form', isGroup: false },
    ];

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            {/* Top banner - NO CritterTrack navigation, just the image and text */}
            <div className="w-full max-w-2xl mb-8 text-center">
                {/* First image placeholder */}
                <div className="h-64 w-full bg-gray-200 dark:bg-gray-700 rounded-t-lg mb-6 flex items-center justify-center">
                    <div className="text-gray-400 dark:text-gray-500 text-sm">
                        <img src="/mouserymorningstar-logo.jpg" alt="Mousery Morningstar logo" className="max-w-full max-h-full object-contain" />
                        <br />
                        <span>Image placeholder 1</span>
                    </div>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2 font-parisian">
                    For passion, love, &amp; star quality, in every little face!
                </h1>
                {/* Second image placeholder */}
                <div className="h-64 w-full bg-gray-200 dark:bg-gray-700 rounded-b-lg mb-8 flex items-center justify-center">
                    <div className="text-gray-400 dark:text-gray-500 text-sm">
                        <img src="/showcase-image.png" alt="Morningstar showcase image" className="max-w-full max-h-full object-contain" />
                        <br />
                        <span>Image placeholder 2</span>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.</p>
                        <div className="bg-white p-6 rounded border border-gray-300 dark:border-dark-border">
                          <p>
                          Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.
                        </p>````={{ __html: `
                    <p>
                        Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.
                    </p>
                    <p>
                        My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while prioritising health, temperament and responsible breeding. Every mouse is raised with care and attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.
                    </p>
                    <p>
                        Here, you'll find information about my mice, breeding lines, planned litters and available youngsters, as well as a little insight into the work and passion behind the mousery.
                    </p>
                    <p>
                        Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful little animals, you're very welcome here!
                    </p>
                    <p>
                        Thank you for visiting Mousery Morningstar!
                      </div>
                    </p>
                ` }}
            </div>
            </div>

             {/* Menu section - visible at the bottom */}
            <div className="w-full mt-12 border-t border-gray-200 dark:border-dark-border pt-8 text-center">
                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mb-6">
                    Pages
                </h2>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4 justify-center">
                    {menuItems.map((item, index) => (
                        <a
                            key={index}
                            to={item.to}
                            className={`block px-3 py-2 text-sm font-medium rounded-lg transition-colors ${authToken ? '' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                            <span className="block">
                                {item.label}
                            </span>
                            <span className="text-xs capitalize">{item.description}</span>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MorningstarPage;