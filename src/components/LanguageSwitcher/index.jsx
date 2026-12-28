import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../../i18n';

// Language picker with two visual modes:
//  - default (compact=false): an inline row of flag buttons (used on the auth screen,
//    where a brand-new user needs to see language options immediately).
//  - compact (compact=true): a single icon button + dropdown, matching ThemeToggle /
//    LiteModeToggle so it slots into the app header banner.
// Relies on `flag-icons` CSS being imported globally (app.jsx already imports it).
const LanguageSwitcher = ({ className = '', compact = false, align = 'right' }) => {
    const { i18n, t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const current = i18n.resolvedLanguage || i18n.language || 'en';
    const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === current) || SUPPORTED_LANGUAGES[0];

    // Close the compact dropdown on outside click.
    useEffect(() => {
        if (!compact) return;
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [compact, isOpen]);

    if (compact) {
        return (
            <div className={`relative ${className}`} ref={dropdownRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover transition-colors flex items-center gap-2"
                    title={t('controls.language')}
                    aria-label={t('controls.languageSelector')}
                >
                    <span className={`fi fi-${currentLang.flag}`} style={{ fontSize: '1rem', lineHeight: 1 }} />
                </button>

                {isOpen && (
                    <div className={`absolute ${align === 'left' ? 'left-0' : 'right-0'} mt-2 w-40 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg shadow-lg z-50`}>
                        {SUPPORTED_LANGUAGES.map(({ code, label, flag }) => {
                            const isSelected = current === code;
                            return (
                                <button
                                    key={code}
                                    onClick={() => { i18n.changeLanguage(code); setIsOpen(false); }}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                        isSelected
                                            ? 'bg-primary dark:bg-dark-primary text-gray-900 dark:text-white font-semibold'
                                            : 'hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text'
                                    }`}
                                >
                                    <span className={`fi fi-${flag}`} style={{ fontSize: '1rem', lineHeight: 1 }} />
                                    <span>{label}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-1 ${className}`} role="group" aria-label={t('controls.language')}>
            {SUPPORTED_LANGUAGES.map(({ code, label, flag }) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => i18n.changeLanguage(code)}
                    aria-pressed={current === code}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border transition whitespace-nowrap ${
                        current === code
                            ? 'bg-primary dark:bg-dark-primary text-black border-transparent'
                            : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary border-gray-200 dark:border-dark-text-muted hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                    }`}
                    title={label}
                >
                    <span className={`fi fi-${flag}`} style={{ fontSize: '1rem', lineHeight: 1 }} />
                    <span className="hidden sm:inline">{label}</span>
                </button>
            ))}
        </div>
    );
};

export default LanguageSwitcher;