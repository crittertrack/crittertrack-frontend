import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../utils/apiClient';

const SYNCED_KEY = 'ct_lang_synced';

// Tells the backend which language this user has chosen, so push messages arrive in that language.
// Only sent when it changed on this device. Skipped while an admin is inside someone else's account.
export const useLanguageSync = (userId) => {
    const { i18n } = useTranslation();
    const language = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);

    useEffect(() => {
        if (!userId || sessionStorage.getItem('adminAccountMode') === 'active') return;
        const value = `${userId}:${language}`;
        if (localStorage.getItem(SYNCED_KEY) === value) return;
        apiClient.put('/push/language', { language })
            .then(() => localStorage.setItem(SYNCED_KEY, value))
            .catch((error) => console.warn('[push] Could not save language:', error.message));
    }, [userId, language]);
};
