import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle = () => {
    const { theme, setTheme, isDark } = useTheme();
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const themeOptions = [
        { value: 'light', label: t('controls.themeLight'), icon: Sun },
        { value: 'dark', label: t('controls.themeDark'), icon: Moon },
        { value: 'auto', label: t('controls.themeAuto'), icon: Monitor },
    ];

    const currentThemeOption = themeOptions.find(opt => opt.value === theme);
    const CurrentIcon = currentThemeOption?.icon || Monitor;

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover transition-colors"
                title={t('controls.changeTheme')}
                aria-label={t('controls.themeSelector')}
            >
                <CurrentIcon size={20} className="text-gray-700 dark:text-dark-text" />
            </button>

            {isOpen && (
                <div className="absolute left-0 mt-2 w-40 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg shadow-lg z-50">
                    {themeOptions.map((option) => {
                        const Icon = option.icon;
                        const isSelected = theme === option.value;
                        
                        return (
                            <button
                                key={option.value}
                                onClick={() => {
                                    setTheme(option.value);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                    isSelected
                                        ? 'bg-primary dark:bg-dark-primary text-gray-900 dark:text-white font-semibold'
                                        : 'hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text'
                                }`}
                            >
                                <Icon size={18} />
                                <span>{option.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ThemeToggle;
