import React from 'react';
import { NavLink } from 'react-router-dom';

export default function BreedingObjectives() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Fokdoelstellingen</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Bij Mousery Morningstar fokken we met duidelijke doelstellingen voorop.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2 mb-6">
            <li>Gezonde en sterke muizen met een goed imunsysteem</li>
            <li>Mooie, zuivere kleuren en sterrenkwaliteit</li>
            <li>Vriendelijk en nieuwsgierig karakter</li>
            <li>Verantwoordelijke fokpraktijken met oog voor genetische diversiteit</li>
          </ul>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            We fokken niet voor kwantiteit, maar voor kwaliteit. Elke worf wordt met zorg en aandacht opgevoed.
          </p>
        </div>
      </div>
    </div>
  );
}