
import React from 'react';
import { Link } from 'react-router-dom';

const MorningstarPage = () => {
    // Main navigation and submenu items
    const menuItems = [
        {
            label: 'Home',
            to: '/morningstar',
        },
        {
            label: 'About',
            children: [
                {
                    label: 'About Me',
                    to: '/morningstar/about',
                },
                {
                    label: 'Adoption Process',
                    to: '/morningstar/adoption-process',
                },
            ],
        },
        {
            label: 'Our Breeding',
            children: [
                {
                    label: 'Breeding Objectives',
                    to: '/morningstar/our-breeding/objectives',
                },
                {
                    label: 'Breeding Lines',
                    to: '/morningstar/our-breeding/lines',
                },
            ],
        },
        {
            label: 'Our Mice',
            children: [
                {
                    label: 'Breeding Males',
                    to: '/morningstar/our-mice/males',
                },
                {
                    label: 'Breeding Females',
                    to: '/morningstar/our-mice/females',
                },
            ],
        },
        {
            label: 'Litters',
            children: [
                {
                    label: 'Planned Litters',
                    to: '/morningstar/litters/planned',
                },
                {
                    label: 'Current Litters',
                    to: '/morningstar/litters/current',
                },
                {
                    label: 'Past Litters',
                    to: '/morningstar/litters/past',
                },
            ],
        },
        {
            label: 'Available Mice',
            children: [
                {
                    label: 'Ready for Adoption',
                    to: '/morningstar/available-mice/adoption',
                },
                {
                    label: 'Available for Reservation',
                    to: '/morningstar/available-mice/reservation',
                },
            ],
        },
        {
            label: 'Information',
            children: [
                {
                    label: 'Keeping & Care Guidelines',
                    to: '/morningstar/information/care',
                },
                {
                    label: 'Adoption Policies',
                    to: '/morningstar/information/policies',
                },
                {
                    label: 'Frequently Asked Questions',
                    to: '/morningstar/information/faq',
                },
            ],
        },
        {
            label: 'Contact',
            to: '/morningstar/contact',
        },
    ];

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">

            {/* Header */}
            <div className="w-full max-w-2xl mb-8 text-center">

                {/* Mousery logo */}
                <div className="h-64 w-full mb-6 flex items-center justify-center">
                    <img
                        src="/mouserymorningstar-logo.jpg"
                        alt="Mousery Morningstar"
                        className="max-w-full max-h-full object-contain"
                    />
                </div>

                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-6 font-parisian">
                    For passion, love, &amp; star quality, in every little face!
                </h1>

                {/* Showcase image */}
                <div className="h-64 w-full mb-8 flex items-center justify-center overflow-hidden rounded-lg">
                    <img
                        src="/showcase-image.png"
                        alt="Mousery Morningstar mice"
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>

            {/* Introduction */}
            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">

                <div className="bg-white dark:bg-dark-card p-6 rounded-lg border border-gray-300 dark:border-dark-border space-y-4">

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

                    <p className="font-medium">
                        Thank you for visiting Mousery Morningstar!
                    </p>

                </div>
            </div>

            {/* Website navigation */}
            <div className="w-full max-w-5xl mt-12 border-t border-gray-200 dark:border-dark-border pt-8">

                <h2 className="text-xl font-medium text-gray-600 dark:text-dark-text mb-8 text-center">
                    Explore Mousery Morningstar
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

                    {menuItems.map((item) => (
                        <div
                            key={item.label}
                            className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-lg p-4"
                        >

                            {item.to ? (
                                <Link
                                    to={item.to}
                                    className="block font-semibold text-gray-800 dark:text-dark-text hover:text-primary transition-colors"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-3">
                                    {item.label}
                                </h3>
                            )}

                            {item.children && (
                                <div className="flex flex-col gap-2">
                                    {item.children.map((child) => (
                                        <Link
                                            key={child.label}
                                            to={child.to}
                                            className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary transition-colors"
                                        >
                                            {child.label}
                                        </Link>
                                    ))}
                                </div>
                            )}

                        </div>
                    ))}

                </div>
            </div>

        </div>
    );
};

export default MorningstarPage;
