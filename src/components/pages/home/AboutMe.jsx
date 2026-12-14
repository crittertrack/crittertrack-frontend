import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AboutMe() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Over mij</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Welkom bij Mousery Morningstar. Ik ben een gepassioneerde muizenfokker met een liefde voor
            sterrenkwaliteit en gezonde, weloverwogen foklijnen.
          </p>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            Mijn doel is om muizen te fokken met een prachtig karakter, mooie kleuren en sterke gezondheid,
            altijd met respect voor het dier en met oog voor de toekomst van het hobbyfokken.
          </p>
        </div>
      </div>
    </div>
  );
}