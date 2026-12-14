import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdoptionPolicies() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Adoptievoorwaarden</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Voorwaarden voor het adopteren van een muis uit onze fokkerij.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2">
            <li>Minimale leeftijd van de adopter: 16 jaar (of met ouderlijk toestemming)</li>
            <li>Geschikte behuizing aanwezig voor adoptie</li>
            <li>Adoptieovereenkomst ondertekenen</li>
            <li>Controle na adoptie is mogelijk</li>
          </ul>
        </div>
      </div>
    </div>
  );
}