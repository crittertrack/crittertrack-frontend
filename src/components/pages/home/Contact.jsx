import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Contact() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Contact</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Heb je een vraag, wil je een muis adopteren of gewoon hallo zeggen? Neem gerust contact met ons op.
          </p>
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-dark-text-secondary"><strong>E-mail:</strong> info@mouserymorningstar.nl</p>
            <p className="text-gray-700 dark:text-dark-text-secondary"><strong>Locatie:</strong> Nederland</p>
          </div>
        </div>
      </div>
    </div>
  );
}