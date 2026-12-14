import React from 'react';
import { NavLink } from 'react-router-dom';

export default function BreedingLines() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Foklijnen</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Onze foklijnen worden zorgvuldig onderhouden en gedocumenteerd.
          </p>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
            Elke lijn heeft zijn eigen kenmerken, kleuren en eigenschappen. Hieronder vind je meer informatie over
            onze actieve foklijnen.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Lijn A', desc: 'Sterrenkwaliteit, zilverkleuren' },
              { name: 'Lijn B', desc: 'Gekleurde fokmuizen, vriendelijk karakter' },
              { name: 'Lijn C', desc: 'Zeldzame mutaties, gezonde nakomelingen' },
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
  );
}