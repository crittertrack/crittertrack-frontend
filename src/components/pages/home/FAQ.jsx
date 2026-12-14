import React from 'react';
import { NavLink } from 'react-router-dom';

export default function FAQ() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Veelgestelde vragen</h1>
          <div className="space-y-4">
            {[
              {
                q: 'Hoe oud moet een muis zijn voordat hij kan worden geadopteerd?',
                a: 'Muizen zijn vanaf ongeveer 6-8 weken oud klaar voor adoptie.'
              },
              {
                q: 'Kan ik maar één muis adopteren?',
                a: 'Muizen zijn sociale dieren en worden bij voorkeur in koppels of kleine groepjes geadopteerd.'
              },
              {
                q: 'Moet ik een adoptieovereenkomst tekenen?',
                a: 'Ja, elke adoptie gaat gepaard met een adoptieovereenkomst.'
              },
            ].map((item, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface">
                <h3 className="font-semibold text-gray-800 dark:text-dark-text">{item.q}</h3>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}