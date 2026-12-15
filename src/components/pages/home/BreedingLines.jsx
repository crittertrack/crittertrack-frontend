import React from 'react';
import { NavLink } from 'react-router-dom';

export default function BreedingLines() {
  return (
     <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <nav className="mb-3">
              <NavLink
                to="/morningstar"
                className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
              >
                <span>←</span> Back to Home
              </NavLink>
            </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Breeding lines</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Our breeding lines are carefully maintained and documented.
          </p>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
            Each line has its own characteristics, colours and traits. Below you'll find more information about
            our active breeding lines.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Line A', desc: 'Stellar quality, silver colours' },
              { name: 'Line B', desc: 'Coloured breeding mice, friendly temperament' },
              { name: 'Line C', desc: 'Rare mutations, healthy offspring' },
            ].map((line, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface">
                <h3 className="font-semibold text-gray-800 dark:text-dark-text">{line.name}</h3>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{line.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}